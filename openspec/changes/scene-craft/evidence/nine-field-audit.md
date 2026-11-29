# Nine-field scene and action audit

**Status:** audit only. No model, copy, ledger or camera code was changed.
**Date:** 2026-11-27.
**Scope:** Badr, Uhud, Khandaq, Khaybar, Muʿtah, Makkah, Ḥunayn, Hijrah, Masjid an-Nabawī.
**Purpose:** establish the weakest focal compositions, choreography, figure/mount/foliage/architecture language and ledger coverage before any revamp or polish. This is the first half of scene-craft task 8.5; the fixes are not executed here.

## Method

- Paused at the midpoint of **every phase** and captured at 1440×900 and 390×844 with the shell chrome hidden, so the frame is the film the viewer actually gets.
- Made close passes (6–10 m) on the named beats: Badr 3v3, Badr the sand, Khaybar duel, Khandaq crossing, Mutah standards, Makkah House, Ḥunayn ambush, Hijrah cave/Suraqah, Masjid present.
- Cross-checked every cited ledger ID against the scene code, page copy and labels.
- Inspected the shared builders: `app/js/engine.js` (`makeFighter`, `banner`, `palm`, `horse`, `camel`, `crowd`), and the per-field choreography in `badr.js`, `uhud.js`, `khandaq.js`, `khaybar.js`, `mutah.js`, `makkah.js`, `hunayn.js`, `hijrah.js`, `masjid.js`.

**Probe evidence:** session frames live in `/tmp/opencode/audit/` (`a-duel-close.png`, `a-turn-close.png`, `phone-badr-turn.jpg`, `phone-khaybar-duel.jpg`, `phone-masjid-present.jpg`, `sheet-*.png`). They are not repo files; the camera numbers below reproduce them.

## Verdict

The land, massing, palette and label discipline are strong. The failure is consistent:

1. **A survey camera is being used for story beats.** Most action phases are framed 25–50 m away, behind a rank, or through a banner; the named subject is 2–9% of the frame height.
2. **The close-up vocabulary is still primitive.** A 1.5 m cylinder-and-sphere figure, a stick-legged horse, a 3.6 m umbrella palm and a flat black Kaʿbah cannot carry a 6–8 m hero shot.
3. **Combat is state toggles, not contact.** Arms rotate; bodies do not flinch, block, step or collapse. The one place a severed arm is required, the arm is the original arm offset at the shoulder.
4. **Many “missing” events are actually present but invisible** as a label or a two-pixel prop in a wide shot. Fix the shot before commissioning the asset.
5. **A few events are true gaps**: Badr's rain-night, Badr's first blood and ʿUmair's dates, the Uhud Ḥamzah marker, and the 2012 Masjid era.

Severity: **S1** breaks the film now; **S2** cheapens every scene; **S3** coverage/correctness; **S4** polish.

---

## 1. S1 — the beats that fail now

### A1. Badr · the sand — the Muʿādh/Muʿawwidh/Abū Jahl fight is invisible

**What plays**
- Desktop `turn` shot: `p0 [24,16,26] → p1 [12,13,18]`, looking `[-4,1,-4] → [-8,1,-8]`. Mid-phase camera is `[18, 14.5, 22]`; the stage is at `[-9, -0.3]`, so the camera is **37 m away** (30–42 m over the shot). The vignette figures are ~70 px tall at best, and the shot is aimed at the army, not the stage.
- Portrait `turn` shot: `p0 [-4,4.0,8] → [-5,3.6,7]`, looking `[-9.6,1.3,0] → [-9.6,1.2,-0.6]`. The camera sits inside the Muslim rank: mBands are at `x=-3.6/-7.2, z=4.6`; the lens is at `[-4.5, 3.8, 7.5]`. The phone frame is hats, spear shafts and a banner pole; the stage is behind them.
- The stage (radius 3.5 at `x=-9, z=-0.3`) is only ~1.7 m clear of the nearest band. The camera line runs through that band. The plinth is sand-on-sand, so it has no edge.

