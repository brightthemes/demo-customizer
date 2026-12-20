# Demo customizer

The panel on the Bright Themes demo sites: try the theme's settings, browse the other themes, buy.

## How it works

Settings are rendered by Ghost, not imitated in the browser. A change POSTs the current page with the
`x-ghost-preview` header (what Ghost Admin's design preview uses), and the answer is shown in an iframe over the
page. Ghost merges the values sent with the site's own:

- `c`: accent color, `hf` / `bf`: heading and body font (Ghost's font names), `cover`: site cover image
- `custom`: URL-encoded JSON of the theme's custom settings, e.g. `{"site_background":"cream"}`

Nothing is stored: a reload or a link click shows the demo as it is.

While Ghost renders, settings the page holds in a CSS variable or a `data-*` attribute (colors, font weights,
backgrounds, patterns) change on the page right away, from their reader in reverse (`writeSetting` in `src/read.js`);
Ghost's fonts do too: the customizer adds what Ghost would (the Bunny Fonts stylesheet,
`--gh-font-heading` / `--gh-font-body`, the `gh-font-*` body classes). The render then replaces the page. A newer
change cancels a render still in progress. The render is shown for the look only: Ghost's member, search, payment and
stats scripts are left out of it (Sign in, Subscribe and Search don't open in a preview), which shows it about half a
second sooner.

The panel opens on what the demo shows: `npm run demo` renders the demo's home page with each option of each setting and
records the one whose render matches (`src/demo.json`). Settings it has no value for (colors, post settings, the demos
that refuse it) are read from the page (`src/read.js`), from the attribute, presence flag or CSS variable the theme's
templates write them to: `npm run sync` works these readers out from the templates; `read` in `overrides` covers the
settings it can't (classes set in a partial, a value map). Otherwise the control opens on the theme's default.

The controls come from each theme's `config.custom` (`src/themes.json`, written by `npm run sync`): Ghost's brand
color and fonts, the theme's color settings, and the settings each theme lists in `show`, its look (color scheme, UI
font, backgrounds, card styles, header) and its home page's layout and sections. Homepage settings show under their
own heading on the home page, `/` only: the demo's other home pages (`/home-2/` and on) fix their layout, and get
neither homepage nor post settings. Post settings show on posts and pages.
`overrides` in `src/config.js` lists those settings per theme, hides a color setting, renames settings, or adds cover
images.

## The panel

Three white buttons at the right edge (Customize, All Ghost themes, Buy), with an edge and a shadow so they hold on
light and dark themes; the open panel's button turns black. The panel floats 16px in from the edges, white; on phones (under 640px) it is a bottom sheet over a dimmed page, up to 85% of the screen tall, with the same inside, and the buttons step aside while it is open. Selects there use 16px text, so iOS doesn't zoom in.
Settings show as fits them (`controlKind` in `src/state.js`): on/off as a switch, two or three short options as
segments, longer lists as a select, colors as a swatch. Brand color offers the theme's own color, four others and a
custom picker. A changed setting gets an amber dot and its own Reset; the header's button resets everything, and reads
"Updating…" while Ghost renders (or "Try again" if the render failed). The footer links the theme's docs and buys the
theme (its page on brightthemes.com, which carries the price and any discount). All Ghost themes opens a plain list
with no footer: each theme's screenshot in a gray frame, its name (to its demo; underlined while the card is hovered) and Details → (to its page), no prices. On phones the sheet closes when dragged down by its grab bar or header, and its labels are semibold.

On the demos Synaps Media hosts (a `*.synaps.media` address, or files on `cdn.synaps.media` once a demo has its
own domain), it also adds "Hosted on Synaps Media" (linking to synapsmedia.com) after the footer's "Published with Ghost" line, in the page and in the
previews (`src/hosted.js`). Demos hosted elsewhere don't get it.

## Commands

- `npm run demo`: records each demo's current values into `src/demo.json` (about a minute; the demos behind a
  Cloudflare challenge keep their previous entry). Run it after `sync`, and when a demo's settings change.
- `npm run sync`: copies every theme's settings into `src/themes.json`, from the theme repos next to this one
  (or `THEMES_DIR`). Run it after a theme's settings change.
- `npm run build`: writes `dist/customize.js`, which is committed: the demos load it from jsDelivr at `@main`. A push to
  main that changes it clears jsDelivr's copy (`.github/workflows/purge.yml`; jsDelivr would otherwise keep it up to 12
  hours).

## On a demo

**Settings › Code injection › Site footer**, with the theme's slug. The `?v=` changes every hour, so browsers don't keep
an old build (jsDelivr tells them to keep `@main` for a week; it ignores the query itself):

```html
<script>!function(t){function i(){var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/gh/brightthemes/demo-customizer@main/dist/customize.js?v="+Math.floor(Date.now()/36e5);s.dataset.theme=t;document.body.appendChild(s)}function l(){"requestIdleCallback"in window?requestIdleCallback(i,{timeout:3e3}):setTimeout(i,2e3)}document.readyState=="complete"?l():addEventListener("load",l)}("<slug>")</script>
```
