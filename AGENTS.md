# AGENTS.md — seerah-models

## What this is
A pure-visual, interactive 3D seerah series. Ten fields sit on the shared engine: **the Hijrah, Badr, Uhud, Khandaq, Khaybar, Muʿtah, Makkah, Ḥunayn, Masjid an-Nabawī and the Kaaba**. In the staged rebuild **Badr and the Kaaba are open**; the other eight wait behind lock pages until their upgrade passes run. The ledgers for all ten still await owner review. No article, narration, captions, info cards, references, or scholar's mode. The model speaks for itself.

## Stack / run
- Static site, no build step: `python3 -m http.server 8000` → `/app/index.html`.
- Vanilla JS + Three.js r128; no npm, no bundler, no React in the shipped app.
- `app/js/engine.js` — the shared engine: renderer, sky, heightfield, props, merge, crowd, labels, camera director, runner.
- `app/js/figure-craft.js`, `app/js/figure-crowd.js` — the crafted faceless FIGURE puppets and the instanced FIGURE crowd batches; `app/js/mounts.js`, `app/js/mounts-preload.js` — the decided imported horse/camel mounts, riders and packs; `app/js/veg-trees.js`, `app/js/veg-plants.js`, `app/js/livestock-geometry.js` — the approved scene-craft trees, plants and livestock.
- `app/js/hijrah.js`, `app/js/badr.js`, `app/js/uhud.js`, `app/js/khandaq.js`, `app/js/khaybar.js`, `app/js/mutah.js`, `app/js/makkah.js`, `app/js/hunayn.js`, `app/js/masjid.js`, `app/js/kaaba.js` — scene modules on that engine (the Hijrah is the road journey; the battles are fields; the mosque is eleven eras of one building; the Kaaba is seven eras of the House and its Ḥaram).
- `app/js/shell.js`, `app/js/*-page.js` — the shared UI shell and per-page descriptors. Sound is removed from the models (no sound button or `audio.js` loaded; the CC0 recordings under `app/assets/audio/` remain unused).
- Pages `app/hijrah.html`, `app/index.html`, `app/uhud.html`, `app/khandaq.html`, `app/khaybar.html`, `app/mutah.html`, `app/makkah.html`, `app/hunayn.html`, `app/masjid.html`, `app/kaaba.html`; generated routes `hijrah/`, `badr/`, `uhud/`, `khandaq/`, `khaybar/`, `mutah/`, `makkah/`, `hunayn/`, `masjid/`, `kaaba/`; ledgers in `data/ledger/*.json`, bundled to `app/assets/data.js`.

## Before changing anything
- Read `PROGRESS.md` and the active change under `openspec/changes/`.
- Verify every new historical claim against the ledger, or add a graded entry with sources. Never invent, harmonize, or silently upgrade a report.
- Badr wells: the Muslims reached the wells first on al-Ḥubāb's advice; rain firmed Muslim sand and muddied the Quraysh slope; the Quraysh were denied water. Do **not** use the reversed “Quraysh took the well / Muslims had no water” account.

## Non-negotiable depiction rules
- The Prophet ﷺ is never depicted, in any form.
- Imported rigged GLBs are for animals and scenery only (horse, camel, palms, acacias, livestock). Never import a human figure with a face; human figures are always the crafted faceless FIGURE puppets.
- No facial features on any figure. Named Companions may appear as stylized, faceless action figures only where explicitly approved (the Badr Abu Jahl vignette); otherwise use standards/weapons as markers.
- Honorifics in labels: (RA), (PBUH), ﷺ. Full English + Urdu (Nastaliq, RTL, Urdu numerals).
- No Qur'anic text or Arabic letterforms are simulated on the Kaaba's cloth. Its gold ḥizām is abstract geometry only; a single wrong glyph would be disrespectful, so the real calligraphy is not approximated or copied from an image.
- The Kaaba's plan is not mirrored: standing outside the door wall (north-east), the Black Stone is on the left and the Ḥijr on the right. The rendered House is reflected in local x; keep every House-attached label, hotspot, keep-out and camera shot consistent with that reflection (`lp` / `mirrorPoint` / `eraShot` in `app/js/kaaba.js`).
- No public build/version string; `?debug=1` may show a tiny tag.