**Close-pass defects**
- The five figures are surrounded by the crowd; spears cross the stage.
- The “severed arm” is `muadh.armR` itself, offset at the shoulder (`updateVignette`, `muadh.armR.position.set(...)`); there is **no separate arm mesh on the sand**, so the step lands on nothing.
- `muadh.stepLeg` is a leg that swings; the stump is a pre-built cylinder; the cut is a time threshold, not a contact.
- Muʿawwidh and Abū Jahl fall by rotating the whole group (`g.rotation.x = -1.45`); a man goes down like a plank, shield still on the arm.
- The two youths “run” by translating their groups; there is no gait.

**Fix direction**
- Clear a **7 m ring** around the stage (displace or cull the nearest bands in phases 4–6).
- Put the camera on the **far side** of the stage at 6–8 m, side-on; add a second close shot for phase 4.
- Give the plinth a raised lip and a value contrast against the sand.
- Add the separate severed arm on the sand, with the step actually landing on it; add a 2–3 key collapse for Muʿawwidh and Abū Jahl.

**Files:** `app/js/badr.js` (`STAGE`, `updateVignette`, `updateDuelArms`, `applyPose`); `app/js/engine.js` (`makeFighter`).

### A2. Badr · 3 v 3 — three backs and six banners

**What plays**
- `SHOTS.duel[1]` at `t=0.6`: `p [6.7, 2.5, 5.8]`, look `[-1.1, 1.3, -0.6]`.
- Muslim champions are at `z=1.3`; Quraysh at `z=0.3`. The camera is **4.5 m behind the near trio**, on their side.
- Each champion carries a 4.15 m standard with a 2.05×1.2 m cloth. Six standards stand at the duel. They fill the space between the camera and the opponents.
- Pairs are 1.0 m apart; the strike is a sagittal arm rotation. There is no side-on view, and the opponents do not react.
- The earlier design note admitted the 3v3 stays wide; this audit says it does not read at all on desktop or phone.

**Fix direction**
- Side-on camera at `x ≈ +10–12, z ≈ 0.5–2`, looking across the pairs.
- Smaller pennants, or push the standards behind the fighters; stagger the pairs in z so they do not overlap.
- Add contact/recoil keys (see A5).

**Files:** `app/js/badr.js` (`champs`, `SHOTS.duel`); `app/js/engine.js` (`banner`, `championUnit`).

### A3. Masjid · the present — the camera is inside the north wall

**What plays**
- The present era spans `x -105..105, z -27.5..134.5`.
- The shot at `t≈0.5` is at `[8.5, 3.8, -24.5]`, looking `[17.5, 3, -10]`. That is **three metres inside the north wall**.
- Desktop and phone frames are a brown box and blank white walls; the mosque is not in the shot. The phone frame is worse: a wall and a dark slab.
- The “dome” shot also clips the roof/minaret; the green dome is at the frame edge.

**Fix direction**
- Move the present camera outside the north wall (`z < -35`) or above the roof; re-author the portrait endpoint.
- Add one signature detail shot per era (palm columns, roof, mihrab, dome, umbrellas), not just a resized box.

**Files:** `app/js/masjid.js` (`SHOTS.present`, `buildEra`, `ERAS`).

### A4. The survey-camera disease — action beats framed like a site plan

| Beat | Camera behaviour | Result |
| --- | --- | --- |
| Khaybar duel | `p0 [46,20,-12] → [52,18,-6]`, look `[68,5,32] → [72,6,38]`; 30–50 m; portrait starts at `[40,46,-46]` | Two figures at 2–4% of frame height; a blank fort wall fills the rest. The gate carry (`KHY-022`) exists but plays late in a shot already too wide. |
| Muʿtah standards | `p [6,11,-38]`, look `[0,2,-12]`; ~27 m | Three white flags in empty sand; no figures; the nine swords are scattered and too small to count. |
| Uhud archers | Behind the 50 on a bald hill | Bows/arrows exist, but the shot shows identical backs; the hill is a smooth dome, not a shelfed spur. |
| Uhud spoils | High over the hill | The shot looks at the hill, not the spoils or the men leaving the post. |
| Ḥunayn ambush | Behind the Muslim line | The slopes, the ambushers and the arrows are out of frame; the riderless white mule is the only subject. |

