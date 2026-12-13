# Builder brief: 2026-12-12-sound-fastest (fun-science short, short-only)

Question `science_fun_facts:f-012` (bank `banks/science_fun_facts.json`). Answer **Steel** (choice C, index 2).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-12-sound-fastest/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-12-02-octopus-hearts/` (brief.md, short/Short.tsx) and `studio/src/videos/2026-11-26-sharks-older-than-trees/short/Short.tsx`: copy their structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal (chips equal size, bank order, no ✓, no highlight, no answer number on screen). The aha may build up to it, but the answer NAME / number appears on the reveal's answer word.
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the brief's sourced numbers only. meta.json and short/script.md are already written: don't change them.

## Sources
- OpenStax University Physics vol. 1, 17.2 (Table 17.1): air 331 m/s at 0 °C, "at 20.0°C, it is 343 m/s"; water, fresh (20 °C) 1480 m/s; steel (solids, longitudinal or bulk) 5960 m/s; speed in a solid depends on stiffness (Young's modulus) and density; liquids and solids generally faster than gases.
- HyperPhysics souspe2: water at 20 °C 1482 m/s; 347 stainless steel longitudinal 5790 m/s (so "almost 6,000" is right).
- Ratios: 1480/343 ≈ 4.3 ("more than 4 times"), 5960/343 ≈ 17.4 ("about 17 times").
- Don't say sound can't travel in space (no source loaded); don't add other materials.

## Chips (bank order, one row of 3 or a 3-row stack): "Air" · "Water" · "Steel", each with an icon (air swirl, water drop, steel I-beam), equal size. Headline (frame 0): "Sound race!" (spoken hook differs).
## aha: three horizontal lanes (Air light blue, Water blue, Steel grey) over ONE shared distance scale 0 → 6,000 m (ticks every 1,000 m), a "1 second" timer chip. Each lane, a sound pulse (concentric arcs / a pulse front) runs from the left start line during a 1 s timer. To scale: 343 m is tiny, that IS the evidence. Readouts in metres per one second.
- L0 "Let's give sound just one second to travel through each one.": lanes + scale + timer "0.0 s" appear, start line, whoosh.
- L1 "Through air, it goes about 343 meters.": air pulse runs, timer 0 → 1.0 s, stops at 343 m, readout "343 m" (zoom in on the start of the track so the short distance is readable, then back out).
- L2 "Through water, about 1,480 meters. More than four times farther!": water pulse to 1,480 m, readout "1,480 m", a "×4+" tag.
- L3 "Now steel. Watch it go... and go... and go!": steel pulse starts and keeps going past 2,000, 3,000, 4,000… (the camera/scale may follow), still running at the line's end; no final readout yet.
## reveal
- L0 "Steel! Almost six thousand meters, in just one second.": on "Steel" (word 0) chip C pops ✓ (riser 31 frames before); the steel pulse lands at 5,960 m, readout "≈ 6,000 m" on "six thousand". Chime + confetti end of line.
- L1 "That's about seventeen times faster than in air. Stiff steel passes the push along fast!": bracket "×17" between the air and steel readouts; a small inset: a row of linked particles (springs) passing a push along, labelled "stiff = fast pass" (simplified drawing).
## bonus "...a little faster on a warm day than on a freezing one!": two thermometers: "0 °C → 331 m/s" (snowflake) vs "20 °C → 343 m/s" (sun).
## Cover: headline + 3 chips; no answer.