## UX contract
- Full-screen model. Paused: drag orbit, slow turntable, 1:1 drag with inertia, zoom-to-cursor, pinch zoom.
- Speeds 0.5× / 1× / 1.5× / 2×. Play button reads “play”. Urdu timeline runs right-to-left.
- No camera-preset chip row: the phase cameras and free orbit carry the story. The “sand” phase is the action-vignette beat.
- Mobile first-class: portrait framing, safe areas, no clipped labels or controls.
- Brand reads **hijrah · the migration**, **badr · the battle**, **uhud · the battle**, **khandaq · the battle**, **khaybar · the battle**, **muʿtah · the battle**, **makkah · the opening**, **ḥunayn · the battle**.

## Quality gates
- `node --check` on every touched script under `app/js/` (engine, shell, scene modules included).
- `node .agents/skills/design-taste-frontend/scripts/lint.mjs --app app/hijrah.html app/css/style.css app/js/engine.js app/js/shell.js app/js/audio.js app/js/hijrah.js app/js/hijrah-page.js app/js/badr.js app/js/uhud.js app/js/khandaq.js app/js/khaybar.js app/js/khaybar-page.js app/js/mutah.js app/js/mutah-page.js app/js/makkah.js app/js/makkah-page.js app/js/hunayn.js app/js/hunayn-page.js`
- `node .agents/skills/design-taste-frontend/scripts/inspect.mjs --app --allow font-not-dealt,gradient,mixed-font-headline,palette-cream app/khandaq.html` (gradient = the approved dawn post grade; mixed face + cream = the intentional brand). Run it for the page you touched.
- Visual probes live in `.taste-skill/`; review `.taste-skill/inspect/`. Check every phase at 390×844 as well as desktop.
- Perf: keep draw calls low via instancing; check `BATTLE.info()` and `BATTLE.benchMass()`. Headless RAF at 2–3 fps is not a perf signal.

## Visual quality (current)
- The owner rejected the primitive “Minecraft” look. Direction: **hybrid carved maquette** — sculpted matte forms, one dawn key, haze and a restrained post grade.
- The rejected rigged-GLTF experiment was chibi human figures with exposed faces. The approved human language remains the faceless procedural maquette, now in the richer FIGURE puppets (Suraqah, the Badr ranks, searchers, watchers and crowds). Imported rigged GLBs are approved for animals and scenery only.
- Crowd and field stay instanced. Armed masses use the crafted FIGURE batches; peaceful crowds use `ENGINE.crowd.build({ unarmed: true })` (an idle FIGURE set with no equipment). A scene's `setMassVisible` must gate both the legacy meshes and `M.figBatches`; the crowd still needs a gait/thrust and must not slide.
- Portrait framing is part of the look: a scene may cap the shared portrait pull and supply per-shot portrait endpoints. Every phase must be re-shot at 390×844, not assumed from desktop.
- Builds are local; no push.

## Docs roles
- `openspec/changes/` — the plan and checklist for the current change; archived when accepted.
- `AGENTS.md` — standing rules and constraints.
- `PROGRESS.md` — a one-screen build log: what shipped, how it was verified, known limits. No task lists or long phase narrative.
- `README.md` — the front door: what the project is, how to run it, current status.

## Git / release
- Commit locally. **Never push to GitHub without explicit owner approval.**
- Cutting a build: bump the build letter in every `app/js/*-page.js` descriptor, bump every `?v=` query in all ten model pages (and the gate), run `node scripts/build-routes.mjs`, and add one entry to the `PROGRESS.md` build log.
- Do not add a public version string.

## Architecture / next battles
- Split done (build r): `app/js/engine.js` is the shared engine (renderer boot, dawn sky, heightfield, props, merge, crowd, labels, camera director with clock/orbit/shots, particles, runner, `ENGINE.built` keep-outs and `ENGINE.interior`); `hijrah.js`, `badr.js`, `uhud.js`, `khandaq.js`, `khaybar.js`, `mutah.js`, `makkah.js`, `hunayn.js`, `masjid.js` and `kaaba.js` are scene modules supplying layout, plans, choreography, shots and copy. A new field is a data/scene module on the same engine. React/R3F is optional for the UI shell only — not the instanced 3D engine.
- All ten fields share the engine. In the staged rebuild Badr and the Kaaba are open; the other eight routes stay locked until their upgrade passes run. Every ledger, the mosque and the Kaaba included, remains `awaiting_owner_review`.
- OpenSpec: planning artifacts live in `openspec/changes/<change>/`; implement through the apply workflow; archive when accepted.

## Current focus
Build `bi` (2026-12-22) ships the Badr scene-craft pass and puts the Hijrah back behind its lock page: Badr and the Kaaba are open, while the Hijrah and the other seven fields wait at their lock pages. The next pass is Uhud, then the remaining fields one by one. All ledgers await owner review.
