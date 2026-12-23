# Builder brief: 2026-12-20-cloud-weight (fun-science short, short-only)

Question `science_fun_facts:f-021` (bank `banks/science_fun_facts.json`). Answer **About 500,000 kg (1.1 million pounds)** (choice D, index 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-cloud-weight/meta.json`): don't change it.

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
- USGS Water Science School https://www.usgs.gov/special-topics/water-science-school/science/how-much-does-a-cloud-weigh : "A 1 cubic kilometer (km3) cloud contains 1 billion cubic meters."; one estimate of cumulus density "about 0.5 gram per cubic meter"; "1,000,000,000 x 0.5 = 500,000,000 grams of water droplets in our cloud. That is about 500,000 kilograms or 1.1 million pounds".
- Wikipedia, Cloud physics: "Cloud droplets can be a few micrometres in diameter"; droplets "remain aloft as long as the velocity of the rising air within the cloud is equal to or greater than the terminal velocity of the droplets."
- Do NOT say the cloud "floats on heavier air" (USGS says it, but it's misleading). Always "one estimate" for 0.5 g/m³. Don't say tons (US vs metric confusion); kg and pounds only.

## Chips (bank order, 2×2): "1 kg" · "100 kg" · "5,000 kg" · "500,000 kg" (bank order, equal size; small pound labels under each: "2 lb", "220 lb", "11,000 lb", "1.1 million lb"). Headline (frame 0): "How heavy is a cloud?" with a puffy flat cloud drawing above the chips.
## aha
- L0: one big puffy cumulus; zoom into it (whoosh): it's a sky of tiny droplets ("simplified drawing").
- L1: a single 1 m cube outlined inside the cloud, readout "≈ 0.5 g of water" (one estimate, USGS) with a feather icon "feather light".
- L2: zoom out (whoosh): a 1 km × 1 km × 1 km cube outline around the whole cloud, labels "1 km" on three edges; counter "1,000,000,000 m³" (clicks as zeros appear).
- L3: the equation builds: "1,000,000,000 × 0.5 g = ?" (no result yet).
## reveal
- L0 on "Five" (word 0): chip "500,000 kg" pops ✓; equation finishes "= 500,000,000 g = 500,000 kg"; "≈ 1.1 million lb" on "pounds". Riser before, chime + confetti end of line.
- L1: "0.5 g × 1,000,000,000" tag, droplets multiplying visual.
## bonus: zoom into droplets (each "a few µm"), up-arrows of rising air under them: "rising air holds them up".
## Cover: headline + 4 chips; no answer.
