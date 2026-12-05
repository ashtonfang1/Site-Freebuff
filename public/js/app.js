"use strict";

/* =====================================================================
   DESK SHRINE — js/app.js
   The wall, the card view, the flip. No build step and no dependencies.
   The data lives in js/data.js, which loads first and exposes
   window.DESK_SHRINE.
   ===================================================================== */

(() => {
  if (!window.DESK_SHRINE) {
    console.error("Desk Shrine: js/data.js must load before js/app.js.");
    return;
  }

  const { site, sets, cards } = window.DESK_SHRINE;

  /* ------------------------------------------------------------ helpers */
  const $ = (sel, root = document) => root.querySelector(sel);
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");
  const REDUCED = REDUCED_MOTION.matches;

  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
  const pad = (n) => String(n).padStart(2, "0");

  const RARITY = {
    uncommon: { label: "Uncommon", pips: 1 },
    rare: { label: "Rare", pips: 2 },
    holo: { label: "Holo", pips: 3 },
    secret: { label: "Secret", pips: 4 },
  };

  const MARKS = {
    spark:
      '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 0 7.15 4.85 12 6 7.15 7.15 6 12 4.85 7.15 0 6 4.85 4.85Z" fill="currentColor"/></svg>',
    star:
      '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 0 7.1 4.9 12 6 7.1 7.1 6 12 4.9 7.1 0 6 4.9 4.9Z" fill="currentColor"/><circle cx="6" cy="6" r="1.6" fill="none" stroke="currentColor" stroke-width=".9"/></svg>',
    wave:
      '<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5.1" fill="none" stroke="currentColor" stroke-width="1"/><path d="M1.7 6.6c1.2-1.7 2.5-1.7 3.7 0s2.5 1.7 3.7 0M1.9 8.8c1.1-1.4 2.3-1.4 3.4 0s2.3 1.4 3.4 0" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/></svg>',
  };

  const cardById = (id) => cards.find((c) => c.id === id);
  const setById = (id) => sets.find((s) => s.id === id) || sets[0];
  const markOf = (id) => MARKS[setById(id).mark] || MARKS.spark;

  const baseTitle = document.title;

  /* -------------------------------------------------------- card markup */
  function cardHTML(card, opts = {}) {
    const set = setById(card.set);
    const rar = RARITY[card.rarity] || RARITY.rare;
    const pips = "◆".repeat(rar.pips);

    const numbers = [
      ["PWR", card.pwr],
      ["GRD", card.guard],
      ["CST", card.cost],
    ]
      .filter(([, value]) => Number.isFinite(value))
      .map(([label, value]) => `<span><i>${label}</i><b>${value}</b></span>`)
      .join("");

    const hit = opts.link
      ? `<a class="tcard__hit" href="#/card/${card.id}"${
          opts.clone ? ' tabindex="-1"' : ""
        } aria-label="Open ${esc(card.name)}"></a>`
      : "";

    return `
    <article class="tcard" data-id="${card.id}" data-set="${card.set}" data-rarity="${card.rarity}"${
      opts.tilt ? ' data-tilt="1"' : ""
    }>
      <div class="tcard__in">
        <div class="tcard__head">
          <h3 class="tcard__name">${esc(card.name)}</h3>
          <span class="tcard__sigil" aria-hidden="true">${markOf(card.set)}</span>
        </div>
        <p class="tcard__epithet">${esc(card.epithet)}</p>
        <div class="tcard__art">
          <img src="${esc(card.art)}" alt="${esc(card.alt)}" loading="lazy" decoding="async" style="object-position:${esc(card.focus || "50% 30%")}">
          <span class="tcard__foil" aria-hidden="true"></span>
          <span class="tcard__sheen" aria-hidden="true"></span>
          <span class="tcard__rar"><i>${pips}</i>${rar.label}</span>
        </div>
        <div class="tcard__strip">${numbers}</div>
        <div class="tcard__foot">
          <span class="tcard__no">${markOf(card.set)}${esc(card.print || set.name)}</span>
          <span class="tcard__artist">${esc(card.artist || "")}</span>
        </div>
      </div>
      ${hit}
    </article>`;
  }

  function cardBackHTML(card) {
    const set = setById(card.set);
    return `
    <div class="tcardb" data-set="${card.set}">
      <div class="tcardb__in">
        <svg class="tcardb__sig" viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="backArc" d="M100,100 m-71,0 a71,71 0 1,1 142,0 a71,71 0 1,1 -142,0"></path></defs>
          <g fill="none" stroke="currentColor" stroke-width="1">
            <circle cx="100" cy="100" r="86" opacity=".4"></circle>
            <circle cx="100" cy="100" r="76" opacity=".85"></circle>
            <circle cx="100" cy="100" r="57" stroke-dasharray="1.5 5" opacity=".7"></circle>
            <rect x="74" y="74" width="52" height="52" opacity=".65"></rect>
            <rect x="74" y="74" width="52" height="52" transform="rotate(45 100 100)" opacity=".65"></rect>
            <circle cx="100" cy="100" r="19" opacity=".9"></circle>
          </g>
          <path d="M100 79 L111 100 L100 121 L89 100 Z" fill="currentColor"></path>
          <text fill="currentColor" font-size="9" letter-spacing="4.2" opacity=".6">
            <textPath href="#backArc" startOffset="1%">DESK SHRINE · A SMALL SHRINE FOR BIG CARDS ·</textPath>
          </text>
        </svg>
        <p class="tcardb__word">Desk Shrine</p>
        <p class="tcardb__line">Keep dry · keep close</p>
      </div>
      <div class="tcardb__foot"><span>${esc(card.print || set.name)}</span><span>${esc(set.name)}</span></div>
    </div>`;
  }

  /* ----------------------------------------------------------- the wall */
  const WALL_TILT = ["-1deg", "0.9deg", "-0.35deg"];

  function wallItem(card, clone, i) {
    return `<div class="wall__item" style="--rot:${WALL_TILT[i % WALL_TILT.length]}"${
      clone ? ' aria-hidden="true"' : ""
    }>${cardHTML(card, { link: true, tilt: true, clone })}</div>`;
  }

  function renderWall() {
    // Even indices drift up, odd indices drift down. Each track is rendered
    // twice so the loop can travel exactly half its height and restart with
    // no seam; the second copy is hidden from assistive tech and tab order.
    // Start the two loops at different points so the first screen already
    // shows cards from across the collection, not the same opening pair.
    const columns = [
      { target: "#wallUp", list: cards.filter((_, i) => i % 2 === 0), phase: 0.31 },
      { target: "#wallDown", list: cards.filter((_, i) => i % 2 === 1), phase: 0.52 },
    ];

    columns.forEach(({ target, list, phase }) => {
      const el = $(target);
      if (!el || !list.length) return;
      const dur = list.length * 12;
      const delay = -(dur * phase).toFixed(1);
      el.innerHTML = `<div class="wall__track" data-delay="${delay}s" style="--dur:${dur}s;animation-delay:${delay}s">${list
        .map((card, i) => wallItem(card, false, i))
        .join("")}${list.map((card, i) => wallItem(card, true, i)).join("")}</div>`;
    });
  }

  /* ----------------------------------------------------------- the view */
  function viewHTML(card) {
    const set = setById(card.set);
    const rar = RARITY[card.rarity] || RARITY.rare;
    const index = cards.indexOf(card);
    const prev = cards[(index - 1 + cards.length) % cards.length];
    const next = cards[(index + 1) % cards.length];

    const stats = [
      ["PWR", card.pwr],
      ["GRD", card.guard],
      ["CST", card.cost],
      ["Element", card.element],
    ].filter(([, value]) => value !== undefined && value !== null && value !== "");

    const meta = [
      ["Set", set.name],
      ["Rarity", rar.label],
      ["Artist", card.artist],
      ["Print", card.print],
      ["Acquired", card.acquired],
      ["Condition", card.condition],
    ].filter(([, value]) => value);

    return `
    <div class="shell view__shell">
      <div class="view__top">
        <a class="back" href="#top">
          <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M11.5 7h-9M6 3.5 2.5 7 6 10.5"/></svg>
          The wall
        </a>
        <span class="view__pos">${pad(index + 1)} / ${pad(cards.length)}</span>
      </div>

      <div class="view__grid">
        <div class="view__stage">
          <div class="flip__bar">
            <span class="flip__hint">F to flip · ← → to browse</span>
            <button class="flip__btn" id="flipBtn" type="button" data-flip>
              <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7a5 5 0 0 1 8.6-3.5M12 7a5 5 0 0 1-8.6 3.5"/><path d="M10.6 1.4v2.2H8.4M3.4 12.6v-2.2h2.2"/></svg>
              <span>Show back</span>
            </button>
          </div>
          <div class="view__card">
            <div class="flip" id="flip" role="button" tabindex="0" aria-pressed="false" aria-label="Flip the card over">
              <div class="flip__face">${cardHTML(card)}</div>
              <div class="flip__face flip__face--back" aria-hidden="true">${cardBackHTML(card)}</div>
            </div>
            <div class="measure" aria-hidden="true">
              <span class="measure__v"><span>210 mm</span></span>
              <span class="measure__h"><span>148 mm</span></span>
            </div>
          </div>
        </div>

        <div class="view__info">
          <p class="eyebrow"><span class="mark">${markOf(card.set)}</span>${esc(set.name)} · ${rar.label}</p>
          <h1 id="cardTitle" tabindex="-1">${esc(card.name)}</h1>
          <p class="view__epithet">${esc(card.epithet)}</p>

          <dl class="stats">
            ${stats
              .map(
                ([label, value]) =>
                  `<div><dt>${label}</dt><dd class="${typeof value === "string" ? "is-text" : ""}">${esc(value)}</dd></div>`
              )
              .join("")}
          </dl>

          <div class="view__note">
            <h2>Why it is on the desk</h2>
            <p>${esc(card.note)}</p>
          </div>

          ${card.flavor ? `<p class="view__flavor">${esc(card.flavor)}</p>` : ""}

          <dl class="meta">
            ${meta.map(([label, value]) => `<dt>${label}</dt><dd>${esc(value)}</dd>`).join("")}
          </dl>

          <nav class="pager" aria-label="Browse cards">
            <a class="pager__prev" href="#/card/${prev.id}">
              <span>← Previous</span><b>${esc(prev.name)}</b>
            </a>
            <a class="pager__next" href="#/card/${next.id}">
              <span>Next →</span><b>${esc(next.name)}</b>
            </a>
          </nav>
        </div>
      </div>
    </div>`;
  }

  function openCard(card) {
    const view = $("#view");
    if (!view) return;
    view.innerHTML = viewHTML(card);
    view.hidden = false;
    document.body.dataset.view = "card";
    document.title = `${card.name} — ${site.name}`;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const title = $("#cardTitle");
    if (title) title.focus({ preventScroll: true });
  }

  function closeCard() {
    const view = $("#view");
    if (!view) return;
    view.hidden = true;
    view.innerHTML = "";
    document.body.dataset.view = "home";
    document.title = baseTitle;

    if (location.hash === "#top" || location.hash === "") {
      window.scrollTo({ top: 0, left: 0, behavior: REDUCED ? "auto" : "smooth" });
    }
  }

  function routedCard() {
    const match = location.hash.match(/^#\/card\/([A-Za-z0-9_-]+)/);
    return match ? cardById(match[1]) : null;
  }

  function route() {
    const card = routedCard();
    if (card) openCard(card);
    else closeCard();
  }

  function toggleFlip() {
    const flip = $("#flip");
    if (!flip) return;

    const on = flip.classList.toggle("is-flipped");
    flip.setAttribute("aria-pressed", String(on));

    const front = flip.firstElementChild;
    const back = flip.querySelector(".flip__face--back");
    if (front) {
      if (on) front.setAttribute("aria-hidden", "true");
      else front.removeAttribute("aria-hidden");
    }
    if (back) back.setAttribute("aria-hidden", String(!on));

    const btn = $("#flipBtn");
    if (btn) {
      const label = btn.querySelector("span");
      if (label) label.textContent = on ? "Show front" : "Show back";
    }
  }

  /* ----------------------------------------------------------- behaviour */
  function wireTilt(scope) {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    scope.querySelectorAll(".tcard[data-tilt]").forEach((card) => {
      if (card.dataset.wired) return;
      card.dataset.wired = "1";

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        card.style.setProperty("--ry", `${((px - 0.5) * 7).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${((0.5 - py) * 5).toFixed(2)}deg`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "50%");
      });
    });
  }

  function init() {
    renderWall();
    wireTilt(document);

    const stage = $("#wall");
    const wallToggle = $("#wallToggle");
    if (stage && wallToggle) {
      wallToggle.addEventListener("click", () => {
        const paused = stage.dataset.paused !== "true";
        stage.dataset.paused = String(paused);
        wallToggle.setAttribute("aria-pressed", String(paused));
        const label = wallToggle.querySelector("span");
        if (label) label.textContent = paused ? "Play the wall" : "Pause the wall";
      });
    }

    // Keyboard focus: a card inside a moving track can be far outside the
    // clipped column, and scrolling cannot reach a transform. While a card
    // has focus, lay that track still with the focused card at the top of
    // the column; when focus leaves, hand the track back to its loop.
    document.querySelectorAll(".stage__col").forEach((col) => {
      const track = col.querySelector(".wall__track");
      col.addEventListener("focusin", (event) => {
        const link = event.target.closest?.(".tcard__hit");
        const item = link?.closest(".wall__item");
        if (!item || !track || !link.matches(":focus-visible") || REDUCED_MOTION.matches) return;
        col.dataset.focusMode = "1";
        const shift = 70 - item.offsetTop;
        col.scrollTop = 0;
        track.style.animation = "none";
        track.style.transform = `translate3d(0, ${shift}px, 0)`;
      });
      col.addEventListener("focusout", (event) => {
        if (col.contains(event.relatedTarget) || col.dataset.focusMode !== "1") return;
        delete col.dataset.focusMode;
        col.scrollTop = 0;
        if (!track) return;
        track.style.animation = "";
        if (track.dataset.delay) track.style.animationDelay = track.dataset.delay;
        track.style.transform = "";
      });
    });

    REDUCED_MOTION.addEventListener?.("change", (event) => {
      if (!event.matches) return;
      document.querySelectorAll(".stage__col").forEach((col) => {
        if (col.dataset.focusMode !== "1") return;
        delete col.dataset.focusMode;
        col.scrollTop = 0;
        const track = col.querySelector(".wall__track");
        if (track) {
          track.style.animation = "";
          if (track.dataset.delay) track.style.animationDelay = track.dataset.delay;
          track.style.transform = "";
        }
      });
    });

    document.addEventListener("click", (event) => {
      const top = event.target.closest("[data-top]");
      if (top && document.body.dataset.view === "card") {
        event.preventDefault();
        window.scrollTo({ top: 0, left: 0, behavior: REDUCED ? "auto" : "smooth" });
        return;
      }

      if (event.target.closest("[data-flip]")) {
        toggleFlip();
        return;
      }

      const flip = event.target.closest("#flip");
      if (flip && !event.target.closest("a, button")) toggleFlip();
    });

    document.addEventListener("keydown", (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (
        (event.key === "Enter" || event.key === " ") &&
        document.body.dataset.view === "card" &&
        event.target.closest?.("#flip")
      ) {
        event.preventDefault();
        toggleFlip();
        return;
      }

      if (event.key === "Escape") {
        if (document.body.dataset.view === "card") location.hash = "#top";
        return;
      }

      if (document.body.dataset.view !== "card") return;
      const card = routedCard();
      if (!card) return;
      if (event.target.closest?.("input, textarea, select")) return;

      if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        toggleFlip();
      } else if (event.key === "ArrowRight") {
        const idx = cards.indexOf(card);
        location.hash = `#/card/${cards[(idx + 1) % cards.length].id}`;
      } else if (event.key === "ArrowLeft") {
        const idx = cards.indexOf(card);
        location.hash = `#/card/${cards[(idx - 1 + cards.length) % cards.length].id}`;
      }
    });

    window.addEventListener("hashchange", route);
    route();
  }

  init();
})();
