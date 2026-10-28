# Verification — battle-real-audio (build ag)

The first library (build ab) was pulled site-wide (build ae) on the owner's verdict.
This is the rebuilt library's report.

## The bar, and what it caught

- **No intelligible speech anywhere.** AudioSet speech readings reject a file or
  choose its cut window: the "Unrest Murmur" crowd bed ("people talking in the
  background" in its top reads) was rejected; the Battle Steady Fighting loop was
  cut from its cleanest window after its 0:39–0:49 stretch scored Speech 0.75.
- **No bell/ringtone character in metal.** The rebuilt clash's AudioSet head reads
  Clang 0.48 / Ding 0.07 at a 1705 Hz centroid — the rejected first library's clang
  sat at 3572 Hz with "triangle hit, lego bricks, coins dropping" reads.
- **No fake horns.** Every CC0 "war horn" read car horn / cow moo / glass harp /
  synth-pad music — the horn cue was dropped; the army's rally is the real
  battle-cry swell (Coll Anderson).
- **Steadiness for beds**: no digital silence, sane LRA, micro-faded loop seams.
- **Mastering**: 70–120 Hz high-pass, ≈10.5 kHz hiss cap, crowd at ≈3 kHz distance
  treatment, mono-summed with antiphase guard, peak-normalized to role targets
  after encode (clash −4, thud −5, ram −6, whoosh −9, arrow −9, dig −10, roar −12,
  thunder −14 dBFS; beds −14 peak, level set by manifest gains).

## Shipped files (measured after encode)

| cue | file | character read (earshot) | peak dBFS | source |
| --- | --- | --- | --- | --- |
| wind | `wind.mp3` 30 s | "gust of wind rushing past" | −13.8 | Girardot, Sonniss GDC |
| crowd | `crowd.mp3` 24 s | "crowd cheering… stick swung fast" (574 Hz, speech window cut out) | −13.2 | Coll Anderson, Sonniss GDC |
| rain | `rain.mp3` 26 s | "heavy rain, rain on a roof" | −13.7 | Soundopolis, Sonniss GDC |
| storm | `storm.mp3` 30 s | "thunderstorm, heavy rain, thunder clap" | −13.9 | Mechanical Wave, Sonniss GDC |
| fire | `fire.mp3` 30 s | "crackling fire" (z+6.1) | −13.6 | Ambient-X, Freesound CC0 |
| clash ×3 | 1.79/1.48/1.31 s | "metallic clang, sword drawn" (Clang 0.48, Ding 0.07, 1705 Hz) | −3.8 | SmartSoundFX, 3maze — Sonniss GDC |
| whoosh ×2 | 0.92/2.05 s | "fast whoosh, stick swung fast" (z+4.5) | −9.3 | Freesound CC0 |
| arrow ×3 | 0.85 s each | Kinoton 13× takes, sliced | −8.6 | Sonniss GDC |
| thud ×2 | 1.63/2.10 s | "body falling on the ground" / "big drum hit" (56 Hz) | −4.8 | Freesound CC0; Alex Lane GDC |
| ram | 3.67 s | "big drum hit" tonal 56 Hz, 1.4 s body | −5.9 | Alex Lane, Sonniss GDC |
| roar | 8.0 s | "crowd cheering" (z+3.8) swell | −12.2 | Coll Anderson, Sonniss GDC |
| dig ×2 | 0.72/0.37 s | "digging in soil" (z+3.0) | −10.4 | f3bbbo, Freesound CC0 |
| thunder ×2 | 7.0 s each | "thunder clap" (z+4.0) windows | −14.3 | Soundopolis, Mechanical Wave — GDC |

Dropped: the horn (no real one exists in CC0 — see above), Unrest Murmur (speech),
Battle Approach (a man shouting + AudioSet Speech), Marching Puddle Mud ("old
typewriter"), Fienup sword hit ("lego bricks, coins"), Male Warrior scream
("rooster crowing"), AnimalDiggingDirt ("footsteps on grass").

## Bed calibration (manifest gains, master 0.5)

Measured per-file LUFS → gain set analytically, then one modest step up by ear
judgment: wind 1.3 (≈ −37 in-chain), crowd 1.9 (≈ −37.7 at the battle swell,
−32.5 at full), rain 1.18 (≈ −36), storm 1.03 (≈ −38), fire 4.54 (≈ −46).

## End-to-end

- **Mix**: a 12 s simulated Badr wells/sand pattern through the exact chain
  measures **−34.0 LUFS integrated, −10.6 dBTP, LRA ≈ 9** — clean headroom, hits
  ≈ 20 dB over the bed.
- **Live graph**: all seven model pages boot the full graph over http and sweep
  every phase with zero console errors (`probe-audio.mjs`, 7/7 PASS); file://
  boots through the element fallback and fires one-shots (`active ≥ 1`).
- **Probes**: `.taste-skill/probe-render.mjs` renders the real graph to WAV and
  was used to verify the hosted site as a visitor during the silence hunt.

## Check by ear (the owner's list, rebuilt for the new library)

1. **Badr · the wells** — the new clash family (SmartSoundFX/3maze metal): does it
   still read ringtone to you? AudioSet says Clang 0.48 / Ding 0.07.
2. **Any page · the crowd bed** — Coll Anderson's real fighting crowd, cut from the
   clean window, distance-filtered: any intelligible words left?
3. **Badr · the rout / Ḥunayn · ambush and the call** — the battle-cry swell that
   replaced the fake horn: right feel, and no discernible words?
4. **Khandaq · the storm** — the Mechanical Wave storm bed + Soundopolis thunder.
5. **Badr · the ground, sound on, paused** — the desert-wind loop alone: too dark,
   or right?
