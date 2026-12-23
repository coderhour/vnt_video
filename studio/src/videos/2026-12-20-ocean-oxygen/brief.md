# Builder brief: 2026-12-20-ocean-oxygen (fun-science short, short-only)

Question `science_fun_facts:f-029` (bank `banks/science_fun_facts.json`). Answer **The ocean** (choice B, index 1).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-ocean-oxygen/meta.json`): don't change it.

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
- NOAA Ocean Service https://oceanservice.noaa.gov/facts/ocean-oxygen.html : "Scientists estimate that roughly half of the oxygen production on Earth comes from the ocean."; "The majority of this production is from oceanic plankton"; Prochlorococcus "is the smallest photosynthetic organism on Earth".
- Wikipedia, Prochlorococcus: "a single millilitre of surface seawater may contain 100,000 cells or more".
- Say "made" (production), never "the oxygen you breathe". Don't say "at least 50%" or "20% from Prochlorococcus" (sources disagree). Plankton = algae and bacteria, not "plants".

## Chips (bank order, 2×2): "Rainforests" · "The ocean" · "Farm fields" · "Grasslands" (bank order, equal size, small icons: tree, wave, wheat, grass). Headline (frame 0): "Where is oxygen made?"
## aha
- L0: a leaf with sunlight arrows in, "O₂" bubbles out ("photosynthesis").
- L1: a rainforest strip with O₂ bubbles; then the camera pans down (whoosh) to the sea surface.
- L2: zoom into a water drop (whoosh): tiny plankton shapes (diatoms, round green cells), label "plankton (too small to see)".
- L3: each cell releases a tiny O₂; a world-oxygen pie chart starts filling with an unlabeled slice (no "½" yet).
## reveal
- L0 on "ocean" (word 1, "The ocean!"): chip "The ocean" ✓; pie slice locks at about half labeled "≈ ½ (roughly half, scientists estimate)". Riser before, chime + confetti end of line.
- L1: labels "algae" and "bacteria" on the plankton.
## bonus: a 1 mL drop (tiny spoon, "1 mL") packed with dots: "100,000+ cells".
## Cover: headline + 4 chips; no answer.