**Fix direction:** add a shot class for **hero actions** with a declared focal point and a minimum subject height (20–30% of frame); check line-of-sight against crowds, standards and poles, not only `KEEPOUT` volumes. A 1.7 m figure at 30 m is ~9% of a 900 px frame; at 50 m ~5%.

### A5. Choreography — state toggles, not contact

**What plays**
- Champion: `arm.rotation.x = -0.25 - swing * 1.35`; the opponent does not flinch, block, step or recoil.
- Fall: `g.rotation.x = -1.42` on the whole group; no hip drop, knee fold or weapon drop.
- Vignette: `strike`/`cut`/`step` are time thresholds; the two Helpers glide in by translating their groups; the cut is an arm offset; there is no contact frame.
- Crowd: `tk` thrust and `aR` chop; the only response is a `ripple` sine. No shield parry, stagger or casualty.
- The duel’s winners and losers are static files; the blade passes through the air, not a target.

**Fix direction**
- 2–3 pose keys per action: windup, contact, recoil. Add a planted step, torso twist, shield counter-rotation and a real collapse (hip drop + knee fold + weapon drop).
- Use the `battle-figure-craft` lab for the joint hierarchy and contact graph, but **do not field-adopt** the figure until the owner accepts it. The owner has accepted only the turban so far.
- No physics engine; a fixed contact target and a small recoil are enough.

**Files:** `app/js/badr.js` (`updateDuelArms`, `updateVignette`, `applyPose`); `app/js/engine.js` (`crowd.update`); `.taste-skill/figure-craft.js` (private lab).

### A6. Muʿādh and Muʿawwidh — the youth scale is missed

**Ledger**
- `BADR-037` calls them **“two young Helpers”** and names Muʿādh bin ʿAmr bin al-Jumūḥ and Muʿawwidh bin al-ʿAfrāʾ (RA). It gives **no age**.
- The entry’s `notes` field says “Names used only as attribution rows; faces/figures not shown.” That note conflicts with the approved faceless vignette; it should be reconciled.

**Code**
- `var SC = 1.15;` is applied to **all five vignette figures**: ʿAbdur-Raḥmān, Muʿādh, Muʿawwidh, Abū Jahl and Ikrimah (`badr.js` lines 512–519).
- `makeFighter` is ~1.48 m tall; at `SC=1.15` the two youths are ~1.70 m. That is the **same height as Abū Jahl and ʿAbdur-Raḥmān**, and taller than the 1.47 m crowd.
- Result: the model reads them as adults. The youth read is **missed**, not added.

**On “14”**
- “14” is **not in the ledger**. The ledger supports “young”, not a specific age.
- If the owner wants 14 asserted on screen, add a graded ledger entry with a source first. Do not put an unsourced number in the model or the copy.
- Without a sourced age, the safe visual is “visibly younger”: a shorter, slighter build that contrasts with Abū Jahl and ʿAbdur-Raḥmān. Suggested `scale ≈ 0.85–0.90` of the adult scale once the base height is unified; keep the same kit and names, no new identities.
- Make the two different heights (Muʿādh slightly taller than Muʿawwidh) so they read as two youths, not one duplicate.

**Dependencies**
- This depends on the canonical human height decision (see B1). If the base is raised to 1.72 m, the youth scale should be solved against that, not against the current 1.48 m.
- The label `labelY: 2.35` and the vignette camera will need re-checking after the scale change.

**Files:** `app/js/badr.js` (`SC`, `muadh`, `muawwidh`, `EVENT_MARKS`, `updateVignette`); `data/ledger/badr.json` (`BADR-037`).

