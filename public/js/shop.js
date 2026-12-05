"use strict";

/* =====================================================================
   DESK SHRINE — js/shop.js
   The quantity steppers, and the one call to the Worker that opens a
   Stripe Checkout session. The numbers printed in the HTML are a
   fallback: the Worker's deal list is fetched on load and wins, so the
   page can never advertise a price Stripe would not charge.
   ===================================================================== */

(() => {
  const MAX_QTY = 99;

  const money = (cents) => {
    const whole = Math.round(cents) / 100;
    return `$${whole.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  };

  const status = document.querySelector("[data-status]");
  const say = (text, state) => {
    if (!status) return;
    status.textContent = text;
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
  };

  // Stripe sends the buyer back here with ?order=paid or ?order=cancelled.
  const returned = new URLSearchParams(window.location.search).get("order");
  if (returned === "paid") say("Paid — thank you. The order is in.");
  else if (returned === "cancelled") say("Checkout cancelled. Nothing was charged.", "error");

  const views = Array.from(document.querySelectorAll("[data-deal]")).map((el) => {
    const priceOut = el.querySelector("[data-price-out]");
    const noteOut = el.querySelector("[data-note-out]");
    const qtyOut = el.querySelector("[data-qty]");
    const buy = el.querySelector("[data-buy]");
    const buyLabel = el.querySelector("[data-buy-label]");
    const steps = Array.from(el.querySelectorAll("[data-step]"));

    const state = { price: Number(el.dataset.price) || 0, qty: 1 };

    const paint = () => {
      const total = state.price * state.qty;
      if (qtyOut) qtyOut.textContent = String(state.qty);
      // The button's only text is its price, so its accessible name is
      // exactly what is on screen; the deal name rides along as a description.
      if (buyLabel) buyLabel.textContent = `Buy ${money(total)}`;
      steps.forEach((btn) => {
        const step = Number(btn.dataset.step);
        btn.disabled = step < 0 ? state.qty <= 1 : state.qty >= MAX_QTY;
      });
    };

    steps.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.qty = Math.min(MAX_QTY, Math.max(1, state.qty + Number(btn.dataset.step)));
        paint();
      });
    });

    buy?.addEventListener("click", async () => {
      buy.disabled = true;
      say("Opening checkout…");

      try {
        const response = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deal: el.dataset.deal, quantity: state.qty }),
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

        say(data.message || "The till did not answer. Try again in a moment.", "error");
      } catch {
        say("Could not reach the till. Check your connection and try again.", "error");
      }

      buy.disabled = false;
    });

    paint();

    return {
      el,
      setPrice(amount, note) {
        state.price = amount;
        if (priceOut) priceOut.textContent = money(amount);
        if (noteOut && note) noteOut.textContent = note;
        paint();
      },
    };
  });

  // The Worker owns the prices. If this fails (a plain static server, an
  // offline moment), the page keeps the numbers printed in the HTML.
  (async () => {
    try {
      const response = await fetch("/api/deals", { headers: { Accept: "application/json" } });
      if (!response.ok) return;
      const data = await response.json();

      for (const deal of data.deals || []) {
        const view = views.find((candidate) => candidate.el.dataset.deal === deal.id);
        if (view && Number.isFinite(deal.amount)) view.setPrice(deal.amount, deal.note);
      }
    } catch {
      /* the printed numbers stand */
    }
  })();
})();
