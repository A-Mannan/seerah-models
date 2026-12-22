# Khaybar KHY-008–014 transport/continuity gate

**Verdict: PASS** for the repaired private candidate. The failing values quoted from `khy-actions.json` are the frozen `upright5-detail` baseline, not this candidate; that file is retained as rejected baseline evidence.

## Fixed inputs

| file | SHA-256 |
|---|---|
| `.taste-skill/scene-craft-khaybar-upright6-actions.js` | `7b70eaa96c7b8d5503af8596a1aa17ea2cfd35796854d91e84598920bbdab951` |
| `.taste-skill/scene-craft-khaybar-actions-engine.js` | `7a51499e6849717b6889c625da97798c3b3449f5ce8a8c69d594974962206bfe` |
| `.taste-skill/probe-scene-craft-khaybar-actions.mjs` | `5f5258cb938bc64caa178ffb9410601dd50a8d22aa44ce1fec12b9662e5c5fe7` |
| `openspec/changes/scene-craft/evidence/actions/khy-actions-transport.json` | `c99b7b651e11b12268123b52304e5b7b4ebbae0f3c7c3f6e3c2e3670bc5f20f2` |

## What failed in the baseline

`khy-actions.json` (scene `2d4a18fe…`, frozen `upright5-detail`):

- Every rate: `sameStoryTime=true`, `repeat=false`.
- ʿAlī max sampled jump `18.178 m` at `t≈0.3033`.

## Isolation

1. **`repeat=false` was a seek-order/state-leak artifact.** The signature compared every matrix, including the armature of figures hidden in phases 2–3. A seek from phase 4 back to phase 2 left those invisible arms stale. `sameStoryTime` stayed true because the base matrix was captured before any phase-4 seek; `repeat` became false because the second pass ran after one. The scene now returns hidden duel roots, arms, standards and labels to a canonical rest whenever phase < 4. The signature was not weakened: it still includes the three figures, both arm chains, both weapons, both standards, both gate leaves, the ram and visibility.
2. **The 18.178 m ʿAlī jump was a real phase-boundary pop.** After the 18→42 s duel expansion, `applyDuel` received `t * DUEL_MAP` instead of `t / DUEL_MAP`. At the `t=0.30` shot boundary the duel timeline was still at old `t≈0.129`, so ʿAlī was at the duel start `(56,22)` while `applyGateAction` placed him at the gate path `(71,32.2)`. Correcting the map and starting the gate path at his duel-end point `(70.55,34.15)` removes it. No ledger action, ID, name, honorific, count, person or event changed; the private engine copy only turns the existing sword blade forward from the fist.

## Current result (`khy-actions-transport.json`)

Both **desktop 1440×900** and **portrait 390×844**:

- `deterministic=true`, `diffs=[]`, `diffRoots=[]`.
- All four rates **0.5× / 1× / 1.5× / 2×**: `repeat=true`, `sameStoryTime=true`, `bad=[]`.
- Reduced motion: `reduce=true`, `sameStoryTime=true`, `deterministic=true`, all four rates pass.
- Phase boundary `0.2999 → 0.3001`: ʿAlī `0.0123 m`, gate `0 m`, arm `0.100 rad`.
- Other boundaries: grip `0.006 m`, detach `0`, carry start `0.009 m`, plant `0.009 m`, release `0`.
- Zero console errors.

The dense sweep's `ali:0.49 m` and `gate:0.54 m` maxima are per-sample walking/turning movement (0.14 s step), not discontinuities; the explicit boundary pairs above are the continuity gate. The `0.30` shot cut retains a small `0.100 rad` arm transition, not a position pop.

## Scope

This compact pass verifies transport/continuity only. It does not rerun the broad field/close plates, does not close task 8.5, does not touch public files, ledgers, `review.md` or checkboxes, and does not claim owner visual acceptance.
