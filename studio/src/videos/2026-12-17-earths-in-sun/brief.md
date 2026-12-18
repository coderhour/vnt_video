# Builder brief: 2026-12-17-earths-in-sun (fun-science short, short-only)

Question `science_fun_facts:f-019` (bank `banks/science_fun_facts.json`). Answer **About 1.3 million** (choice D, index 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-17-earths-in-sun/meta.json`): don't change it.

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
- NASA Science, Sun facts https://science.nasa.gov/sun/facts/ : "it would take 1.3 million Earths to fill the Sun's volume"; "The Sun is about 100 times wider than Earth".
- NSSDC Sun sheet: volumetric mean radius 695,700 km vs Earth 6,371 → ratio 109.2; volume ratio 1,304,000; mass ratio 332,900 (→ "about 333,000").
- It's by volume ("fill"): don't draw round Earths claimed to pack into exactly 1.3 million; the grid of cubes/blocks is a "counting model" (label it), the Sun is "not to scale" where needed. Don't call the Sun "average" or "medium-sized".

## Chips (bank order, 2×2): "About 100" · "About 1,000" · "About 100,000" · "About 1.3 million", equal size, each with a tiny Earth icon. Headline (frame 0): "Fill the Sun!"
## aha (the counting model: Earths as little cubes with an Earth face/texture; label "counting model, not to scale")
- L0 "The Sun is about 100 times wider than Earth. So, 100 Earths?": a big Sun arc on the left; a row of tiny Earths spans its width; counter chip "100" (row snaps in with clicks every chunk).
- L1 "That's just one row! 100 rows make a flat square: 10,000 Earths.": the row sweeps down into a square (whoosh), counter rolls 100 → 10,000 (stop exactly on 10,000), label "100 × 100".
- L2 "But the Sun is a ball, so stack 100 of those squares…": the square tilts into 3D (isometric) and layers stack up (clicks), counter climbing.
- L3 "A hundred, times a hundred, times a hundred!": a cube; big formula "100 × 100 × 100" appears term by term on the spoken words; counter reaches "1,000,000" at line end (that's the build-up; the answer 1.3 million is NOT shown yet).
## reveal
- L0 "About 1.3 million Earths! The Sun is really about 109 times wider…": on "one" of "one point three" (word 1) chip D pops ✓ (riser 31 frames before); counter jumps to "≈ 1.3 million"; a tag "109 × 109 × 109" replaces the 100s. Chime + confetti after "Earths" / end of line.
- L1 "Width, height and depth all grow, so the count multiplies three times.": three arrows on the cube labelled width / height / depth, each "× 109".
## bonus "the Sun also has about 333,000 times as much mass as Earth": a balance scale: Sun one side, "333,000 Earths" other side.
## Cover: headline + 4 chips; no answer.
