# EC Group Datasoft Offerings

Marketing site for **EC Group Datasoft · Software, AI & Cloud Services**.

## Local preview

```bash
open index.html
```

Tailwind CSS loads from CDN — network required in the browser.

## GitHub Pages

1. Create a GitHub repo (e.g. `ec_group_offerings`).
2. Push this folder as the repo root.
3. In **Settings → Pages**, set Source to **Deploy from a branch**, branch **main**, folder **/ (root)**.
4. Site URL will be `https://<user>.github.io/ec_group_offerings/` (or your custom domain).

If the repo is a project site (not `username.github.io`), relative links already use paths under this root and work as-is.

## Starter kits

- Hub: [`starter-kits.html`](starter-kits.html)
- Detail pages: [`starter-kits/`](starter-kits/)

Regenerate from source data:

```bash
cd /Users/prem/Projects/Upworks/ec_group/scripts
python3 build_starter_kits.py
```

## Infographic cards

Open [`infographics.html`](infographics.html) **via a local server** (Download PNG does not work from `file://`):

```bash
cd /Users/prem/Projects/Upworks/ec_group/ec_group_offerings
python3 -m http.server 8080
```

Then open http://localhost:8080/infographics.html

1. Generate photos with prompts in [`image-prompts/`](image-prompts/) (no text on the image).
2. Save as `assets/img/infographics/01.png` … `09.png`.
3. Click **Download PNG** on each card.
