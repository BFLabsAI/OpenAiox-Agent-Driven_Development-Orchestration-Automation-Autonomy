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
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  if (req.method !== 'POST' && req.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let person_id: number;

    if (req.method === 'POST') {
      const body = await req.json();
      person_id = body.person_id;
    } else {
      const url = new URL(req.url);
      person_id = parseInt(url.searchParams.get('person_id') || '0');
    }

    if (!person_id) {
      return new Response(JSON.stringify({ error: 'person_id is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { data: user } = await supabase
      .from('users_itarget_api')
      .select('access_token')
      .eq('person_id', person_id)
      .single();

    if (!user) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const accessToken = user.access_token;
    if (!accessToken) {
      return new Response(JSON.stringify({ error: 'User has no access token' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const response = await fetch(`${ITARGET_BASE_URL}/api/subscription/persons/my-subscription`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'token': ITARGET_TOKEN,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return new Response(JSON.stringify({ error: 'iTarget API request failed', status: response.status }), {
        status: response.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const responseData = await response.json();

    // API returns: { data: { tabs: { descriptions: [...], data: { "0": {...}, "1": [...] } } } }
    // Tab "0" contains objects with array values, tabs "1","2","3" contain arrays directly
    let subscriptions: any[] = [];
    const tabsData = responseData?.data?.tabs?.data;

    if (tabsData && typeof tabsData === 'object') {
      for (const tabKey of Object.keys(tabsData)) {
        const tabValue = tabsData[tabKey];

        if (Array.isArray(tabValue)) {
          // Direct array (tabs 1, 2, 3)
          subscriptions = subscriptions.concat(tabValue);
        } else if (typeof tabValue === 'object' && tabValue !== null) {
          // Object containing arrays (tab 0 has nested objects)
          for (const innerKey of Object.keys(tabValue)) {
            const innerValue = tabValue[innerKey];
            if (Array.isArray(innerValue)) {
              subscriptions = subscriptions.concat(innerValue);
            }
          }
        }
      }
    }

    if (!Array.isArray(subscriptions) || subscriptions.length === 0) {
      return new Response(JSON.stringify({
        success: true,
        count: 0,
        subscriptions: [],
        message: 'No subscriptions found',
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const getSubscriptionType = (activityTypeDescription: string, categoryActivityType: number): string => {
      if (activityTypeDescription === 'ANUIDADE' || categoryActivityType === 1) {
        return 'ANUIDADE';
      }
      return 'EVENTO';
    };

    for (const sub of subscriptions) {
      const subscriptionType = getSubscriptionType(
        sub.activityTypeDescription || '',
        sub.categoryActivityType || 0
      );
      const isOverdue = sub.isOverdue === 'S' || sub.isOverdue === true;

      await supabase
        .from('subscriptions_itarget_api')
        .upsert({
          id: sub.id,
          person_id: person_id,
          activity_schedule_id: sub.activityScheduleId,
          subscription_type: subscriptionType,
          status: sub.statusSubscription || 1,
          title: sub.title || null,
          account_receive_id: sub.accountReceiveId || null,
          account_receive_status: sub.accountReceiveStatus || null,
          account_receive_status_description: sub.accountReceiveStatusDescription || null,
          amount: sub.amount || null,
          due_date: sub.dueDate || null,
          cart_url: sub.cartUrl || null,
          link_receipt: sub.linkReceipt || null,
          is_overdue: isOverdue,
          is_cancelable: sub.isCancelable !== false,
          full_payload: sub,
        }, {
          onConflict: 'id',
          ignoreDuplicates: false,
        });
    }

    const { data: subscriptionsWithEvents } = await supabase
      .from('subscriptions_itarget_api')
      .select(`
        id,
        subscription_type,
        status,
        amount,
        due_date,
        is_overdue,
        cart_url,
        account_receive_status_description,
        events_itarget_api (
          title,
          category,
          start_date,
          end_date
        )
      `)
      .eq('person_id', person_id);

    return new Response(JSON.stringify({
      success: true,
      count: subscriptions.length,
      subscriptions: subscriptionsWithEvents,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('My subscriptions error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
