/* Desk Shrine — Cloudflare Worker entrypoint.
   The site is static. This adds a couple of headers, a friendly fallback for
   extension-less paths, and one route for the shop: POST /api/checkout, which
   opens a Stripe Checkout session for a single one-time payment. It runs on
   Freebuff Sites, Wrangler, or anywhere with an ASSETS binding. No
   dependencies, no build step.

   The prices below are the real ones; the page only previews them. The Stripe
   secret is read from env.STRIPE_SECRET_KEY and never reaches the browser. */

const MAX_QTY = 99;

const DEALS = {
  single: { id: "single", amount: 1400, count: 1 },
  trio: { id: "trio", amount: 3600, count: 3 },
  shrine: { id: "shrine", amount: 21600, count: 24 },
};

// Everything a buyer reads about a deal is derived from its count, so the
// Stripe line item, the price note and the shop page cannot drift apart.
function dealNote(deal) {
  if (deal.count <= 1) return "each";
  return `$${Math.round(deal.amount / deal.count / 100)} a card`;
}

function dealProductName(deal) {
  return deal.count === 1
    ? "Desk Shrine — one card"
    : `Desk Shrine — ${deal.count} cards`;
}

function dealBlurb(deal) {
  return deal.count === 1
    ? "Any printed card from the wall."
    : `Any ${deal.count} printed cards from the wall.`;
}

const CANONICAL_ORIGIN = "https://desk-shrine-q1ngy6.freebuff.site";
const PLATFORM_HOST = /^([a-z0-9-]+\.)*freebuff\.site$/i;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1)(:\d+)?$/i;

// Only the binaries under assets/ are safe to keep for a day. Stylesheets,
// scripts and HTML are unversioned in this template, so they must revalidate —
// otherwise a font or palette change sits behind a stale stylesheet and the
// site looks untouched to everyone who has been here before.
const IMMUTABLE_ASSET = /\.(woff2?|ttf|otf|jpe?g|png|webp|avif|gif|svg|ico)$/i;
const HAS_EXTENSION = /\.[a-z0-9]{2,8}$/i;

const isImmutableAsset = (pathname) =>
  pathname.startsWith("/assets/") && IMMUTABLE_ASSET.test(pathname);

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}

function isAllowedOrigin(origin) {
  try {
    const url = new URL(origin);
    return LOCAL_HOST.test(url.host) || PLATFORM_HOST.test(url.hostname);
  } catch {
    return false;
  }
}

// A spoofed Host header must never steer the Stripe return URL off-site, so
// only this project's platform hosts (and localhost) are echoed back.
function siteOrigin(request) {
  const url = new URL(request.url);
  if (LOCAL_HOST.test(url.host) || PLATFORM_HOST.test(url.hostname)) return url.origin;
  return CANONICAL_ORIGIN;
}

async function startCheckout(request, env) {
  const origin = request.headers.get("Origin");
  if (origin && !isAllowedOrigin(origin)) {
    return json({ message: "That order came from another site." }, 403);
  }

  const key = env.STRIPE_SECRET_KEY;
  if (!key) {
    console.error("checkout: STRIPE_SECRET_KEY is not set");
    return json({ message: "The till is not open yet. Try again soon." }, 503);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ message: "That order did not come through." }, 400);
  }

  const deal = DEALS[String(payload?.deal ?? "")];
  if (!deal) return json({ message: "That is not one of the deals." }, 400);

  const asked = Number(payload?.quantity);
  const quantity = Number.isFinite(asked)
    ? Math.min(MAX_QTY, Math.max(1, Math.trunc(asked)))
    : 1;

  const site = siteOrigin(request);
  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", `${site}/shop?order=paid`);
  params.set("cancel_url", `${site}/shop?order=cancelled`);
  params.set("line_items[0][quantity]", String(quantity));
  params.set("line_items[0][price_data][currency]", "usd");
  params.set("line_items[0][price_data][unit_amount]", String(deal.amount));
  params.set("line_items[0][price_data][product_data][name]", dealProductName(deal));
  params.set("line_items[0][price_data][product_data][description]", dealBlurb(deal));
  params.set("line_items[0][adjustable_quantity][enabled]", "true");
  params.set("line_items[0][adjustable_quantity][minimum]", "1");
  params.set("line_items[0][adjustable_quantity][maximum]", String(MAX_QTY));
  params.set("metadata[deal]", deal.id);
  params.set("metadata[quantity]", String(quantity));
  params.set("billing_address_collection", "auto");

  let status = 0;
  let session = null;
  try {
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });
    status = response.status;
    session = await response.json();
  } catch {
    return json({ message: "Stripe did not answer. Try again in a moment." }, 502);
  }

  if (status >= 300 || !session || !session.url) {
    console.error(
      "checkout: stripe refused",
      status,
      session?.error?.type,
      session?.error?.code
    );
    return json({ message: "Stripe would not open a checkout. Try again in a moment." }, 502);
  }

  return json({ url: session.url }, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // The shop reads its prices from here, so the page and Stripe cannot
    // disagree. No secret is involved: this is the deal list, not a session.
    if (url.pathname === "/api/deals") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return json({ message: "GET only." }, 405, { Allow: "GET" });
      }
      return json({
        deals: Object.values(DEALS).map((deal) => ({
          id: deal.id,
          amount: deal.amount,
          count: deal.count,
          note: dealNote(deal),
        })),
      });
    }

    if (url.pathname === "/api/checkout") {
      if (request.method === "POST") return startCheckout(request, env);
      return json({ message: "POST only." }, 405, { Allow: "POST" });
    }
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return json({ message: "No such route." }, 404);
    }

    let response = await env.ASSETS.fetch(request);
    let status = response.status;

    // Unknown extension-less paths get a real not-found page, with a 404
    // status. Hash routes never reach the server, and repo files with
    // extensions still 404 normally.
    if (response.status === 404 && request.method === "GET" && !HAS_EXTENSION.test(url.pathname)) {
      const notFound = await env.ASSETS.fetch(new URL("/404.html", url).toString());
      response = notFound.status === 200 ? notFound : await env.ASSETS.fetch(new URL("/", url).toString());
      status = 404;
    }

    if (response.status === 304) return response;

    const headers = new Headers(response.headers);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("Permissions-Policy", "interest-cohort=()");
    headers.set(
      "Cache-Control",
      status === 404
        ? "no-store"
        : isImmutableAsset(url.pathname)
          ? "public, max-age=86400"
          : "public, max-age=0, must-revalidate"
    );

    return new Response(response.body, {
      status,
      statusText: status === 404 ? "Not Found" : response.statusText,
      headers,
    });
  },
};
