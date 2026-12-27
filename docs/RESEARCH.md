# Research, design decisions, and recommendations

**Prepared for:** Muhammad Arham Khan — Site Reliability Engineer  
**Date:** 27 December 2026  
**Scope:** 3D and game-like portfolios, retro-OS/MS Paint aesthetics, Three.js techniques, hiring-side evidence, and what was actually built.

---

## 1. The short answer

The strongest 3D portfolios are **one clear idea, executed deeply**. The weakest are **expensive worlds that hide the work**.

A full game where you drive, walk, or solve puzzles to reach a résumé is high-risk for an SRE portfolio. The people who decide on interviews often skim: published hiring-side surveys put the first pass at **three minutes or less** for most reviewers, and one vendor survey reports that **35% stop reading when animations and scroll effects get heavy** (both are vendor surveys with design-skewed samples, so treat them as signals, not laws). A 2025 practitioner test of 16 developer portfolios found the immersive/WebGL sites had a median mobile Lighthouse performance score of **35.5**, around **12 MB** page weight, and **~20 s** LCP. That is a small self-published sample, not a universal law — but the direction matches Google's Core Web Vitals guidance and the experience of most people who open a portfolio on a phone between meetings.

So the design choice is deliberately a hybrid:

> **UPTIME.EXE — a reliability arcade drawn like MS Paint, rendered in real 3D.**

- The **3D is the hook and the proof of craft**: a playable “Reliability Rig” that loads after the HTML, can be stopped, and never blocks the content.
- The **portfolio is still a portfolio**: real HTML, six case files, skills, experience, résumé, and a direct contact path.
- The **MS Paint language is a material constraint**, not a Windows 95 costume: graph paper, 1 px-style rules, a small palette, chunky original pixel art, window chrome, and real tools that do something.

That gives you the memorable experience you asked for without betting the whole site on a gimmick.

---

## 2. What the best 3D and game-like sites actually do

These references were reviewed in December 2026 through their live pages, public repos, and published case studies. I did not personally complete every experience (some are multiplayer, long, or require a desktop GPU).

