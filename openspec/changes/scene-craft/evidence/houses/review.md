# Makkah house review · private four-archetype replacement

Recorded 2026-11-26. Tasks 4.1 and 4.2. Raw records: `before.json`, `after.json`; bench records: `../bench/house0.json` … `house3.json`.

## Candidate and historical boundary

- Private original builder: `.taste-skill/scene-craft-houses.js`; public `app/js/makkah.js` is unchanged.
- Existing courtyard/roof/upper-storey/roof-access program is retained. Main masses now use connected beveled/battered surfaces and restrained base courses rather than hard box silhouettes.
- **House 0:** U-plan wings and rear room around an open court, lean-to and shaped roof vessel.
- **House 1:** lower house with two different setback upper volumes and a supported roof rack.
- **House 2:** broad hall, raised rear roof section and open side gallery with measured posts.
- **House 3:** L-plan, rear tower and an actual two-rail/five-rung roof ladder.
- Closed dark door/window cues only. No surveyed-house identity, invented interior, new person or dated fixture is introduced.

## Bench verification

Every archetype was captured at neutral/dawn, three-quarter/side/front/20 m, flat/slope, desktop/portrait. Contact error is zero at the base plane and measured slope. Static seek hashes are identical and there are no console errors or external requests.

| Archetype | Candidate triangles / accessor vertices | Materials / textures | Bench calls including ground |
| --- | ---: | ---: | ---: |
| 0 | 684 / 720 | 1 / 0 | 2 |
| 1 | 520 / 720 | 1 / 0 | 2 |
| 2 | 544 / 696 | 1 / 0 | 2 |
| 3 | 520 / 720 | 1 / 0 | 2 |

The first bench framing hid roof/courtyard structure and the bases were too flat. Higher/wider close endpoints and restrained grounded base courses fixed both before the city test. Final sheets: `../bench/contact-house0-desk.jpg` … `contact-house3-desk.jpg`, and `../bench/contact-houses-phone.jpg`.

## City placement and cost

The same four `InstancedMesh` objects and all **160 instances** remain. FNV hashes over every evaluated instance-matrix value are identical before/after for all four kinds:

| Kind | Instances | Matrix hash before = after | Triangles before / after per instance | Total triangles before → after |
| --- | ---: | --- | ---: | ---: |
| 0 | 36 | `451ab7c0` | 364 → 684 | 13,104 → 24,624 |
| 1 | 37 | `d0f25234` | 336 → 520 | 12,432 → 19,240 |
| 2 | 49 | `ece8cc0e` | 376 → 544 | 18,424 → 26,656 |
| 3 | 38 | `e22df7f4` | 360 → 520 | 13,680 → 19,760 |
| **Total** | **160** | **Exact match** | — | **57,640 → 90,280** |

- No house position, rotation, scale, road, Khandamah lane, Kaʿbah or event station moved.
- Footings remain on the existing `heightAt` transforms; roofs are supported by their own masses, and the base/slope bench verifies contact.
- Whole-city renderer cost: **116 calls / 119 geometries before and after**. Triangles move from **523,131 → 555,771**, a +32,640 / +6.24% change in the same budget class. No texture or additional draw call is added.
- Zero console exceptions across close/field/archetype/city, desktop/portrait and before/after captures.

Matched sheets: [`contact-close-desk.jpg`](contact-close-desk.jpg), [`contact-close-phone.jpg`](contact-close-phone.jpg), [`contact-city-desk.jpg`](contact-city-desk.jpg), [`contact-city-phone.jpg`](contact-city-phone.jpg).

## Three weakest results → fixes → recapture

1. **All four plans initially read as tinted boxes.** Rebuilt the primary masses and roof/program silhouettes into U, setback-upper, broad-gallery and L-tower forms. Recaptured all four at close and 20 m.
2. **Close views cropped the buildings and hid their roof/courtyard relationships.** Added higher/wider house cameras and portrait distance adjustment. Recaptured every view at both viewports.
3. **Ground floors read as flat pale slabs.** Added restrained, grounded base courses and representative city tinting. Recaptured neutral/dawn and the complete city.

## Remaining gates

Physical-phone measurement, explicit owner visual acceptance, accepted-footprint/keep-out reconciliation (4.6), full route regression and any live substitution remain pending. No public builder was changed.
