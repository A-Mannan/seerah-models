# Design · Scene craft

## 1. The direction

**A field of carved evidence, not a catalogue of upgraded primitives.** Each object is judged in the camera that tells its story: a hero silhouette at 2–8 m, a formation marker at 20 m, or a landscape family at 60 m and beyond. Detail that cannot be read there is cost without benefit. The current hybrid maquette remains the target: sculpted matte volumes, a dawn key, restrained material response, no face geometry, no photorealistic texture patch pasted beside carved neighbours. Scene composition and readable action are the primary acceptance targets; shadows and ambient motion are not.

The scene's source code remains vanilla JS + Three.js r128. New forms may be original procedural surfaces or explicitly inventoried zero-cost third-party geometry with verified rights, source/derivative hashes and validation evidence. The selected static goat, sheep, acacia and date-palm candidates in `evidence/model-decisions.md` follow the latter path and remain private until their acceptance gates. Live forms are instanced/baked through the existing merge conventions. No automatic rig retargeting, runtime dependency, paid model or forced static bake of a dynamic part.

## 2. Asset inventory and priority

The inventory records the actual builders found in the repository, not a wish list. It does not imply every object must be replaced.

| Priority | Family and current implementation | Current limitation to prove before/after | Historical gate |
| --- | --- | --- | --- |
| P0 | **Goats and sheep** — `hijrah.js:1383 goatAt`, `:1470 sheep`; also Umm Maʿbad at `:1826` | Spherical bodies/heads, straight cylinder legs, weak species read at close range; no contact/gait proof | Existing stations only: HIJ-011/019, plus HIJ-016's noon sheep; preserve counts unless the ledger is deliberately amended |
| P0 | **Kaʿbah and open Ḥaram** — `makkah.js:350–458` | Box under a textured covering, rectangular fixtures and hard-edge drape; attachments must not imply modern 8 AH fixtures | Ledger before form. No modern-looking reconstruction asserted for 8 AH; no idol, person or interior image |
| P1 | **Makkah houses** — `houseGeo(kind)` at `makkah.js:957`, instanced at `:1080` | Repeated box massing; lane/roof/courtyard variation can read as the same model tinted four ways | Keep existing lanes/camps/roles; no invented surveyed house identity or interiors |
| P1 | **Masjid an-Nabawī** — `masjid.js` named parts and 11 eras, `buildEra` at `:896` | Already advanced but era quality varies: early palm-roof/pier vocabulary, domes/minarets, portals, umbrella mechanisms and material separation need individual scrutiny | Closed burial chamber (MAS-036) and unknown interiors stay closed; 22 named parts and teardown remain measurable |
| P1 | **Settlements/stations** — Khaybar `ENGINE.fort` (`engine.js:1425`), Hijrah cave/tent/Qubāʾ/houses, `ridgeTent` (`:972`) | Roof seams, openings, battered bases and ground seating can read as detached blocks at eye level | No unsupported fort/house interior or modern-looking construction |
| P2 | **Landscape** — `ridgeGeo`, `rock`, `cliff`/`boulderAt`, `palm`, `palmGrove`, acacia/reeds/scrub | Primitive silhouettes, repetitive canopy and shelf forms, potentially visible floating pieces in first-person view | Real geography stays schematic where evidence is compressed; no new surveyed terrain claim |
| P2 | **Equipment and small props** — `well`, `campClutter`, vessels, milk bowl/jar, burd cloth, saddles/reins/bit, standards/sword/spear/shield/bow | Cylinders and flat cards beside sculpted figures; grip, lip, base and contact need checking | Generic functional forms only where no specific artefact is evidenced; no invented Arabic inscriptions |
| P2 | **Formations / “qabīlah”** — `ENGINE.cast.band`, champion standards and instanced crowd | Formation meaning can be lost when standards/figures share a toy silhouette; mass versions must agree with the accepted near figure | Groups already named by the ledger; no invented individuals or additional tribal identities |
| Separate track | **Horse, camel and white mule** — `believable-mounts`, `ENGINE.horse/camel`, `hunayn.js:523` | Continue their measured animal and acceptance work; no duplicate reimplementation here | Their ledger, owner acceptance and device gates remain binding |

