# Builder brief: 2026-12-17-hammer-feather (fun-science short, short-only)

Question `science_fun_facts:f-016` (bank `banks/science_fun_facts.json`). Answer **They land at the same time** (choice C, index 2).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-17-hammer-feather/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-12-02-octopus-hearts/` (brief.md, short/Short.tsx) and `studio/src/videos/2026-11-26-sharks-older-than-trees/short/Short.tsx`: copy their structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal (chips equal size, bank order, no ✓, no highlight, no answer number on screen). The aha may build up to it, but the answer NAME / number appears on the reveal's answer word.
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the brief's sourced numbers only. meta.json and short/script.md are already written: don't change them.
- New this batch: model also `studio/src/videos/2026-12-12-sound-fastest/short/Short.tsx` (end scene = hook grid fully there from frame 0 of `end`, no pop-in; stage filled down to y≈1330).

## Sources
- NASA NSSDC https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_15_feather_drop.html : "Commander David Scott ... performed a live demonstration for the television cameras. He held out a geologic hammer and a feather and dropped them at the same time. Because they were essentially in a vacuum, there was no air resistance and the feather fell at the same rate as the hammer, as Galileo had concluded hundreds of years before"; Joe Allen: "a 1.32-kg aluminum geological hammer", "a falcon feather", "strike the lunar surface simultaneously".
- Wikipedia (Apollo 15): mission July 26 – August 7, 1971; "Scott's use of a hammer and a feather to validate Galileo's theory".
- NSSDC Moon sheet: surface gravity 1.62 m/s² vs 9.80 → 0.165 ≈ 1/6.
- No NASA photos needed; draw our own astronaut (generic suit, no real face, no NASA logo/patch). Label "Apollo 15 · 1971".

## Chips (bank order, one row of 3 or 3-row stack): "Hammer" · "Feather" · "Same time", each with an icon (hammer, feather, two arrows side by side / "=" sign). Equal size. Headline (frame 0): "Moon drop!"
## aha
- L0 "On Earth, the hammer wins easily, and the feather drifts down slowly.": Earth scene (blue sky, grass): hand drops both; hammer falls straight and lands (thud = click), feather zigzags slowly, still in the air.
- L1 "That's because air pushes back on the feather.": zoom on the feather (whoosh): small air arrows pushing up on it, label "air pushes back".
- L2 "On the Apollo 15 mission, astronaut David Scott tried it on the Moon…": cut/whoosh to a Moon scene (black sky, grey ground, Earth small in the sky), a flat astronaut holding a hammer and a feather; chip "Apollo 15 · 1971"; label "almost no air".
- L3 "He let go of both at the very same moment...": both start falling side by side (slowly), height ruler beside them; NOT landed by line end.
## reveal
- L0 "They landed at the same time! …": on "same" (word 3) chip C pops ✓ (riser 31 frames before); both hit the ground in the same frame, dust puffs, a "=" tag. Chime + confetti end of the first sentence (or line). Rest of the line: label "gravity speeds them up the same".
- L1 "Galileo had figured that out hundreds of years before!": a flat scroll / quill card "Galileo" + "hundreds of years earlier" (no dates, no portrait of a real face).
## bonus "gravity on the Moon is only about one sixth of Earth's": two scales/bars: Earth gravity bar full, Moon bar 1/6 ("≈ 1/6").
## Cover: headline + 3 chips; no answer.