---

## 2. View-angle audit (playback)

| Field / beat | What the camera does | Defect |
| --- | --- | --- |
| Badr ground | High oblique down the valley | Good establishing shot; keep. |
| Badr 3v3 | 4.5 m behind the Muslim trio | Backs + six standards; opponents hidden. |
| Badr advance | High three-quarter over the line | Readable, but mostly backs. |
| Badr the wells/clash | Inside the ranks | Banner poles/cloth fill the frame; no clash read. |
| Badr the sand | 30–42 m wide; portrait inside the rank | Vignette invisible; crowd blocks. |
| Badr rout | Wide over an emptying field | Chase not legible. |
| Badr quiet | High over the field | Dead/captives/spoils marks not in frame; camels look like insects. |
| Uhud ground | Wide over the plain and massif | Good establishing shot; keep. |
| Uhud archers | Behind the 50 on a bald hill | Bows/volley not read; hill is a smooth dome. |
| Uhud charge | Behind the Muslim line | A wall of backs; the Quraysh are beyond. |
| Uhud spoils | High over the hill | Spoils and desertion not in frame. |
| Uhud flank | Wide over two lines | Cavalry wheel is tiny; no flank read. |
| Uhud turn | Wide over a static tableau | No focal action; the tableau is unexplained. |
| Uhud reckoning | Wide | Graves/markers not in frame. |
| Khandaq ground | Wide | Good establishing shot; keep. |
| Khandaq trench | Low along the ditch | The ditch reads; no working parties, only tools. |
| Khandaq siege | Wide, two blocks far apart | Standoff; no siege action. |
| Khandaq crossing | High and wide | ʿAlī/ʿAmr is a label; no duel. |
| Khandaq covenant | Close on the fort | Fort is a flat box; the intrigue is a label. |
| Khandaq storm | Low/dark | Weather reads; the tent fall is far and small. |
| Khandaq reckoning | Wide | The aftermath is not the subject. |
| Khaybar ground | High over the forts | Good establishing shot; keep. |
| Khaybar march | Wide column | Column is tiny; night/day transition is weak. |
| Khaybar forts | High over flat walls | No assault read; walls are planes. |
| Khaybar qamus | Close on the fort | The rock and wall dominate; no gate life. |
| Khaybar duel | 30–50 m | Two figures at 2–4% height; wall dominates. |
| Khaybar reckoning | Wide | Camp is empty. |
| Muʿtah ground/field | Wide, flat plain | Two blocks in a void; no wadi/relief. |
| Muʿtah march | Wide | One block in a void; lollipop trees. |
| Muʿtah standards | ~27 m | Three flags alone; no figures. |
| Muʿtah swords | ~27 m | Nine blades scattered; not countable. |
| Muʿtah withdrawal | Wide | Two blocks; no night-ruse read. |
| Makkah city | High over the bowl | Best wide shot in the set; keep. |
| Makkah truce | Inside the city lane | Houses are boxes; no event. |
| Makkah camp | Empty ground + cone fires | No camp/crowd. |
| Makkah entry | Over the column | Readable; keep. |
| Makkah khandama | Giant black box + green plane | Skirmish not readable; what is the black box? |
| Makkah house | Close on the Kaʿbah | Kaʿbah is a black box with a gold grid door. |
| Makkah call | Close on the Kaʿbah door | Adhān pennant on the roof is out of frame. |
| Makkah road | Empty desert | A toy camel; no road story. |
| Ḥunayn ground/march | Wide valley | Valley is too shallow to read an ambush. |
| Ḥunayn ambush | Behind the Muslim line | Slopes/ambushers out of frame; mule is the subject. |
| Ḥunayn call | Mule + line | Rally not read. |
| Ḥunayn break | Empty field | No break. |
| Ḥunayn taif | Distant fort | Flat fort; siege not read. |
| Ḥunayn spoils | Wide | Captured herds read as white grains. |
| Ḥunayn return | High over column | Uniform pawns; no return story. |
| Hijrah night | Low in the lane / crane | Good; keep. |
| Hijrah cave | Dark massif | No cave mouth, no searchers; 15 s of darkness. |
| Hijrah road | Wide desert | Empty; the pair is tiny. |
| Hijrah Suraqah | High behind; sunken horse | Horse is unreadable; the sinking is not legible. |
| Hijrah tent | Wide | Tent is tiny; no flock/milk read. |
| Hijrah quba | Palm village | Good; palms are better here. |
| Hijrah entry | Over the palms to the gate | Good; keep. |
| Hijrah madinah | Mosque/oasis | Good concept; boxy details. |
| Masjid first/turning/enlargement/umar | Wide over a box | Eras look like resized boxes; no signature detail. |
| Masjid uthman | Wide over columns | Better; still a plan view. |
| Masjid umayyad | Close arcade | Arches are flat cutouts; no depth. |
| Masjid abbasid | Wide | Resized box. |
| Masjid dome | Rooftop close | Green dome/minaret clipped. |
| Masjid ottoman | Wide | Best era read; keep. |
| Masjid saudi | Wide | Umbrellas read; walls plain. |
| Masjid present | Inside the north wall | Blank walls; no mosque. |

