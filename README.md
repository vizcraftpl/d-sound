# D-Sound — website

Modern static replacement for the WordPress site at [d-sound.pl](https://d-sound.pl).
Plain HTML/CSS/JS — no framework, no build step, no CMS.

## Structure

```
index.html                 Polish one-pager (default)
polityka-prywatnosci.html  Polish privacy policy
en/index.html              English one-pager
en/privacy.html            English privacy policy
assets/css/style.css       Shared styles (stage-dark theme, brand-red accent)
assets/js/main.js          Nav, scroll reveals, counters, contact form
assets/img/logo.png        Original D-Sound logo (full size, from the old site)
assets/img/logo-small.png  256px version used in the header/footer
assets/img/hero/           Hero slideshow photos: 1.jpg, 2.jpg, … (consecutive)
favicon.svg
```

## Run locally

Any static server works, e.g.:

```
python -m http.server 4173
```

then open http://localhost:4173.

## Contact form

The form works out of the box via a `mailto:` fallback (opens the visitor's
e-mail client). For real in-page sending:

1. Create a free form at [formspree.io](https://formspree.io) pointing at `info@d-sound.pl`.
2. Put the endpoint URL into `FORM_ENDPOINT` at the top of `assets/js/main.js`,
   e.g. `var FORM_ENDPOINT = "https://formspree.io/f/abcdwxyz";`

## Deploying

Upload all files to any static host — Cloudflare Pages, Netlify, GitHub Pages,
or the existing hosting's public directory (replacing WordPress). No server-side
code is required. Remember to keep `https://d-sound.pl` as the canonical domain
(URLs in `<link rel="canonical">` and the JSON-LD assume it).

## Customizing

- **Accent color**: `--accent` is `#ee3730`, sampled from the original logo.
  Change it (and `--accent-soft` plus the handful of `rgba(238, 55, 48, …)`
  values) in `assets/css/style.css`; `favicon.svg` uses the same red.
- **Hero photos**: drop `.jpg` files into `assets/img/hero/` named `1.jpg`,
  `2.jpg`, `3.jpg`, … with no gaps (loading stops at the first missing number,
  12 max). They crossfade every 7 s with a slow zoom, under the equalizer
  animation and a dark gradient overlay. Keep them ≤ ~1920px and web-compressed.
  If the folder is empty, the hero falls back to the CSS gradient look.
- **Light/dark mode**: the sun/moon button in the nav toggles the theme; the
  choice persists in `localStorage` (`dsound-theme`). Default is dark. Light
  theme colors live in the `html[data-theme="light"]` block in `style.css`.
- **Stats**: edit the `data-count` / `data-suffix` attributes in the stats section.
