# Baseline review · model-first experience

Captured 2026-11-22 before the redesign. Before images: `evidence/before/gate-{desktop,tablet,portrait,small}.png`, `evidence/before/shell-{hijrah,badr,masjid}-{desktop,portrait}.png`; measurements in `evidence/before/baseline.json`. Inspector before reports: `.taste-skill/model-first-before/gate` (0 FAIL, 2 WARN) and `.taste-skill/model-first-before/shell` (0 FAIL, 0 WARN).

## What already works — keep it

- All nine routes boot at 1440×900 and 390×844 with zero console errors and no visible error banner.
- The gate already has a selected-field stage, nine direct route links, keyboard focus previews, Arabic names and an explicit survey map.
- The model shell keeps the real model full-screen, with real sound, four speeds, phase scrub, restart, English/Urdu/RTL, map and the model-specific survey/teardown controls.
- The field images are real model captures. They are not stock or invented art.

## The three largest failures

### 1. The phone turns the model into a thumbnail above a list

At 390×844 the selected field occupies only ~113 px before the cream register begins; the first screen is mostly nine editorial rows. The model is meant to be the product, but on a phone it is the smallest thing on the page. A phone visitor cannot judge the place they are about to enter.

**Target:** the model owns at least the first half of the first screen; the chronology follows as a readable list, not a competing poster.

### 2. The desktop register is a second page sitting on the first

At 1440×900 the cream index sheet is 286 px tall and reads as a separate editorial object laid over the field. The field plate floats as a small tab, but there is **no single “enter this field” action**: the visitor must infer that the selected row is the way in. The register's nine tall cells, tiny plans and arrows use a lot of visual language for one decision.

**Target:** a compact chronological rail, one obvious entry action and a field plate that reads as part of the model, not a tab on a filing cabinet.

### 3. There is no ground-level way to inhabit the model

Everything is viewed from the director's aerial camera. The scenes are built at human scale — lanes, wells, tents, thresholds — but the visitor can never stand on the ground. This is the experience gap behind the “walk through the models” request.

**Target:** a separate, opt-in walk mode with a human eye height, safe collision, quiet controls and an immediate return to the model camera. No avatar, game HUD, combat or invented interior.

## OpenDesign self-review

- **Point of view:** strong subject identity (dawn maquette) but the gate currently lets a generic cream index sheet control the first impression.
- **Hierarchy:** the place names are large, but the product — the model — is visually subordinate on phone and partially hidden under a dense register on desktop.
- **Craft:** typography and Arabic are well considered; the gate needs fewer competing edges, a clearer single action and more consistent spacing between selected state, row and image.
- **Mobile:** an actual composition, not a desktop squeeze; the stage must lead and the register must not be a wall before the visitor sees the world.
- **States:** the shell has no explicit walking state, and the gate has no obvious entry-state distinction between “previewing” and “entering”.
- **Risk:** adding walking is the largest scope increase. Keep it a viewer mode with a pilot field and no game mechanics so the historical and depiction rules remain intact.

## Direction

The dealt app direction is **True-black flat**, seed **1298587858**, adapted to the warm dawn brand: near-black ground, tone-step elevation, brass/verdigris confined to active marks, a thin instrument bar and no glass/gradient UI. The idea is **a chronological register that opens into a walkable landscape**, not a marketing landing page.

## Acceptance boundary

Passing the inspector is not visual acceptance. The gate redesign is reviewed here; all-field walking, physical-phone performance, owner approval and the remaining scene-asset replacements stay open.