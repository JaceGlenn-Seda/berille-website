// Cloudflare Worker entry: /api/* runs our server code, everything else is the built site.
import { onRequestPost as submitQuoteRequest } from "../server/submitQuoteRequest.js";
import { onRequestPost as submitIsbnRequest } from "../server/submitIsbnRequest.js";
import { onRequestPost as notifySubmission } from "../server/notifySubmission.js";
import { onRequestPost as subscribe } from "../server/subscribe.js";
import { onCheckoutInit as checkoutInit, onCheckoutVerify as checkoutVerify, onPaystackWebhook as paystackWebhook, onOrderStatus as orderStatus } from "../server/checkout.js";
import { onRequestPost as merchInterest } from "../server/merchInterest.js";
import { json } from "../server/common.js";

const routes = { submitQuoteRequest, submitIsbnRequest, notifySubmission, subscribe, checkoutInit, checkoutVerify, paystackWebhook, orderStatus, merchInterest };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      // Own routes only: built-in object names such as "constructor" must not match.
      const name = url.pathname.slice(5);
      const handler = Object.hasOwn(routes, name) ? routes[name] : null;
      if (!handler) return json({ error: "Not found" }, 404);
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
      try { return await handler({ request, env, ctx }); }
      catch (e) { console.error(`[api] ${url.pathname} failed:`, e?.message || e); return json({ error: "Something went wrong. Please try again." }, 500); }
    }
    return env.ASSETS.fetch(request);
  },
};