---

## 3. S2 — the vocabulary

### B1. Battle figure

**Now**
- Crowd: ~1.47 m; champion figures: 1.78 m; vignette: 1.70 m; riders: 1.47 m. The scene has no single human height.
- `makeFighter`: 7-sided cylinder torso, cylinder skirt, 0.1 m neck, 0.12 m sphere head, 0.07 m sphere shoulders, two-cylinder arms with a sphere hand, two-cylinder legs. No shoulder, elbow or knee volume; no chest; no cloth hem.
- The figure reads as a chess pawn in a cap at close range. The champion figures add a helmet/sword but not anatomy.

**Should read**
- One canonical body at 1.72–1.75 m: head 1/7.5; shoulders wider than hips; tapered torso; sleeves; skirt with a hem; elbow/knee volumes; closed hands on the shaft; wrapped turban; no face.
- The vignette’s two youths scale down from this body (A6), not from the 1.48 m pawn.

**Files:** `app/js/engine.js` (`makeFighter`, `crowd.build`); `app/js/badr.js` (`SC`).

### B2. Armour and shields

**Now**
- Quraysh “fully equipped” = dark robe + hemispherical helmet + spike + one extra shield per squad. **No mail, lamellar, aventail, bracers or leg defence anywhere.**
- Shields: `shieldsPer = side ? 3 : 2` per squad of eight — **2/8 Muslim, 3/8 Quraysh**. At Badr the Quraysh front should be a shield wall, not scattered discs.
- The shield is a 0.6 m flat disc parented to the left arm. When the arm raises, the shield turns flat — the “tray” in the vignette. No grip, boss mount or counter-rotation.
- Helmets are hemispheres with a cone spike and a tiny nasal; at 5 m they read as bowls.
- Swords are a 0.72 m box blade; spears a 2 m shaft + cone; bows exist at Uhud and read as thin sticks.

**Should read**
- Quraysh: knee-length mail hauberk in a darker, slightly bluish iron over a tunic; sleeves to the elbow; helmet with nasal and short aventail; convex round shield with leather rim and iron boss; sword at the hip. The mail should catch a dull iron highlight, not shine.
- Muslims: light calf-length tunic, headcloth/turban, spear/bow, shields for some. At Uhud the 700 mailed should be a visible block; at Badr the Quraysh front should read heavier by silhouette and value, not just colour.
- Shield: convex face, rim, boss, inner grip; counter-rotate to stay face-forward when the arm moves.

**Files:** `app/js/engine.js` (`makeFighter`, `vShield`, `crowd.build`); `app/js/uhud.js` (`archerSquad`).

### B3. Mounts

