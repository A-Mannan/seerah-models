# Proposal

## Why

The eleven-era mosque model shows eleven finished buildings. On an era change the whole model is
swapped at once, so the viewer sees that the building is different but never sees **what changed**:
the ʿAbbāsid north hall appears without the walls it extends, ʿUmar's growth replaces the enclosure
without saying which side grew, and the courtyard the first mosque was built around survives every
era without ever being pointed at.

The same wholesale swap hides the ḥujurāt. The chambers of the Prophet's household stand only in
eras 1–6, and they are the one part of the site that is *not* there today, so a viewer who opens the
model at the present era has no way to find them, and nothing on screen says where they stood or
when they went. The model's own ledger records their absorption in 88–91 AH (MAS-014); the model
does not show it as a change you can see.

The building also cannot be looked *into*. It is a closed maquette: the roof is a lid, and the plan —
courtyard, arcades, chamber enclosure, Rawḍah, ṣuffah, the row of chambers — is only legible from
above, which the authored cameras never do. The references the owner brought back (a teardown
control that opens the part doing the work; an anatomy plate that lifts the assembly and names it)
describe exactly this: **the object is the explanation**, and the way to explain a building is to
take it apart in front of the viewer, not to narrate it.

## What Changes

- **Named-block diff-build.** Each era is built from a fixed set of named parts (walls by side,
  roof, courtyard, arcade, minarets, dome field, sliding domes, chamber, ḥujurāt, ṣuffah, maqṣūra,
  floors, figures) and baked one mesh per part. On an era change the parts whose geometry is
  identical in both eras stay exactly where they are; parts that appear rise into place; parts that
  disappear sink away. The comparison is made from the baked geometry itself, so the model cannot
  claim a block was unchanged when it was not.

- **Teardown.** A control (`T`, and a chip in the deck) lifts the roof and dome field by a storey,
  lifts the walls and arcades, and leaves the plan: courtyard, the chamber enclosure (never opened),
  the Rawḍah floor, the ṣuffah, the maqṣūra, and — in the eras where they stand — the ḥujurāt row
  with ʿĀ'ishah's (RA) ḥūjra named. Built form only: no furniture, no invented interior. Releasing
  the control restores the era; changing era closes it.

- **Discovery.** The ḥujurāt carry a label in every era in which they stand (1–6), ʿĀ'ishah's ḥūjra
  is named inside that row, and the absorption beat at the Umayyad era says plainly that the
  chambers were bought and absorbed in 88–91 AH — the fact the popular account gets wrong.

- **A label predicate in the engine.** `ENGINE.labels` gains an optional `when(env)` predicate so a
  scene can show a set of labels only while a mode is active. Additive and default-off.

## Impact

- Affected spec: `masjid-nabawi` (added requirements only). No change to any battle field.
- Affected code: `app/js/masjid.js` (part split, transition, teardown, labels), `app/js/engine.js`
  (the `when` predicate, ~4 lines), `app/css/style.css` (the teardown chip), `app/js/masjid-page.js`
  (control label), `app/masjid.html` (the chip's markup).
- The ledger is unchanged. The teardown adds no historical claim: it reveals geometry the register
  already renders and labels it with the register's own terms.
