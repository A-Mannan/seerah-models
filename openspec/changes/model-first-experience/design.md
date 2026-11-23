# Design · Model-first experience

## 1. The decision

**Model-first entry, chronological atlas, two ways to inhabit a field: orbit and walk.** The alternative—a marketing-style landing page with a large headline, feature sections and a gallery grid—is rejected because this website is already the experience, not an advertisement for a future product. The alternative of replacing the chronological atlas with a full-screen game menu is also rejected: the nine fields and their historical order must remain immediately legible.

The idea sentence:

> **The Atlas's chronological register becomes a doorway into a walkable landscape: the visitor can move from seeing a model to standing on its ground.**

The live thing is the real action behind that idea: select a field, enter it, and walk there. No simulated interactive mockup on the gate.

## 2. Art direction

### Direction after the rejected app treatment

The first redesign used the app draw literally (`design-taste-frontend`, seed **1298587858**, True-black flat): a near-black bar and deck, a mint accent and a nine-row thumbnail register. The owner rejected it. The replacement direction comes from the subject rather than from an app-screen style: **a survey atlas plate**. The gate is a printed spread — cool paper, ink type, brass registration — with the field mounted on the recto and its chronology printed on the verso. The model pages keep the already-approved **warm dawn instrument** (translucent ink strips, hairlines, Cormorant/Archivo, dawn brass); the flat near-black/mint grade was removed, not adapted. The shift in surface is the point: paper outside, the field's own light inside.

- Gate palette: cool stone paper `#d9d8d1`, ink `#16150f`, brass `#7a5a12`. The paper is deliberately cooler than every render, so each warm field reads as the warmer object on the page. The shell keeps its existing warm-ink tokens and dawn brass `#c8a84b`; no second accent colour anywhere.
- Cormorant Garamond for place names and the index, Archivo for controls and dates, Amiri for Arabic, Noto Nastaliq for Urdu. No additional face; Arabic and Urdu are the reason the count exceeds two.
- One image per field: the real model render, mounted on the sheet — trimmed at the gutter, paper-mounted on the other three edges, with a letterpress plate mark in the foot margin. No scrim, thumbnails, cards, chips, feature sections, metrics or invented ornament.
- The index is a bilingual contents page, not a settings list: English and Arabic names stacked, the year set as a folio against the page's right edge, and a measured chronology axis with one brass tick for the current field. Keyboard focus is the same tick plus an underline, never a box.

### One memorable quality

The gate reads as a **plate in a survey atlas**: a whole field on the right, its caption and the chronology of nine printed in the margin. The shell then gets out of the way so the same field can be orbited or walked.

## 3. Atlas gate composition

### Desktop

- A two-column spread: a paper page (420–528 px) and the field render mounted on the rest at full viewport height, with 30 px of paper on the head, fore-edge and foot and a letterpress plate mark in the foot margin.
- Margin order: running head (The Seerah Atlas, its Arabic parallel title, the nine-model note, the survey map as a running-head tool) → plate caption (year, the large serif name, the Arabic parallel title, the place descriptor, one printed full-width **enter the field** action) → the bilingual contents page of nine, which fills the remaining height.
- Index rows are direct links; pointer preview and keyboard focus select the field and update `aria-current`, the caption and the entry href together, so the visible action always enters the field on show. Touch follows the link directly.
- Badr's six existing day frames keep cycling; the other fields crossfade. Selection never auto-advances.

### Tablet, phone and short landscape

- Below 1200 px the spread stacks: the field render first (46–50svh, 280–470 px), then the paper page in the same order. The plate is full-bleed on phones; the plate mark is a desktop print detail. At tablet width the entry action keeps a 460 px measure instead of becoming a full-width banner.
- 390×844 and 320×640 keep the entry action above the fold and scroll deliberately through the nine rows. Safe-area insets and the Arabic names are kept at 320 px rather than dropped.
- Short landscape returns to a side-by-side spread with a scrollable margin, one line per field and smaller type; nothing depends on hover.
- All fourteen plates are the existing real captures; only the initially selected Badr frame is preloaded and the rest warm in idle time. The survey map is the same Ḥijāz sheet the model pages use, not a tenth model.

## 4. Shared model shell

- The full-screen model is the same printed page as the gate: a paper running head and a paper transport, cool stone on the outside and the field's own light inside. Ink type, 2px rules, the Cormorant field wordmark with its Arabic parallel title and its existing subtitle, Archivo controls, and one brass register for play/progress/active marks. No flat near-black grade, no glass, no second accent colour.
- The running head is a **plate lockup**, not a line of chips: the field's wordmark and its kind on the first line, the Arabic parallel title as a caption beneath them, left-aligned under the wordmark. At ≤700 px the tools fold to glyphs (each keeping its `aria-label`) so six tools, a long wordmark and its Arabic still clear a 390 px bar.
- World labels are **slips of paper**: opaque `--page` with a 2 px brass rule, never translucent, so the field's light cannot stain them. A *side* is marked in brass ink on paper rather than by filling the slip; the only filled brass in the world layer is the scrub head and the legend swatch.
- The deck caption is the phase name on every viewport; the interaction hint is desktop-only, because a phone has no wheel and a hidden segment name would leave the viewer without the era.
- The sheets that open from the shell — the nine fields and the survey map — are printed on the same paper. The model is the only photographic surface in the product.
- The transport keeps `play` at rest, phase segments, the scrub head, 0.5×/1×/1.5×/2×, restart, elapsed time and the mosque's take-apart control. The play mark's rule is the left terminus of the phase ruler, so transport and timeline are one measured line. The Urdu timeline stays right-to-left with Urdu numerals, and the play mark turns to face the way the ruler runs.
- **Orbit / walk** is one tool in the view group with a walking glyph, `aria-pressed`, English/Urdu labels and a visible state. The coarse-pointer move pad is a printed dial (paper disc, ink ring, brass knob) and the walking hint is a paper slip with a brass edge; both appear only while walking, clear of the bar, transport and safe-area insets.
- Loading and failure are bounded: a 6 s boot watchdog surfaces a bilingual retry panel and error banner instead of a blank canvas.
- Motion stays transform/opacity, short and purposeful, and is removed under `prefers-reduced-motion`. No new animation clock outside the engine runner.

