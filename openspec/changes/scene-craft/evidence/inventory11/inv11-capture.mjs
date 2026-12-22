// Scene-craft 1.1 capture half (inventory11): current public routes only.
// Every phase midpoint (t=0.5) at 1440x900 + 390x844, pause/seek, shell chrome
// (.bar/.deck/.legend) hidden via injected style; scene labels kept.
// Plus close crops marked missing in evidence/inventory.md §4/§6.
// No public file is edited; this script lives in the evidence dir.
// Usage: node inv11-capture.mjs [route ...]   (default: all nine)
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Browser, sleep } from '../../../../../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..', '..', '..');
const OUT = HERE;
await mkdir(OUT, { recursive: true });
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const MIME = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', ogg: 'audio/ogg', glb: 'model/gltf-binary', stl: 'model/stl' };
const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
  try {
    const body = await readFile(join(ROOT, file));
    res.writeHead(200, { 'Content-Type': MIME[file.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const evalLong = (page, expression) => page.eval(expression, undefined, 90000);
const views = [{ id: 'desk', width: 1440, height: 900, mobile: false }, { id: 'phone', width: 390, height: 844, mobile: true }];

// Per-phase focal subject / spatial relation transcribed from evidence/inventory.md §2
// (source-verified there); the actual camera is recorded per frame via BATTLE.camInfo().
const META = {
  hijrah: { builder: 'app/js/hijrah.js goatAt:1383 sheep:1470 noonSet:1422-1469 ummSet:1800-1829 datePalm/palmGroveAt:851 standard:2875; engine.js ridgeTent:983 well:926 palm:1121 campClutter:1211',
    phases: [
      ['two laden she-camels leave through Makkah lane; the Ḥaram beyond', 'lane foreground; Ḥaram/court beyond; crane lifts over town bowl'],
      ['Thawr cave mouth and empty bench; searchers crossing plain below', 'cave mouth in cliff; bench empty; searchers on plain below/right'],
      ['the pair on the coast road, sea behind them', 'pair on littoral road; sea one side, dunes other'],
      ['Suraqah horse down to chest; pair already past crest', 'horse in hollow below crest; pair beyond at left'],
      ['Umm Maʿbad tent, fire, mat, vessels, flock; caravan northbound', 'tent in hollow; fire/flock beside; caravan on road beyond'],
      ['palm village of Qubāʾ and first mosque', 'mosque at village heart; palms/grove around'],
      ['over palms to gate, Anṣār line beyond; camel kneeling at Abū Ayyūb house', 'gate on Madīnah edge; house beyond; Anṣār line at entry'],
      ['oasis/city, household camels, adobe mosque, palm roof', 'mosque at city core; rooms east; palms/oasis around']] },
  badr: { builder: 'app/js/badr.js wells:137,191 camps:251-255 champions:308-313 DUEL_STD:305-320 vignette stage; engine.js banner:760 championUnit:870 well:926 ridgeTent:983 palm:1121 campClutter:1211',
    phases: [
      ['both armies, wells, camps, ʿarīsh', 'both ranks across valley; wells right of centre; camps on two banks'],
      ['six champions and their pennants; walk-out then exchange', 'pairs meet z≈2.8..-1.4; standards behind each champion; wells clear of lane'],
      ['Muslim line closes on Quraysh', 'line runs off both frame edges toward wells; Quraysh beyond'],
      ['two lines meet at the wells', 'wells between closing ranks; ʿarīsh behind Muslim line'],
      ['Muʿādh, Muʿawwidh, Abū Jahl at plinth; cut, step, falls', 'stage west of ranks; camera outside Muslim rank; Quraysh line beyond'],
      ['Quraysh break; ʿUmayyah flees, Bilāl cuts pursuit', 'backs going north-west; pursuit follows worn track'],
      ['dead, captives, spoils, graves across field', 'aftermath marks/graves spread across field; camps behind']] },
  uhud: { builder: 'app/js/uhud.js HILL:86 ARCHERS:376-384 camps:245-253 bands:414-419 abdDar:432 raisedStd:502; engine.js props',
    phases: [
      ['plain, massif, two lines', 'massif behind Muslim line; Quraysh between Muslims and city'],
      ['fifty archers on crest; bows, draw, spur', 'archers on flat-topped spur; approach from south; Muslim line below'],
      ['Muslim charge and first clash', 'charge from mountain foot toward Quraysh centre'],
      ['forty leave hill, nine hold; then shields/spears on ground', 'hill right; abandoned post; spoils on plain below'],
      ['Khālid horse wheels around hill skirt', 'cavalry path outside spur; flank toward Muslim rear'],
      ['Quraysh turn on broken line', 'two sides of collapsing line; hill east'],
      ['graves, markers, quiet field', 'graves/markers near mountain foot; field behind']] },
  khandaq: { builder: 'app/js/khandaq.js TRENCH:44 FORT:46 STATION:47 palms:174-176 camps:549-577 storm tents:571; engine.js fort:1459',
    phases: [
      ['trench line, fort, camps, two hosts', 'trench across middle; fort east; camps at flanks'],
      ['picks/working parties cut ditch', 'ditch foreground; workers along it; camp behind'],
      ['two hosts stand off across ditch', 'two blocks separated by trench; fort east'],
      ['ʿAlī and ʿAmr at crossing; duel by standards', 'crossing at ditch neck; two standards at lip; camps behind'],
      ['Banū Qurayẓa fort, broken pact', 'fort east of ditch; station/camps beyond'],
      ['rain, wind, falling tent, patrol', 'storm over camps; cut at ditch; patrol along line'],
      ['abandoned siege, the quiet', 'empty camps; ditch/fort behind; field culled by shot']] },
  khaybar: { builder: 'app/js/khaybar.js COMPOUNDS:42-48 compound:309 camp:251-254 groves:215-221 wells:223-224 championUnit:633-634 fort flags:393-418; engine.js fort:1459 palmGrove:1558',
    phases: [
      ['oasis, fort chain, camps', 'forts on shelf; camp/groves on floor; dark ḥarra beyond'],
      ['column moves up in dark', 'column on floor; fort shelf ahead; camp behind'],
      ['assault on first compounds; ram and arrows', 'compounds in chain; assault parties at walls; camp south'],
      ['gate, ram, capture of al-Qamūṣ', 'al-Qamūṣ east; gate in wall; assault below'],
      ['ʿAlī and Marḥab duel; then gate carry (KHY-022)', 'duel south of al-Qamūṣ; gate/wall right; standards behind each champion'],
      ['field after; camp/oasis remain', 'empty camp; forts/groves behind; field culled']] },
  mutah: { builder: 'app/js/mutah.js village:280-300 well(100,13):296 camps:350-370 hosts:386-400 standards:520+; engine.js props',
    phases: [
      ['upland plain, two hosts, village, wādī', 'Muslims front; enemy beyond wādī; village east'],
      ['column comes up from south', 'column behind Muslim line; camp behind it'],
      ['two hosts form across wādī', 'two blocks separated by dry wādī; village east'],
      ['three command standards; host bears down', 'standards on Muslim front; enemy mass beyond; command line centre'],
      ['nine sword sites around Khālid banner', 'nine sites spread around banner at command point'],
      ['night ruse, covering force, withdrawal', 'Muslim block withdrawing south; enemy beyond; night key'],
      ['memorial stones, quiet field', 'memorial near Muslim front; wādī/enemy ground beyond']] },
  makkah: { builder: 'app/js/makkah.js Kaʿbah:350-458 houseGeo:957 instancing:1080 camp:1227 Zamzam well:529 standard:778 roof pennant:599-625; engine.js props',
    phases: [
      ['Makkah bowl, Ḥaram, dense town', 'Ḥaram at bowl floor; town ring around; ridges beyond'],
      ['two standards at al-Wateer; breach and letter', 'al-Wateer clearing SW of Ḥaram; town behind'],
      ['host around fires at Marr al-Ẓahrān; meeting tent', 'camp NW; fires/clans in rings; meeting tent in lane'],
      ['column through pass; white banner at al-Ḥajūn; House below', 'pass north of city; Ḥajūn station; Ḥaram/House beyond'],
      ['brief skirmish in lane (al-Khandamah)', 'lane south of Ḥaram; band in street; House behind'],
      ['Kaʿbah and open Ḥaram; idols come down', 'House centre; maṭāf around; town ring beyond'],
      ['roof adhān pennant, then door/key, then pledge at Ṣafā', 'House roof/door first; Ṣafā hill/standard after cut'],
      ['emptied House, train on Ḥunayn road, town pull-back', 'House west; train east on road; town behind as camera climbs']] },
  hunayn: { builder: 'app/js/hunayn.js STATION:43 TOWN:44 CAMP:45 DEPOT:46 TREE:47 wells:219,716 standards:542-543,564,718 Awtas:568 Jirānah:655+; engine.js props',
    phases: [
      ['valley, two hosts, narrowing ground', 'valley floor; enemy ahead; slopes both sides'],
      ['column moves up by night', 'column on floor; pass behind; enemy beyond'],
      ['enemy slopes, spring, archers, arrows (ambush)', 'camera low in narrows facing slopes; station behind lens'],
      ['white mule, white standard, hundred answering', 'mule/standard at station; line behind; enemy beyond'],
      ['rout, Awtas, force at tents', 'field left; Awtas tents/cairn right; pursuit across'],
      ['walled Ṭāʾif height, siege camp', 'Ṭāʾif on crown; wall/rope; siege camp at foot'],
      ['Jirānah depot: herds, bales, leather tent, standard', 'depot ground south; pens/herds; camp behind'],
      ['column returns north', 'column on road; depot/camp behind; pass ahead']] },
  masjid: { builder: 'app/js/masjid.js ERAS:145-167 buildEra:896 part bake:1362-1406 transitions:1424-1478 SHOTS.present:1794-1803',
    phases: [
      ['mud-brick enclosure, north qibla bay, doors, palm columns, households', 'north qibla wall/roofed bays; courtyard; chamber/households east'],
      ['qibla turns; south wall becomes qibla, north door opens', 'two roofed bays around court; south door bricked; north door open'],
      ['7 AH westward/northward growth; courtyard arcade', 'enlarged court; arcade; earlier footprint traced'],
      ['60x70 plan, six doors, pebble floor (ʿUmar)', 'east chambers held; court enlarged; six doors'],
      ['dressed stone, teak roof, maqsura, figures (ʿUthmān)', 'stone walls; colonnade; maqsura; east chambers held'],
      ['four corner minarets, arcade, concave miḥrāb (Umayyad)', '90x100 plan; four towers; court arcade; chamber closed'],
      ['north wall +30m; minarets at new north corners (ʿAbbāsid)', 'long north extension; new corner towers; court south'],
      ['dome over chamber; Qaitbay minbar; figures', 'chamber dome east; roof field; minarets at corners'],
      ['170 lead domes, five minarets, green dome (Ottoman)', 'lead field over halls; green dome east; five minarets'],
      ['124x132 plan, four tall minarets, green dome (first Saudi)', 'enlarged white enclosure; four towers; green dome'],
      ['210x162 plan, ten minarets, plaza, umbrellas, sliding domes, city (present)', 'whole mosque first shot; green dome/chamber second; plaza/umbrellas/city in first shot ground']] }
};

// Close shots. p/l = [x, z, heightAboveGround] (veg2c-probe convention), converted via BATTLE.groundAt.
const CLOSE = [
  // hijrah livestock + vessels (live procedural forms)
  { route: 'hijrah', id: 'goats-thawr-close', phase: 1, frac: 0.35, p: [108, 360, 1.7], l: [118, 352, 0.5], subject: 'live goatAt flock below Thawr (7 goats x=114+i*3.1, z≈352)', builder: 'hijrah.js:1383 goatAt, :1412-1414' },
  { route: 'hijrah', id: 'goats-thawr-field', phase: 1, frac: 0.35, p: [100, 368, 4.0], l: [122, 352, 0.6], subject: 'same Thawr goat flock at ~23 m', builder: 'hijrah.js:1383 goatAt, :1412-1414' },
  { route: 'hijrah', id: 'goats-umm-close', phase: 4, frac: 0.5, p: [-267, 55, 2.2], l: [-259.3, 48.2, 0.6], subject: 'live goats at Umm Maʿbad mat group (HIJ-019)', builder: 'hijrah.js:1826-1828 goatAt in mat group at TENT+2.6,+0.4' },
  { route: 'hijrah', id: 'sheep-noon-close', phase: 2, frac: 0.3, p: [-182, 137, 1.9], l: [-189, 144, 0.5], subject: 'live noon sheep flock (5) around NOON(-188,150)', builder: 'hijrah.js:1470-1474 sheep spots' },
  { route: 'hijrah', id: 'sheep-noon-field', phase: 2, frac: 0.3, p: [-174, 131, 3.2], l: [-189, 144, 0.6], subject: 'noon sheep flock at ~20 m', builder: 'hijrah.js:1470-1474 sheep spots' },
  { route: 'hijrah', id: 'noon-vessels-close', phase: 2, frac: 0.3, p: [-179, 154, 2.0], l: [-184.6, 148.7, 0.3], subject: 'noon burd cloth, milk bowl, jar (HIJ-016 set)', builder: 'hijrah.js:1422-1464 (group NOON+2.7,-1.9)' },
  { route: 'hijrah', id: 'umm-vessels-close', phase: 4, frac: 0.5, p: [-255, 53, 2.3], l: [-261.6, 47.6, 0.3], subject: 'Umm Maʿbad mat, vessel, bowl, skin (HIJ-019 set)', builder: 'hijrah.js:1800-1825' },
  // badr standards
  { route: 'badr', id: 'std-musab', phase: 0, frac: 0.5, p: [8, 27, 2.2], l: [-0.2, 18.2, 2.2], subject: 'Musʻab white standard (formation)', builder: 'badr.js:299 musab home; engine.js:760 banner' },
  { route: 'badr', id: 'std-pennants-walk', phase: 1, frac: 0.25, authored: true, subject: 'six champion pennants during walk-out (authored shot)', builder: 'badr.js:305-320 DUEL_STD; engine.js:870 championUnit' },
  { route: 'badr', id: 'std-pennants-close', phase: 1, frac: 0.45, p: [17, 13, 1.8], l: [7, 2, 1.3], subject: 'champion pairs + pennants close at walk-out end', builder: 'badr.js:305-320; engine.js:870 championUnit' },
  // uhud standards / tents / palms
  { route: 'uhud', id: 'std-musab-wing', phase: 0, frac: 0.5, p: [-14, -16, 2.4], l: [-26, -27.2, 2.0], subject: 'Muhājirūn wing standard (Musʻab)', builder: 'uhud.js:414 cast.band(0,-26,-27.2)' },
  { route: 'uhud', id: 'std-qcentre', phase: 0, frac: 0.5, p: [10, 16, 2.4], l: [0, 26, 2.0], subject: 'Quraysh centre wing standard', builder: 'uhud.js:418 cast.band(1,0,26.0)' },
  { route: 'uhud', id: 'std-abddar', phase: 0, frac: 0.5, p: [-1, 13, 2.2], l: [-10, 21.6, 1.8], subject: 'Bani ʿAbd ad-Dār standard', builder: 'uhud.js:432 cast.band(1,-10,21.6)' },
  { route: 'uhud', id: 'std-raised', phase: 6, frac: 0.5, p: [25, -29, 2.2], l: [17.6, -38.2, 2.0], subject: 'raised standard at station (event)', builder: 'uhud.js:502 eventStandard(17.6,-38.2)' },
  { route: 'uhud', id: 'tents-muslim', phase: 0, frac: 0.3, p: [-36, -26, 2.4], l: [-46, -37, 0.9], subject: 'Muslim camp ridge tents under massif', builder: 'uhud.js:245-249 props.ridgeTent' },
  { route: 'uhud', id: 'tents-quraysh', phase: 0, frac: 0.3, p: [-28, 42, 2.6], l: [-44, 55, 0.9], subject: 'Quraysh camp ridge tents SW', builder: 'uhud.js:251-253 props.ridgeTent' },
  { route: 'uhud', id: 'palms', phase: 0, frac: 0.3, p: [-50, -26, 2.4], l: [-62, -38, 3.0], subject: 'Uhud palm group (6 palms area)', builder: 'uhud.js:218-219 props.palm; camera reused from veg2c-probe' },
  // khandaq tents / palms
  { route: 'khandaq', id: 'tents-camp', phase: 0, frac: 0.3, p: [-104, 55, 2.6], l: [-114, 64, 0.9], subject: 'confederate camp ridge tents west flank', builder: 'khandaq.js:549-556 campTents ridgeTent' },
  { route: 'khandaq', id: 'tents-storm', phase: 5, frac: 0.35, p: [9, 91, 2.2], l: [0, 100, 0.9], subject: 'live storm tents in north camp', builder: 'khandaq.js:571-577 stormTents' },
  { route: 'khandaq', id: 'palms', phase: 0, frac: 0.3, p: [-84, -34, 2.4], l: [-96, -46, 3.0], subject: 'Khandaq palm orchard west flank', builder: 'khandaq.js:174-176 props.palm list' },
  // khaybar standards
  { route: 'khaybar', id: 'std-champions', phase: 4, frac: 0.45, p: [62, 38, 2.6], l: [70.5, 31.8, 1.6], subject: 'ʿAlī/Marḥab champion standards at duel ground', builder: 'khaybar.js:633-634 championUnit; engine.js:870' },
  { route: 'khaybar', id: 'std-fortflags', phase: 3, frac: 0.6, p: [74, 50, 5.0], l: [94, 66, 8.0], subject: 'al-Qamūṣ gate pennant / keep flag area', builder: 'khaybar.js:42-48 COMPOUNDS qamus(94,66), :393-418 gateFlag/whiteFlag' },
  // mutah tents / well (no palms in this module by design)
  { route: 'mutah', id: 'tents-muslim', phase: 0, frac: 0.3, p: [-58, -134, 2.6], l: [-68, -144, 1.0], subject: 'Muslim camp ridge tents', builder: 'mutah.js:358 camp tents ridgeTent' },
  { route: 'mutah', id: 'well-village', phase: 0, frac: 0.3, p: [109, 4, 2.4], l: [100, 13, 0.9], subject: 'village well on tell east', builder: 'mutah.js:296 props.well(100,13,true); engine.js:926 well' },
  // makkah standards / tents / well / palms / clutter
  { route: 'makkah', id: 'std-hajun', phase: 3, frac: 0.5, p: [-17, 69, 2.4], l: [-28, 80, 2.2], subject: 'white station standard at al-Ḥajūn', builder: 'makkah.js:837 standard(HAJUN.x,HAJUN.z)' },
  { route: 'makkah', id: 'std-safa', phase: 6, frac: 0.8, p: [37, -25, 2.2], l: [28, -16, 1.8], subject: 'standard at Ṣafā pledge', builder: 'makkah.js:842 standard(SAFA.x-12,SAFA.z+14)' },
  { route: 'makkah', id: 'std-breach', phase: 1, frac: 0.5, p: [-99, -139, 2.4], l: [-111, -152, 1.6], subject: 'al-Wateer breach marker standards K/B', builder: 'makkah.js:1200,1204 standard(-117,-148)/(-105,-156)' },
  { route: 'makkah', id: 'std-roof-adhan', phase: 6, frac: 0.1, p: [15, 17, 13.0], l: [2, 0, 12.0], subject: 'roof adhān pennant on Kaʿbah (MAK-022)', builder: 'makkah.js:599-625 callMarker' },
  { route: 'makkah', id: 'tents-meeting', phase: 2, frac: 0.5, p: [-148, 137, 2.6], l: [-158, 146, 1.1], subject: 'meeting tent in Marr al-Ẓahrān camp lane', builder: 'makkah.js:1255 ridgeTent(CAMP.x+2,CAMP.z-30)' },
  { route: 'makkah', id: 'well-zamzam', phase: 5, frac: 0.5, p: [25, 5, 2.6], l: [16, -5, 0.9], subject: 'Zamzam well in Ḥaram', builder: 'makkah.js:529 props.well(16,-5,true); engine.js:926' },
  { route: 'makkah', id: 'palms', phase: 0, frac: 0.3, p: [-106, -106, 2.5], l: [-118, -118, 3.5], subject: 'Makkah palm grove SW', builder: 'makkah.js:172 palmGrove(-118,-118,38,30,22)' },
  { route: 'makkah', id: 'camp-clutter', phase: 2, frac: 0.5, p: [-181, 189, 2.2], l: [-190, 198, 0.5], subject: 'camp clutter with jar (vessel proxy in camp)', builder: 'makkah.js campClutter(CAMP-30,CAMP+22); engine.js:1211 campClutter' },
  // hunayn standards / tents / wells / palms / depot clutter
  { route: 'hunayn', id: 'std-white-ansar', phase: 3, frac: 0.5, p: [21, -23, 2.4], l: [12.5, -31.5, 1.9], subject: 'white standard + Anṣār standard at station', builder: 'hunayn.js:542-543 standard(8.5,-33.5)/(16.5,-29.5)' },
  { route: 'hunayn', id: 'std-malik', phase: 2, frac: 0.5, p: [15, 33, 2.4], l: [6, 42, 2.1], subject: 'banner of Mālik ibn ʿAwf (reported)', builder: 'hunayn.js:564 standard(6,42)' },
  { route: 'hunayn', id: 'std-jiranah', phase: 6, frac: 0.5, p: [-7, -147, 2.4], l: [-16, -156, 1.9], subject: 'standard at Jirānah depot', builder: 'hunayn.js:718 standard(-16,-156)' },
  { route: 'hunayn', id: 'tents-awtas', phase: 4, frac: 0.5, p: [102, -7, 2.6], l: [112, 2, 1.0], subject: 'Awtas camp ridge tents', builder: 'hunayn.js:576 awtas tents ridgeTent' },
  { route: 'hunayn', id: 'well-jiranah', phase: 6, frac: 0.5, p: [21, -169, 2.4], l: [12, -178, 0.9], subject: 'Jirānah depot well', builder: 'hunayn.js:716 props.well(12,-178,true)' },
  { route: 'hunayn', id: 'well-taif', phase: 5, frac: 0.5, p: [143, 149, 2.6], l: [152, 158, 1.0], subject: 'Ṭāʾif well', builder: 'hunayn.js:219 props.well(152,158,true)' },
  { route: 'hunayn', id: 'palms', phase: 0, frac: 0.3, p: [-62, -188, 2.4], l: [-76, -200, 3.2], subject: 'Ḥunayn palm grove south', builder: 'hunayn.js:152 palmGrove(-76,-200,30,24,20)' },
  { route: 'hunayn', id: 'depot-clutter', phase: 6, frac: 0.5, p: [3, -141, 2.2], l: [-6, -150, 0.5], subject: 'Jirānah depot clutter/stores (jar proxy)', builder: 'hunayn.js:717 campClutter(-6,-150); engine.js:1211' },
  // masjid present authored shots (SHOTS.present: shot1 t0-0.46 wide, shot2 t0.46-1 dome)
  { route: 'masjid', id: 'present-wide-authored', phase: 10, frac: 0.23, authored: true, subject: 'present era authored wide shot (whole mosque, plaza, umbrellas, city)', builder: 'masjid.js:1794-1799 SHOTS.present[0]' },
  { route: 'masjid', id: 'present-dome-authored', phase: 10, frac: 0.73, authored: true, subject: 'present era authored green-dome shot from outside wall', builder: 'masjid.js:1800-1803 SHOTS.present[1]' }
];

const requested = process.argv.slice(2).filter(a => !a.startsWith('-'));
const allRoutes = ['hijrah', 'badr', 'uhud', 'khandaq', 'khaybar', 'mutah', 'makkah', 'hunayn', 'masjid'];
const routes = requested.length ? requested : allRoutes;
const pageOf = (r) => r === 'badr' ? 'index' : r;

async function sourceHashes() {
  const h = {};
  for (const f of ['engine.js', 'shell.js', ...allRoutes.map(r => `${r === 'badr' ? 'badr' : r}.js`)]) {
    try { h[`app/js/${f}`] = sha(await readFile(join(ROOT, 'app/js', f))); } catch { h[`app/js/${f}`] = null; }
  }
  return h;
}

async function captureRoute(browser, route, onRow) {
  const phaseRows = [], closeRows = [];
  const meta = META[route];
  for (const view of views) {
    const page = await browser.newPage({ width: view.width, height: view.height, dsf: 1, mobile: view.mobile });
    const errMark = () => (page.consoleErrors || []).length;
    try {
      await page.goto(`${base}/app/${pageOf(route)}.html`, { timeoutMs: 90000, settleMs: 1800 });
      let boot = null;
      for (let attempt = 0; attempt < 45 && !boot; attempt++) {
        try { boot = await evalLong(page, `window.BATTLE ? { phases: BATTLE.phases, total: BATTLE.total } : null`); } catch { boot = null; }
        if (!boot) await sleep(1000);
      }
      if (!boot) throw new Error(`BATTLE did not boot: ${route}/${view.id}`);
      await evalLong(page, `BATTLE.pause(); if (BATTLE.director && BATTLE.director.setDrift) BATTLE.director.setDrift(false);
        var st = document.createElement('style'); st.id = 'inv11-hide-chrome';
        st.textContent = '.bar,.deck,.legend{display:none!important}'; document.head.appendChild(st); true;`);
      const dataExpr = `(() => {
        const banner = document.getElementById('errBanner');
        const labels = [...document.querySelectorAll('#labels .hud-label')].filter(el => {
          const s = getComputedStyle(el), r = el.getBoundingClientRect();
          return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity || 1) > .01 && r.width && r.height;
        }).map(el => { const r = el.getBoundingClientRect(); return { text: el.textContent, rect: [r.x, r.y, r.width, r.height].map(v => +v.toFixed(1)) }; });
        return {
          phaseInfo: BATTLE.phaseInfo(BATTLE.frac()), globalFraction: BATTLE.frac(), camera: BATTLE.camInfo(),
          render: BATTLE.info(), sceneStats: BATTLE.sceneStats(),
          benchMassMs: BATTLE.benchMass ? BATTLE.benchMass(6) : null,
          labels,
          errorBanner: banner ? { hidden: banner.hidden, display: getComputedStyle(banner).display, text: banner.textContent.trim() } : null,
          horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          chromeHidden: !![...document.querySelectorAll('.bar,.deck,.legend')].every(el => getComputedStyle(el).display === 'none')
        };
      })()`;
      // --- phase midpoints ---
      for (let i = 0; i < boot.phases.length; i++) {
        const ph = boot.phases[i];
        const before = errMark();
        await evalLong(page, `BATTLE.pause(); BATTLE.seek(BATTLE.director.fracOf(${i}, 0.5)); BATTLE.snapCam(null);`);
        await sleep(route === 'masjid' ? 5800 : 420);
        const data = await evalLong(page, dataExpr);
        const baseName = `inv11-${route}-${String(i + 1).padStart(2, '0')}-${ph.id}-t50-${view.id}`;
        const filename = `${baseName}.jpg`;
        await page.screenshot({ path: join(OUT, filename), format: 'jpeg', quality: 88 });
        const fm = (meta.phases[i] || []);
        phaseRows.push({
          kind: 'phase-midpoint', route, phaseIndex: i, phaseId: ph.id, phaseName: ph.name, phaseDuration: ph.dur, phaseT: 0.5,
          focalSubject: fm[0] || null, spatialRelation: fm[1] || null,
          actionTiming: `paused seek at local t=0.5 of ${ph.dur}s phase '${ph.name}'`,
          builder: meta.builder, cameraKind: 'authored (snapCam)',
          viewport: { id: view.id, width: view.width, height: view.height, dsf: 1, mobile: view.mobile },
          plate: `inventory11/${filename}`, sha256: sha(await readFile(join(OUT, filename))),
          ...data, consoleErrorsNew: (page.consoleErrors || []).slice(before), consoleErrorsCumulative: [...(page.consoleErrors || [])]
        });
        if (onRow) await onRow(phaseRows, closeRows);
        console.log('phase', route, view.id, i + 1, '/', boot.phases.length, ph.id);
      }
      // --- close crops for this route ---
      for (const shot of CLOSE.filter(s => s.route === route)) {
        const before = errMark();
        const cam = await evalLong(page, `(() => {
          const s = ${JSON.stringify(shot)};
          BATTLE.pause(); BATTLE.seek(BATTLE.director.fracOf(s.phase, s.frac));
          if (s.authored) { BATTLE.snapCam(null); return { authored: true }; }
          const p = [s.p[0], BATTLE.groundAt(s.p[0], s.p[1]) + s.p[2], s.p[1]];
          const l = [s.l[0], BATTLE.groundAt(s.l[0], s.l[1]) + s.l[2], s.l[1]];
          BATTLE.setCam(p, l); return { p: p, l: l };
        })()`);
        await sleep(route === 'masjid' ? 3000 : 550);
        const data = await evalLong(page, dataExpr);
        const filename = `inv11-close-${route}-${shot.id}-${view.id}.jpg`;
        await page.screenshot({ path: join(OUT, filename), format: 'jpeg', quality: 90 });
        closeRows.push({
          kind: 'close-crop', route, shotId: shot.id, focalSubject: shot.subject,
          actionTiming: `paused seek at phase index ${shot.phase} local t=${shot.frac}`,
          spatialRelation: meta.phases[shot.phase] ? meta.phases[shot.phase][1] : null,
          builder: shot.builder, cameraKind: shot.authored ? 'authored (snapCam)' : 'setCam ground-relative',
          requestedCam: shot.authored ? null : { pSpec: shot.p, lSpec: shot.l }, appliedCam: cam,
          viewport: { id: view.id, width: view.width, height: view.height, dsf: 1, mobile: view.mobile },
          plate: `inventory11/${filename}`, sha256: sha(await readFile(join(OUT, filename))),
          ...data, consoleErrorsNew: (page.consoleErrors || []).slice(before), consoleErrorsCumulative: [...(page.consoleErrors || [])]
        });
        if (onRow) await onRow(phaseRows, closeRows);
        console.log('close', route, view.id, shot.id);
      }
    } finally {
      await page.close().catch(() => {});
    }
  }
  return { phaseRows, closeRows };
}

const report = {
  generatedAt: new Date().toISOString(),
  method: 'Paused deterministic seek (director.fracOf) at phase local t=0.5, authored snapCam for phases; ground-relative setCam for close crops (veg2c convention). Shell chrome .bar/.deck/.legend hidden via injected style; #labels kept. Isolated headless Chrome, exact CSS viewports. Fresh browser per route attempt, JSON flushed after every shot, one retry per route on failure.',
  sourceHashes: await sourceHashes(),
  routes: {}
};
try {
  for (const route of routes) {
    let lastErr = null, result = null;
    for (let attempt = 1; attempt <= 2 && !result; attempt++) {
      let browser = null;
      const onRow = async (p, c) => {
        report.routes[route] = { attempts: attempt, phaseRows: p, closeRows: c };
        await writeFile(join(OUT, 'inv11-phases.json'), JSON.stringify(report.routes, null, 2) + '\n');
      };
      try {
        browser = await Browser.launch({ width: 1440, height: 900 });
        result = await captureRoute(browser, route, onRow);
        report.routes[route] = { attempts: attempt, ...result };
      } catch (e) {
        lastErr = e; console.log('route failed', route, 'attempt', attempt, String(e && e.message || e).slice(0, 300));
        await sleep(2000);
      } finally {
        if (browser) await browser.close().catch(() => {});
      }
    }
    if (!result) {
      const partialRows = report.routes[route] || {};
      report.routes[route] = { attempts: 2, failed: true, error: String(lastErr && lastErr.message || lastErr), phaseRows: partialRows.phaseRows || [], closeRows: partialRows.closeRows || [] };
      console.log('route UNRESOLVED after retry', route);
    } else {
      console.log(route, 'done phases', result.phaseRows.length, 'close', result.closeRows.length, 'attempts', report.routes[route].attempts);
    }
    await writeFile(join(OUT, 'inv11-phases.json'), JSON.stringify(report.routes, null, 2) + '\n');
  }
  await writeFile(join(OUT, 'inv11-summary.json'), JSON.stringify({
    generatedAt: report.generatedAt, method: report.method, sourceHashes: report.sourceHashes,
    routes: Object.fromEntries(Object.entries(report.routes).map(([r, v]) => [r, {
      attempts: v.attempts, failed: !!v.failed, error: v.error || null,
      phaseCaptures: v.phaseRows.length, closeCaptures: v.closeRows.length,
      consoleErrors: [...new Set(v.phaseRows.concat(v.closeRows).flatMap(x => x.consoleErrorsCumulative || []))],
      visibleErrorBanners: v.phaseRows.concat(v.closeRows).filter(x => x.errorBanner && !x.errorBanner.hidden && x.errorBanner.display !== 'none').length,
      maxCalls: v.phaseRows.length ? Math.max(...v.phaseRows.map(x => x.render.calls)) : null,
      maxTriangles: v.phaseRows.length ? Math.max(...v.phaseRows.map(x => x.render.tris)) : null
    }]))
  }, null, 2) + '\n');
} finally {
  server.close();
}
console.log('DONE');
