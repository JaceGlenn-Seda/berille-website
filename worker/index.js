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
      const handler = routes[url.pathname.slice(5)];
      if (!handler) return json({ error: "Not found" }, 404);
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
      return handler({ request, env, ctx });
    }
    return env.ASSETS.fetch(request);
  },
};
