# D-Sound — website

Modern static replacement for the WordPress site at [d-sound.pl](https://d-sound.pl).
Plain HTML/CSS/JS — no framework, no build step, no CMS.

## Structure

```
index.html                 Polish one-pager (default)
polityka-prywatnosci.html  Polish privacy policy
en/index.html              English one-pager
en/privacy.html            English privacy policy
assets/css/tokens.css      Design tokens (dark and light), from the D-Sound design system
assets/css/style.css       Shared styles, built on the tokens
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

## Deploying to OVH (GitHub Actions)

`.github/workflows/deploy-ovh.yml` checks local links, then uploads the site to the OVH hosting over SFTP on every push to `main`. Set up once:

1. Repo **Settings > Environments**: create `production` (optionally require a reviewer).
2. In that environment add secrets `OVH_FTP_HOST` (e.g. `ssh.cluster0XX.hosting.ovh.net`, no `sftp://` needed), `OVH_FTP_USER`, `OVH_FTP_PASSWORD`.
3. Optional variables: `OVH_HOME_DIR` (default `/homez.956/dsoundc`, your OVH home), `OVH_REMOTE_DIR` (default `www`, the web root inside it), `OVH_SFTP_PORT` (default `22`), `OVH_KNOWN_HOSTS` (the host key lines, see step 4).
4. Run **Actions > Deploy to OVH > Run workflow** with *dry run* on. The log prints the host key lines; save them as `OVH_KNOWN_HOSTS` so later runs verify the server instead of trusting it blindly.
5. Run again with *dry run* off. Pushes to `main` deploy from then on.

Pushes never delete remote files. To remove the old WordPress files at cutover, run the workflow by hand with *delete_remote* on, after a dry run. Back up the OVH web root first.

## Deploying elsewhere

Upload all files to any static host — Cloudflare Pages, Netlify, GitHub Pages,
or the existing hosting's public directory (replacing WordPress). No server-side
code is required. Remember to keep `https://d-sound.pl` as the canonical domain
(URLs in `<link rel="canonical">` and the JSON-LD assume it).

## Customizing

- **Theme**: all colours, radii, shadows and fonts come from `assets/css/tokens.css`,
  a copy of `d-sound/tokens.css` in [vizcraftpl/design-systems](https://github.com/vizcraftpl/design-systems).
  Change tokens there and re-copy; do not edit the copy. `--accent` is the logo red
  `#ee3730` (graphics only); red text uses `--accent-text`, the primary button `--accent-button`.
  The logo files are never altered.
- **Hero photos**: drop `.jpg` files into `assets/img/hero/` named `1.jpg`,
  `2.jpg`, `3.jpg`, … with no gaps (loading stops at the first missing number,
  12 max). They crossfade every 7 s with a slow zoom, under the equalizer
  animation and a dark gradient overlay. Keep them ≤ ~1920px and web-compressed.
  If the folder is empty, the hero falls back to the CSS gradient look.
- **Light/dark mode**: the sun/moon button in the nav toggles the theme; the
  choice persists in `localStorage` (`dsound-theme`). Default is dark. Light
  theme colors live in the `html[data-theme="light"]` block in `style.css`.
- **Stats**: edit the `data-count` / `data-suffix` attributes in the stats section.
