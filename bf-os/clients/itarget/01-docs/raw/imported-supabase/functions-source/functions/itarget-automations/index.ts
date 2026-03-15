import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2';

const ITARGET_BASE_URL = 'https://demo.api.teste.itarget.com.br';
const ITARGET_TOKEN = 'MTU=';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  if (req.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    // Get person_id from query params (required for personalized events)
    const url = new URL(req.url);
    const personIdParam = url.searchParams.get('person_id');

    if (!personIdParam) {
      return new Response(
        JSON.stringify({
          error: 'person_id is required',
          message: 'Events are personalized per user. Provide person_id query parameter.'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const personId = parseInt(personIdParam);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user's access token for personalized API call
    const { data: user, error: userError } = await supabase
      .from('users_itarget_api')
      .select('access_token')
      .eq('person_id', personId)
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

    // Call iTarget API with USER'S token for personalized data
    const response = await fetch(`${ITARGET_BASE_URL}/api/store/offers/automation`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${user.access_token}`,
        'token': ITARGET_TOKEN,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: 'iTarget API request failed', status: response.status }),
        {
          status: response.status,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const responseData = await response.json();
    const events = responseData.data || [];

    if (!Array.isArray(events)) {
      return new Response(
        JSON.stringify({ error: 'Invalid API response format' }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // Parse Brazilian date format to ISO
    function parseDate(dateStr: string): string | null {
      if (!dateStr) return null;
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      return dateStr;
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

    // Upsert events with person_id (personalized catalog)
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
      `[events-automations] user=${personId} incoming=${events.length} valid=${validEvents.length} discarded=${discardedEvents}`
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
      `[events-automations] user=${personId} existing_events=${(existingEvents ?? []).length}`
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
      `[events-automations] user=${personId} protected_event_ids=${JSON.stringify(Array.from(protectedEventIds))}`
    );
    console.log(
      `[events-automations] user=${personId} valid_event_ids=${JSON.stringify(Array.from(validEventIds))}`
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
      `[events-automations] user=${personId} delete_ids=${JSON.stringify(deleteIds)}`
    );

    if (deleteIds.length > 0) {
      const { error: cleanupError } = await supabase
        .from('events_itarget_api')
        .delete()
        .eq('person_id', personId)
        .in('id', deleteIds);

      if (cleanupError) {
        console.error(
          `[events-automations] cleanup_error user=${personId} delete_ids=${JSON.stringify(deleteIds)} details=${JSON.stringify(cleanupError)}`
        );
        throw new Error(
          `Error cleaning stale events for user ${personId}: ${cleanupError.message}`
        );
      } else {
        console.log(`Removed ${deleteIds.length} stale events for user ${personId}`);
      }
    }

    for (const event of validEvents) {
      await supabase
        .from('events_itarget_api')
        .upsert({
          person_id: personId,  // ← CRITICAL: Events are now user-specific
          id: event.activityScheduleId,
          title: event.activityScheduleDescription || event.title,
          description: event.activityDescription || null,
          category: event.categoryActivityTypeDescription || null,
          amount: event.amount || 0,
          associated_amount: event.associatedAmount || 0,
          vacancies: event.vacancies || 0,
          start_date: parseDate(event.activityScheduleStartDate),
          end_date: parseDate(event.activityScheduleEndDate),
          image_url: event.image?.desktop?.card?.light || null,
          cost_center_id: event.costCenterId || null,
          payment_plan_id: event.paymentPlan?.id ?? null,
          full_payload: event,
        }, {
          onConflict: 'person_id,id',  // ← Composite key for user-specific events
          ignoreDuplicates: false,
        });
    }

    // Return events for this user only
    const { data: upsertedEvents } = await supabase
      .from('events_itarget_api')
      .select('*')
      .eq('person_id', personId)
      .order('created_at', { ascending: false });

    return new Response(JSON.stringify({
      success: true,
      person_id: personId,
      count: validEvents.length,
      events: upsertedEvents,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Automations error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