## 5. Immersive walk contract

### Viewer state and entry

- Extend the camera state with `walk`, without replacing `preset`, `orbit` or the phase director. Entry uses the current phase's **scene-supplied safe spawn**, never an arbitrary point in front of the camera.
- The reel pauses on entry by default so the director and the visitor cannot fight over the camera. Resuming playback in walk is a separate explicit action; if enabled, only world animation continues—the director never takes the camera. Leaving walk restores the same phase clock and previous orbit/shot frame.
- The viewer is an anonymous visitor, not a character. No avatar body, weapon, combat, quest, game reticle or role-playing label. A small static focus point is optional only if it helps aiming, never a crosshair by default.
- Eye height targets **1.62 m** above the local ground, with no head bob. Reduced motion eliminates bob, shake, impact displacement and automatic sway. Mouse sensitivity and touch look sensitivity are restrained and consistent across fields.

### Movement and ground

- Desktop: WASD/arrow keys for movement, mouse drag or pointer-lock look, `Shift` for a modest faster walk, `Esc` to release pointer lock and an always-visible `return to orbit`. Pointer lock is requested only on a user gesture. No forced first-person capture on page load.
- Touch: two transparent pads only while walk is active: left thumb moves, right thumb looks. One-finger look remains available outside the move pad, and every control has a non-gesture accessible alternative. `touch-action` is scoped so dialogs, labels, transport and page scrolling still work.
- Movement is frame-time based with capped substeps. A **0.24 m radius** visitor footprint uses the scene's height function plus registered built/keep-out volumes. Resolve collisions horizontally, then set the eye from the resulting ground height; do not jump, fly, fall through the heightfield or tunnel through a wall at high speed.
- Walking speed is deliberately slow enough to inspect the field (target ~1.4 m/s; fast walk ~2.2 m/s). No jump/crouch/run gimmicks. No visitor collision response that pushes people, animals or standards through other geometry.
- Phase/era changes close or safely relocate the walker to that phase's spawn before the geometry changes. Resize/orientation preserves the walk state but recomputes the camera aspect and touch zones. Hidden-tab resume does not integrate elapsed time into a giant movement step.

### Scene safety and historical limits

- Each scene supplies `walkBounds`, safe spawns and keep-outs by phase, independent of its artistic camera shots. `ENGINE.built` and the terrain are the source of collision truth; decorative distant silhouettes need not be walkable.
- The **burial chamber** remains a closed volume (MAS-036). Unknown house, fort, cave and Kaʿbah interiors stay closed. The walker may approach supported exteriors, not open them. The Hijrah's empty cave bench stays empty.
- The trench, wells, house thresholds, fort gates, rocks and palms must have collision/ground checks where reachable. No walking across a trench or well opening unless a real supported surface exists there. A fort gate or lane is traversable only where its geometry is actually open.
- Distant/backdrop structures such as the compressed modern city need not become full walkable sets. The bounds prevent an apparent approach from turning into a backdrop-plane walkthrough.
- Existing world labels remain readable at eye height or yield through the existing placer. Labels do not become a wall of text. No new historical caption is added to explain something the ground cannot honestly show.

## 6. Validation strategy

1. **Before:** inspect the gate and representative model pages at 1440×900, 768×1024, 390×844 and 320×640. Record controls, link/keyboard/touch flows and actual costs.
2. **Design:** run the taste inspector and OpenDesign self-review on the first gate and one model shell, then critique the screenshots at 100%. Fix the top three failures before rolling the system out.
3. **Walking:** a fixed-step probe asserts eye height, terrain following, substep tunnelling, safe spawn, collision footprint, closed volumes, pointer-lock/touch exit, no giant resume step and stable phase/era transitions. This is measured, not inferred from a walk animation.
4. **Routes:** all nine fields and direct/deep links at desktop/portrait, every speed, scrub, replay, language, sound, reduced motion, map, mosque teardown and load failure. Zero console errors/error banners.
5. **Visual:** matched before/after stills and short real motion captures at both viewports. Check first-person readability, label collisions, controls over focal objects, RTL and small-screen safe areas.
6. **Device:** named physical mid-tier phone for sustained interactive walk/orbit performance, stalls, memory and thermal behaviour. Emulation is never substituted for that verdict.

## 7. Rollout

Gate first, shared shell second, one walking pilot on a bounded field third (Hijrah's coast road or a battle's safe perimeter), then the other fields with their own collision reviews. No single public release flips all nine walkers on at once. Each enablement is behind a scene flag and retains the current orbit-only path as rollback.
