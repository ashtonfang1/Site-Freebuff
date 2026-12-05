# Desk Shrine

An animated wall of 24 fictional character cards on a dark stage. Even-indexed
cards drift up one column; odd-indexed cards drift down the other, and the loops
never stop on their own. Open a card for its story; flip it to see the back.
A small shop at `/shop` sells the cards as prints in one-time payments.

**Live:** <https://desk-shrine-q1ngy6.freebuff.site>

![Desk Shrine](public/assets/og-wall.jpg)

The whole site is plain HTML, CSS and JavaScript. No framework, no build step,
no dependencies, no accounts, no tracking of its own.

---

## What is in here

- **The wall.** Twenty-four big cards across three sets, looping in opposite
  directions from one data array. Cards keep moving; keyboard focus lays a
  column still so a focused card can be read, and reduced motion lays every
  card out flat.
- **The card.** A large front and back that flip with a button, the `F` key, or
  Enter/Space. Arrow keys browse to the next card; Escape returns to the wall.
- **The shop.** `/shop` offers three deals — one card, three cards, all 24 —
  each with a quantity stepper. The order is always a single Stripe Checkout
  payment, never a subscription, and the quantity can be changed again in the
  basket.
- **The type.** Newsreader (display), Familjen Grotesk (UI) and Fragment Mono
  (labels), self-hosted in `public/assets/fonts/` under the SIL Open Font
  License.

## Run it

No install. Serve the folder so the self-hosted fonts load:

```sh
cd public
python3 -m http.server 3000
# http://localhost:3000
```

Opening `public/index.html` straight off disk also works, though browsers block
webfonts on `file://`. The shop's checkout needs the Worker (below) — static
servers will answer `/api/checkout` with a 404.

## The shop

`public/shop.html` is a static page. The only server-side piece is
`POST /api/checkout` in `worker.js`, which validates the deal, clamps the
quantity to 1–99 and creates a Stripe Checkout Session in `mode=payment`.

Prices live in the `DEALS` map at the top of `worker.js` (in cents). The page
writes its totals from `GET /api/deals`, so what the shop shows and what
Stripe charges come from the same map; the `data-price` attributes in the
markup are only the fallback for a browser that cannot reach the Worker.

To take money, add the Stripe secret key to the hosting environment:

1. Stripe dashboard → **Developers → API keys** → copy the secret key
   (`sk_live_…` or `sk_test_…`).
2. Freebuff Sites → the project → **Secrets** → add `STRIPE_SECRET_KEY`.
3. Redeploy so the Worker picks it up.

Without that variable the route answers `503` and the shop says the till is not
open yet — it never fails silently. The key is only ever read inside the
Worker; nothing is written to the page or the repository.

## Make it yours

1. **Art.** Drop portrait images into `public/assets/cards/`. The frame crops
   to fit; set `focus` on a card (an `object-position` value such as
   `"50% 22%"`) when the crop lands badly on a face.
2. **Cards.** Edit `public/js/data.js`. Copy one card object, change its fields,
   delete the ones you do not want. The columns split by index — even cards
   drift up, odd cards drift down — so any number of cards works.
3. **Look.** `:root` in `public/css/style.css` holds the palette and the three
   font stacks. The wall is `public/css/wall.css`, the shop is
   `public/css/shop.css`, the about page is `public/css/about.css`.
4. **Words.** The home is deliberately just “Desk Shrine”, one line, and the
   wall. The project notes, fork instructions and GitHub link are on
   `public/about.html`; the shop is linked from the footer of the home and
   about pages.

### Card fields

| field       | required | what it does                                        |
| ----------- | -------- | --------------------------------------------------- |
| `id`        | yes      | slug, also the URL: `#/card/<id>`                   |
| `name`      | yes      | printed name on the card                            |
| `epithet`   | yes      | the line under the name                             |
| `set`       | yes      | must match an `id` in `sets`                        |
| `rarity`    | yes      | `uncommon` · `rare` · `holo` · `secret`             |
| `note`      | yes      | the story on the card page                          |
| `art`       | yes      | path to the image                                   |
| `alt`       | yes      | description of the art for screen readers           |
| `pwr`, `guard`, `cost` | no | numbers in the stat strip                   |
| `element`   | no       | shown on the card page                              |
| `print`     | no       | e.g. `EC-004 / 120`                                 |
| `artist`    | no       | printed in the card footer                          |
| `acquired`  | no       | free text, shown on the card page                   |
| `condition` | no       | free text, shown on the card page                   |
| `flavor`    | no       | one in-world line on the card page                  |
| `focus`     | no       | `object-position` for the crop, e.g. `"50% 20%"`    |

## License

MIT. See [LICENSE](LICENSE).
