# Badr · working checklist (previous scene, current focus)

Status: **2026-12-15.** The rebuild was abandoned by the owner's direction.
The previous integrated Badr is restored as the working scene
(`app/js/badr.js` 91,393 B + `app/js/engine.js` 210,742 B, recovered
byte-exact after an accidental `git checkout`). The other eight fields stay
locked (`scripts/lock-pages.mjs`; originals in
`openspec/changes/scene-integration/locked-pages/`).

Everything below is on the **previous scene** only. Checked = verified in
the running `/badr/` page (CDP + screenshot).

---

## 0. Current state of `/badr/` (verified 2026-12-15)

- [x] Loads on `/badr/`: `BATTLE` true, zero console exceptions.
- [x] `BATTLE.info()` = 260 calls / 4,209,725 tris (exact FIGURE crowd).
- [x] Crowd is the exact `battle-figure-craft` FIGURE (`FIGURE.make` +
  `FIGURE.pose` + `FIGURE.bakeRig`), instanced per frame; grounded on
  `heightAt`, uniform 1.0 scale; crowd ground flattened to −0.02..0.03 m.
- [x] Every soldier carries a weapon at rest, on the march and in the fight;
  guard, Anṣār trio and champions use the same stand/walk carry actions.
- [x] Guard/crowd/champion scales corrected (root scale 1.0): guard = crowd
  1.57 m, Anṣār 1.73 m, champions 1.88 m.
- [x] Crowd walk is distance-driven (stride 0.64 m, 4 Hz rout cap); Quraysh
  rout faces travel; Anṣār trio turns to walk back.
- [x] Advance starts with stand frames (no early attacks); clash closes in
  3.4 s, front ranks meet at 0.94 m; melee dispersion breaks the formation
  (front rows push in, rear rows press forward, wings wheel inward); ~1,050
  sword/spear fighting at clash 0.9; weapon mix 341 sword / 914 spear /
  58 bow.
- [x] Archers: `standBow` / `walkBow` / `bow` frames; bow and arrow visible
  in hand at rest/march, bow cycle in the fight; 5% share.
- [x] Bilal (RA) and ʿUmayyah figures added beside their standards; labels
  follow the figures and both show in the rout.
- [x] Vignette plinth/ring removed; figures on open sand; crowd hidden
  within 11 m around the fight (no ring of soldiers).
- [x] Spear carry pose fixed (no hand inside torso); shield carry pose fixed
  (elbow down, shield left-front); archer volleys spawn from bowmen.
- [x] Crowd avoids/hides inside wells/basin area and edge rocks; graves are
  a crowd no-go rect and a walker keep-out volume; left camp tents moved
  clear of captives; 24 leaders piled inside R 1.25 al-Qalib below the rim.
- [x] Flags reduced to the ledger's three Muslim white standards (BADR-013);
  no Quraysh banners; Abū Jahl marked by a spear; banner-base pot/helmets and
  arish lamp removed; arish/graves/captives/dead seated on mesh groundAt.
- [x] Rocks rebuilt as rounded boulders (gentle low-frequency, welded,
  flattened base); scrub as low lump bushes; moved clear of captives/graves.
- [x] Spoils replaced boxes/chest with cloth bundles, shields, spears and
  helmets; camels moved off the right Muslim tent.
- [x] No soldiers vanish: hide rules removed; vignette moved to open right
  bank (18,11.5) with new turn camera; wells/rocks/graves push-out with
  jitter; all 1,313 drawn in phase 4, nearest crowd 9.3 m from vignette.
- [x] Arrows: pool 90, rate 36/s, larger props; 18 live during clash play.
- [x] Basin moved clear to (25,6), labelled; landmarks placed first so
  wells/basin labels show; no crowd near it.
- [x] Melee spread across the ground: ±6 m lateral, depth*1 + 0..5 m forward,
  wing wheel 0.70, swirl; most sampled soldiers have an enemy within 2 m;
  no square block.
- [x] Vignette figures freeze from rout onward (no fighting in reckoning).
- [x] ʿUmayyah's fall given its attested crowd strike: Bilāl + 5 pursuers
  strike as he falls (BADR-041).
- [x] Locked fields show a lock icon only (landing doors, atlas rows, lock
  pages) — no visible “locked”/“rebuilding” wording.
- [x] Sound removed from all models: no sound button, no audio.js script,
  no shell sound code, no cue/audio descriptors; Badr and Kaaba verified
  with zero exceptions.
- [x] Quraysh formation straight and row-spaced; Abū Jahl's command standard
  is its own banner (no crowd sweep); middle bands all carry squads.
- [x] Vignette: equipment excluded from seating (no swing jump); Muʿādh's
  right arm hidden after the cut, sword mirrored to the left hand.
- [x] Rout slowed to ~2.6 m/s in three separate lanes; no sweep/merge.
- [x] Bilal (RA) / ʿUmayyah standards enlarged and brightened; both labels
  show in the rout.
- [x] Graves rebuilt as elongated mounds with headstones/footstones.
- [x] Captives use the Quraysh mailed kit, dusty tint, unarmed, uniform
  scale; 24 leaders and 70 dead are FIGURE lying bodies; leaders piled
  inside the enlarged al-Qalib well.
- [x] Old primitive banner/camp/stage/spoil spears and shields removed.
- [x] Ḥamzah's 3v3 sprint to ʿUtbah uses `walkSword` (no glide).
- [x] Duel frame: FIGURE puppets, six standards, crowd behind; advance frame:
  battalions both sides, wells, camps, horses, palms.
  Screenshots: `/tmp/opencode/fix-desk-*.jpg`, `/tmp/opencode/fix-phone-*.jpg`.
- [x] Eight other fields locked; `/uhud/` shows the lock notice.

## 1. Open defects on the previous scene (what to work on next)

- [ ] **Cost**: 260 calls / 4.21M tris on desktop. No phone measurement.
- [ ] Tents: flat `ridgeTent` props — the previous look the owner wants kept;
      polish only if it does not change the established ground.
- [ ] Portrait (390×844) re-check of every phase after any change.
- [ ] Actions audit on the previous scene: walking, duel beats, vignette,
      advance, wells convergence, rout break, reckoning — frame-by-frame.

## 2. Standing rules (unchanged)

- No Prophet ﷺ depiction; no facial features; no unapproved named figures.
- Honorifics (RA)/(PBUH)/ﷺ; full English + Urdu (Nastaliq, RTL, numerals).
- Real-time shadows off; ambient cloth/leaf/smoke motion off.
- Badr wells: Muslims reached them first (al-Ḥubāb); never reverse.
- Never `git checkout` uncommitted work here — the integrated scene exists
  only as working-tree files plus the OpenCode snapshot store.
- Commit only with explicit owner approval; never push.

## 3. Abandoned

- The `badr-next.js` rebuild (archived at
  `openspec/changes/scene-integration/rebuild-lane/`). Not to be continued
  unless the owner asks again.
