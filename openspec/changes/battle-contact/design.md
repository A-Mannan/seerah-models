# Design

## Context

See `proposal.md` — Why. The mechanics this design has to work inside:

- **The model is scrubbed, not simulated.** Phases are dragged backwards and forwards; every scene's
  `update` is a function of `(phase, t)`. Any contact scheme with accumulated state drifts or
  double-fires the moment the clock reverses.
- **The swing is procedural.** `crowd.update` writes the weapon arm's instance matrix from an angle
  derived from the march and fight drivers; there is no armature and no keyframe to read a clash
  fraction from.
- **`AUDIO` is cue-per-phase.** `cue(i, table)` fires `sfx` / `crack` when a phase starts, and
  `melee()` / `volley()` exist but carry no moment. Recordings are real (CC0, `app/assets/audio/`).
- **Arrows are pooled and hard-terminated.** `updateArrows` clears `ar.live` once `t > 1`; the
  geometry stays in the scene, invisible.
- **The director already has impact frames.** `IMPACTS` is `{ph, t, amp}` and is consumed by the
  camera; this change reuses that channel and does not extend it.
- **Cavalry has one anchor per squadron.** `cavalry.update` writes every mount's matrix from a
  single anchor, a heading and the shared gait phase.

## Goals / Non-Goals

**Goals**
- One contact record per blow, driving every visible and audible consequence.
- Correct under scrubbing in both directions, with no accumulated state.
- Reuse the existing particle and audio pools; add no mesh and no draw call.

**Non-Goals**
- Any change to geometry, the figure kit, materials or the palette.
- Camera shakes, cuts or amplitude increases — the standing spec forbids them without approval.
- Deciding casualties; contact never touches the fall plan.
- Skinned or keyframed animation.

## Decisions

### Contact is derived from the clock, not published from it
Each staged pair computes its strike window from `t` and fires on the frame the clock crosses the
clash fraction. The engine holds one number per pair — the previous `t` — and nothing else.
*Alternative rejected:* a conventional event queue with subscribers. It is the obvious design and it
is wrong here, because a queue accumulates across a scrub: drag back ten seconds and it either
replays every clash in reverse or loses them. Derivation is idempotent by construction.

### A jump guard separates a frame step from a scrub
If the step between the last `t` and the current `t` exceeds a threshold, the pair resets without
firing. That is what keeps a backwards drag silent and a forward drag honest: crossing the window
forward fires once, crossing it backwards fires nothing.

### The clash point comes from the same angle the arm uses
The clash position is computed from the swing angle the crowd code already derives, not from a
hand-placed marker, so the spark lands where the weapon actually is when the arm reaches the strike
pose. Anything else drifts as soon as a scene changes its fight cadence.

### One contact, many consequences
The contact record is `{kind, point, a, b}`. Sparks, dust, sound and the director's impact all
consume it on the same frame. This is the whole point: today those four live on four different
timers, which is why the clash sound never coincides with anything on screen.

### Sound is budgeted, visuals are not
At most two contacts per frame may speak, with a short per-name interval and a voice cap, so a
massed melee does not turn into a wall of clashing. The visuals always fire. If audio is unbooted
or muted — which is the normal state before a gesture — the contact is silent and otherwise
unchanged.

### Spent arrows stand, then fade
The pool gains a `spent` state with the landing transform and a fade timer. On flight end the arrow
is seated at the impact point (clamped to the ground sampler so it does not sink or float), given a
slight pitch, and held for a readable beat. Spawning prefers a never-used arrow; it reuses a faded
one only when none is free, and it never removes a standing arrow early.

### Jostle is a hash, not a simulation
Per-rank lateral offset and speed variation come from the existing deterministic hash the crowd
already uses for its dispersion. No collisions, no state, no cost per frame beyond the offset the
instance write already does.

## Risks / Trade-offs

- **Paired contact reads as choreography** → keep the recoil short and the recovery asymmetrical;
  judge the ring at 390×844 as well as the desk, and drop the pairing on any pair that reads as a
  dance.
- **Audio floods on the largest field** → per-frame budget, per-name interval, voice cap; verify on
  Khandaq and Ḥunayn, which have the most staged melee.
- **Sparks cost draw calls** → reuse the existing spark and dust pools; confirm the field's draw-call
  count is unchanged at 390×844.
- **Arrows standing everywhere look like litter** → cap the standing count and shorten the hold on
  massed volleys versus the hero beat.
- **A scrub near a contact boundary double-fires** → the jump guard is the fix; verify by dragging
  back and forth across a clash a dozen times and listening.

## Migration Plan

1. Implement the contact registry and the jump guard; verify determinism with a probe that steps,
   reverses and jumps the clock.
2. Bind sound and visuals to the record; verify a clash produces spark, dust and sound on one frame.
3. Convert the fight ring on one field; verify the field's existing fall plan is unchanged.
4. Convert the champion duels; convert the remaining fields.
5. Give arrows a landing; verify the pool under a sustained volley.
6. Add the charge jostle; verify interpenetration is gone in a side-on charge.
7. Gates, `PROGRESS.md`, build letter, local commit, request push approval.

**Rollback:** omit `pairs` from a scene and it falls back to today's independent swings; remove the
`spent` state and arrows behave as before. No data migration.

## Open Questions

- How many pairs each ring carries, and whether the champion duels use the same pair model or a
  heavier one — scene configuration, answerable during authoring without changing the engine
  contract.
- Whether massed volleys keep their arrows standing at all, or fade them faster than the hero beat —
  a legibility question to settle against the 390×844 frame.