# Private figure baseline, rights and measurement contract

**Change:** `battle-figure-craft`. **Status:** private prototype evidence only. No public scene, engine, asset, ledger, UI or audio file is changed.

## Baseline controls

Executed by `node .taste-skill/probe-figure-controls.mjs`, serving the existing files over loopback. Eight current captures cover Badr melee and full crowd, and Uhud archers and full crowd, at **1440×900 / DSF 1** and **390×844 / DSF 2**. Every run reported zero console errors. [Machine record](existing-controls.json) includes current `BATTLE.info()`, camera, scene statistics and crowd batch counts. Captures use the existing phase cameras, the existing private Badr close-camera coordinates, or an explicitly labelled probe-only zoom; none adds a public shot or choreography. Orbital drift and DOM chrome are hidden only for the capture.

The measurements are whole-scene renderer counts, not triangles per anonymous fighter. Headless viewport numbers are not frame-rate or physical-device measurements.

### Control weaknesses that motivate, but do not pre-approve, a new figure

- `ENGINE.cast.makeFighter` and the existing action rigs use rigid limb/pivot forms. The crowd's combined leg pieces swing at the hip; they do not constitute a solved heel/toe contact gait.
- Crowd combat sway, thrust, hit response, sword and shield motion read `performance.now()`. The control images are **not deterministic replay proof**, and this change does not silently assert that existing routes seek perfectly.
- The Uhud production string stays nock-to-nock while the arm draws. Arrow launch is not read from one selected archer's animated contact frame; its separate pooled effects retain accumulated timing/visibility state.
- Existing imported human faces and automatic retargeting are not an allowed replacement. The private figure is original procedural geometry with one uninterrupted blank head surface and no face textures or feature submeshes.

The control plates remain useful for proportion, silhouette and batch-cost comparison even though their motion does not match the new contact contracts.

## Provenance and adopted assets

| Item | Author / source | Price | Rights and use | Current selection |
|---|---|---:|---|---|
| Anonymous figure, cloth surfaces, articulated nodes and human actions | Project-authored source in `.taste-skill/figure-craft.js` | 0 | Original project work; no imported mesh, texture, facial content, human clip or automatic retargeting | Private study only |
| Sword, spear and convex shield | Project-authored vertices, ring surfaces, grip and mount nodes in the same file | 0 | Original project work; no third-party weapon mesh adopted | Private study only |
| Three.js r128 at `app/assets/three.min.js` | Existing Three.js distribution | 0 | Existing MIT dependency, read-only in the lab | No new dependency or version |
| Quaternius `Sword.glb`, `Spear.glb`, `Shield_Round.glb` | Existing local optional comparisons; Quaternius, publisher-declared CC0 1.0 per `app/assets/models/LICENSES.md` | 0 | Not adopted, imported, modified or newly distributed by this prototype | Comparison rights record only |

The optional local weapon hashes are:

- `Sword.glb`: `c70d6eb917b8a740727e238e28b8c7d1a87dd1ee47d77faf6e5b78227039f28c`
- `Spear.glb`: `782d0df743960a7e5151e646be151272a30d3ed3698af4b7d1b713c41cc445f0`
- `Shield_Round.glb`: `562d6101149ff5fe33cbb46e3ea2dd91542421da89ab9a41e9ab9a0dde5fc3ca`

Their recorded source is https://quaternius.com/packs/ultimatemodularcharacters.html and the associated Quaternius medieval weapons showcase/mirror documented in the existing licence record. Their original acquisition receipts are not independently reconstructed here; Khronos validation has not been executed by this change. Those limitations block any silent promotion from “local optional comparator” to a validated production derivative. No download, purchase, commissioned work, paid service or model-generation service was used.

The face-bearing `Adventurer.fbx` is **not adopted**. Its exact existing licence summary does not make its concealed-face approach compliant with the intrinsically faceless-by-construction requirement. No Prophet or named human is present in the lab.

## Declared tolerances

These limits were set in `design.md` before this implementation review:

- Joint/attachment/replay differences: **≤1e-5 m** in evaluated world or root coordinates.
- Stable state hash: numeric matrices, contacts and action values rounded to **1e-7** before hashing; this only removes floating residue, while the separate matrix error check uses the full reported rounded matrices.
- Supported transport: **0.5×, 1×, 1.5× and 2×**, repeated/shuffled seeks, replay/pause and reduced-motion composed stills.
- Planted heel/toe error against the supplied terrain: **≤0.015 m**.
- Continued planted-target drift after accounting for path distance: **≤0.010 m**.
- An unreachable leg or arm target is a **failed** sample; the solver clamps its reach calculation but reports the shortfall rather than hiding it.
- Private budget targets: **≤3,500 triangles and ≤16 added draw calls** for a near figure/equipment set; **≤12 instance batches per representative squad**. Terrain, strike post, lights and helper overlays are reported separately where the bench supplies them.

## Isolation, media and device gates

- `node --check` is run for external JavaScript and an extraction of the inline lab script.
- `app/` contains no reference to `figure-lab.html` or `figure-craft.js`.
- All lab and probe files live in git-ignored `.taste-skill/`; evidence is isolated under this change.
- No audio is created, synthesized, loaded or renamed by this lab. All existing real-recording audio contracts remain untouched.
- The 390×844 images are browser viewport emulation. No named physical mid-tier phone is available. [Device status](device.md) records performance/device work as **unexecuted**, not passed.
- There is no public version/build-string addition and no live-route acceptance. A private candidate cannot satisfy ledger, field-role or owner approval merely by passing bench attachments.
