exports.handler = async (event) => {
  const json = (statusCode, body) => ({
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS"
    },
    body: JSON.stringify(body)
  });

  if (event.httpMethod === "OPTIONS") return json(200, { ok: true });
  if (event.httpMethod !== "POST") return json(405, { error: "Use POST to create a checkout session." });

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const priceId = process.env.STRIPE_PRICE_ID;
  if (!stripeKey || !priceId) {
    return json(503, {
      error: "Subscription checkout is not configured yet. Add STRIPE_SECRET_KEY and STRIPE_PRICE_ID in Netlify.",
      setupRequired: true
    });
  }

  const origin = event.headers.origin || process.env.URL || "https://example.com";
  const params = new URLSearchParams();
  params.set("mode", "subscription");
  params.set("line_items[0][price]", priceId);
  params.set("line_items[0][quantity]", "1");
  params.set("subscription_data[trial_period_days]", process.env.STRIPE_TRIAL_DAYS || "7");
  params.set("success_url", `${origin}/pricing.html?checkout=success`);
  params.set("cancel_url", `${origin}/pricing.html?checkout=cancelled`);
  params.set("allow_promotion_codes", "true");
  params.set("billing_address_collection", "auto");
  params.set("metadata[product]", "AetherRift Sky Forensics");

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    return json(response.status, {
      error: payload.error?.message || "Stripe checkout failed.",
      details: payload.error?.type || payload.error?.code || null
    });
  }

  return json(200, { ok: true, url: payload.url, id: payload.id });
};
