# Desk Shrine

Nine original character cards on a dark wall, drifting in two columns — one up,
one down. Hover a column to hold it still, open a card for its story, flip it
over to see the back.

**Live:** <https://desk-shrine-q1ngy6.freebuff.site>

![Desk Shrine](public/assets/og-wall.jpg)

The whole site is plain HTML, CSS and JavaScript. No framework, no build step,
no dependencies, no accounts, no tracking of its own.

---

## What is in here

- **The wall.** Nine big cards in two columns that loop in opposite directions.
  The columns pause under the pointer and while a card has keyboard focus.
- **The card.** A large front and back that flip with a button, the `F` key, or
  Enter/Space. Arrow keys browse to the next card; Escape returns to the wall.
- **One data file.** Cards, sets, names, stories and art paths all live in
  `public/js/data.js`. Add a tenth card and the wall, the counts and the pager
  follow.

## Run it

No install. Serve the folder so the self-hosted fonts load:

```sh
cd public
python3 -m http.server 3000
# http://localhost:3000
```

Opening `public/index.html` straight off disk also works, though browsers block
webfonts on `file://`.

## Make it yours

1. **Art.** Drop portrait images into `public/assets/cards/`. The frame crops
   to fit; set `focus` on a card (an `object-position` value such as
   `"50% 22%"`) when the crop lands badly on a face.
2. **Cards.** Edit `public/js/data.js`. Copy one card object, change its fields,
   delete the ones you do not want. The columns split by index — even cards
   drift up, odd cards drift down — so any number of cards works. The intro
   headline and `<title>` are written for this nine-card set; update them in
   `public/index.html` if you change the count.
3. **Look.** `:root` in `public/css/style.css` holds the palette and fonts.
   The wall itself is `public/css/wall.css`.
4. **Words.** The intro, header and footer copy live in `public/index.html`.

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
| `acquired`, `condition` | no | free text on the card page              |
| `flavor`    | no       | one in-world line                                   |
| `focus`     | no       | `object-position` for the crop, e.g. `50% 26%`      |

Each entry in `sets` needs an `id`, a `name`, a `mark` (`spark`, `star` or
`wave`) and a `color` used for the card's accent.

## Deploy

It is a static folder, so anything that serves files works.

- **Freebuff Sites** — `worker.js` and `freebuff.deploy.json` are the entrypoint
  and manifest; deploy the folder, no build.
- **GitHub Pages** — publish `public/`, or copy it to `docs/` and point Pages
  there.
- **Netlify / Cloudflare Pages / Vercel** — no build command, publish directory
  `public`.
- **Any bucket or box** — `rsync`, drag and drop, whatever.

Card links are hash routes (`#/card/yuu`), so there are no rewrite rules and no
server to keep alive.

## Files

```
public/index.html       the wall, header and footer
public/404.html         the not-found page (served with a 404 status)
public/css/style.css    tokens, card component, card page, base layout
public/css/wall.css     the two drifting columns and their responsive rules
public/js/data.js       site name, sets, cards — edit this
public/js/app.js        wall rendering, flip, keyboard, hash routing
public/assets/cards/    nine illustrations (replace these)
public/assets/fonts/    self-hosted woff2 + @font-face
public/assets/          favicon, touch icon, social preview
worker.js               optional Cloudflare Worker entrypoint
freebuff.deploy.json    optional deploy manifest (serves public/)
```

## Motion and access

- `prefers-reduced-motion: reduce` stops the loop and lays every card out as a
  still wall, so no card is hidden.
- Hovering a column pauses its loop; so does keyboard focus inside it.
- The duplicate cards that make the loop seamless are `aria-hidden` and out of
  the tab order. Each card is a real link; the flip is a button.
- Card art is loaded up front, so cards are painted before they drift into
  view.
- Fonts are self-hosted. The site makes no third-party requests of its own;
  some hosts inject their own analytics at the edge.

## Credits

Art is original and AI-generated for this project — replace it with your own.
Set in [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif),
[Inter Tight](https://fonts.google.com/specimen/Inter+Tight) and
[JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono).

The bundled woff2 files are redistributed under the SIL Open Font License 1.1
(<https://scripts.sil.org/OFL>). The nine illustrations in
`public/assets/cards/` were generated for this project and released under the
same MIT terms as the code.

MIT licensed. Fork it, rename it, put your own cards on the wall.
