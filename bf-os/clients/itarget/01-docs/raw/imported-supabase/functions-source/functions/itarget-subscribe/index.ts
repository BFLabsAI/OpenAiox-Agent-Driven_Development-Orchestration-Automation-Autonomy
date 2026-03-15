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
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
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
    const body = await req.json();
    const person_id = body.person_id;
    const payment_plan_id = body.payment_plan_id;
    const include_annuities = body.include_annuities || false;
    const origin_inscription = body.origin_inscription || 5;

    if (!person_id || !payment_plan_id) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: user } = await supabase
      .from('users_itarget_api')
      .select('access_token, full_payload')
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
      return new Response(JSON.stringify({ error: 'No access token' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let registrationAnnuityIds: number[] = [];
    if (include_annuities) {
      const fullPayload = user.full_payload as any;
      if (fullPayload?.paymentPlan?.pendingMembershipFee) {
        registrationAnnuityIds = fullPayload.paymentPlan.pendingMembershipFee
          .map((fee: any) => fee.subscriptionId)
          .filter((id: number | null) => id !== null && id !== undefined);
      }
    }

    const requestBody = {
      paymentPlanId: [payment_plan_id],
      registrationAnnuityIds: include_annuities ? registrationAnnuityIds : [],
      originInscription: origin_inscription
    };

    const response = await fetch(`${ITARGET_BASE_URL}/api/subscription/persons/subscribe`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'token': ITARGET_TOKEN,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();
    const alreadySubscribed = responseData?.data?.message?.includes('Uma pessoa só pode estar inscrita uma única vez');
    const hasError = responseData?.error || responseData?.data?.message;

    if (response.ok && !hasError && Array.isArray(responseData.data) && responseData.data.length > 0) {
      const subscription = responseData.data[0];
      const subscriptionId = subscription.id;
      const cartUrl = subscription.cartUrl;
      const accountReceive = subscription.accountReceive?.[0];
      const accountReceiveId = accountReceive?.id;
      const title = subscription.title;

      if (subscriptionId) {
        await supabase
          .from('subscriptions_itarget_api')
          .update({
            cart_url: cartUrl || null,
            account_receive_id: accountReceiveId || null,
            title: title || null,
          })
          .eq('id', subscriptionId);
      }

      return new Response(JSON.stringify({
        success: true,
        data: subscription,
        cart_url: cartUrl,
        subscription_id: subscriptionId,
        account_receive_id: accountReceiveId,
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let errorMessage = 'Subscription failed';
    if (responseData?.error?.message) errorMessage = responseData.error.message;
    else if (responseData?.data?.message) errorMessage = responseData.data.message;

    return new Response(JSON.stringify({
      success: false,
      error: errorMessage,
      already_subscribed: alreadySubscribed,
      data: responseData,
    }), {
      status: alreadySubscribed ? 409 : 400,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Subscribe error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
