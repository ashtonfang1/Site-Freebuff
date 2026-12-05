# Desk Shrine

An animated wall of 24 fictional character cards on a dark stage. Even-indexed
cards drift up one column; odd-indexed cards drift down the other. Hover or
focus a column to hold it still; open a card for its story; flip it to see the
back.

**Live:** <https://desk-shrine-q1ngy6.freebuff.site>

![Desk Shrine](public/assets/og-wall.jpg)

The whole site is plain HTML, CSS and JavaScript. No framework, no build step,
no dependencies, no accounts, no tracking of its own.

---

## What is in here

- **The wall.** Twenty-four big cards across three sets, looping in opposite
  directions from one data array. The columns pause under the pointer and while
  a card has keyboard focus; a pause control stops both; reduced motion lays
  every card out still.
- **The card.** A large front and back that flip with a button, the `F` key, or
  Enter/Space. Arrow keys browse to the next card; Escape returns to the wall.
- **The home.** The name, one line, the hover/tap hint and the pause control,
  then the wall. The template, fork and GitHub notes live on
  `public/about.html`, linked from the header.
- **One data file.** Cards, sets, names, stories and art paths all live in
  `public/js/data.js`. Add another card and the wall and pager follow.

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
   drift up, odd cards drift down — so any number of cards works.
3. **Look.** `:root` in `public/css/style.css` holds the palette and fonts.
   The wall itself is `public/css/wall.css`; the about page is
   `public/css/about.css`.
4. **Words.** The home is deliberately just “Desk Shrine”, one line and the
   wall controls. The
   project notes, fork instructions and GitHub link are on `public/about.html`,
   linked from the header, not the home.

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