**Now**
- Engine horse: body ellipsoid at `y=1.55`, head around `2.5 m`, two straight cylinders per leg, no shoulder/haunch merge, no joints. It reads as a dachshund/giraffe on sticks.
- Engine camel: body ellipsoid at `y=1.62`, hump sphere, two neck cylinders, box head, four straight cylinder legs, floating pack boxes. It reads as a spider/llama; in the Badr quiet shot it is an insect at 20 m.
- The men are 1.47 m, so the mounts look like giants; the ratio is wrong even where the absolute height is plausible.
- Hijrah `heroCamel` is better (lofted tube body, two-bone legs), but still toy-like at 5 m. Suraqah’s bespoke horse is bulbous; the “down to the chest” pose reads as a seal because the forelegs disappear.
- `app/js/mounts.js` — lofted skin, bones, clips, contact — exists but **is not loaded by any page**. `believable-mounts` is still awaiting the owner’s verdict.
- The Ḥunayn white mule is `props.horse(... opts.mule)` — a horse with longer ears and a tuft. `believable-mounts` task 7.7 explicitly says no horse-with-ears substitution.

**Should read**
- Horse: withers 1.55, body 2.3, arched neck, small head, jointed legs, hoof, tail; saddle/pads/girth/stirrups/bit/reins. At rest one hind leg cocked; in gallop a four-beat.
- Camel: shoulder 1.8, hump, long curved neck, pendulous lip, broad two-toed feet, packs; a real kneeling fold.
- Rider 1.72, seated with thighs/knees/feet in contact; no floating saddle.
- Mule: separate anatomy (long ears, narrower build, tufted tail, ambling gait), not a horse variant.

**Files:** `app/js/engine.js` (`horse`, `camel`, `cavalry`); `app/js/hijrah.js` (`heroCamel`, Suraqah horse); `app/js/hunayn.js:553`; `app/js/mounts.js` (dormant).

### B4. Date palms and trees

**Now**
- Engine `palm`: 3.6 m tall (a shrub); six trunk cylinders with torus rings (bamboo); crown is a green sphere + an orange sphere; 13 fronds made of box blades 0.11 m wide with 0.04×0.012×0.5 box leaflets rotated ±0.8 rad. At 5 m it is an umbrella frame; at 20 m a green starburst.
- Badr palms are 2.4–3.6 m; Khaybar groves are plantations of the same. Mutah’s trees are green spheres on pale trunks (lollipops).
- Hijrah `datePalm` is better (drooping fronds) but still stylized; Qubāʾ/Madīnah read better than Badr/Khaybar.

**Should read**
- 8–15 m; trunk with a diamond leaf-base pattern, not torus rings; 20–30 pinnate fronds arching and drooping from a central crown; dead fronds below; date clusters; tapered leaflet strips, not boxes.
- Mutah’s upland trees can be acacia/scrub, not lollipops.

**Files:** `app/js/engine.js` (`palm`, `palmGrove`); `app/js/hijrah.js` (`datePalm`); `app/js/mutah.js` (tree builder).

### B5. Architecture

- **Kaʿbah:** flat black box, gold grid door, grey roof slab. Needs cloth volume, hem, a gold band (no invented text), a door frame, the Ḥaṭīm, Maqām, the Black Stone corner, and a roof parapet.
- **Makkah houses:** repeated boxes with flat roofs and black window holes; good at 60 m, poor at 10 m.
- **Forts:** flat beige planes with crenellation teeth; no battered base, gatehouse depth or roof seams. At the Khaybar duel a blank wall dominates.
- **Masjid:** early eras are resized boxes; the Umayyad arcade is a stage flat with cutout arches; the Ottoman/Saudi read best. Each era needs one close signature detail.
- **Tents:** low dark pyramids; need ridge poles, guy ropes, rugs, fires and animals.

**Files:** `app/js/makkah.js` (`Kaʿbah`); `app/js/khaybar.js` (`ENGINE.fort`); `app/js/masjid.js` (`buildEra`); `app/js/engine.js` (`ridgeTent`).