| Reference | What it is | What is worth stealing |
| --- | --- | --- |
| [Bruno Simon — folio 2025](https://bruno-simon.com/) · [FWA case](https://thefwa.com/cases/brunos-portfolio) · [source](https://github.com/brunosimon/folio-2025) | A drivable low-poly island with physics, weather, achievements, and a daily lap board. FWA and Awwwards winner. | **One world, one sentence.** Game mechanics (daily reset leaderboard, unlocks) give people a reason to return. The 3D itself is the proof of skill. |
| [Messenger by abeto](https://messenger.abeto.co/) · [Awwwards case study](https://www.awwwards.com/messenger.html) | A ~15-minute tiny-planet game; Awwwards Site of the Year and Developer Site of the Year 2025. | Onboarding without tutorials: one-finger mobile control, a smart camera, one clear goal. A single palette texture can change the whole mood. |
| [Henry Heffernan](https://henryheffernan.com/) · [OS](https://os.henryheffernan.com/) · [repo](https://github.com/henryjeff/portfolio-website) | A 3D desk whose monitor shows a separate, fully working 2D OS site. | **The best accessibility pattern in the set:** the real content works as a standalone HTML site; the 3D is a layer around it. |
| [Brice Deguigne / bricelab.dev](https://www.bricelab.dev/) · [Codrops breakdown](https://tympanus.net/codrops/2026/11/25/brice-deguigne-3d-portfolio/) | A small room with baked lightmaps, a fluid plane, particles, and quality tiers. | Bake what does not move. Spend the live budget on one effect. Auto-step quality down and remember it. “Simulation not yet computed” wireframe wave makes changes feel alive. |
| [Guillaume Colombel](https://guillaumecolombel.fr/) · [breakdown](https://dokle.design/awards/guillaume-colombel-webgl-portfolio-shatters-one-stone) | One stone that shatters into project worlds; loader shows render passes of the same object. | The loader can already be the concept — but only if it is short. Do not make a queue of render passes a gate before the résumé. |
| [Igloo Inc](https://igloo.inc/) · [Awwwards case study](https://www.awwwards.com/igloo-inc-case-study.html) | Awwwards Site of the Year 2024; ice blocks, scroll timeline, particle ending, sound. | Physical material as identity: transmission/roughness makes the ice feel real. Scroll can be cinematic when the whole page is one composition. |
| [Jesper Landberg](https://jesperlandberg.com/) · [breakdown](https://rickcreates.com/r/2026-09-29-jesper-landberg) | A ribbon, cursor bulge, and black hole drawn in WebGL at the positions of real DOM elements. | **DOM-mirrored WebGL:** keep clicks, links, and text as HTML; let the shader deform the pixels around it. |
| [MitchIvin XP](https://mitchivin.com/) · [Awwwards](https://www.awwwards.com/sites/mitchivin-xp) | A full XP desktop with a **working Paint app**, iPod, Game Boy, media player, and sound. | A working app is memorable; dead icons are not. Make the metaphor do real work. |
| [BR95 / Bruno Jaamaa](https://brunojaamaa.dev/projects/br95) | Win95-style desktop inside a 3D desk/CRT; every window is a real URL; 1-bit icon law; reduced-motion stills. | **Self-imposed laws** (“1-bit only”, six-window cap) create a coherent style. Every project window is navigable state. The gimmick is the shell; the content is the OS. |
| [Chus Margallo Space](https://chusmargallo.space/) · [case study](https://chusmargallo.com/2026/06/19/retro-os-portfolio) | Retro OS with Paint, music player, skate mini-game, guestbook, CRT controls. | Community residue (guestbook pixels) makes a return visit different. CRT and noise controls are explicit, not forced. |
| [Daiki Fujita Portfolio 2025](https://da-san333.com/) · [Codrops](https://tympanus.net/codrops/2025/09/30/abstract-feelings-concrete-forms-daiki-fujita-portfolio-2025/) | The childhood memory of Windows 95 Paint reduced to two colours, points, planes, particles, and mosaic reveals. | **The most useful reference for this project.** It does not show a Paint window as wallpaper. It turns Paint's constraints into a visual system. Idle personality: eyes follow the cursor, elements fall asleep. |
| [Wildy Riftian](https://www.wildyriftian.com/) · [Awwwards](https://www.awwwards.com/sites/wildy-riftian-portfolio) | Archival papers/folders with a strict two-colour system, `#FFE430` and `#212121`. | Two colours are enough. Restraint reads more designed than a rainbow of nostalgia. |
| [Timothy Ogundipe](https://www.timmadeit.com/home) · [breakdown](https://curated.design/sites/s/2308) | Scrapbook precision: faint drafting grid, torn paper, clean sans + mono metadata, strict navigation. | **Retro in the chrome, modern in the content.** Use pixel/mono for labels and metadata; keep body copy clean and readable. |
| [Jo Iijima](https://joiijima.com/) · [Readymag interview](https://blog.readymag.com/jo-iijima-interview) | Readymag Websites of the Year 2025; playful arcade/circus energy held by a rigid grid and project “shelves”. | Playfulness survives when structure is constant. Hover colour per project, no random chaos. |

### Common patterns across the leaders

1. **One concept you can explain in one sentence.** A car, an island, a tiny planet, a stone, a room, a desk, a logo as terrain. Our sentence: *“A reliability rig you can draw with, explode, and run like a blueprint.”*
2. **The 3D reflects the maker.** A developer's desk contains a working computer; a network engineer's world contains a working system. Our rig is literally the stack from the résumé.
3. **A plain escape hatch exists.** Heffernan's separate OS, paodao's clear “next” cues, the static sections below the hero. Ours: real HTML, six case files, hotspot buttons, no-WebGL poster, motion OFF.
4. **Bake or cheat what can be baked or cheated.** Baked lightmaps, pre-sampled particles, a single camera-facing fluid plane, looped grass. Ours: procedural geometry, canvas textures, no real-time shadows, no physics engine, no post-processing chain.
5. **Quality tiers are named, remembered, and polite.** Auto-step DPR down, pause offscreen, respect reduced motion, never hide the page behind an intro.
6. **Game mechanics as retention are optional.** Leaderboards, achievements, and shared notes work for a studio or a personal brand with a reason to return. For a job-seeking portfolio, they add backend complexity and moderation risk for little hiring value. We skipped them.

---

## 3. Why not a full game-like world?

**What argues for it:** differentiation, memorability, technical proof, press/community attention, and sheer joy. Bruno Simon's site is a career artifact. Messenger won Developer Site of the Year. If your goal is DevRel, creative technology, or an interactive studio role, a bold world can be the reason someone remembers your name.

**What argues against it as the only interface:**

- Published hiring-side evidence consistently asks for **fast access to work and role**: 204 UX hiring professionals in NN/g's survey want problem, role, constraints, iteration, and value; Adobe hiring managers say “the work is the focus” and warn against UI experiments that block navigation. UXfolio's 2026 survey reports 72% prefer a website over PDF, but also that heavy animation and scroll effects cause drop-off for a large minority.
- **Performance is lopsided.** Core Web Vitals thresholds are LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile. A full-viewport canvas is not a good LCP candidate, and shader compilation can block taps. Slow first paint costs every reviewer; the “wow” benefits only those on a fast desktop who make it through.
- **This résumé is thin on project narratives.** It lists 60+ tools and broad ownership, but no metrics, no project outcomes, and no contact line. A recruiter can already see breadth; what is missing is **proof** (what changed because you were there). A game layer would amplify the style and further hide the missing substance.
- **Accessibility obligations are real.** WCAG 2.2 SC 2.2.2 requires a pause mechanism for auto-moving content; SC 2.3.3 asks that interaction-triggered motion be disableable. A canvas-only world needs a full text equivalent. A real HTML site with 3D as an enhancement meets this far more easily.

**Recommendation:** keep the 3D as the hero instrument and a proof-of-craft project. Do not make people walk through a level to find your email. As the portfolio gains quantified case studies, the 3D can grow if you want (for example, a “mission select” area), but the static content should stay first-class.

---

## 4. What we borrowed from the MS Paint / retro-OS references

The goal was **“a modern portfolio that uses Paint as a material”**, not “a 1998 clone”.

| Borrowed idea | How it shows up in UPTIME.EXE |
| --- | --- |
| One strong retro signal + a contemporary grid | Paint window, toolbar, pixel labels, and original pixel-art thumbnails sit inside a disciplined 12-column editorial layout. Archivo Black and Space Grotesk carry the content; Silkscreen is restricted to micro labels; IBM Plex Mono handles metadata. |
| A working app, not dead icons | All four toolbar buttons are real: reset, recolor, explode, blueprint. Hotspots are real buttons. There are no decorative dead buttons. |
| Paint's actual constraints | Limited palette, hard 1–3 px ink borders, graph-paper stage, flood-fill-like colour blocks, halftone dot shading, chunky pixel art generated at 160×80 logical resolution, and zero stock 3D models. No Windows logos, icons, fonts, or wallpapers were copied. |
| Two-colour discipline | The base system is ink + paper with one changing accent (Lime, Bubblegum, Tangerine) and six fixed secondary paints used only in art and chips. Blueprint mode drops to a strict two-colour wireframe palette. |
| OS-as-shell, content-as-OS | The top “OS bar” and window title bars are chrome. Under them are real headings, anchors, buttons, and sections. The modal is a “case file”; the contact area is “New_Opportunity.exe”. |
| Idle personality | Data packets move along cables, the CRT waveform runs, cloud and satellites bob gently, stars drift, and the ticker scrolls. All of it stops with one **MOTION** toggle. |
| Original custom art | Six card thumbnails, the fallback poster, the OG card, and the rig itself are all original or generated from code in this repo. |
| Known IP trap | Alicja's Desktop explicitly notes it does not own Windows 95 assets. We avoided that entirely: no OS art, no logo, no copied sounds. |

What we deliberately skipped from the retro-OS reference set: boot/login sequences, fake BIOS text, a full desktop with icons, a guestbook, music player, mini-games, fake loading bars, and CRT filters. Each adds weight or ceremony; none makes an SRE more hireable.

---

## 5. Technical decisions

### Stack

- **Vanilla Three.js r188** (`WebGLRenderer`, WebGL 2), bundled locally with Bun. No React, no React Three Fiber, no state library.
- **No framework for the page**: semantic HTML + CSS + one `app.js` module.
- **No build step to serve**: the site is static; the 3D bundle is already built. `scene.js` + `vendor/` exist only to rebuild it.
- **No external requests**: self-hosted WOFF2 fonts, local Three.js bundle, inline SVG, canvas textures, local PDF.
- **No physics engine, no GLB models, no post-processing chain.** Damped springs and camera math are enough; bloom, SSAO, and DOF would cost more than they add to a flat, cel-shaded toy.

Why not R3F? It is excellent when the app is already React. For a single canvas island on an otherwise static page, the React runtime and helper libraries add weight without changing render speed. Independent bundle comparisons put a minimal vanilla three.js scene around **131–135 KB gzip**, versus roughly **310–320 KB** for three + React + react-dom + R3F before extra helpers ([muszarski](https://muszarski.com/en/blog/why-my-threejs-portfolio-was-slow-on-mobile), [issoh](https://www.issoh.co.jp/tech/details/3051)).

Why GLSL WebGL and not WebGPU/TSL? WebGPU still has limited availability; `WebGLRenderer` works everywhere WebGL 2 works, and our effect needs no compute shaders. TSL/WebGPU can be a later upgrade, not a requirement for a portfolio.

### The rig itself

- **Geometry:** procedural boxes, cylinders, spheres, extruded rounded rectangles, and one extruded shield; about 35–45 drawable parts, well under a 20–50 draw-call scene budget for desktop browsers.
- **Shading:** `MeshToonMaterial` with a 3-band nearest-filtered gradient map, so colours step like a cel-shaded illustration. Outlines are inverted-hull clones (`BackSide`) with thickness computed from each geometry's largest dimension.
- **Textures:** small `<canvas>` textures drawn at runtime for the CRT, bar-chart console, note, crate labels, pixel-star sprites, and blob shadow. No image downloads.
- **Interaction:** raycasting against only the six satellite groups; pointer drag orbits the camera; vertical touch scrolling is preserved with `touch-action: pan-y` (in hero) and disabled only inside expanded view (`touch-action: none`), where the window owns the screen.
- **Expanded view:** the same canvas and state are reflowed by CSS into a fixed “theater” window; ResizeObserver updates the camera aspect, and the canvas is redrawn immediately so resizing off-screen never leaves a blank buffer.
- **State changes:** explode and blueprint are material/position toggles, not re-creations. Blueprint swaps every solid material to wireframe pale cyan, hides outlines, screens, sprites, shadow, and notes, and restores originals on exit.
- **Mobile framing:** camera distance grows when the stage becomes tall/narrow, using `fit = clamp(1.16 / aspect, 1, 2.6)`, so the whole rig stays in frame on phones.
- **Lazy load:** the bundle is requested via `requestIdleCallback` (or a 140 ms fallback) after first paint. The hero HTML and fallback poster are the LCP content. On a slow connection the visitor can already read and click case files while the rig loads.
- **Pause:** `setMotion(false)` freezes time, stops the animation loop's per-frame redraw, and redraws once with the current frozen frame. Drag still works; the CSS ticker and cursor blink stop.
- **Fallback:** no WebGL 2 or renderer creation failure → `.is-failed`; the static pixel-art SVG poster stays visible, the loader disappears, the HUD explains what happened, and all HTML content keeps working.
- **Build output:** 605 KB raw, **157 KB gzip**, including Three.js r188.

### Performance snapshot

Local plain-file measurements (not a Lighthouse audit):

| Resource | Raw | Gzip |
| --- | ---: | ---: |
| `assets/rig.bundle.js` | 605 KB | 157 KB |
| `styles.css` | 62 KB | 11.5 KB |
| `app.js` | 39 KB | 12 KB |
| `index.html` | 42 KB | 10 KB |
| Fonts (6 WOFF2) | 85 KB | n/a (already compressed) |

About **275 KB gzip** for the complete experience on first load, with the 3D chunk delayed until idle. Compare that with the ~12 MB median page weight in the small 2025 benchmark of immersive portfolios.

### Accessibility and resilience

- Decorative canvas is `aria-hidden`; hotspots, toolbar buttons, and card buttons are real, labelled HTML controls.
- The stage is a named group; the modal is a labelled dialog with focus trap, `Esc` close, and focus return. Expanded rig is also a modal dialog with focus trap and `Esc`.
- Visible skip link, logical heading order, one `<h1>`, strong contrast palette, focus-visible outlines.
- `prefers-reduced-motion` defaults motion OFF. The CSS also disables all animation and reveal transitions in that state.
- Reduced-motion visitors still get the 3D rig as a static rendered hero (not blank), because the scene draws one frame.
- No-JS: all core content is visible; 3D shows its static poster. Cards are buttons that need JS for full details (the summaries remain readable).
- No trackers, no analytics, no third-party scripts, no cookies.

---

## 6. What is novel here

1. **The SRE stack is the toy.** Most 3D portfolios are desks, rooms, cars, or abstract blobs. This rig turns a CRT uptime console, firewall shield, Ceph disc stack, Kubernetes crates, observability console, and mail envelope into a coherent single object. It is instantly readable to the people who know the domain and still looks like a fun gadget to everyone else.
2. **“Exploded view” as a first-class interaction.** For an infrastructure engineer, taking a system apart to see its layers is a native idea, not a random effect. The base drops, the monitor lifts, the keyboard slides forward, and the satellites spread.
3. **Blueprint mode with a real transformation.** Not a colour filter: the rig switches to a wireframe drawing over a blue grid, hiding textures and outlines. It is the kind of view an engineer actually uses.
4. **Recolor propagates through three layers.** The Paint bucket changes CSS tokens, redraws the 2D pixel art, rebuilds sprites/textures, and recolours the 3D materials. It demonstrates a unified design system rather than a style slapped on top.
5. **3D is opt-in to expand, always optional to ignore.** The hero is complete before WebGL arrives; the content below is rich HTML; the rig is a reward, not a toll booth.

---

## 7. Blunt recommendations — contradictions and gaps

These are the things I would fix or push back on before calling the portfolio “done”.

### Critical

1. **Add a public email and LinkedIn.** The supplied résumé has no contact details beyond location and employer. Referencing GitHub alone is weak for recruiters who do not use it. Add `email` and `linkedin` in `CONFIG` at the top of `app.js`.
2. **Turn scopes into case studies with proof.** The six files currently describe *what you owned*. They do not answer *what changed*. Add 2–3 deep case studies with sanitized numbers: environment size (clusters, nodes, VMs, mailboxes, firewall count), reliability outcome (incident reduction, recovery time, deployment frequency, time saved by automation), what you personally did versus the team, and one thing you would change. Get employer approval for anything sensitive; do not publish client names, IPs, or config secrets.
3. **Do not position this as a “full 3D game-like portfolio”.** It is a strong 3D hero plus a fast editorial portfolio. That is the better product. If someone asks, call it “an interactive reliability rig”, not “a game”. The moment navigation becomes a game, you start losing reviewers.

### Content and résumé

4. **The résumé's skills table is misaligned.** The left-hand labels do not map cleanly to the values (for example, “Observability” sits beside cloud rows; “Hybrid Cloud/AI” and “Unified Comms” rows are shifted). Rebuild that table before sending the PDF anywhere.
5. **“3+ years” is accurate now (Sep 2023 → Dec 2026), but update it over time.** A static page ages badly. The hero copy and stats should be reviewed every few months; the footer says v1.0.
6. **No quantified outcomes exist in the résumé.** This is the biggest gap, bigger than any design choice. Without numbers, a flashy 3D site can read as “style over substance” to a skeptical hiring manager.
7. **Add links to work you can show.** Public repos, redacted architecture diagrams, or short 30–60 s screen recordings of a lab. If all production work is confidential, build a small public lab (for example: a K3s + Ceph homelab, an OpenStack/Proxmox lab, a Wazuh detection write-up) and present it as “self-directed lab”. Label it honestly as a lab, not production.
8. **Do not claim I built or measured anything I did not.** The copy avoids invented uptime percentages, cost savings, or client names. Keep it that way when you add metrics. The wording “not a logo wall” and “every scope item comes from my production work” is intentionally honest; when you add outcomes, make clear which numbers are measured and from where.

### Design and engineering

9. **Keep sound off by default — or skip it.** The research favours opt-in UI foley and a radio layer, but for a job portfolio it adds little and risks annoying a reviewer. We did not include audio. If you add it later, use a visible toggle and never autoplay.
10. **Do not add a boot screen, fake loading bar, guestbook, leaderboard, or multiplayer.** They are fun on award sites; here they add backend, moderation, and speed costs, and delay the one thing a recruiter needs.
11. **Do not add real-time shadows, bloom, or heavy post-processing.** The flat cel-shaded look is the identity; a post stack would double the cost for less clarity.
12. **Test on real devices.** Headless Chrome with software WebGL proves function, not frame rate. Run a quick manual pass on an actual mid-range Android and an iPhone. If frames drop, lower the pixel ratio cap from 1.75 to 1.25 for touch devices or reduce the number of cables/packets before touching the HTML.
13. **Run Lighthouse after deploy.** The local payload is small, but GitHub Pages adds latency and has a 10-minute cache. Measure the real URL. If LCP is over 2.5 s on mobile, consider preloading the hero screenshot, inlining critical CSS, or deferring the rig further.
14. **The `.pdf` résumé is copied as-is.** Consider making a one-page version that matches this portfolio's positioning: “Site Reliability Engineer · Security, Cloud, Kubernetes, Observability, DR”. The current résumé is dense; a recruiter-friendly one-pager will pair better with the site.
15. **Custom domain is a nice later upgrade.** `arhamkhan.dev` or similar with Cloudflare in front fixes GitHub Pages' fixed 10-minute caching and lets you add immutable asset caching and security headers. Not necessary for version 1.

### When a full game-like portfolio *would* make sense

If your goal shifts toward DevRel, creative technology, or interactive engineering, and you have 2–3 strong public case studies, then investing in a bigger world (a small explorable “datacenter” with missions, a physical camera path, or a tiny co-op toy) can be worth it. Even then, keep a fast static “brief” entry page and make the world an explicit choice. Messenger, Bruno Simon, and Igloo work because the experience *is* the product; a job portfolio's product is evidence of your judgment.

---

## 8. Feature map: research → build

| Research pattern | In UPTIME.EXE | Status |
| --- | --- | --- |
| One concept, one sentence | “A reliability arcade drawn like MS Paint, rendered in real 3D” | Built |
| Real content outside the 3D | Six HTML case files, stack, log, contact | Built |
| 3D as proof of craft | Procedural Three.js rig, blueprint, explode, recolor, raycast hotspots | Built |
| One live “simulation-ish” effect | CRT waveform, signals chart, data packets on cables | Built |
| Paint as material, not costume | Original pixel art, palette, 1–3 px ink borders, graph paper | Built |
| Retro chrome / modern content | Silkscreen micro labels; Archivo/Space Grotesk/IBM Plex body | Built |
| Working controls only | Four tools, six hotspots, real card buttons | Built |
| DOM-mirrored or DOM-over-WebGL | Transparent canvas over HTML grid/blob; labels and controls are HTML | Adapted |
| Escape hatch | Motion OFF, no-WebGL poster, static content, native `details` not needed | Built |
| Quality tiers | DPR capped at 1.75, scene paused offscreen/hidden tab, simple geometry | Partly — no device-name tiering |
| Render-pass loader | Loader is a tiny “Booting the reliability rig…” tag over the static poster, never a gate | Simplified intentionally |
| Cursor as state | Grab/grabbing/pointer on canvas; standard cursor elsewhere | Built, conservative |
| Sound off by default | No audio | Deliberately skipped |
| Game retention mechanics | None | Deliberately skipped |
| Multiplayer / guestbook | None | Deliberately skipped |
| Custom domain + edge caching | Not set up | Recommended next |
| Quantified case studies | Not present in source résumé | **Next content task** |

---

## 9. Sources

### 3D / game-like references

- Bruno Simon — https://bruno-simon.com/ · https://thefwa.com/cases/brunos-portfolio · https://github.com/brunosimon/folio-2025 · https://rickcreates.com/design/r/2026-01-21-brunos-portfolio
- Messenger (abeto) — https://messenger.abeto.co/ · https://www.awwwards.com/messenger.html
- Henry Heffernan — https://henryheffernan.com/ · https://os.henryheffernan.com/ · https://github.com/henryjeff/portfolio-website
- Brice Deguigne — https://www.bricelab.dev/ · https://tympanus.net/codrops/2026/11/25/brice-deguigne-3d-portfolio/
- Guillaume Colombel — https://guillaumecolombel.fr/ · https://dokle.design/awards/guillaume-colombel-webgl-portfolio-shatters-one-stone
- Igloo Inc — https://igloo.inc/ · https://www.awwwards.com/igloo-inc-case-study.html
- Jesper Landberg — https://jesperlandberg.com/ · https://rickcreates.com/r/2026-09-29-jesper-landberg
- Samsy Gen-02 — https://samsy.ninja/ · https://webgpu.com/showcase/gen-02-portfolio-an-immersive-world

### Retro-OS, Paint, collage, editorial play

- MitchIvin XP — https://mitchivin.com/ · https://www.awwwards.com/sites/mitchivin-xp · https://news.ycombinator.com/item?id=45154609
- Alicja's Desktop — https://alicjabuchowicz.com/ · https://cssnectar.com/css-gallery-inspiration/alicjas-desktop
- BR95 / Bruno Jaamaa — https://brunojaamaa.dev/projects/br95
- Chus Margallo Space — https://chusmargallo.space/ · https://chusmargallo.com/2026/06/19/retro-os-portfolio
- Daiki Fujita Portfolio 2025 — https://da-san333.com/ · https://tympanus.net/codrops/2025/09/30/abstract-feelings-concrete-forms-daiki-fujita-portfolio-2025/
- Wildy Riftian — https://www.wildyriftian.com/ · https://www.awwwards.com/sites/wildy-riftian-portfolio
- Timothy Ogundipe — https://www.timmadeit.com/home · https://curated.design/sites/s/2308
- Jo Iijima — https://joiijima.com/ · https://blog.readymag.com/jo-iijima-interview
- *Because of the Pixels: On the History, Form, and Influence of MS Paint* — https://www.rosario.gob.ar/inicio/archivos/because-pixels-history-form-and-influence-ms-paint.pdf

### Hiring, UX, and performance evidence

- UXfolio, *State of UX Portfolios 2026* — https://uxfol.io/state-of-ux-portfolios-2026
- UXfolio, how hiring managers review portfolios — https://blog.uxfol.io/how-hiring-managers-review-ux-portfolios
- Nielsen Norman Group, UX design portfolios (204 respondents) — https://www.nngroup.com/articles/ux-design-portfolios
- Adobe Design, hiring-manager advice — https://adobe.design/stories/our-people/ask-adobe-design-how-can-applicants-stand-out-when-applying-for-design-jobs
- Core Web Vitals thresholds — https://web.dev/articles/vitals
- Muszarski, Lighthouse scores of 16 developer portfolios — https://muszarski.com/en/blog/lighthouse-scores-of-16-developer-portfolios
- Muszarski, why a Three.js portfolio was slow on mobile — https://muszarski.com/en/blog/why-my-threejs-portfolio-was-slow-on-mobile
- Three.js WebGLRenderer / WebGPURenderer docs — https://threejs.org/manual/pages/webgpurenderer · https://threejs.org/docs/pages/WebGLRenderer
- WCAG 2.2 Pause, Stop, Hide — https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- WCAG 2.2 Animation from Interactions — https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- GitHub Pages limits — https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

### Caveats on sources

- Award statuses and publication dates for late-2026 examples come from Awwwards, Codrops, FWA, and design indexes; some were not independently re-verified.
- Vendor surveys (UXfolio, Storyline, Presentum) have design-skewed samples and self-published methods. They are useful directional evidence, not proof about SRE hiring.
- No public study measures interview or offer rates for 3D versus static portfolios. Claims either way are speculation.
- Headless verification confirms function, not real-device smoothness. A physical-phone and Lighthouse pass after deployment is still recommended.