## 3. Form and material rules

1. **Silhouette before ornament.** A goat needs the correct back line, narrow legs, hip/shoulder structure, head carriage and ears/horns, not more polygons on a sphere. A fort needs a recognisable battered base and crown line, not surface noise. The Kaʿbah needs a believable cloth volume and correctly oriented supported fittings, not a gold box added to an unsupported wall.
2. **Joints have volumes.** Neck-to-shoulder, limb-to-body, post-to-lintel and cloth-to-attachment transitions are authored rather than leaving cylinders intersecting visibly.
3. **Contact is measured.** Grounding uses the scene's own height function/deformed vertices. Buildings seat by their four footings, animals by all four soles, cloth by its attachment points, vessels by their base plane. No root-height fudge used to hide an intersection.
4. **Period before resemblance.** The 8 AH Kaʿbah, houses, tents and early mosque do not inherit today's photographed fixtures merely because they read better. Each feature gets a ledger element or is explicitly marked a generic artistic approximation where that is already the established convention.
5. **No invented sacred text or identity.** The Kaʿbah's textures/inscriptions, if touched, require source review and an appropriate period decision. Unknown writing is not generated to fill a band. No chamber, cave, house or fort interior is opened merely to make walking richer.
6. **Shared cast stays shared.** The accepted battle-figure body/turban is not replaced by a second “improved” figure in another module. Its mass representation must be derived from the same accepted body when that adoption is separately approved.
7. **sRGB→linear conversion is explicit** for every new procedural colour, as already measured in the mount and figure work. No global exposure, grade or new post pass to force unrelated materials to match.

## 4. Adoption and cost

- Each family gets a private neutral-light turnaround plus its intended dawn field light, a 2–8 m close pass, its actual 20 m/field-distance read, and portrait at 390×844.
- A meaningful action gets a measured deterministic seek/replay test at 0.5×/1×/1.5×/2× and reduced motion; a static object gets ground/contact and orientation tests instead. Decorative animation is omitted rather than treated as acceptance work.
- Real-time shadows and ambient leaf/wind/bird/fire flicker are not required. Static contact, silhouette and focal contrast carry the read; existing effects may be removed when they obscure action or cost performance.
- Representative hero geometry should normally remain below **2,500 evaluated triangles** for a goat/sheep and **5,000** for a small architectural hero, with one to three material groups. Larger architecture and mosque parts are budgeted per part, not by deleting signatures. These are review ceilings, not permission to spend them.
- Mass objects retain shared geometry/materials and instancing. No per-goat `AnimationMixer`, no per-house material allocation, no automatic high-poly formation replacement. Draw-call and boot costs are measured against the same baseline route.
- Every public substitution retains the previous object until a new form is accepted, reaches the same camera/label/honorific/RTL/controls gates, and receives owner approval. Rejected candidates stay private.
- The first-person work in `model-first-experience` adds collision/contact requirements, not permission to expose unsupported interiors. Shared `ENGINE.built` volumes must be updated with the accepted form's actual footprint.

## 5. Suggested sequence

0. Nine-field scene/action audit at desktop and portrait; rank the weakest focal compositions and choreography before more asset polish.
1. Baseline and silhouette/contact bench; **goat/sheep** first because the gap is obvious and isolated.
2. Period architecture: **Kaʿbah**, Makkah houses, then forts/tents/wells and Hijrah stations.
3. Shared landscape/equipment and mass formations.
4. Masjid's per-era architecture pass, measured against its existing anatomy and teardown controls.
5. Field-by-field adoption only after owner acceptance, with final all-route and device evidence.

At each step, stop and review. Do not hold every other improvement until a single large redesign is finished.
