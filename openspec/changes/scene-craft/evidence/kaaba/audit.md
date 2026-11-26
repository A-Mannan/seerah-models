# Kaʿbah audit · current 8 AH model

Recorded 2026-11-25. Task 3.1. Visual records: [`before.json`](before.json), [`contact-before-desk.jpg`](contact-before-desk.jpg), [`contact-before-phone.jpg`](contact-before-phone.jpg). No external image or modern photographed fixture is used as an 8 AH reference.

## Measured current object

- Source: `app/js/makkah.js`, SHA-256 in `before.json`.
- Four custom exterior directions at the House phase, 1440×900 and 390×844; zero console errors and `doorOpen: false`.
- **460 evaluated triangles, 36 meshes, 16 materials, three generated textures.**
- Current schematic dimensions: 11.4 × 12.4 × 10.8 units, plus a 0.34-unit base. The ledger does not supply surveyed dimensions, so these remain an established generic approximation—not a newly validated measurement.
- The phone close views use the same custom camera as desktop and can crop the crown/side. That is a probe-camera limitation to correct in the candidate's portrait endpoints, not evidence of a public phase-camera defect.

## Historical anchors used by this audit

- **MAK-032, CERTAIN:** the House was covered on the day of the conquest; the model's existing ledger note carries the gold band and forbids invented inscription/verse.
- **MAK-017, CERTAIN:** closed door and no recreated interior or idol image.
- **MAK-019, CERTAIN:** the corner matters to the tawaf/pointing beat.
- **MAK-020, REPORTED:** the key and closed-door/custody beat.
- **MAK-022, REPORTED:** the roof adhan is carried by label/open sky, never a figure.
- **MAK-029, REPORTED:** a curtain is mentioned; this does not evidence the present embroidered sitara design.

## Keep / refine / remove

| Feature | Existing form and visual finding | Historical finding | Decision for the private candidate |
| --- | --- | --- | --- |
| Main covered volume | Hard box with a slight flared hem; strong black silhouette but almost no cloth response. | Covering is CERTAIN (MAK-032). Exact dimensions remain schematic. | **Refine.** Preserve the closed plan/orientation and approximate mass; author a closed low-frequency cloth volume with restrained panel sag/folds and a measured base. No interior. |
| Shadharwān / base | Two pale shallow steps with bright nosings; visually reads as later dressed marble work. | No ledger entry specifies the two-step marble treatment. | **Refine toward removal.** Replace with one restrained generic stone footing or omit it if it cannot be supported. Do not claim a dated shadharwān profile. |
| Cloth hem | Separate slightly enlarged black box at the foot. | Cloth covering is supported; a rigid flared box is only an approximation. | **Refine.** Fold the hem out of the continuous cloth surface, not a second box. |
| Ḥizām | Gold-textured belt with repeated rings/interlace. | A gold band is explicitly retained by MAK-032's ledger note; the exact interlace is not evidenced. | **Refine.** Keep one supported, unlettered band with quiet selvedges. Remove the invented interlace and do not add text. |
| Top gold cap band | Continuous bright gold strip around the crown; visually reads as modern roof trim. | No separate support for this fixture. | **Remove.** Do not duplicate the supported ḥizām at the roof edge. |
| Door leaf | Large gilded panel, central boss, chasing, centre joint and heavy raised gold frame. It dominates the NE face. | A closed door is supported (MAK-017/020); this ornamental gilded treatment is not. | **Refine heavily.** Keep the door closed at the established location with a plain restrained leaf/frame. Remove boss, chasing and modern-looking gilded furniture. No doorway interior. |
| Sitara and fold strips | Embroidered hanging with diamond motifs, line patterns, fringe and two rigid dark fold boxes. | MAK-029 supports a curtain, not this design. | **Refine heavily.** A plain cloth hanging may remain as a generic approximation. Remove diamond/line motifs, fringe ornament and box-fold stand-ins; use real low-resolution cloth folds if retained. |
| Black Stone / corner frame | Gold side strips, rectangular gold plate, rectangular dark stone and shine facet; reads like an electrical outlet beside the door. | The corner is supported by MAK-019, but this metal frame and literal stone treatment are not described. | **Remove current fixture; retain only a restrained corner cue if required by choreography.** No literal modern silver/gold frame, shine or invented stone geometry. |
| Mīzāb and lip | Gold channel projecting from the west roof edge. | No Makkah-ledger support for the 8 AH fixture. | **Remove.** Do not back-project the later rainwater fitting into 8 AH. |
| Roof plane | Pale flat slab closes the top. | A closed exterior is necessary; the roof adhan exists only as a reported label beat. | **Refine.** Keep a restrained closed cap with no interior or figure. |
| Roof parapet | Four low pale parapet boxes. | No support for the specific crown furniture. | **Remove unless needed to close the exterior.** The candidate should not use roof furniture merely to add detail. |
| Kiswa texture | Generated horizontal fibre marks and panel seams; no writing. Random generation is not deterministic. | Generic cloth panel treatment is acceptable; no inscription is allowed. | **Refine.** Use deterministic low-frequency cloth/fibre variation only where visible. Form must carry the read without the texture. |
| Ḥizām / sitara textures | Geometric circles, interlace, diamonds and horizontal rules, explicitly non-verbal but still invented ornament. | Only the plain gold band and a curtain have support; the motifs do not. | **Remove motif maps.** No pseudo-Arabic, generated writing or decorative substitute for missing evidence. |

## Craft consequences

1. Preserve the strong black-cloth mass, closed door, corner relationship and open Ḥaram/maṭāf. Do not move an event station to make a prettier view.
2. Spend geometry on continuous cloth planes and supported attachments, not ornamental boxes. The low-poly animal lesson is **connected silhouette and decisive planes**, not a higher polygon count.
3. Keep the candidate within the small-architecture ceiling but set a practical target of roughly **600–1,500 evaluated triangles and 1–3 material/draw groups**, replacing 36 meshes/16 materials with shared baked surfaces. These are targets, not permission to remove supported form.
4. Portrait endpoints must be supplied per direction; the same close desktop camera crops the building on a phone.
5. Any retained gold is quiet geometry/material only. No inscription, pseudo-inscription, modern fixture, idol, person or interior is introduced.
