# Desk Shrine

A small, forkable shrine for the oversized character cards that live on your desk.
Nine original cards, three sets, one warm lamp. Plain HTML, CSS and JavaScript —
no framework, no build step, no dependencies, no accounts.

**Live:** <https://desk-shrine-q1ngy6.freebuff.site>

![Desk Shrine](assets/og.jpg)

---

## What is in here

- **The desk.** Three cards stand in acrylic stands under a lamp. Shuffle them,
  clear them, or put a card up by hand. Your picks are saved in this browser.
- **The collection.** Nine cards with filter-by-set, a foil-only toggle and
  search. Hover a card to move the foil; click it for the full story.
- **The card page.** A big card you can flip to see its back, with the stats,
  the print details and — the actual point — a note on why it is on the desk.
- **The template.** Everything is driven by one array in `js/data.js`. Swap in
  your own cards, change four CSS variables, publish anywhere.

## Run it

No install. Open `index.html` — the site runs straight off disk, no server and
no build step. Browsers block webfonts on `file://`, so serve the folder when
you want the intended typography:

```sh
python3 -m http.server 3000
# http://localhost:3000
```

## Make it yours

1. **Add your art.** Put portrait images in `assets/cards/`. Any size works; the
   frame crops to fit. If the crop lands badly on a face, set `focus` — it is
   passed straight to `object-position`.
2. **Edit `js/data.js`.** Copy one card object, change its fields, delete the
   cards you do not have. The grid, the counts, the filters, the desk and the
   card pages all follow from the data. Nothing else needs touching.
3. **Change the palette.** `:root` in `css/style.css` holds the whole look:
   `--ink`, `--paper`, `--brass`, `--font-*`. The card frames are driven by
   `--c-frame`, `--c-ink` and `--c-accent` in the `.tcard` block.
4. **Change the words.** Hero and fork copy live in `index.html`. Set
   `site.repo` in `js/data.js` to your own repository.

### Card fields

| field       | required | what it does                                        |
| ----------- | -------- | --------------------------------------------------- |
| `id`        | yes      | slug, also the URL: `#/card/<id>`                   |
| `name`      | yes      | printed name on the card                            |
| `epithet`   | yes      | the line under the name                             |
| `set`       | yes      | must match an `id` in `sets`                        |
| `rarity`    | yes      | `uncommon` · `rare` · `holo` · `secret`             |
| `note`      | yes      | why it is on your desk — the good part              |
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
`wave`) and a `color` for the filter dots. Add a set by adding an object there,
then point cards at its `id`.

`defaultDesk` at the bottom of `js/data.js` sets the three cards that start on
the desk, left to right.

## Publishing notes

The GitHub buttons point at `site.repo` in `js/data.js` — this repository. If
you fork it, set `site.repo` to your own; if it is empty the buttons hide.

`og:url`, `og:image` and `twitter:image` in `index.html` use the live origin.
Swap that origin if you publish under your own domain.

The published site offers a working download at `assets/desk-shrine.zip`, so
people can take the folder without a repository. Rebuild it after edits:

```sh
rm -f assets/desk-shrine.zip
zip -rq assets/desk-shrine.zip index.html css js assets README.md LICENSE \
  worker.js freebuff.deploy.json -x "assets/desk-shrine.zip"
```

Nothing else needs configuring: the site has no build step and no server
requirement.

## Deploy

It is a static folder, so anything that serves files works. This copy is
published at <https://desk-shrine-q1ngy6.freebuff.site> through Freebuff Sites;
`worker.js` and `freebuff.deploy.json` are the entrypoint and manifest for
that. If you change cards or CSS, the Worker deliberately revalidates
HTML/JS/CSS, so returning visitors get the new files.

- **Freebuff Sites** — the included `freebuff.deploy.json` and `worker.js` are a
  ready manifest: build nothing, deploy the folder.
- **GitHub Pages** — push to a repo, point Pages at the root.
- **Netlify / Cloudflare Pages / Vercel** — no build command, publish directory `/`.
- **Any bucket or box** — `rsync`, drag and drop, whatever.

Card links are hash routes (`#/card/yuu`), so there are no rewrite rules and no
server to keep alive.

## Files

```
index.html            the page shell and copy
css/style.css         design tokens, desk scene, card component, views
js/data.js            site config, sets, cards — edit this
js/app.js             rendering, desk state, filters, routing
assets/cards/         nine illustrations (replace these)
assets/fonts/         self-hosted woff2 + @font-face
assets/favicon.svg    favicon
assets/og.jpg         social preview image
worker.js             optional Cloudflare Worker entrypoint
freebuff.deploy.json  optional deploy manifest
```

## Accessibility and performance notes

- The card art has real alt text; interactive controls are buttons and links.
- Motion (foil drift, hover tilt, reveals) respects `prefers-reduced-motion`.
- Images are lazy-loaded except the three on the desk.
- Fonts are self-hosted, subset to Latin, ~120 KB total.
- No trackers, no analytics, no third-party requests at runtime.

## Credits

Art is original and AI-generated for this template — replace it with your own.
Set in [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif),
[Inter Tight](https://fonts.google.com/specimen/Inter+Tight) and
[JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), all under the
SIL Open Font License 1.1.

MIT licensed. Fork it, rename it, sell your own cards from it.
