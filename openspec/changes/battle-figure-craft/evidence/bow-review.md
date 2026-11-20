# Unified bow, string and arrow review

## Executed evidence

`node .taste-skill/probe-figure-craft.mjs` samples **97 frames per 2.4 s bow cycle**, on flat ground and the nonhistorical slope, at desktop and portrait sizes. [Bow record](bow-v1-probe.json) includes the contact point, both nocks, string span endpoints, drawing hand, arrow tail, release identity, initial velocity, elapsed flight time, termination and arrow direction at each sample.

- [Desktop full cycle](bow-v1-desktop-flat-motion.webp), [portrait cycle](bow-v1-portrait-flat-motion.webp), and [oblique hold](bow-v1-desktop-flat-quarter.png).
- The oblique and wider side cameras expose the whole weapon, rather than clipping its upper limb or allowing the closer spear-like foreshortening to conceal the bow form.
- Flat-ground and slope tests include live and terminated arrows, absolute replay after release, shuffled seeks and four-rate transport.

## Three weakest findings and corrections

1. **The drawing hand failed to reach the string.** The first hold was too far forward: maximum error was **0.07185 m**, with a **0.07184 m** arm overreach. The hold and initial nock were revised to remain within two-link arm reach. Reducing motion still evaluates nocked draw, not an autonomous action.
2. **An early full-draw/release origin mismatch was an attachment failure.** The first reach failure also produced approximately **0.00399 m** of release-origin mismatch. The revised direct vector-chain and reachable hand targets produce release origins at full draw, not at a nearby clamped hand position.
3. **The evaluation covered more than nominal pass counts.** The first capture cropped the bow crown and obscured the draw; wider side and oblique cameras were introduced. An inventory visibility bug also counted descendants whose parent shaft had `visible=true` while an ancestor was hidden. Visibility now follows every ancestor, so hidden equipment does not inflate the recorded active-geometry inventory.

## Current numerical results

Across all three tested configurations:

- Drawing-hand/string point maximum: **3.25e-16 m**.
- Arrow-tail/string point: **0 m**.
- Bow-hand nock contact: **0 m**.
- Upper/lower nock and both mutable-span contact errors: below **4.9e-8 m**.
- Arm overreach: **0**.
- Full-draw versus released-origin discrepancy: below **3.2e-16 m**.
- Arrow trajectory reconstruction and facing direction: below **1.8e-15 m** / **2.3e-16** respectively (the highest figures across all cases).
- Rest-string two-span length equals the nock-to-nock span; both nock endpoint tests pass.
- One evaluated arrow exists before and after loose. Action switching sets its active count to zero outside bow mode. No persistent arrow pool or independently timed spawn survives a seek.
- Replay after release and all four rate comparisons match the stable state hash. Replaying phase `0.67` in cycles 0 and 1 produces the same position within `5.2e-15 m` and different cycle-derived release IDs (`0`, `1`).
- Reduced motion remains at the same composed pose. It does not advance draw, release or flight.

The string has **two mutable ribbon spans, four triangles total**; the arc geometry and arrow are project-authored. The benchmark arrow formula includes gravity and a ground-height calculation from the sampled terrain, not a historical velocity or field trajectory claim. On the slope, stance-foot error is `0.000395 m`, under its declared `0.015 m` limit; that limit is not incorrectly replaced with the tighter weapon-contact tolerance.

Bow mode currently reports **15 figure draw calls and about 2,230 triangles**; the 3,500 / 16-added-call ceilings are separately checked in the cost evidence, not inferred from geometry appearance.

## Visual limits

The stretched bowstring, hand endpoint and arrow trajectory are visible and numerically joined, but the arm posture remains schematic and the draw hand is not equally legible from every angle. The bow is a faceted study stave, not a licensed final weapon. These images do not grant public archer approval, replace Uhud's historical staging, or establish that production arrows will use an identical flight model. No field, arrow parameter, fighter count or lean-to choreography has changed.
