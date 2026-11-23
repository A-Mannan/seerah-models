# Proposal · Model-first experience

## Why

The models are the product, but the current experience makes them feel like videos inside application chrome: a full-screen gallery of doors first, then a heavy top bar and a bottom deck. There is no way to step down from the director's aerial view and stand on the ground the scene describes.

This change redesigns the website around the model itself and adds a respectful, accessible **walk mode**. It is not a marketing site, a game HUD, a camera-preset carousel, a tutorial layer or a new narrative format. The field remains full-screen and wordless except its existing labels and controls.

## What changes

- Redesign the **Atlas gate** as a model-first entry: one dominant real model view, a chronological register of all nine fields, and an explicit “enter this field” action. Every existing model remains one tap away, including on a phone and without hover.
- Simplify the **shared model shell**: a thin, quiet instrument bar, a readable phase scrubber, accessible play/speed/language/sound/map controls, and one clear mode action to move between **orbit** and **walk**. Optional panels and labels never crowd the subject.
- Add **ground-level immersive walking** to all nine fields: first-person eye height, terrain-following, collision-safe movement, keyboard/mouse and two-thumb touch controls, a safe spawn per phase and an immediate return to orbit.
- Make walking a separate viewer mode, not a new historical actor or a game. Entering it pauses the director and does not invent the visitor's identity, an action, combat, an NPC or a new event. No firing, scoring, combat HUD, quest, chase or role-playing text.
- Redesign **loading, error and fallback states** so a model never appears late or swaps mid-shot. Preserve deep links, route boot, English/Urdu with full RTL/Nastaliq and Urdu numerals, honorifics, real sound controls, reduced motion, labels, the drawn Ḥijāz sheet and mosque teardown.
- Prove the result with before/after browser screenshots, design-taste and OpenDesign reviews, all-route interaction probes, keyboard and touch checks, ground/collision measurements and physical-device evidence when a phone is available.

### Out of scope

No article, narration, captions, info cards, scholar mode, new labels as a substitute for model work, synthetic audio, account, backend, framework migration, multiplayer, game combat or avatar identity. No public version string. No entry into the burial chamber or other unverified interiors. No camera-preset chip row; the existing phase cameras and free orbit remain the story cameras.

## Capabilities

### New capabilities

- `model-first-entry`: a chronological, media-led Atlas gate and a quiet, responsive shared instrument shell that puts the real model above its controls.
- `immersive-walk`: an opt-in ground-level viewer with safe spawns, terrain/collision response, keyboard and touch controls, reduced-motion behaviour and a reversible transition to the existing orbit/director modes.

### Modified capabilities

- `battle-visual-quality`: the same carved world must remain legible at eye level as well as from its aerial cameras. Visual acceptance now includes walking, without changing the faceless/honorific depiction contract.

## Impact

- `index.html`, `assets/landing/{css,js}`, `app/css/style.css`, `app/js/shell.js`, and an additive engine walking subsystem with scene-supplied spawn/keep-out data. No framework or bundler.
- Conditional changes to scene modules only where they supply safe walking bounds or correct geometry exposed at eye level. They must not change choreography or counts.
- Shared evidence under `openspec/changes/model-first-experience/evidence/`, including direction, critique, probes, matched stills and device results.
- `scene-craft` owns the remaining object redesigns. Its accepted footprints feed the walker, but neither change may bypass the other's ledger/owner gates.
