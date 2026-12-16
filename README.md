# Math Class Network — home screen

A self-contained home screen for the Math Class Network Google Sites backup.
One embed block holds the top nav, a pixel-animated hero, a short search
introduction, three link boxes and the same maker footer as the main site.

- **Preview:** open [`index.html`](index.html) or deploy this repo.
- **Embed for Google Sites:** copy everything in [`embed.html`](embed.html).

## Use it in Google Sites

1. Open your site and choose **Insert → Embed → Embed code**. For a dedicated
   page, choose **Pages → Add → Full page embed** instead.
2. Copy all of `embed.html` and paste it into the embed code box.
3. Click **Next**, then **Insert**. Make the block full width and tall enough
   for the page (about 1,200 px on desktop; more on a phone), or let the page
   scroll inside the block.
4. Click **Publish**.

The embed is 9,407 characters, under the 9,500-character limit used for Google
Sites embed code. It loads no scripts, fonts, images or styles from another
host. Requests only happen when a visitor clicks a link.

## Links

| Place | Links to |
| --- | --- |
| Top nav → Links | `#links` on this page (the three boxes) |
| Top nav → Chat | <https://chat.mathclass.uk/> |
| Top nav → Games | <https://games.mathclass.uk/> |
| Top nav → Catalog | <https://mathclass.uk/> |
| Box → Unblocked Games | <https://games.mathclass.uk/> |
| Box → Unblocked Movies | <https://videos.mathclass.uk/> |
| Box → AI | <https://ai.mathclass.uk/> |
| Footer → GitHub | <https://github.com/NOTAM-bobk> |
| Footer → Instagram | <https://www.instagram.com/sawyer_schulz2/> |
| Footer → Portfolio | <https://sawyerschulz.base31.org/> |

To change a destination, edit `src/embed.html` and run `npm run build`.

## Footer

The footer copies the main site's maker footer (`SiteFooter.tsx`): a rounded
`#1b1b1b` panel with a soft amber glow, the gold "Sawyer Schulz" signature in
the centre, the `math_class` mark and copyright at the left, and circular
GitHub, Instagram and Portfolio links at the right. On narrow panels the
signature sits above the copyright and social links, as it does on the main
site.

The main site draws the signature from a 49 KB font. That font cannot fit
inside the Google Sites character limit, so the embed asks for "Brush Script
MT" or "Segoe Script" first and falls back to the system cursive face.

## How the background animation works

`src/embed.js` draws small pixel glyphs (plus, minus, times, divide, equals and
percent) on a canvas inside the hero. Each glyph is a 5 x 5 grid packed into a
bitmask, so there are no images to load. The animation stops when the visitor
prefers reduced motion; they see a still arrangement instead.

## Develop

```bash
npm install
npm run build   # writes embed.html and index.html
npm run check   # verifies both are current and embed.html is under 9,500 chars
python3 -m http.server 4173
```

Source files:

- `src/embed.css` — all styles, scoped to `#mcn` and short block classes.
- `src/embed.js` — canvas animation, year update and new-tab links.
- `src/embed.html` — markup for the block.
- `scripts/build.mjs` — minifies the CSS and JS, joins the fragment, writes
  `embed.html` and `index.html`, and enforces the size limit.

Do not edit `embed.html` or `index.html` by hand; both are generated.

## Deploy

This is a static site with no runtime dependencies.

- **Vercel:** import the repo, choose "Other", leave the build command empty,
  and set the output directory to `.`.
- **Cloudflare Pages:** build command `npm run build`, output directory `.`.
- **GitHub Pages:** serve the `main` branch root.

`embed.html` is still the file to paste into Google Sites; the deployment is
only a live preview of the same home screen.

## License

MIT. See [`LICENSE`](LICENSE).
