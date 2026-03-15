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

    // Accept both naming conventions (camelCase and underscore)
    const person_id = body.person_id || body.personId;
    const subscription_id = body.subscription_id || body.subscriptionId;
    const annuity_cancellation = body.annuityCancellation || body.annuity_cancellation || 2;

    if (!subscription_id) {
      return new Response(JSON.stringify({ error: 'subscription_id is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get subscription details first
    const { data: subscription, error: fetchError } = await supabase
      .from('subscriptions_itarget_api')
      .select('*')
      .eq('id', subscription_id)
      .single();

    if (fetchError || !subscription) {
      console.error('Fetch error:', fetchError);
      return new Response(JSON.stringify({ error: 'Subscription not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Check if subscription is cancelable
    if (!subscription.is_cancelable) {
      return new Response(JSON.stringify({ error: 'This subscription cannot be cancelled' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Check if already cancelled
    if (subscription.status === 3) {
      return new Response(JSON.stringify({ error: 'Subscription is already cancelled' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Use person_id from subscription if not provided
    const effectivePersonId = person_id || subscription.person_id;

    // Get user's access token
    const { data: user } = await supabase
      .from('users_itarget_api')
      .select('access_token')
      .eq('person_id', effectivePersonId)
      .single();

    if (!user?.access_token) {
      return new Response(JSON.stringify({ error: 'User access token not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Cancel via iTarget API with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
      const cancelResponse = await fetch(`${ITARGET_BASE_URL}/api/subscription/persons/unsubscribe`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.access_token}`,
          'token': ITARGET_TOKEN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionIds: [subscription_id],
          annuityCancellation: annuity_cancellation
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (cancelResponse.ok) {
        console.log(`✓ Successfully cancelled subscription ${subscription_id} via iTarget API`);

        // Update local database
        await supabase
          .from('subscriptions_itarget_api')
          .update({ status: 3 })
          .eq('id', subscription_id);

        return new Response(JSON.stringify({
          success: true,
          message: 'Subscription cancelled successfully',
          data: { id: subscription_id }
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      } else {
        const errorText = await cancelResponse.text();
        console.warn(`✗ iTarget API cancel failed: ${cancelResponse.status}`, errorText);
        return new Response(JSON.stringify({
          success: false,
          error: `iTarget API returned ${cancelResponse.status}`,
          details: errorText
        }), {
          status: cancelResponse.status,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    } catch (fetchError: any) {
      clearTimeout(timeoutId);
      if (fetchError.name === 'AbortError') {
        console.error('iTarget API timeout');
        return new Response(JSON.stringify({
          success: false,
          error: 'iTarget API timeout - request took too long'
        }), {
          status: 504,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      throw fetchError;
    }

  } catch (error: any) {
    console.error('Cancel error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
