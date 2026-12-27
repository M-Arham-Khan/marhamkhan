# UPTIME.EXE — Muhammad Arham Khan

A hand-built portfolio for a **Site Reliability Engineer**, designed as a **reliability arcade drawn like MS Paint and rendered in real 3D**.

The centerpiece is the **Reliability Rig**: a small Three.js world with a CRT uptime console, firewall shield, cloud, Kubernetes crates, Ceph storage, observability console, and mail envelope. You can drag it, click its parts, recolor it, explode it into layers, and switch it to blueprint mode.

Everything outside the rig is real, crawlable HTML: six case files, the full toolbox, experience, and a résumé download.

![UPTIME.EXE desktop hero](docs/shots/hero-1440.png)

| Blueprint mode | Exploded view |
| --- | --- |
| ![Blueprint mode](docs/shots/hero-blueprint.png) | ![Exploded view](docs/shots/hero-explode.png) |

| Mobile hero | Rig expanded on mobile |
| --- | --- |
| ![Mobile hero](docs/shots/mobile-hero.png) | ![Mobile rig](docs/shots/mobile-rig.png) |

> Target GitHub Pages URL: **https://m-arham-khan.github.io/marhamkhan/**
> The repo has not been pushed or deployed yet. The workflow is ready; see “Deploy” below.

---

## What is in the site

- **Hero / playable rig** — procedural Three.js scene, no stock models, no external textures. Orbit by drag, double-click to reset, use the four Paint-style tools, click a 3D part or its label to open a case file.
- **The tools actually work**
  - **Recolor** cycles Lime → Bubblegum → Tangerine across CSS, pixel art, and the 3D scene.
  - **Explode view** separates base, monitor, keyboard, and satellites into layers.
  - **Blueprint mode** turns the whole rig into a wireframe drawing on a blue grid.
  - **Reset camera** returns to the default angle.
- **Six case files** — Edge security, private cloud, Kubernetes/DevSecOps, observability, identity/mail/collaboration, and storage/DR. Open a card or a rig hotspot for scope, stack, and why it matters.
- **The toolbox** — seven colour-coded skill groups with every tool taken from the résumé.
- **Change log** — iVolve Technologies, NED University, and three working principles.
- **Contact + résumé** — direct résumé download, GitHub link, terminal-style profile summary.
- **Motion ON/OFF** — a real pause control. It also defaults to OFF when the visitor prefers reduced motion.
- **No-WebGL fallback** — a designed pixel-art poster, not an error screen. All case files still open.
- **No external requests at runtime** — fonts, Three.js, pixel art, and the résumé are all local.

---

## Try it now

During this build the site is running locally at:

**http://127.0.0.1:4173/**

That is a plain static server; keep it running while you browse.

To start it again later:

```bash
cd marhamkhan
python -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173/`.

Do not open `index.html` with `file://`. ES modules and the 3D bundle need HTTP.

### Things to try

1. Drag the rig left/right, then double-click to reset.
2. Click **Explode** (corners icon) and **Blueprint** (pencil icon) in the little Paint toolbar.
3. Click **Recolor** (palette icon) to change the theme.
4. Click a part of the rig itself — shield, crates, envelope — or one of the labels.
5. Press **Play with the rig** to expand it into a full-screen window. `Esc` closes it.
6. Click any **Open case file** on the six cards.
7. Switch **Motion OFF**, then on again.
8. Open it on a phone: the menu collapses, the rig becomes a vertical stage, and expanded view centres itself.

---

## Make it yours

### 1. Add real contact details

Open `app.js` and edit the block at the top:

```js
const CONFIG = {
  github: "https://github.com/M-Arham-Khan",
  email: "",            // ← add your public email
  linkedin: "",         // ← add your LinkedIn URL
  availability: "Keeping production alive at iVolve Technologies",
};
```

When `email` is set, an **Email me** button appears automatically. When `linkedin` is set, a LinkedIn button appears. No HTML edits are needed.

> The résumé you supplied has no email, phone, LinkedIn, or GitHub link in its text. I did not invent one. Adding an email is the single most important edit before sharing the site with recruiters.

### 2. Update the content

- Case-file text lives in two places: the card summaries in `index.html`, and the full details in `FILES` in `app.js`. Keep them in sync if you change a title or fact.
- The hero intro, stats, timeline, and principles are plain HTML in `index.html`.
- Replace `assets/docs/Muhammad-Arham-Khan-Resume.pdf` with your latest PDF (keep the same file name, or update both download links).
- Update the canonical/OG URLs in `index.html` if you use a custom domain.
- If the 3D code changes, rebuild the bundle:

```bash
cd marhamkhan
bun build scene.js --minify --outfile=assets/rig.bundle.js
```

`vendor/` contains unminified Three.js r188 sources only for that rebuild. The site itself loads only `assets/rig.bundle.js`.

---

## Deploy to GitHub Pages

The repo is currently empty on GitHub, and these files are not committed or pushed.

