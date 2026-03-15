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
    let account_receive_ids: number[] = [];

    if (req.method === 'POST') {
      const body = await req.json();
      person_id = body.person_id;
      account_receive_ids = body.account_receive_ids || [];
    } else {
      const url = new URL(req.url);
      person_id = parseInt(url.searchParams.get('person_id') || '0');
      const idsParam = url.searchParams.get('account_receive_ids');
      if (idsParam) {
        account_receive_ids = idsParam.split(',').map(id => parseInt(id));
      }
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

    // Fetch pending subscriptions with cost centers from events table
    if (account_receive_ids.length === 0) {
      const { data: subs } = await supabase
        .from('subscriptions_itarget_api')
        .select('account_receive_id')
        .eq('person_id', person_id)
        .not('account_receive_id', 'is', null)
        .in('account_receive_status', [1]);

      if (subs && subs.length > 0) {
        account_receive_ids = subs.map(s => s.account_receive_id).filter(id => id !== null) as number[];
      }
    }

    if (account_receive_ids.length === 0) {
      return new Response(JSON.stringify({
        success: true,
        methods: [],
        message: 'No pending payments found'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Get cost center from events table via subscription relationship
    const { data: subWithEvent } = await supabase
      .from('subscriptions_itarget_api')
      .select(`
        account_receive_id,
        events_itarget_api (cost_center_id)
      `)
      .eq('person_id', person_id)
      .in('account_receive_id', account_receive_ids)
      .not('events_itarget_api', 'is', null)
      .limit(1)
      .maybeSingle();

    const costCenterId = subWithEvent?.events_itarget_api?.cost_center_id || 4;

    const url = new URL(`${ITARGET_BASE_URL}/api/subscription/payments/methods`);
    url.searchParams.append('costCenterId', costCenterId.toString());
    for (const id of account_receive_ids) {
      url.searchParams.append('accountReceiveIds[]', id.toString());
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'token': ITARGET_TOKEN,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return new Response(JSON.stringify({
        error: 'iTarget API request failed',
        status: response.status,
        details: errorText
      }), {
        status: response.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    const methods = data.data || [];

    const gatewayIds: Record<string, string[]> = {
      pix: [],
      card: [],
      billet: []
    };

    for (const method of methods) {
      if (method.gatewayId) {
        if (method.type === 'pix') {
          gatewayIds.pix.push(method.gatewayId.toString());
        } else if (method.type === 'card') {
          gatewayIds.card.push(method.gatewayId.toString());
        } else if (method.type === 'bankPayment') {
          gatewayIds.billet.push(method.gatewayId.toString());
        }
      }
    }

    return new Response(JSON.stringify({
      success: true,
      count: methods.length,
      methods: methods,
      gateway_ids: gatewayIds,
      cost_center_id: costCenterId,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Payment methods error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
