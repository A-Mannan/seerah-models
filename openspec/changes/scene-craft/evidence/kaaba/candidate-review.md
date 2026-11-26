# Kaʿbah candidate review · private 8 AH replacement

Recorded 2026-11-26. Tasks 3.2 and 3.3; implementation and comparison evidence for 3.4. Current source audit: [`audit.md`](audit.md). Raw before/after records: `before.json`, `after.json`.

## Candidate

- Private original procedural builder: `.taste-skill/scene-craft-kaaba.js`.
- The public `app/js/makkah.js` is unchanged. A private server response replaces only the Kaʿbah builder and preserves the shared materials/dimensions required by the key and roof-call marker.
- Continuous closed cloth volume, one generic stone footing, one quiet unlettered ḥizām, one plain closed door and one plain cloth curtain.
- Removed: mīzāb/lip, ornamental Black Stone corner frame and shine, top gold cap, roof parapet, door boss/chasing/heavy gilded furniture, embroidered sitara motifs and all texture maps.
- The corner's spatial role in the existing tawaf choreography is unchanged; no literal modern corner fixture is substituted.
- No interior, idol, person, sacred text, pseudo-inscription or new historical claim.

## Measured result

| Metric | Current live object | Private candidate |
| --- | ---: | ---: |
| Evaluated triangles | 460 | 1,176 |
| Meshes | 36 | **1** |
| Materials | 16 | **1** |
| Texture maps | 3 | **0** |
| Boundary / non-manifold edges in main cloth body | Not measured here | **0 / 0** |
| Degenerate triangles in main cloth body | Not measured here | **0** |
| Main-body watertight / signed volume | — | **Yes / +1506.8849** |
| Door state | Closed | Closed |

The candidate deliberately spends triangles on the continuous cloth and supported curtain rather than ornamental boxes. Its 720-triangle main body is closed with top and bottom caps. Door and curtain positions are computed from the actual deformed cloth surface; the hizām follows the same ring surface. The base top and cloth bottom meet at local Y = 0.22.

## Visual verification

- Four matched close directions at 1440×900 and 390×844: [`contact-before-desk.jpg`](contact-before-desk.jpg) versus [`contact-after-desk.jpg`](contact-after-desk.jpg).
- Four portrait-wide directions restore the whole building instead of cropping the crown: [`contact-after-phone-wide.jpg`](contact-after-phone-wide.jpg).
- Four field-distance directions at both viewports: [`contact-after-field-desk.jpg`](contact-after-field-desk.jpg) and [`contact-after-field-phone.jpg`](contact-after-field-phone.jpg).
- All recorded after views have zero console exceptions. The existing open Ḥaram, worn maṭāf, Ḥijr, labels and choreography remain in place; no post-grade change is used.

## Three weakest results → fixes → recapture

1. **The existing door, corner fitting and embroidery read as later ornamental fixtures.** Removed rather than beautified. The plain closed door and quiet curtain now preserve the supported roles without modern-looking furniture.
2. **The first private replacement made those plain attachments too dark to read.** Increased material contrast—not exposure—and strengthened real cloth/curtain folds. The door, curtain and quiet gold band now read in the matched close plates.
3. **The desktop close camera cropped the candidate on the phone.** Added explicit portrait-wide endpoints and separate field-distance views. Every direction now shows the complete building and its Ḥaram relationship at both viewports.

## Remaining limits and owner gate

- Dimensions and the plain curtain/base remain documented generic approximations, not surveyed 8 AH claims. Cloth folds stay deliberately restrained at field distance.
- No literal Black Stone fitting is reconstructed. The corner remains a spatial/choreographic anchor, not an invented ornamental object.
- Physical-phone performance, complete route regression and explicit owner visual acceptance remain pending. **No public `makkah.js` replacement has been made and 3.4 remains open for that acceptance gate.**
