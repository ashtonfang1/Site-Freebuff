/* =====================================================================
   DESK SHRINE — the only file you really need to edit.
   ---------------------------------------------------------------------
   To make this yours:
     1. drop portrait art into assets/cards/
     2. copy one card object below and change its fields
     3. delete the cards you do not own

   Fields
     id        short slug, also the URL: #/card/<id>          (required)
     name      the name printed on the card                  (required)
     epithet   the line under the name                       (required)
     set       must match an id in `sets` below              (required)
     rarity    "uncommon" | "rare" | "holo" | "secret"        (required)
     element   small label in the card's stat strip           (optional)
     pwr/guard/cost   numbers in the stat strip               (optional)
     print     set code and number, e.g. "EC-004 / 120"       (optional)
     artist    printed in the card's footer                   (optional)
     acquired  free text, shown on the card page              (optional)
     condition free text, shown on the card page              (optional)
     note      WHY it is on your desk — the good part          (required)
     flavor    one in-world line                              (optional)
     art       path to the image                              (required)
     alt       description of the art for screen readers      (required)
     focus     object-position for the crop, e.g. "50% 20%"   (optional)
   ===================================================================== */

(() => {
  "use strict";

  const site = {
    name: "Desk Shrine",
    // Point this at your own fork when you publish.
    repo: "https://github.com/ashtonfang1/Site-Freebuff",
  };

  const sets = [
    {
      id: "ember",
      name: "Ember Court",
      mark: "spark", // spark | star | wave
      color: "#e8834f", // the dot on the filter chips
    },
    {
      id: "neon",
      name: "Neon Hours",
      mark: "star",
      color: "#ff77b7",
    },
    {
      id: "tide",
      name: "Tidebound",
      mark: "wave",
      color: "#7ad8cc",
    },
  ];

  const cards = [
    {
      id: "sera",
      name: "Sera",
      epithet: "Sera of the Ninth Ash",
      set: "ember",
      rarity: "rare",
      element: "Ember",
      pwr: 7,
      guard: 5,
      cost: 3,
      print: "EC-004 / 120",
      artist: "h. amari",
      acquired: "Trade — winter 2021",
      condition: "Near mint. One corner gone soft in a house move.",
      note: "I traded a sealed starter deck for her at a library meetup, which felt like a terrible deal at the time and has felt better every year since. She is the only card on the desk that has lived in three apartments. The scuff on the corner is from a box, not from a game.",
      flavor: "She held the line until the line was ash.",
      art: "assets/cards/01-sera.jpg",
      alt: "A young knight in scorched ivory armour and a burgundy cloak, holding a charred halberd in a burned cathedral.",
      focus: "50% 20%",
    },
    {
      id: "yuu",
      name: "Yuu",
      epithet: "Yuu, Mothwitch of Lantern Row",
      set: "ember",
      rarity: "secret",
      element: "Ember",
      pwr: 3,
      guard: 6,
      cost: 2,
      print: "EC-019 / 120",
      artist: "n. ogawa",
      acquired: "Pulled — spring 2022",
      condition: "One faint foil scratch from a month in a coat pocket.",
      note: "The one I would grab in a fire. Pulled from a single pack on a genuinely bad day, which is the whole reason she has the middle slot. The foil has a scratch from being carried around for a month and I refuse to fix it. Cards are objects; objects get carried.",
      flavor: "Every moth in the district knows her by name. None of them can spell it.",
      art: "assets/cards/02-yuu.jpg",
      alt: "A silver-haired witch in a wide plum hat holding a lantern full of glowing moths against a burgundy sky.",
      focus: "50% 26%",
    },
    {
      id: "bell",
      name: "The Hollow Bell",
      epithet: "Keeper of the Unrung Hour",
      set: "ember",
      rarity: "uncommon",
      element: "Ember",
      pwr: 2,
      guard: 8,
      cost: 1,
      print: "EC-032 / 120",
      artist: "k. sato",
      acquired: "Bulk box — summer 2023",
      condition: "Mint, and worth less than its sleeve.",
      note: "Everyone else skipped him in the bulk box because he is an uncommon. He has the most unsettling art in the set and he cost less than the sleeve I put him in. Desk rights are earned by looking at you, not by resale value.",
      flavor: "It rings once a year. Nobody has ever agreed on the day.",
      art: "assets/cards/03-bell.jpg",
      alt: "A faceless shrine spirit in ivory and plum robes, a tarnished bronze bell where its head should be.",
      focus: "50% 6%",
    },
    {
      id: "rinn",
      name: "Rinn",
      epithet: "Rinn at Neon Hour",
      set: "neon",
      rarity: "holo",
      element: "Signal",
      pwr: 5,
      guard: 3,
      cost: 4,
      print: "NH-002 / 120",
      artist: "v. luz",
      acquired: "Con exclusive — 2024",
      condition: "Mint. Never shuffled, only looked at.",
      note: "A con exclusive I queued ninety minutes for, in a hall with no air. The holo lines up with the ribbon on her jacket, which nobody at the print shop planned and everybody notices. She is the reason there is a blacklight torch in the desk drawer.",
      flavor: "Three encores, no voice left, one more song anyway.",
      art: "assets/cards/04-rinn.jpg",
      alt: "A silver-haired idol in a white jacket singing into a microphone, wrapped in magenta and cyan holographic ribbons.",
      focus: "50% 18%",
    },
    {
      id: "zero",
      name: "Zero",
      epithet: "Zero, Rain Courier",
      set: "neon",
      rarity: "rare",
      element: "Signal",
      pwr: 6,
      guard: 4,
      cost: 3,
      print: "NH-011 / 120",
      artist: "m. chen",
      acquired: "Local shop — 2023",
      condition: "Near mint. Spot gloss still catches the light.",
      note: "Bought because a friend said the helmet looked like my bike helmet. It does. He has stayed on the desk out of spite and slowly become one of my favourites: the rain in the art is printed in a spot gloss you only see at an angle. Hold him under the lamp and tilt him.",
      flavor: "Nothing in the bag is yours. Everything in the bag is on time.",
      art: "assets/cards/05-zero.jpg",
      alt: "A night courier in a black helmet with a cyan visor, standing under magenta neon in a rainy alley.",
      focus: "50% 20%",
    },
    {
      id: "kami",
      name: "The Aisle Kami",
      epithet: "Kami of the 24-Hour Aisle",
      set: "neon",
      rarity: "rare",
      element: "Signal",
      pwr: 1,
      guard: 7,
      cost: 2,
      print: "NH-027 / 120",
      artist: "y. hoshi",
      acquired: "Store promo — 2022",
      condition: "One soft corner. Warm.",
      note: "Not technically a character card. It is a promo from a convenience store collaboration, which is exactly why I love it. Fox ears, apron, steamed bun, fluorescent light at one in the morning. It makes the desk feel like somewhere you would stop on the way home.",
      flavor: "Everything is cheaper after midnight. Everything.",
      art: "assets/cards/06-kami.jpg",
      alt: "A fox-eared spirit in a white apron holding a steamed bun in a cyan-lit convenience store aisle.",
      focus: "50% 8%",
    },
    {
      id: "mio",
      name: "Mio",
      epithet: "Mio Keeps the Light",
      set: "tide",
      rarity: "rare",
      element: "Tide",
      pwr: 4,
      guard: 7,
      cost: 3,
      print: "TB-006 / 120",
      artist: "a. fenn",
      acquired: "Gift — 2023",
      condition: "Near mint. Rain print runs over the frame.",
      note: "Her art is the only one in the set printed over the frame, so she looks wet from every angle. My grandmother kept a lighthouse postcard on her fridge for thirty years. This is the upgraded version of that postcard, and it is not leaving.",
      flavor: "The lamp is for the boats. The coat is for the weather. The stubbornness is for her.",
      art: "assets/cards/07-mio.jpg",
      alt: "A lighthouse keeper in an oilskin coat holding a brass lantern in a storm, a lighthouse beam behind her.",
      focus: "50% 18%",
    },
    {
      id: "orin",
      name: "Orin",
      epithet: "Orin, Below the Shelf",
      set: "tide",
      rarity: "uncommon",
      element: "Tide",
      pwr: 5,
      guard: 5,
      cost: 2,
      print: "TB-014 / 120",
      artist: "j. vale",
      acquired: "Trade — 2024",
      condition: "Near mint. Glows in the dark, actually.",
      note: "An uncommon that goes for nothing and out-arts half of my rares. The bioluminescent dots are real foil, so if you turn the lamp off he keeps glowing for a moment. I do this more often than a grown adult should.",
      flavor: "There is a second lighthouse. It is upside down.",
      art: "assets/cards/08-orin.jpg",
      alt: "A deep-sea diver in a weathered brass suit with the visor lifted, surrounded by glowing blue specks.",
      focus: "50% 24%",
    },
    {
      id: "oracle",
      name: "The Oracle",
      epithet: "Oracle of Glass Eels",
      set: "tide",
      rarity: "holo",
      element: "Tide",
      pwr: 2,
      guard: 9,
      cost: 5,
      print: "TB-001 / 120",
      artist: "s. ishii",
      acquired: "Graded, then un-slabbed — 2024",
      condition: "Near mint. Freed from its plastic coffin.",
      note: "The only card I have ever bought graded, and then immediately took out of the slab, because what is the point of a card you cannot stand up. The veils are printed in a pearl finish that goes pink at the edges when the afternoon sun reaches the desk. Worth every penny of the plastic I threw away.",
      flavor: "Ask the eels. They were there before the question.",
      art: "assets/cards/09-oracle.jpg",
      alt: "An oracle in translucent sea-glass veils surrounded by glass eels swimming through a flooded temple.",
      focus: "50% 16%",
    },
  ];

  /* Cards standing on the desk on a first visit. Three, left to right. */
  const defaultDesk = ["sera", "yuu", "mio"];

  /* Handed to js/app.js. Loaded as a plain script so the site works when
     index.html is opened straight off disk — no server, no build step. */
  window.DESK_SHRINE = { site, sets, cards, defaultDesk };

})();
