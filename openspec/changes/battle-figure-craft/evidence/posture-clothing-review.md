# Posture and clothing revision

> Historical review, retained for the rejected intermediate model. See [current-form-review.md](current-form-review.md) for the current qamīṣ/closed-fist implementation and updated costs; this file's garment names and measurements are not current.

## Owner feedback and verdict

The previous figure was judged honestly as **not ready**: the narrow waist, flared contrasting lower tunic and long green headcloth tail made the silhouette ambiguous; the headcloth read as a cap; the fixed pelvis left the knees visibly flexed during standing and actions. That feedback is accepted as a design defect, not treated as a matter of taste that overrides anatomy.

The current candidate is a **revised private study**, not a final accepted field person. [Before/after posture comparison](figure-posture-first-pass.webp), [current neutral/dawn cloth inspection](cloth-revision-review.webp), and the full body/stride imagery document the changes.

## Changes made

- **Tunic:** less waist taper, almost straight sides and substantially less lower flare. Torso and lower tunic now share the same warm cloth family rather than a high-contrast top and skirt. Shoulders and upper-leg forms are less attenuated. This is an art-direction choice for a general anonymous figure, not an assertion about a particular historical man's identity or exact clothing.
- **Cloth palette:** warm undyed cloth, muted earth trousers and leather, and taupe/umber wound cloth. The former green cap has no distinctive green material or rigid helmet-like shape. Procedural materials still require no texture or concealed face layer.
- **Wound cloth:** four tilted, overlapping ribbon turns with rolled edges, differing volumes and a shaped crown. The back is visibly layered; the tail is shorter and tucked toward the shoulder. It is deliberately simplified, not a photoreal turban reconstruction.
- **Standing support:** hip height and placement now come from leg reach. The approximated segment lengths are `0.425 m` and `0.400 m`; standing has an interior knee angle of approximately **170°**, rather than the former visibly crouched fixed-height solve. [Knee/contact samples](figure-v1-probe.json) include this angle by leg and flag.
- **Walking:** the pelvis now travels with the root instead of staying behind at toe-off. The first reach-based revision caused a `0.092 m` leg reach failure during uphill support transfer; that candidate was rejected, the centered travel/support calculation was corrected, and the complete probe passes again. Stance targets remain ground-sampled and heel/toe anchored. Uphill planted poses naturally flex where the terrain and step require it; an uphill step is not mislabeled as standing straight.
- **Idle and relative arm targets:** relaxed hanging hands remain attached as the pelvis changes, rather than floating at the old fixed world height.

## Verification

`node --check` passes for the figure source and probe. The complete body, melee and bow probe retains zero console errors and passes the declared contact/replay limits. Current visible body geometry is **1,974 triangles / 12 body calls**; a sword-and-shield figure is **2,308 triangles / 14 figure calls**, spear **2,076 / 13**, and bow **~2,230 / 15** including its mutable string and arrow. The ground and optional nonhuman strike post are excluded from these figure-call numbers.

## Still visible limitations

1. Low-poly limb planes and uniform garment sections remain more regular than the licensed animal references.
2. Wound-cloth overlap is an explicitly simplified band construction; a thick top rim remains, especially in the front silhouette. It is subject to further sculpt refinement, not “solved” by a color change alone.
3. The user-feedback correction has not been granted production approval. No public route, ledger role, named person or crowd is replaced. Future allied and opposing formations may share rig/geometry definitions, but require distinct garment variants rather than a villain palette or unsupported uniforms, and each historical field retains its own evidence and approval gate.
