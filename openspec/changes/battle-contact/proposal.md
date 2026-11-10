# Proposal

## Why

The fighting is *staged* but it never *lands*. `crowd.update` swings each weapon arm on its own
clock, so two men in a fight ring swing past each other and no blade ever meets another. `AUDIO.melee()`
exists and plays a recorded clash, but nothing calls it at a moment of contact — sound is cued per
phase, not per blow. Arrows fly on a corrected yaw-then-pitch arc and then simply stop existing:
`updateArrows` sets `ar.live = false` when the flight passes `t = 1`, so nothing sticks in the
ground, the shield or the post. Cavalry ranks are one anchor with a fixed offset, so charging lines
press into each other and pass through.

That is the same gap the owner named — "sword clashing" — and it is a motion-and-event problem, not
a shape problem. `carved-cast` fixes what the objects look like; this change fixes what happens when
they meet. They touch different files and can run in parallel.

## What Changes

- **Contact as one event.** A blow that lands SHALL produce a single contact record — attacker,
  defender, world point, kind — and everything that should happen at that instant happens from it:
  the spark or dust, the recorded clash or thud, the defender's reaction and the director's impact
  frame all fire on the same frame instead of on four different timers.

- **Blows land in pairs.** The fight ring and the champion duels get paired choreography: raise,
  swing, a clash at the blades' meeting point, a recoil and a recovery, with the defender's reaction
  owned by the defender. The two figures share one clock rather than each running its own swing.

- **Missiles leave a mark.** A landed arrow stays where it landed — shield, ground, palisade — for a
  readable beat, with a dust puff on arrival, and returns to the pool only after it fades. The
  arrow pool never starves and no arrow disappears in mid-air.

- **Ranks press without passing through.** Adjacent ranks in a charge get a lateral offset and a
  small speed variation, so a horse line reads as a mass under pressure rather than interpenetrating
  rows.

- **Sound belongs to the contact.** Every clash and thud SHALL be triggered by the contact that
  caused it. If audio is muted, blocked or unbooted, the visual still fires; if the visual is
  reduced, the sound still fires.

- **Seek-safe by construction.** The model is scrubbed, not simulated: any phase can be dragged
  backwards. Contact SHALL be derived from the clock each frame and fire once per crossing, with
  edge state reset on a phase cut, so scrubbing produces no duplicate clashes, no missing ones and
  no drift.

**Out of scope:** any change to geometry, materials or the figure language (`carved-cast` owns
that); camera shakes and mid-phase cuts, which the standing spec forbids without explicit owner
approval — the existing director `IMPACTS` amplitude is reused as-is, not increased; who falls, how
many and when, which stays the scene's plan and the ledger's claim; new historical claims, new gear,
new ledger entries; narration, captions, info cards or scholar's mode; textures, StableGen, skinning;
pushing to GitHub.

## Capabilities

### New Capabilities

None. This change alters the behaviour the series' existing visual contract already governs.

### Modified Capabilities

- `battle-visual-quality`: adds **Blows land in pairs**, **A landed missile leaves a mark**,
  **Sound belongs to the contact**, **Ranks press without interpenetrating**, and **Contact never
  decides the ledger** — five new requirements, no existing requirement rewritten, so this delta
  can land independently of `carved-cast`.

## Impact

- Additive: `app/js/engine.js` — a contact registry with deterministic edge detection, charged
  flight for the arrow pool, and per-rank jostle in `cavalry.update`.
- Touched: `app/js/audio.js` — a contact cue path beside the phase cue path, using the recordings
  already in `app/assets/audio/`.
- Touched: the field modules that stage fights — Badr's duel, Uhud's ring and rout, Khandaq's ring,
  Khaybar's gate, Ḥunayn's defile — which declare their pairs instead of relying on independent
  swings.
- Untouched: geometry, materials, the shell, the gate, labels, copy, `data/ledger/*.json`.
- Measured: draw calls and triangles at 390×844 must not change; contact adds no mesh, reusing the
  existing spark, dust and arrow pools.
- Risk: too many simultaneous contacts on the largest field could flood the audio layer. Mitigation
  is a per-frame budget on contact sounds, with visuals unaffected.