# Builder brief: 2026-12-20-bamboo-one-day (fun-science short, short-only)

Question `science_fun_facts:f-025` (bank `banks/science_fun_facts.json`). Answer **About 90 cm** (choice C, index 2).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-bamboo-one-day/meta.json`): don't change it.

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
- Guinness World Records https://www.guinnessworldrecords.com/world-records/fastest-growing-plant : "certain species of the 45 genera of bamboo … have been found to grow at up to 91 cm (35 in) per day".
- Wikipedia, Bamboo: "Certain species of bamboo can grow 91 centimeters (36 inches) within a 24-hour period"; bamboos are a subfamily "of the grass family Poaceae". 91/24 ≈ 3.8 → "about 4 cm every hour".
- Always "up to" / "the fastest kinds" / "certain bamboos" (typical bamboos grow a few cm a day). Timeline numbers 24/48/72 cm are 4 cm × hours (rounded), fine as "about".

## Chips (bank order, 2×2): "1 cm" · "10 cm" · "90 cm" · "10 m" (bank order, equal size). Headline (frame 0): "Plant speed record" with a flat green bamboo shoot.
## aha
- A tall ruler (0 to 100 cm, ticks every 10, labels ≥ 56 px) beside a bamboo shoot; a clock/timer chip.
- L0: timer "0 h", shoot at ground level, sunrise.
- L1: timer to "1 h", shoot grows to the 4 cm tick, tag "≈ 4 cm / hour" (fastest kinds).
- L2: timer jumps 6 h (24 cm), 12 h (48 cm), 18 h (72 cm) with clicks; sky shifts day → dusk → night.
- L3: timer runs toward 24 h, shoot still climbing, ruler hides the top (no final number).
## reveal
- L0 pop chip "90 cm" on "ninety" (word 2): ruler shows "≈ 91 cm" (Guinness), next to a "1 m" mark "almost a meter". Riser before, chime + confetti end of line.
- L1: a trophy/record card "Fastest-growing plant — Guinness World Records".
## bonus: grass blade next to the bamboo, both green, label "bamboo = giant grass (grass family)".
## Cover: headline + 4 chips; no answer.