---

## 4. S3 — coverage: what happened but is not in the model

Three cases matter: **true gap** (no carrier), **present but invisible** (label or tiny prop in a wide shot), and **deliberate restraint** (keep).

### C1. True gaps

- **Badr rain-night (BADR-018).** `app/js/badr.js:767` says it outright: “the rain … is recorded in the ledger, BADR-018, but not rendered.” This is the best missing event: it explains the firm Muslim sand vs the muddy Quraysh slope and the wells. A wet/dry split, a damp sheen, a rain-night transition. No figures needed.
- **Badr first blood (BADR-027)** and **ʿUmair’s dates (BADR-030).** No code, no label. Both are small, human, depiction-safe beats; the dates on the sand are a stronger image than another standard.
- **Uhud Ḥamzah (UHUD-019).** The Uhud design deliberately never stages the killing or the mutilation — that is right. But the substitute is not tied to him: the `stdfall` label is Muṣʿab’s standard; there is no Ḥamzah marker. A javelin in the ground, a falling standard, a covered form (no figure) and a label would carry it.
- **Masjid 2012 (MAS-033).** `MAS-033` has zero references. The last era is 1985–94, labeled “the present”; the Abraj (MAS-046) is gated to that era, before it existed (completed 2012). Either add a “today” era or relabel; the clock tower should not appear in a 1985–94 phase.
- **Optional:** Khandaq Nuʿaym (021) and Hudhayfah (024) have no carrier; they are intrigue/night beats rather than battlefield images.

### C2. Present but invisible — fix the shot, not the asset

- **Khandaq ʿAlī/ʿAmr (KHANDAQ-012):** two standards + labels, no action. The phase “the crossing” promises a duel; the camera is high and wide.
- **Khandaq Saʿd’s arrow (KHANDAQ-013):** label only; no impact.
- **Khaybar gate carry (KHY-022):** the `gateCarry` mesh exists, but it plays late in a 30–50 m shot.
- **Muʿtah nine swords (MUT-016):** nine blades exist; they are scattered and small at 27 m.
- **Makkah adhān (MAK-022):** a pennant on the roof exists; the “call” shot looks at the door.
- **Hijrah cave (HIJ-012):** the searchers and labels exist; the cave shot is a dark mass; the riders are on the plain below, out of frame.
- **Hijrah milk (HIJ-019):** the bowl and goat exist at the tent; the tent shot is wide and tiny.
- **Ḥunayn ambush (HUN-012):** the enemy and arrows exist; the shot is behind the Muslim line.
- **Uhud archers:** bows/arrows exist; the shot is behind 50 identical backs.
- **Masjid fires (MAS-019/021):** only the Qaitbay label mentions the 1481 fire; no damage/scaffold state; the 1256 fire is absent.

### C3. Deliberate restraint — keep

- Ḥamzah’s killing and the mutilation are never staged (Uhud design).
- The spider/dove at Thawr are **HIJ-014 UNKNOWN** and not rendered.
- The Khuzaʿah revenge killing is not staged; the broken oath is the mark.
- The Prophet ﷺ is never depicted; his station is a standard.
- Named Companions are faceless; see the approval gate in §7.

### C4. Documentation inconsistency

- `BADR-037`’s `notes` says “Names used only as attribution rows; faces/figures not shown.” The approved Badr vignette **does** show faceless figures. Reconcile the note so the ledger does not contradict the approved model.
- The 3v3’s named champion figures (Ḥamzah/ʿAlī/ʿUbaydah) need an explicit approval check (see §7).

---

## 5. What is working — do not lose it

- The massifs/ridges, the dawn key, haze and restrained post grade.
- The wide Makkah bowl; Qubāʾ/Madīnah mudbrick and palms (the best palm read in the set).
- The standards and labels; the 3D survey; the Atlas gate.
- The masjid era concept, the teardown, the green dome and umbrellas.
- The trench and its tools; the storm/rain; the Uhud bows/arrows; the Makkah idols/key; the Ḥunayn armour stacks/leather tent.
- The ledger discipline: most events have an entry or label. The problem is the visual carrier, not the history.

