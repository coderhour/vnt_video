# Builder brief: 2026-12-20-drive-to-sun (fun-science short, short-only)

Question `science_fun_facts:f-028` (bank `banks/science_fun_facts.json`). Answer **About 180 years** (choice D, index 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-drive-to-sun/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-12-02-octopus-hearts/` (brief.md, short/Short.tsx) and `studio/src/videos/2026-11-26-sharks-older-than-trees/short/Short.tsx`: copy their structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal (chips equal size, bank order, no ✓, no highlight, no answer number on screen). The aha may build up to it, but the answer NAME / number appears on the reveal's answer word.
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the brief's sourced numbers only. meta.json and short/script.md are already written: don't change them.
- New this batch: model also `studio/src/videos/2026-12-12-sound-fastest/short/Short.tsx` (end scene = hook grid fully there from frame 0 of `end`, no pop-in; stage filled down to y≈1330).

- Latest models (2026-12-17 batch): `studio/src/videos/2026-12-17-venus-hottest/short/Short.tsx`, `…-tardigrades-space/`, `…-earths-in-sun/`.

## Sources
- NASA Science, Sun facts: "It's about 93 million miles (150 million kilometers) from Earth".
- NASA Science, Moon facts: "The Moon is an average of 238,855 miles (384,400 kilometers) away."
- Arithmetic (verify script): 93e6/60 = 1,550,000 h; /8,766 h per year ≈ 177; 150e6 km/100 = 1.5e6 h ≈ 171 years; 238,855/60/24 ≈ 166 days. Average distance; thought experiment (no road, no stops).

## Chips (bank order, 2×2): "About 2 weeks" · "About 2 years" · "About 20 years" · "About 180 years" (bank order, equal size). Headline (frame 0): "Road trip to the Sun" with a flat car and a Sun.
## aha
- A long road from Earth (left) to the Sun (right, edge of frame), "not to scale"; a flat car; an odometer chip.
- L0: distance banner "≈ 93,000,000 miles" (counter rolls up, stops on the number).
- L1: speedometer "60 mph"; equation "93,000,000 ÷ 60 = 1,550,000 hours" builds (clicks).
- L2: a calendar/year card "1 year ≈ 8,766 hours".
- L3: equation "1,550,000 ÷ 8,766 = ?" with the car driving and a year counter spinning (no final number).
## reveal
- L0 on "one hundred seventy-seven" (word 1): counter stops "≈ 177 years"; chip "About 180 years" ✓. Riser before, chime + confetti end of line.
- L1: metric strip "150,000,000 km ÷ 100 km/h ≈ 171 years".
## bonus: Moon road, much shorter: "238,855 miles ÷ 60 mph ≈ 166 days" "< 6 months".
## Cover: headline + 4 chips; no answer.
