/* Desk Shrine — Cloudflare Worker entrypoint.
   The site is static; this only adds a couple of headers and a friendly
   fallback for extension-less paths. It runs on Freebuff Sites, Wrangler,
   or anywhere with an ASSETS binding. No dependencies, no build step. */

// Images, fonts and the zip can live in the browser cache for a day. HTML,
// CSS and JS are unversioned in this template, so they must revalidate — a
// forker editing js/data.js should never see week-old files.
const ASSET_CACHE = /^\/assets\//;
const HAS_EXTENSION = /\.[a-z0-9]{2,8}$/i;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let response = await env.ASSETS.fetch(request);

    // Unknown extension-less paths go to the collection rather than a
    // bare 404. Hash routes never reach the server, so this is only a
    // courtesy for mistyped URLs.
    if (response.status === 404 && request.method === "GET" && !HAS_EXTENSION.test(url.pathname)) {
      response = await env.ASSETS.fetch(new URL("/", url).toString());
    }

    if (response.status === 304) return response;

    const headers = new Headers(response.headers);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("Permissions-Policy", "interest-cohort=()");
    headers.set(
      "Cache-Control",
      ASSET_CACHE.test(url.pathname) ? "public, max-age=86400" : "public, max-age=0, must-revalidate"
    );

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
