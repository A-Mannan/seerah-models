# Cargo revision — private bench review

**Date:** 17 Nov 2026  
**Trigger:** the owner reviewed the first packed-mount set and chose **“Revise cargo first.”** No live route was changed.

## What the first review exposed

- The camel's sampled red saddle shell read as a rigid tent over the hump.
- Its pannier read as a hard suitcase, and some over-back straps read as upright handles.
- Moving the load aft without redesigning it did not solve those silhouette failures; intermediate candidates were rejected rather than presented as fixes.
- A caravan probe exposed a separate bench-only defect: cloned mounts were constructed but not added to the scene. The probe now adds each clone and renders three independent transforms.
- Shared-helper edits briefly changed the horse's bags. The previously reviewed horse shell, panniers, straps and bedroll treatment was restored and recaptured.

## Record status

The v16 account below is retained as an intermediate review. The current v19 verdict, refreshed captures and numerical results are in [bench-review.md](bench-review.md).

## Earlier gathered-sack candidate (superseded)

- The **horse retains** its measured two-axis saddle shell, spine-seated bedroll and panniers.
- The **dromedary load station is aft of the hump**, at 44% from the tail chain to the neck chain. Its visible hump-spanning shell, long over-back straps and separate bedroll are removed.
- Two **gathered cloth sacks** sit lower on the barrel. Each has a fuller lower body, a narrowed tied neck and a short flank hanger. They remain spine-attached through the measured cargo group.
- The camel remains a one-humped dromedary. No rider, human face, Prophet depiction, historical claim or public choreography was added.
- The three-camel frame is a transform/clone test only; it does not assert a caravan count.

## Evidence

All captures are 1440×900 desktop bench frames. They are not physical-phone evidence.

| Review | File | Capture result |
|---|---|---|
| Revised camel, broadside | `mounts-camel-packed-side.png` | 0 console errors |
| Revised camel, three-quarter | `mounts-camel-packed-twenty.png` | 0 console errors |
| Revised camel, rear attachment | `mounts-camel-packed-rear.png` | 0 console errors |
| Three independently positioned/rotated camels and load variants | `mounts-camel-caravan.png` | 0 console errors |
| Restored horse, broadside | `mounts-horse-packed-side.png` | 0 console errors |
| Restored horse, three-quarter | `mounts-horse-packed-twenty.png` | 0 console errors |

The camel shots use walk clip `Take 001_1` and flat shading. The horse shots use `Walk`, procedural tack, packs and flat shading, with defective source meshes `Object_21` and `Object_18` hidden.

## Verification and gate

- Private-bench JavaScript extraction: `node --check` passed.
- Every `app/js/*.js` script: `node --check` passed (24 files).
- `openspec validate believable-mounts --strict`: passed.
- No `app/hijrah.html`, `app/js/hijrah.js` or public-route integration change has been made.

## Latest bench result — v16, not cleared for integration

- V11 hoops stood clear of the back and ended above round sacks. V12 broadened the bags but sampled leg vertices into the pad and tipped the whole load. V13 eliminated the obvious spikes but buried the cloth and lashing. V14 aligned the construction and placement heights but the hide still broke through the pad in rear view; v15 improved conformance but retained visible breakthrough.
- V16 uses upper intersections of posed skin triangles, a thicker aft cloth, continuous flat lashings, and broader upright panniers. The rear still no longer shows the obvious hide breakthrough; the three-quarter shot now reads as a slung load. The rear also exposes the remaining straight spans at the transition to the bags, and the bags look more rigid than the imported animal's sculpted forms. Neither is an acceptance pass.
- In the horse close-up the cheekpiece passes behind the eye, the noseband reads at the muzzle, and the rein reaches the front of the saddle. The bench has no rider; hand contact is not proven. Other angles and clips still need review.
- [Current contact sheet](mounts-v16-review.webp): walk snapshots at 0.10, 0.48 and 1.35 s for camel, 0.27 s for horse. Five desktop browser captures (including the separate three-camel check) had zero console and bench setup errors. Seeking away and back reproduced the sampled bone matrices and fitting vertex positions exactly in all five. This tests repeated bench seeks, not playback at all four speeds, ground contact, or motion quality.
- No live route was changed. Integrated seating, terrain contact, full-phase acceptance, Khronos validation, real-time performance and physical-device testing remain open.