1. From the `marhamkhan/` folder, commit and push to `main`:

   ```bash
   git add .
   git commit -m "Build UPTIME.EXE portfolio"
   git push -u origin main
   ```

2. In the repository: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

3. The included workflow `.github/workflows/pages.yml` runs on every push to `main`. It:
   - copies only the production files (`index.html`, `styles.css`, `app.js`, `.nojekyll`, `assets/`) into `_site/`;
   - uploads that folder with `actions/upload-pages-artifact`;
   - deploys it with `actions/deploy-pages`.

4. Watch the **Actions** tab. The first deploy usually finishes in under a minute.

5. Visit **https://m-arham-khan.github.io/marhamkhan/**.

Notes:

- `docs/`, `scene.js`, `vendor/`, and the README are deliberately not copied into `_site/`; they are documentation/source for you.
- GitHub Pages applies a fixed 10-minute cache and cannot send custom headers. If you later use a custom domain with Cloudflare in front, set long-lived caching for `/assets/*` and add security headers there.
- GitHub Pages limits (2026): published site up to 1 GB, recommended repo up to 1 GB, soft bandwidth limit 100 GB/month. This site is far below those limits.

---

## Verified checks (local, 27 Dec 2026)

Checked in headless Chrome via Puppeteer against the local static server:

| Check | Result |
| --- | --- |
| Desktop 1440×900 hero | Fits above the fold: hero bottom at 877 px, ticker starts at 877 px |
| Laptop 1366×768 hero | Fits above the fold: hero bottom at 712 px, ticker starts at 712 px |
| Mobile 390×844 | No page-level horizontal overflow (`scrollWidth` = 390); ticker overflow is clipped on purpose |
| 3D rig | Loads and renders; all six hotspot labels visible |
| Direct 3D clicks | Shield, Kubernetes crates, and envelope each open the correct case file |
| Case-file modal | Opens, locks page scroll, focuses the dialog, returns focus on `Esc` |
| Motion toggle | Switches `data-motion`, label, `aria-pressed`, ticker animation, and rig motion |
| Explode / Blueprint / Recolor | State, ARIA pressed states, HUD, and colours update |
| Expanded rig | Desktop 1396×856 window, mobile 374×591; closes with `Esc` and returns focus |
| Active nav | Toolbox, Log, Contact highlight correctly after scroll |
| Scroll reveals | 13 of 13 revealed after scrolling the full page |
| Reduced motion | Motion defaults OFF, ticker animation is `none`, rig still renders a static hero, reveals visible |
| No-WebGL simulation | Designed fallback stays visible; hotspots/tools hidden; case files still open |
| Console / network | No console errors, page errors, failed requests, or external requests |
| Markup basics | No duplicate IDs, unnamed buttons, empty links, or missing image alts; one `<h1>` |

Not checked: a real Lighthouse run, Safari/iOS, Firefox, or a physical mid-range Android device. The 3D scene was verified in headless Chrome using software WebGL, so real-GPU frame rate is not measured.

### Measured payload (local, plain files)

| File | Raw | Gzip |
| --- | ---: | ---: |
| `assets/rig.bundle.js` (Three.js r188 + rig) | 605 KB | 157 KB |
| `styles.css` | 62 KB | 11.5 KB |
| `app.js` | 39 KB | 12 KB |
| `index.html` | 42 KB | 10 KB |
| Six local font files | 85 KB | 85 KB (already compressed) |

The 3D chunk is lazy-loaded when the browser is idle. The hero HTML, pixel art, fonts, and fallback paint first.

---

## Project structure

```text
marhamkhan/
├── index.html                  # Semantic content, fallback poster, layout
├── styles.css                  # Design system, responsive, theater, modal, reduced motion
├── app.js                      # Case files, pixel art, config, modal, theater, rig loader
├── scene.js                    # Three.js rig source (edit this, then rebuild)
├── assets/
│   ├── rig.bundle.js           # Built 3D bundle loaded by the site
│   ├── og-card.png             # 1200×630 social share image
│   ├── fonts/                  # Archivo Black, Space Grotesk, IBM Plex Mono, Silkscreen
│   └── docs/Muhammad-Arham-Khan-Resume.pdf
├── vendor/                     # Three.js r188 source for rebuilding only
├── docs/
│   ├── RESEARCH.md             # Research findings, sources, and recommendations
│   └── shots/                  # Verification screenshots
├── .github/workflows/pages.yml # GitHub Pages deployment
├── .nojekyll
└── README.md
```

No package manager, bundler, framework, or database is needed to serve the site.

---

## Research and design rationale

Read **[docs/RESEARCH.md](docs/RESEARCH.md)** for the full findings: award-winning 3D portfolios, retro-OS and MS Paint references, performance evidence, what was borrowed, what was rejected, and blunt recommendations for what to improve next.

The short version: **a full game-like world is not the safest container for a portfolio with no case-study depth yet.** This build uses the 3D as a memorable, interactive proof-of-craft on top of a fast, complete HTML portfolio. That gives you the “wow” without making a recruiter walk through a level to find your email.
