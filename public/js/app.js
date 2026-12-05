"use strict";

/* =====================================================================
   DESK SHRINE — js/app.js
   No dependencies, no build step. The data lives in js/data.js, which
   loads first and exposes window.DESK_SHRINE.
   ===================================================================== */

(() => {
  if (!window.DESK_SHRINE) {
    console.error("Desk Shrine: js/data.js must load before js/app.js.");
    return;
  }

  const { site, sets, cards, defaultDesk } = window.DESK_SHRINE;

  /* ------------------------------------------------------------ helpers */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  const STAND_ICON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 9.2V3.4"/><path d="M3.4 5.8 6 3.2l2.6 2.6"/><path d="M3 10.6h6"/></svg>';
  const CHECK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 6.4 5 8.8 9.5 3.3"/></svg>';

  const cardById = (id) => cards.find((c) => c.id === id);
  const setById = (id) => sets.find((s) => s.id === id) || sets[0];
  const markOf = (id) => MARKS[setById(id).mark] || MARKS.spark;

  /* --------------------------------------------------------- desk state */
  const DESK_KEY = "deskshrine.desk.v1";
  const MAX_DESK = 3;

  function readDesk() {
    try {
      const raw = localStorage.getItem(DESK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((id) => typeof id === "string" && cardById(id)).slice(0, MAX_DESK);
        }
      }
    } catch (err) {
      /* private mode, corrupted storage, first visit: fall through */
    }
    return defaultDesk.filter((id) => cardById(id)).slice(0, MAX_DESK);
  }

  let desk = readDesk();

  function saveDesk() {
    try {
      localStorage.setItem(DESK_KEY, JSON.stringify(desk));
    } catch (err) {
      /* storage can be unavailable; the desk still works for this visit */
    }
  }

  /* -------------------------------------------------------- card markup */
  function cardHTML(card, opts = {}) {
    const set = setById(card.set);
    const rar = RARITY[card.rarity] || RARITY.rare;
    const onDesk = desk.includes(card.id);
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
    ? `<a class="tcard__hit" href="#/card/${card.id}" aria-label="Open the ${esc(card.name)} card"></a>`
    : "";

  const standButton = opts.stand
    ? `<button class="tcard__stand" type="button" data-stand="${card.id}" data-on="${onDesk}" title="${
        onDesk ? "Take off the desk" : "Stand on the desk"
      }" aria-label="${
        onDesk ? `Take ${esc(card.name)} off the desk` : `Stand ${esc(card.name)} on the desk`
      }">${onDesk ? CHECK : STAND_ICON}</button>`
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
          <img src="${esc(card.art)}" alt="${esc(card.alt)}" loading="${opts.eager ? "eager" : "lazy"}" decoding="async" style="object-position:${esc(card.focus || "50% 30%")}">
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
      ${hit}${standButton}
    </article>`;
  }

  /* ------------------------------------------------------------- the desk */
  function renderDesk() {
    const stage = $("#deskStage");
    if (!stage) return;

    let html = "";
    for (let i = 0; i < MAX_DESK; i += 1) {
      const card = desk[i] ? cardById(desk[i]) : null;
      if (card) {
        html += `
        <div class="desk-slot desk-slot--${i + 1}">
          <a class="desk-slot__link" href="#/card/${card.id}" aria-label="${esc(card.name)} — open the card">
            ${cardHTML(card, { eager: true })}
          </a>
          <span class="desk-stand" aria-hidden="true"></span>
        </div>`;
      } else {
        html += `
        <div class="desk-slot desk-slot--${i + 1}">
          <button class="dslot--empty" type="button" data-pick="${i}" aria-label="Empty spot on the desk. Pick a card from the collection.">
            <span aria-hidden="true">+</span><span>stand<br>a card</span>
          </button>
        </div>`;
      }
    }
    stage.innerHTML = html;
  }

  function renderDeskBar() {
    const count = $("#deskCount");
    if (count) count.textContent = `${desk.length}/${MAX_DESK}`;

    const chips = $("#deskChips");
    if (chips) {
      chips.innerHTML = desk.length
        ? desk
            .map((id) => {
              const card = cardById(id);
              const set = setById(card.set);
              return `<button class="deskchip" type="button" data-card="${card.id}" style="--c:${set.color}" title="Open ${esc(
                card.name
              )}"><i aria-hidden="true"></i>${esc(card.name)}</button>`;
            })
            .join("")
        : '<span class="desk-empty">Nothing standing — pick a card</span>';
    }

    const clear = $("#clearBtn");
    if (clear) clear.disabled = desk.length === 0;
  }

  function syncDesk() {
    renderDesk();
    renderDeskBar();
  }

  function syncStandButtons(id) {
    const card = cardById(id);
    if (!card) return;
    const on = desk.includes(id);
    $$(`[data-stand="${id}"]`).forEach((btn) => {
      if (btn.classList.contains("tcard__stand")) {
        btn.dataset.on = String(on);
        btn.innerHTML = on ? CHECK : STAND_ICON;
        btn.title = on ? "Take off the desk" : "Stand on the desk";
        btn.setAttribute("aria-label", on ? `Take ${card.name} off the desk` : `Stand ${card.name} on the desk`);
      } else {
        btn.textContent = on ? "Take off the desk" : "Stand on the desk";
        btn.setAttribute("aria-pressed", String(on));
      }
    });
  }

  function toggleStand(id) {
    const card = cardById(id);
    if (!card) return;
    const at = desk.indexOf(id);
    let displaced = null;

    if (at > -1) {
      desk.splice(at, 1);
      toast(`${card.name} steps off the desk`);
    } else if (desk.length >= MAX_DESK) {
      displaced = desk[0];
      const gone = cardById(displaced);
      desk[0] = id;
      toast(`${card.name} takes ${gone ? gone.name : "a card"}'s spot`);
    } else {
      desk.push(id);
      toast(`${card.name} is on the desk`);
    }

    saveDesk();
    syncDesk();
    // Refresh every card's corner button, including the one that just moved
    // and the one it displaced.
    cards.forEach((c) => syncStandButtons(c.id));
  }

  function shuffleDesk() {
    if (!cards.length) return;
    if (cards.length <= MAX_DESK) {
      desk = cards.map((c) => c.id);
      saveDesk();
      syncDesk();
      dealStands();
      toast("Every card is on the desk");
      return;
    }
    const pool = cards.map((c) => c.id);
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    let next = pool.slice(0, MAX_DESK);
    if (next.join("|") === desk.join("|")) next = [next[1] || next[0], next[2] || next[0], next[0]].slice(0, MAX_DESK);
    desk = next;
    saveDesk();
    syncDesk();
    desk.forEach((id) => syncStandButtons(id));
    dealStands();
    toast("Fresh shift on the desk");
  }

  function dealStands() {
    if (REDUCED || typeof document.body.animate !== "function") return;
    $$("#deskStage .desk-slot").forEach((slot, i) => {
      slot.animate(
        [
          { opacity: 0, transform: "translateY(14px) rotate(var(--rot, 0deg))" },
          { opacity: 1, transform: "translateY(var(--dy, 0%)) rotate(var(--rot, 0deg))" },
        ],
        { duration: 440, delay: i * 70, easing: "cubic-bezier(.2,.7,.2,1)" }
      );
    });
  }

  function clearDesk() {
    if (!desk.length) return;
    desk = [];
    saveDesk();
    syncDesk();
    cards.forEach((c) => syncStandButtons(c.id));
    toast("Desk cleared");
  }

  /* ---------------------------------------------------------- collection */
  const state = { set: "all", foil: false, query: "" };

  function matches(card) {
    if (state.set !== "all" && card.set !== state.set) return false;
    if (state.foil && !["holo", "secret"].includes(card.rarity)) return false;
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const set = setById(card.set);
    const haystack = [card.name, card.epithet, set.name, card.element, card.artist, card.print, RARITY[card.rarity]?.label]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  }

  function renderGrid() {
    const grid = $("#grid");
    if (!grid) return;
    const list = cards.filter(matches);

    grid.innerHTML = list.map((card) => cardHTML(card, { link: true, stand: true, tilt: true })).join("");

    const empty = $("#empty");
    const hint = $("#hint");
    if (empty) {
      empty.hidden = list.length > 0;
      empty.innerHTML = `No card here matches “${esc(state.query.trim() || "that")}”.<br><button type="button" data-reset>Clear the filters</button>`;
    }
    if (hint) {
      hint.hidden = list.length === 0;
      hint.textContent = `Showing ${pad(list.length)} of ${pad(cards.length)} · open a card for the story · ＋ stands it on the desk`;
    }

    $$("#setChips .chip").forEach((btn) => {
      const on = btn.dataset.set === state.set;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", String(on));
    });

    const foil = $("#foilBtn");
    if (foil) foil.setAttribute("aria-pressed", String(state.foil));

    wireTilt(grid);
  }

  function renderSetChips() {
    const holder = $("#setChips");
    if (!holder) return;
    const all = `<button class="chip is-on" type="button" data-set="all" aria-pressed="true">All <b>${pad(cards.length)}</b></button>`;
    const rest = sets
      .map((set) => {
        const n = cards.filter((c) => c.set === set.id).length;
        return `<button class="chip" type="button" data-set="${set.id}" aria-pressed="false"><i style="--c:${set.color}" aria-hidden="true"></i>${esc(
          set.name
        )} <b>${pad(n)}</b></button>`;
      })
      .join("");
    holder.innerHTML = all + rest;
  }

  function resetFilters() {
    state.set = "all";
    state.foil = false;
    state.query = "";
    const q = $("#q");
    if (q) q.value = "";
    renderGrid();
  }

  /* --------------------------------------------------------------- view */
  let currentCard = null;
  let baseTitle = document.title;

  function viewHTML(card) {
    const set = setById(card.set);
    const rar = RARITY[card.rarity] || RARITY.rare;
    const index = cards.indexOf(card);
    const prev = cards[(index - 1 + cards.length) % cards.length];
    const next = cards[(index + 1) % cards.length];
    const onDesk = desk.includes(card.id);

    const stats = [
      ["Power", card.pwr],
      ["Guard", card.guard],
      ["Cost", card.cost],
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
        <a class="back" href="#collection">
          <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M11.5 7h-9M6 3.5 2.5 7 6 10.5"/></svg>
          All cards
        </a>
        <span class="view__pos">${pad(index + 1)} / ${pad(cards.length)}</span>
      </div>

      <div class="view__grid" style="--c:${set.color}">
        <div class="view__stage">
          <div class="view__card">
            <div class="flip" id="flip" role="button" tabindex="0" aria-pressed="false" aria-label="Flip the card over">
              <div class="flip__face">${cardHTML(card, { eager: true })}</div>
              <div class="flip__face flip__face--back" aria-hidden="true">${cardBackHTML(card)}</div>
            </div>
            <div class="measure" aria-hidden="true">
              <span class="measure__v"><span>210 mm</span></span>
              <span class="measure__h"><span>148 mm</span></span>
            </div>
          </div>
          <div class="flip__bar">
            <span class="flip__hint">F to flip · ← → to browse</span>
            <button class="flip__btn" id="flipBtn" type="button" data-flip aria-pressed="false">
              <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7a5 5 0 0 1 8.6-3.5M12 7a5 5 0 0 1-8.6 3.5"/><path d="M10.6 1.4v2.2H8.4M3.4 12.6v-2.2h2.2"/></svg>
              <span>Show back</span>
            </button>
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

          <div class="view__actions">
            <button class="btn view__stand" type="button" data-stand="${card.id}" aria-pressed="${onDesk}">
              ${onDesk ? "Take off the desk" : "Stand on the desk"}
            </button>
            <button class="btn btn--ghost" type="button" data-flip>Flip the card</button>
          </div>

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

  function openCard(card) {
    const view = $("#view");
    if (!view) return;
    currentCard = card;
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
    currentCard = null;
    view.hidden = true;
    view.innerHTML = "";
    document.body.dataset.view = "home";
    document.title = baseTitle;

    const target = location.hash.replace(/^#/, "");
    const el = target ? document.getElementById(target) : null;
    if (el) {
      window.requestAnimationFrame(() => el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }));
    }
  }

  function route() {
    const match = location.hash.match(/^#\/card\/([A-Za-z0-9_-]+)/);
    const card = match ? cardById(match[1]) : null;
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
      btn.setAttribute("aria-pressed", String(on));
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
        card.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "50%");
      });
    });
  }

  let toastTimer = 0;
  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-on");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove("is-on"), 2600);
  }

  function setupReveal() {
    const els = $$(".sec-head, .toolbar, .grid, .steps li, .code, .facts, .fork__cta");
    if (!els.length) return;
    els.forEach((el, i) => {
      el.dataset.reveal = "";
      el.style.setProperty("--d", `${(i % 5) * 0.06}s`);
    });
    document.documentElement.classList.add("js");

    if (!("IntersectionObserver" in window) || REDUCED) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    els.forEach((el) => io.observe(el));
  }

  function scrollToCollection() {
    if (document.body.dataset.view === "card") {
      location.hash = "#collection";
      return;
    }
    const el = $("#collection");
    if (el) el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
  }

  function isTyping(el) {
    return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
  }

  /* --------------------------------------------------------------- wiring */
  function init() {
    const total = $("#totalCount");
    if (total) total.textContent = pad(cards.length);

    const factCards = $("#factCards");
    if (factCards) factCards.textContent = pad(cards.length);
    const factSets = $("#factSets");
    if (factSets) factSets.textContent = pad(sets.length);

          $$("#repoLink, #forkBtn").forEach((a) => {
        if (site.repo) a.href = site.repo;
        else a.hidden = true;
      });

    renderSetChips();
    syncDesk();
    renderGrid();
    setupReveal();

    $("#setChips")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-set]");
      if (!btn) return;
      state.set = btn.dataset.set;
      renderGrid();
    });

    $("#foilBtn")?.addEventListener("click", () => {
      state.foil = !state.foil;
      renderGrid();
    });

    $("#q")?.addEventListener("input", (event) => {
      state.query = event.target.value;
      renderGrid();
    });

    $("#empty")?.addEventListener("click", (event) => {
      if (event.target.closest("[data-reset]")) resetFilters();
    });

    $("#shuffleBtn")?.addEventListener("click", shuffleDesk);
    $("#clearBtn")?.addEventListener("click", clearDesk);

    $("#deskChips")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-card]");
      if (btn) location.hash = `#/card/${btn.dataset.card}`;
    });

    $("#copyBtn")?.addEventListener("click", async () => {
      const sample = $("#codeSample");
      const btn = $("#copyBtn");
      if (!sample || !btn) return;
      const text = sample.innerText;
      try {
        await navigator.clipboard.writeText(text);
      } catch (err) {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
        } catch (err2) {
          /* nothing more we can do */
        }
        area.remove();
      }
      btn.textContent = "Copied";
      btn.classList.add("is-done");
      window.setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("is-done");
      }, 1700);
    });

    document.addEventListener("click", (event) => {
      const stand = event.target.closest("[data-stand]");
      if (stand) {
        event.preventDefault();
        toggleStand(stand.dataset.stand);
        return;
      }

      const pick = event.target.closest("[data-pick]");
      if (pick) {
        toast("Pick a card to stand it up");
        scrollToCollection();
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

      // The card itself is a toggle, so it has to answer Enter and Space.
      if (
        (event.key === "Enter" || event.key === " ") &&
        document.body.dataset.view === "card" &&
        event.target.closest?.("#flip")
      ) {
        event.preventDefault();
        toggleFlip();
        return;
      }

      if (event.key === "/" && !isTyping(event.target)) {
        event.preventDefault();
        if (document.body.dataset.view === "card") {
          location.hash = "#collection";
          window.setTimeout(() => $("#q")?.focus({ preventScroll: true }), 450);
        } else {
          $("#q")?.focus();
        }
        return;
      }

      if (event.key === "Escape") {
        if (event.target === $("#q") && state.query) {
          state.query = "";
          $("#q").value = "";
          renderGrid();
        } else if (document.body.dataset.view === "card") {
          location.hash = "#collection";
        }
        return;
      }

      if (isTyping(event.target) || document.body.dataset.view !== "card" || !currentCard) return;

      if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        toggleFlip();
      } else if (event.key === "ArrowRight") {
        const idx = cards.indexOf(currentCard);
        location.hash = `#/card/${cards[(idx + 1) % cards.length].id}`;
      } else if (event.key === "ArrowLeft") {
        const idx = cards.indexOf(currentCard);
        location.hash = `#/card/${cards[(idx - 1 + cards.length) % cards.length].id}`;
      }
    });

    window.addEventListener("hashchange", route);
    route();
  }

  init();

})();
