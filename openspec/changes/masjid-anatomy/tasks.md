# Tasks

## 1. Engine: label predicate

- [x] 1.1 `ENGINE.labels.place` honours `it.when(env)` for unit and landmark items, hiding the item
  and releasing its screen area when false. — Verified by a probe: a gated label is absent while the
  predicate is false and present when true; an ungated label is unaffected.

## 2. Part split and diff-build

- [x] 2.1 `buildEra` writes into named part groups (floor, trace, four walls, roof, court, arcade,
  minarets, dome, domefield, slide, chamber, hujurat, suffah, maqsura, minbar, palmtrunk, figures) and
  bakes one mesh per part. — Verified when every part is a separate mesh and the era's triangles are
  unchanged.
- [x] 2.2 A geometry signature per baked part, and a steady/animate decision per era pair from the
  signature, not a hand list. — Verified by a probe that reports the steady set for every boundary
  and that the chamber is steady while the ṣuffah is not.
- [x] 2.3 The transition: appear-rises, disappear-sinks, 0.9 s, 35 ms stagger, driven from the render
  frame; a new era change retargets it; a scrub plays it once. — Verified by probe stills at 0.15 /
  0.5 / 1.0 s and by a scrub across three eras with no stuck part.
- [x] 2.4 Draw calls and triangles recorded per era after the split. — Verified when calls stay
  under 24 and triangles are within 1% of the pre-split build.

## 3. Teardown

- [x] 3.1 Teardown amount 0→1 with per-part lift offsets: roof/dome/domefield/slide +34, walls +16,
  arcade +8, everything else 0. — Verified by probe stills at the present era and at era 1.
- [x] 3.2 Controls: `T` key, a deck chip, and the same on touch at 390×844; play and era change close
  it. — Verified by a probe driving the keyboard, the chip and the timeline.
- [x] 3.3 The chamber stays closed: no interior geometry, no independent enclosure movement, and the
  lid is lifted only with the roof. — Verified by a ray probe through the lifted roof into the
  chamber: no interior hit.
- [x] 3.4 Plan labels (courtyard, ḥujurāt, ʿĀ'ishah's ḥūjra, chamber, Rawḍah, ṣuffah, maqṣūra)
  gated on teardown, EN + Urdu. — Verified when they appear only in teardown and none is clipped at
  390×844.

## 4. Discovery and copy

- [x] 4.1 Ḥujurāt label in eras 1–6, ʿĀ'ishah's (RA) ḥūjra named on the row. — Verified by probe
  stills at era 1 and era 5.
- [x] 4.2 The absorption beat states 88–91 AH and that no standing chambers were removed in the
  twentieth century. — Verified against MAS-014 and the ledger's correction note.
- [x] 4.3 The teardown chip's label in English and Urdu, consistent with the deck's vocabulary. —
  Verified in both languages.

## 5. Gates and the build cut

- [x] 5.1 `node --check` on touched scripts; lint and inspect 0 FAIL on `app/masjid.html`. — Verified
  by the command output.
- [x] 5.2 All eleven eras at 1440×875 and 390×844: no console errors, no anachronism, frame cost
  recorded. — Verified by probe output.
- [x] 5.3 Bump the build letter across the nine pages and the gate, regenerate routes, one
  `PROGRESS.md` entry. — Verified when no stale `?v=` remains.
- [x] 5.4 Commit locally; do not push without owner approval.

## Workflow follow-up

- Archive after owner review. The ledger stays `awaiting_owner_review`; the teardown adds no claim.
- Later, if interiors are ever approved, they need their own graded entries first (MAS-036 is
  UNKNOWN, no interior). This change deliberately stops at built form.
