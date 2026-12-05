"use strict";

/* =====================================================================
   DESK SHRINE — js/shop.js
   The quantity steppers, and the one call to the Worker that opens a
   Stripe Checkout session. Prices on the page are only a preview: the
   Worker owns the real numbers.
   ===================================================================== */

(() => {
  const MAX_QTY = 99;
  const money = (cents) => {
    const whole = Math.round(cents) / 100;
    const text = Number.isInteger(whole)
      ? whole.toLocaleString("en-US")
      : whole.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `$${text}`;
  };

  const deals = Array.from(document.querySelectorAll("[data-deal]"));
  const status = document.querySelector("[data-status]");

  const say = (text, state) => {
    if (!status) return;
    status.textContent = text;
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
  };

  // Stripe sends the buyer back here with ?order=paid or ?order=cancelled.
  const returned = new URLSearchParams(window.location.search).get("order");
  if (returned === "paid") {
    say("Paid — thank you. Check your email for the receipt; I'll follow up for the cards and the address.");
  } else if (returned === "cancelled") {
    say("Checkout cancelled. Nothing was charged.", "error");
  }

  deals.forEach((deal) => {
    const price = Number(deal.dataset.price) || 0;
    const unit = deal.dataset.unit || "item";
    const plural = deal.dataset.unitPlural || `${unit}s`;

    const qtyOut = deal.querySelector("[data-qty]");
    const totalOut = deal.querySelector("[data-total]");
    const buy = deal.querySelector("[data-buy]");
    const steps = Array.from(deal.querySelectorAll("[data-step]"));

    let qty = 1;

    const paint = () => {
      const total = price * qty;
      if (qtyOut) qtyOut.textContent = String(qty);
      if (totalOut) totalOut.textContent = money(total);
      if (buy) {
        buy.setAttribute(
          "aria-label",
          `Buy ${qty} ${qty === 1 ? unit : plural} for ${money(total)}`
        );
      }
      steps.forEach((btn) => {
        const step = Number(btn.dataset.step);
        btn.disabled = step < 0 ? qty <= 1 : qty >= MAX_QTY;
      });
    };

    steps.forEach((btn) => {
      btn.addEventListener("click", () => {
        const step = Number(btn.dataset.step);
        qty = Math.min(MAX_QTY, Math.max(1, qty + step));
        paint();
      });
    });

    buy?.addEventListener("click", async () => {
      const label = buy.dataset.label || buy.textContent;
      buy.disabled = true;
      buy.dataset.label = label;
      say("Opening checkout…");

      try {
        const response = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deal: deal.dataset.deal, quantity: qty }),
        });

        let data = {};
        try {
          data = await response.json();
        } catch {
          /* an empty or non-JSON body is handled by the message below */
        }

        if (response.ok && data.url) {
          say("Taking you to Stripe…");
          window.location.assign(data.url);
          return;
        }

        say(
          data.message || "The till did not answer. Try again in a moment.",
          "error"
        );
      } catch {
        say("Could not reach the till. Check your connection and try again.", "error");
      }

      buy.disabled = false;
    });

    paint();
  });
})();
