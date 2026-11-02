# Proposal

## Why

Every model in the series so far covers a *day*. This one covers **fourteen centuries of one
building**. Al-Masjid an-Nabawī was built at the Hijrah, rebuilt and enlarged under ʿUmar,
ʿUthmān, al-Walīd, the ʿAbbāsids, the Mamlūks, the Ottomans and three Saudi expansions — and
almost every feature a visitor recognises today (the niche miḥrāb, the minarets, the dome over
the burial chamber, the green paint on it) is **later than the building it sits on**. Nothing
else in the series shows a place changing, and nothing else is as easy to get confidently wrong:
every other 3D Masjid an-Nabawī in circulation is a fantasy with a modern skin on it.

The subject also fits the engine's core metaphor better than any battle does. A battle needs
choreography, beats and impacts; a building needs none of that. Its entire story is one place
changing over time — which is exactly what the phase slider already is. Nothing has to be staged;
the building does the acting.

Two things make this the right moment. The Hijrah model already builds the mosque at 1 AH as its
closing phase (`app/js/hijrah.js`, `masjid()`, governed by `HIJ-029`), so the seed exists — and
`HIJ-029`'s own variant note concedes that "the building fabric (adobe, palm trunks, the rooms
along the east wall) is sirah and hadith-adjacent but was not read in a canonical text this
session; graded REPORTED." The 1 AH mosque is the hardest stage to source and the most important
to get right, because every later era is measured from it.

## What Changes

- **A graded architecture ledger**: `data/ledger/masjid.json` with a spine of dated entries —
  one per era, each carrying patron, physical change, footprint where known, and grade. Sources
  are architectural documentation (measured surveys, heritage/waqf records, dated photographs,
  scholarly reconstruction), not hadith collections, and the entries say which they are.

- **A feature-introduction table** — the distinctive object this model contributes. Every
  architectural element is registered with the date it first appeared, so **a phase can only
  render elements that existed in that year**. This is the mechanism that stops the green dome
  appearing over a 1 AH courtyard, and it is what makes the timeline trustworthy rather than
  decorative. It is the ledger's certainty discipline applied to *time* instead of to *report*.

- **A mosque scene module**: `app/js/masjid.js` on the shared engine — the flat urban ground and
  the built fabric, one phase per era from the first enclosure to the present, driven by the
  feature table. Data, geometry and shots only; no forked shell, UI or engine code.

- **The ḥujurāt thread**: the chambers of the Prophet's household appear as exterior volumes from
  1 AH until the Umayyad rebuilding (88–91 AH / 707–710), when al-Walīd's works **bought and
  absorbed them** and walled the burial chamber. Their absorption is staged as **its own beat
  inside that era** — the moment the mosque swallowed the household's own rooms, over local
  objection. This is where the timeline must place the removal: the common belief that the chambers
  survived until the mid-20th-century Saudi expansion is **not supported by the sources reached in
  this pass**, and the ledger must carry that correction explicitly rather than silently follow the
  popular account. The rooms no longer exist; the model shows the moment they stopped existing.

- **A ledger seeded by a research pass, with its unknowns intact.** The verification pass that
  opened this change returned a dated spine and a feature table, and just as valuably a list of
  what it could not establish: the exact year the Prophet ﷺ moved from the palm trunk to the minbar
  (7 vs 8 AH), the minaret count in several eras, two mutually incompatible sets of pre-modern
  footprint areas, whether any standing ḥujurāt survived to the 20th century, and the true cause of
  the 19th-century Ottoman rebuild (decay and an 1846 petition — **no Ottoman-era fire of the
  mosque could be verified**). These enter the ledger as unknowns and ranges, not as gaps to be
  filled by a plausible form.

- **The Rawḍah as a marked floor** the camera can stand in — a real, documented place.

- **The burial chamber as an unentered volume.** No interior is modelled, because no verified
  visual record of that interior exists and any interior would be invention. The camera
  **approaches, holds and withdraws** — it does not orbit the chamber and does not pass through
  it. Reverence is expressed as camera behaviour, which is a thing only this medium can do. This
  is the same rule the series already applies to the Prophet ﷺ himself: mark the presence, never
  depict the thing.

- **Faceless congregation, no imām.** Instanced faceless rows appear only where a phase needs to
  convey scale. No leader or imām figure is ever shown, so nothing can read as depicting the
  Prophet ﷺ. Named figures are never used.

- **Additive engine capabilities** (see `built-space` below): camera keep-out volumes, shadow
  coverage at architectural scale, and an interior key. New exports and new options only — no
  changed signatures, nothing the seven fields or the Hijrah depend on.

**Out of scope:** touching `app/js/hijrah.js` or any Hijrah file (a parallel agent holds that
work); interiors of the ḥujurāt, of Fāṭimah's (RA) house, or of the burial chamber; any
reconstruction of what could not be sourced; a "virtual ziyārah" framing — this is a survey
model, not a devotional experience; narration, captions, info cards, references or scholar's
mode; facial features; depicting the Prophet ﷺ or any named Companion; bundling the ledger into
`app/assets/data.js` and adding the gate door until the Hijrah has landed and freed those shared
files; pushing to GitHub.

## Capabilities

### New Capabilities

- `masjid-nabawi`: the mosque model — its graded architecture ledger, the feature-introduction
  table, the era phases from the first build to the present, the ḥujurāt thread and its removal
  beat, the Rawḍah floor, the burial-chamber restraint rule, cameras, labels and the mobile
  budget. Owns the feature table for now; generalising it to other changing buildings is
  deliberately deferred until a second building model needs it.
- `built-space`: the shared engine capability for built structures — camera keep-out volumes so
  the eye cannot pass through a wall, shadow coverage and frustum handling at architectural
  scale, and an interior key for a roofed space. Reusable by any future building model.

### Modified Capabilities

None. `battle-visual-quality` is scoped to *battle* models — its requirements are crowd gait,
armies, dust, advance and rout, none of which a mosque has. **This change does not modify it, and
this is recorded as a known tension rather than silently resolved**: the series' only shared
visual spec is named and written for battles, so a non-battle subject can currently only restate
the standing rules it inherits (faceless figures, no depiction of the Prophet ﷺ, the
carved-maquette language, phase-directed cameras, the mobile budget) inside its own capability.
Whether the series should grow a subject-neutral visual contract is an owner decision for a
later change.

## Impact

- New: `data/ledger/masjid.json`, `app/js/masjid.js`, `app/masjid.html`, `app/js/masjid-page.js`,
  a mosque probe under `.taste-skill/`.
- Additive only: `app/js/engine.js` (keep-out volumes, shadow coverage, interior key — new
  exports and options, no changed signatures).
- Deferred until the Hijrah lands (shared files, currently in flight elsewhere): `models.json`,
  `scripts/build-routes.mjs`, the gate at `index.html`, `app/assets/data.js`, `AGENTS.md`,
  `README.md`, `PROGRESS.md`.
- Depends on: the graded ledger and the feature table before any geometry — the table is what the
  scene renders from. The `built-space` keep-out capability before any interior camera can be
  trusted.
