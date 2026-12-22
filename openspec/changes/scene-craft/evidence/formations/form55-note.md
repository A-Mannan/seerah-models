# form55 — scene-craft 5.5 feasibility (private, non-adopting)

**Verdict: PARTIAL privately / OWNER-BLOCKED live.** A private candidate can be built and
validated without touching live fields (done below), but 5.5 as written cannot be satisfied
or closed in a live field today. Task text (scene-craft/tasks.md:45): improve formations
"by deriving mass shapes from the accepted near body/equipment **when that adoption is
approved**". That adoption is not approved. Nothing in `app/`, ledgers, routes, or task
checkboxes was changed; all new files carry the `form55-` prefix in `.taste-skill/`.

## Exact blockers

1. **Adoption precondition unmet** (`battle-figure-craft/evidence/owner-verdicts.md`):
   only the wound turban is accepted (2026-11-20, closed to rework). Complete walking
   figure: not accepted, self-review rejection stands. Mailed helmet, sword, spear, bow,
   and the instanced six-figure representation: all pending visual verdicts. Public field
   adoption: **blocked** — no ledger-backed role selected (6.2), no fallback integration
   or before/after capture (6.3). Scene-craft design rule 6 repeats the same gate.
2. **The mass inherits the rejected walk.** Near/mass agreement is ≤1e-5 m, so a derived
   mass faithfully reproduces the known defect: static qamīṣ front at +0.112 m, sampled
   trouser front at +0.25078 m (`self-review.md`, `private-review.md` weakest #1).
   Short-stride, front-ease, and depth-mask fixes were measured and rejected; it cannot
   be papered over in the bake (single-material instanced path).
3. **Verbatim derivation does not scale to ledger counts.** Measured here and in
   `formation-probe.json`: 3,036 tris/man (turban walk; 2,756 mailed; 3,372 sword).
   × live `ENGINE.crowd.build` counts (badr/uhud/khandaq/khaybar/mutah/hunayn.js):

   | Field mass | Men | Verbatim tris |
   |---|---:|---:|
   | Badr 313+1000 | 1,313 | 3,986,268 |
   | Uhud 700+3000 | 3,700 | 11,233,200 |
   | Khaybar (Muslim) | 1,400 | 4,250,400 |
   | Muʿtah 3000+6000 | 9,000 | 27,324,000 |
   | Khandaq 3000+10000 | 13,000 | 39,468,000 |
   | Ḥunayn 12000+5000+100 | 17,100 | 51,915,600 |

   Reference: the whole live Badr turn-phase scene is 192 calls / 935,826 tris
   (`existing-controls.json`). Verbatim Badr mass alone is ~4.3× that. Live mega-masses
   already use `figLite` for this reason. Any real 5.5 must therefore be a **low-poly
   silhouette derivation** at a per-man budget comparable to the current crowd — a new,
   unapproved design step, not covered by battle-figure 5.1 evidence.
4. **Live faction distinction currently violates 5.5's second clause** (engine.js
   `ENGINE.crowd.build`, lines 1698–1703, 1778–1790): head colour is faction-coded
   (`0xbfb49d` vs `0x463d32` — skin-tone light/dark), and body/leg/belt/cloth/shield/rim
   palettes are light-vs-dark by side. Kit-form cues exist (turban cylinder vs helm
   sphere, shieldsPer 2 vs 3, gold vs iron rims, spear h 1.9 vs 2.15, band spears 3 vs 7
   at lines 817/834) but are entangled with luminance. Unifying head/skin is separable
   from near-adoption, yet still a public palette change needing owner visual acceptance
   (scene-craft 7.2); banner cloth is likewise light (`0xf2ead8`) vs dark (`0x342c22`),
   and the 8.8 flags audit protects identity/event standards (e.g. Musʿab's white
   standard, BADR-013) — no blanket recolour/delete without ledger review.
5. **Real labels unexercised privately.** Engine label gating, honorifics, Urdu/RTL and
   collision are field-integrated systems; the bench chips below are only a proxy.

## Private candidate built and validated (smallest safe version)

Files: `form55-lab.html`, `form55-probe.mjs`, `form55-result.json`,
`form55-desktop.png`, `form55-portrait.png` (all in `.taste-skill/`). It loads the
private builder read-only, stages two nonhistorical 6-figure baked formations
(turban kit vs mailed kit) with **identical standards** (same pole, cloth colour/size,
finial) and label chips, same skin for both.

- Source audit: one kit-independent skin constant `0xa98268` in figure-craft `make()`;
  kit branches change headwear/mail only. Screenshots confirm identical skin/hands.
- Distinction shown is by **form**: wound turban vs iron helmet/nasal + mail coat;
  lower garment and skin identical. Honest limit: mail torso is dark grey kit material —
  whether that still reads as light/dark coding is an owner visual question, and the
  mailed kit itself is pending verdict.
- Desktop 1440×900 and portrait 390×844: **PASS**, 0 console errors, deterministic
  repeat after shuffled seek, walk/sword near-vs-baked compare 0 (≤1e-5), 6 batches per
  formation, 0 mixers, 19 calls / 34,974 tris total. Portrait needs 26 m to frame the
  whole group (figures small — the honest field-distance read). Walk frames inherit
  blocker 2; standards/labels are proxies (blocker 5). Counts are explicitly
  "nonhistorical representative squad", never ledger counts.

## Reusable existing evidence (no rebuild needed)

`battle-figure-craft/evidence/formation-probe.json` (near=mass ≤1e-5, batches, costs,
both kits/viewports), `private-review.md`, `self-review.md` (walk defect + rejected
fixes), `owner-verdicts.md` (only blocker 1), `existing-controls.json` (live scene
costs), `scene-craft/evidence/flags/review.md` (8.8 standards are identity markers).

## Smallest safe unblock path (owner decisions, in order)

1. Walking-cloth design decision (approve static-cloth limitation at a lower gait
   target, or commission a garment redesign) + verdicts on mailed kit and instanced
   representation — battle-figure 6.1.
2. Select ONE ledger-backed anonymous role and reconcile depiction permission (6.2).
3. Derive a low-poly mass at live-crowd budget (not 3,036/man), unify head/skin palette
   while keeping turban/helm, shield, spear and standard form cues; keep band
   standards/labels/honorifics/Urdu intact; matched before/after at both viewports (6.3).

Until step 1, 5.5 stays **owner-blocked**; the form55 bench only proves the
form/kit-without-skin-coding half is buildable privately.
