# Robustness review (task 5.3)

## Method

`node .taste-skill/probe-robustness.mjs`. Same loopback lab serve and CDP harness as the other private probes; no new page, dependency or route.

Every check compares a **freshly loaded page** against a page that has already been through the whole abuse sequence, so a state leak has to appear as a concrete hash, inventory or contact difference. Full record: [robustness-v1-probe.json](robustness-v1-probe.json).

## Two defects found and fixed

1. **Spear slide leaked across action changes.** `combatPose` sets `eq.spear.shaft.position.y = s.slide` only inside the spear branch. After `spear → idle`, the shaft retained the last thrust offset. Measured: six joint matrices differed by up to **0.11247 m** between a clean idle load and an idle load reached via spear. Fixed in `FIGURE.pose` by restoring the authored shaft translation before the action branch.
2. **Arrow kept its last bow transform in idle.** `eq.arrow.position/quaternion` are only written by `bowPose`. `Single evaluated arrow` and its `Arrow tail anchor` still carried the fired pose (matrix translation up to **1.315**) after `bow → idle`. Fixed by resetting that transform to identity alongside the shaft reset.

The same `pose()` entry point is used by the instanced bake, so both near and formation representations inherit the correction.

A third failing result was caused by the probe itself, not the rig: the resize check compared a hash taken while action `bow` was active against the `walk` reference. The probe now pins the action and keeps the page's own pre-resize hash as the primary control; it also cross-checks that control against a clean desktop load. No rig change was made for that item.

## Executed checks and results

| 5.3 clause | Executed check | Result |
|---|---|---|
| rapid action changes | 10 alternating actions × 7 seeks each, then 5-action hash comparison vs clean loads | PASS, all five hashes equal |
| shuffled scrubs | 200 deterministic random seeks in `[0,1.9]` | PASS, included in the churn chain before comparison |
| replay | the same 6-time seek sequence run twice | PASS, hashes bit-identical |
| pause | play → frames → pause → frames | PASS, clock held at `.2667` |
| four speeds | `.5/1/1.5/2` stepped to `t=.347`, per action | PASS, each equals a direct seek |
| reduced motion | repeated `.9` bow seeks, re-enable motion | PASS, stable hash and ≤1 arrow |
| resize / orientation | `1440×900 → 390×844 → 1440×900` | PASS, hash preserved both ways and equals a clean desktop load |
| hidden-tab resume | dispatched `visibilitychange` while playing | PASS, resumed clock within one frame (`+0.0167`), no leap |
| no stale LOD / pool accumulation | 40 further seeks per action after the churn | PASS, mesh inventory constant at **19** per action, ≤1 visible arrow |
| lab still interactive | `LAB.pick` after the sequence | PASS, three intersections returned |
| no console exceptions | collected over every page | PASS, empty |

## Regression guard

After the `pose()` fix, `probe-figure-craft.mjs` re-runs green with unchanged costs — idle **14 calls / 3,038 triangles**, sword **18 / 3,372**, spear **15 / 3,140**, all stance and attachment maxima at zero on flat ground and `.000395 m` on the nonhistorical slope. `probe-formation.mjs` also re-runs green: six batches per formation, mailed and unarmoured, unchanged triangles and zero pose error. The fix therefore neutralises inherited state without altering any accepted baseline pose.

This closes the private robustness clause of 5.3. It does **not** assert device performance, public-route safety or visual acceptance; those remain separate gates.
