# Audio credits

Every file under `app/assets/audio/` is a real recording. Two sources:

1. **Sonniss GDC Game Audio Bundle** (via the archive.org mirror `gameaudiogdc-part1through7`)
   — professional sound-design libraries released royalty-free for commercial use, no
   attribution required (bundle licence: `Licensing` file in the bundle). Files were
   selected per pack, cut to the needed take, and mastered.
2. **Freesound** uploads under **CC0 1.0** (public domain), license verified per file,
   surviving the professional curation bar.

| Cue | Recording | Source / author | Licence |
| --- | --- | --- | --- |
| `wind` (bed) | Desert Soundscape — Wind — Loop | Olivier Girardot (Sonniss GDC) | bundle licence |
| `crowd` (bed) | EFX EXT GROUP Battle Steady Fighting 03 | Coll Anderson (Sonniss GDC) | bundle licence |
| `rain` (bed) | Rain Medium — Nature's Fury | Soundopolis (Sonniss GDC) | bundle licence |
| `storm` (bed) | Heavy Wind Thunder Rain | Mechanical Wave (Sonniss GDC) | bundle licence |
| `fire` (bed) | [Campfire crackle](https://freesound.org/sounds/660298/) | Ambient-X (Freesound) | CC0 1.0 |
| `clash` ×3 | Impact Metal Short Slam / Scratchy Punch / Metal Hit | SmartSoundFX, 3maze (Sonniss GDC) | bundle licence |
| `whoosh` ×2 | [Clean fast swoosh](https://freesound.org/sounds/507466/), [quick woosh](https://freesound.org/sounds/683101/) | Danjocross, florianreichelt (Freesound) | CC0 1.0 |
| `arrow` ×3 | Short Whoosh 13× — takes 1–3 | Kinoton (Sonniss GDC) | bundle licence |
| `thud` ×2 | [Body fall, very heavy, dirt](https://freesound.org/sounds/504626/); Resonant impact soft | leonelmail (Freesound); Alex Lane (Sonniss GDC) | CC0 / bundle |
| `ram` | Resonant Rusty Door — impact hard | Alex Lane (Sonniss GDC) | bundle licence |
| `roar` | EFX EXT GROUP Battle Cry 03 | Coll Anderson (Sonniss GDC) | bundle licence |
| `dig` ×2 | [Digging in wet course sand](https://freesound.org/sounds/651293/) | f3bbbo (Freesound) | CC0 1.0 |
| `thunder` ×2 | Thunder Boom — Nature's Fury; distant thunder | Soundopolis, Mechanical Wave (Sonniss GDC) | bundle licence |

Rejected during curation (the bar that caught them): a crowd murmur whose top reads
included "people talking in the background"; a sword hit that read "triangle hit, lego
bricks, coins dropping"; every CC0 "war horn" (all read car horn / cow moo / glass harp /
synth-pad music — the horn cue was dropped, the army's rally is the battle-cry swell);
a march bed that read "old typewriter"; a warrior scream that read "rooster".

Processing: onset-trimmed, mono-summed (antiphase guarded), 70–120 Hz high-pass and
≈ 10.5 kHz hiss cap, crowd at ≈ 3 kHz distance treatment, peak-normalized to role
targets after encode, beds loop with 25 ms seam fades, multi-take files cut to the
chosen events by measured RMS.