---

## 6. Fix order

1. **Camera/staging** (cheapest, highest payoff): Badr turn + duel, Masjid present, Khaybar duel, Ḥunayn ambush, Uhud spoils/archers. Add a focal-size and line-of-sight check; near-fade banners; clear the Badr stage.
2. **Choreography**: contact/recoil/collapse; the real severed arm; shield counter-rotation. Use the figure lab; no new named figures.
3. **Scale + equipment**: unify human height; fix mounts; mail/shield variants; palms; the two youths’ scale.
4. **Architecture**: Kaʿbah, forts, masjid eras/present/2012.
5. **Coverage**: rain, ʿUmair, Ḥamzah marker, gate-carry visibility, 2012 era.
6. **Owner gates**: figure/mount adoption, named-figure approval.

---

## 7. Guardrails and approval gates

- **The Prophet ﷺ is never depicted.** The white mule/standard stations must remain riderless.
- **Named Companions** may appear as faceless action figures only where explicitly approved. The Badr Abū Jahl vignette is approved. The 3v3’s Ḥamzah/ʿAlī/ʿUbaydah figures were added under the Badr change (task 8.2); confirm that the approval explicitly covers them before adding any more named figures (e.g., Ḥamzah at Uhud).
- **No unledgered claims.** “14” for Muʿādh/Muʿawwidh is not in the ledger; add a graded entry with a source before asserting it. The youth read itself is supported by “two young Helpers.”
- **No new counts or identities** during the camera/choreography pass. Fix the framing and contact first.
- **Public adoption** of the figure/mount/foliage candidates remains gated by the owner’s verdict and the physical-phone gate.

---

## Appendix A — key camera numbers

| Beat | Camera / look | Subject distance |
| --- | --- | --- |
| Badr duel, desktop | `[6.7, 2.5, 5.8]` → `[-1.1, 1.3, -0.6]` | 4.5 m behind the near trio |
| Badr duel, portrait | `[3.76, 3.53, 16.34]` (mid) | Muslim rank at z 12.2, 4.1 m in front |
| Badr the sand, desktop | `[18, 14.5, 22]` (mid) | 37 m to the stage `[-9, -0.3]` |
| Badr the sand, portrait | `[-4.5, 3.8, 7.5]` (mid) | inside the rank at `[-3.6, 4.6]` |
| Khaybar duel | `[49, 19, -9]` → `[70, 5.5, 35]` | 35–50 m to the figures |
| Khaybar duel, portrait | `[44, 44, -42]` start | ~90 m |
| Muʿtah standards | `[6, 11, -38]` → `[0, 2, -12]` | ~27 m |
| Masjid present | `[8.5, 3.8, -24.5]` → `[17.5, 3, -10]` | 3 m inside the north wall |

## Appendix B — ledger status used in this audit

| Field | IDs cited |
| --- | --- |
| Badr | BADR-018, 027, 028, 030, 037, 038, 041, 044, 049, 065 |
| Uhud | UHUD-011, 012, 016–019, 022–024, 026–029, 031–036 |
| Khandaq | KHANDAQ-003/004, 011–013, 019–024, 030/031 |
| Khaybar | KHY-009–011, 017, 019, 022 |
| Muʿtah | MUT-011–017, 019–023 |
| Makkah | MAK-005, 018, 020, 022, 026, 029 |
| Ḥunayn | HUN-004, 008, 012–014, 018, 022, 023, 028 |
| Hijrah | HIJ-009, 011–014, 018, 019, 021, 025, 027, 028, 030 |
| Masjid | MAS-003–006, 019–021, 028, 033, 035, 037, 045, 046 |

---

*Audit only. No public code, copy, ledger or cache stamp was changed. The next pass should fix the four broken shots and the choreography before any new asset work.*
