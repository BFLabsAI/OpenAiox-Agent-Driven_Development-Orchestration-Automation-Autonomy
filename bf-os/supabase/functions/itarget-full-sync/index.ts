import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2';

const ITARGET_TOKEN = 'MTU=';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const startTime = Date.now();

    // Parse request body
    const { person_id } = await req.json();

    if (!person_id) {
      return new Response(
        JSON.stringify({ error: 'person_id is required' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user's access token
    const { data: user, error: userError } = await supabase
      .from('users_itarget_api')
      .select('access_token')
      .eq('person_id', person_id)
      .single();

    if (userError || !user?.access_token) {
      return new Response(
        JSON.stringify({ error: 'User not found or no access token' }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const accessToken = user.access_token;

    // Parallel calls to iTarget API
    const [eventsData, subscriptionsData] = await Promise.allSettled([
      fetchEvents(accessToken),
      fetchSubscriptions(person_id, accessToken),
    ]);

    let eventsCount = 0;
    let syncedEvents: any[] = [];
    let subscriptionsResult = { updated: 0, total: 0 };

    // Process events if successful
    if (eventsData.status === 'fulfilled') {
      const events = eventsData.value.data || [];
      const eventsResult = await upsertEvents(supabase, events, person_id);
      eventsCount = eventsResult.count;
      syncedEvents = eventsResult.events;
      console.log(`Synced ${eventsCount} events for user ${person_id}`);
    } else {
      console.error('Events fetch failed:', eventsData.reason);
    }

    // Process subscriptions if successful
    if (subscriptionsData.status === 'fulfilled') {
      subscriptionsResult = await upsertSubscriptions(
        supabase,
        subscriptionsData.value,
        person_id
      );
      console.log(`Synced ${subscriptionsResult.updated}/${subscriptionsResult.total} subscriptions`);
    } else {
      console.error('Subscriptions fetch failed:', subscriptionsData.reason);
    }

    // Update last_sync timestamp
    await updateLastSync(supabase, person_id);

    const duration = Date.now() - startTime;

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          events_count: eventsCount,
          events: syncedEvents,
          subscriptions_updated: subscriptionsResult.updated,
          subscriptions_total: subscriptionsResult.total,
          last_sync: new Date().toISOString(),
          duration_ms: duration,
        },
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Sync error:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error.message,
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
});

// Fetch events from iTarget API
async function fetchEvents(accessToken: string) {
  const response = await fetch('https://demo.api.teste.itarget.com.br/api/store/offers/automation', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'token': ITARGET_TOKEN,
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Events API failed: ${response.status}`);
  }

  return await response.json();
}

// Fetch user subscriptions from iTarget API
async function fetchSubscriptions(personId: number, accessToken: string) {
  const response = await fetch(
    `https://demo.api.teste.itarget.com.br/api/subscription/persons/my-subscription`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'token': ITARGET_TOKEN,
        'Accept': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Subscriptions API failed: ${response.status}`);
  }

  return await response.json();
}

function hasValidPaymentPlan(paymentPlan: any): boolean {
  if (Array.isArray(paymentPlan)) {
    return paymentPlan.some((plan: any) => {
      const planId = Number(plan?.id);
      return Number.isFinite(planId) && planId > 0;
    });
  }

  const planId = Number(paymentPlan?.id);
  return Number.isFinite(planId) && planId > 0;
}

// Upsert events to database (PERSONALIZED per user)
// CORRECTED: Using actual API field names from iTarget response
async function upsertEvents(supabase: any, events: any[], personId: number) {
  const validEvents = events.filter((event: any) => hasValidPaymentPlan(event?.paymentPlan));
  const discardedEvents = events.length - validEvents.length;
  const validEventIds = new Set(
    validEvents
      .map((event: any) => event?.activityScheduleId)
      .filter((id: number | null) => id != null)
  );

  if (discardedEvents > 0) {
    console.log(
      `Discarded ${discardedEvents} events without paymentPlan data for user ${personId}`
    );
  }
  console.log(
    `[events-sync] user=${personId} incoming=${events.length} valid=${validEvents.length} discarded=${discardedEvents}`
  );

  const { data: existingEvents, error: existingEventsError } = await supabase
    .from('events_itarget_api')
    .select('id,payment_plan_id')
    .eq('person_id', personId);

  if (existingEventsError) {
    throw new Error(
      `Error listing existing events for user ${personId}: ${existingEventsError.message}`
    );
  }
  console.log(
    `[events-sync] user=${personId} existing_events=${(existingEvents ?? []).length}`
  );

  const { data: protectedSubscriptions, error: protectedSubscriptionsError } = await supabase
    .from('subscriptions_itarget_api')
    .select('activity_schedule_id')
    .eq('person_id', personId);

  if (protectedSubscriptionsError) {
    throw new Error(
      `Error listing protected subscriptions for user ${personId}: ${protectedSubscriptionsError.message}`
    );
  }

  const protectedEventIds = new Set(
    (protectedSubscriptions ?? [])
      .map((sub: { activity_schedule_id: number | null }) => sub.activity_schedule_id)
      .filter((id: number | null) => id != null)
  );
  console.log(
    `[events-sync] user=${personId} protected_event_ids=${JSON.stringify(Array.from(protectedEventIds))}`
  );
  console.log(
    `[events-sync] user=${personId} valid_event_ids=${JSON.stringify(Array.from(validEventIds))}`
  );
  console.log(
    `[events-sync] user=${personId} valid_payment_plan_ids=${JSON.stringify(validEvents.map((event: any) => event?.paymentPlan?.id ?? null))}`
  );

  const deleteIds = (existingEvents ?? [])
    .filter((event: { id: number; payment_plan_id: number | null }) => {
      const isProtected = protectedEventIds.has(event.id);
      const isMissingFromCurrentCatalog = !validEventIds.has(event.id);
      const isInvalidPersistedEvent = event.payment_plan_id == null;
      return !isProtected && (isMissingFromCurrentCatalog || isInvalidPersistedEvent);
    })
    .map((event: { id: number }) => event.id);
  console.log(
    `[events-sync] user=${personId} delete_ids=${JSON.stringify(deleteIds)}`
  );

  if (deleteIds.length > 0) {
    const { error: cleanupError } = await supabase
      .from('events_itarget_api')
      .delete()
      .eq('person_id', personId)
      .in('id', deleteIds);

    if (cleanupError) {
      console.error(
        `[events-sync] cleanup_error user=${personId} delete_ids=${JSON.stringify(deleteIds)} details=${JSON.stringify(cleanupError)}`
      );
      throw new Error(
        `Error cleaning stale events for user ${personId}: ${cleanupError.message}`
      );
    } else {
      console.log(`Removed ${deleteIds.length} stale events for user ${personId}`);
    }
  }

  const formattedEvents = validEvents.map((event: any) => ({
    person_id: personId,
    id: event.activityScheduleId,
    title: event.title || null,
    description: event.description || null,
    category: event.activityTypeCategory || event.categoryActivityTypeDescription || null,
    amount: event.paymentPlan?.amount || event.amount || 0,
    associated_amount: event.paymentPlan?.associatedAmount || event.associatedAmount || 0,
    vacancies: event.vacancies || 0,
    start_date: event.startDate ? parseDate(event.startDate) : null,
    end_date: event.endDate ? parseDate(event.endDate) : null,
    image_url: event.image?.desktop?.card?.light || null,
    cost_center_id: event.costCenterId || null,
    payment_plan_id: event.paymentPlan?.id ?? null,
    payment_plan: event.paymentPlan || null,
    member_status: event.paymentPlan?.memberStatus || null,
    payment_plan_code: event.paymentPlan?.code || null,
    payment_plan_error: event.paymentPlan?.error || null,
    payment_plan_status: event.paymentPlan?.status || null,
    full_payload: event,
  }));

  // Use composite key (person_id, id) for conflict resolution
  if (formattedEvents.length > 0) {
    const { error } = await supabase
      .from('events_itarget_api')
      .upsert(formattedEvents, { onConflict: 'person_id,id' });

    if (error) {
      console.error(
        `[events-sync] upsert_error user=${personId} details=${JSON.stringify(error)}`
      );
      throw new Error(
        `Error upserting events for user ${personId}: ${error.message}`
      );
    }
  }

  const { data: syncedEvents, error: syncedEventsError } = await supabase
    .from('events_itarget_api')
    .select('*')
    .eq('person_id', personId)
    .not('payment_plan_id', 'is', null)
    .order('start_date', { ascending: true });

  if (syncedEventsError) {
    throw new Error(
      `Error listing synced events for user ${personId}: ${syncedEventsError.message}`
    );
  }

  return {
    count: (syncedEvents ?? []).length,
    events: syncedEvents ?? [],
  };
}

// Parse Brazilian date format (DD/MM/YYYY) to ISO
function parseDate(dateStr: string): string | null {
  if (!dateStr) return null;

  // Try Brazilian format DD/MM/YYYY
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const [day, month, year] = parts;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  // Already in ISO format
  return dateStr;
}

// Upsert subscriptions to database
async function upsertSubscriptions(supabase: any, data: any, personId: number) {
  const tabs = data.data?.tabs;
  const apiSubscriptionIds: number[] = [];
  const allSubscriptions: any[] = [];

  if (tabs) {
    // Get subscriptions from all categories (anuidades=1, eventos=2, cursos=3)
    for (const key of ['1', '2', '3']) {
      const tabData = tabs.data?.[key];
      if (Array.isArray(tabData)) {
        allSubscriptions.push(...tabData);
      }
    }
  }

  let updated = 0;

  for (const sub of allSubscriptions) {
    if (!sub.id) continue;

    // Collect IDs from API response
    apiSubscriptionIds.push(sub.id);

    const accountReceive = sub.accountReceive?.[0];
    const accountReceiveStatus = accountReceive?.status || sub.status;

    const formattedSub = {
      id: sub.id,
      person_id: personId,
      activity_schedule_id: sub.activityScheduleId || null,
      title: sub.title || sub.description || `Inscrição #${sub.id}`,
      subscription_type: sub.subscriptionType || 'EVENTO',
      status: sub.status,
      amount: sub.amount || 0,
      due_date: accountReceive?.dueDate ? parseDate(accountReceive.dueDate) : null,
      cart_url: sub.cartUrl || null,
      link_receipt: sub.linkReceipt || null,
      is_cancelable: sub.isCancelable || false,
      account_receive_id: sub.accountReceiveId || accountReceive?.id || null,
      account_receive_status: sub.accountReceiveStatus || accountReceiveStatus,
      account_receive_status_description: sub.accountReceiveStatusDescription || accountReceive?.statusDescription || null,
      is_overdue: accountReceive?.isOverdue || false,
      full_payload: sub,
    };

    const { error } = await supabase
      .from('subscriptions_itarget_api')
      .upsert(formattedSub, { onConflict: 'id' });

    if (!error) {
      updated++;
    } else {
      console.error(`Error upserting subscription ${sub.id}:`, error);
    }
  }

  // CRITICAL: Mark subscriptions NOT in API response as cancelled (status=3)
  // If iTarget API doesn't return a subscription anymore, it was cancelled
  const { data: existingSubs } = await supabase
    .from('subscriptions_itarget_api')
    .select('id')
    .eq('person_id', personId)
    .in('status', [1, 2]); // Only active subscriptions (pending or subscribed)

  if (existingSubs) {
    for (const existingSub of existingSubs) {
      // If this subscription is NOT in the API response, mark as cancelled
      if (!apiSubscriptionIds.includes(existingSub.id)) {
        await supabase
          .from('subscriptions_itarget_api')
          .update({
            status: 3,  // Cancelled
            account_receive_status_description: 'Cancelado via iTarget API (não retornado na sincronização)'
          })
          .eq('id', existingSub.id);

        console.log(`Marked subscription ${existingSub.id} as cancelled (not in API response)`);
      }
    }
  }

  return { updated, total: allSubscriptions.length };
}

// Update last_sync timestamp for user
async function updateLastSync(supabase: any, personId: number) {
  const { error } = await supabase
    .from('users_itarget_api')
    .update({ last_sync: new Date().toISOString() })
    .eq('person_id', personId);

  if (error) {
    console.error('Error updating last_sync:', error);
  }
}
