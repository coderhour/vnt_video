# Builder brief: 2026-12-20-neutron-star-cube (fun-science short, short-only)

Question `science_fun_facts:f-022` (bank `banks/science_fun_facts.json`). Answer **About 1 billion tons** (choice D, index 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-neutron-star-cube/meta.json`): don't change it.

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
- NASA Imagine the Universe https://imagine.gsfc.nasa.gov/science/objects/neutron_stars1.html : "crushing half a million times Earth's mass into a sphere about 12 miles across, or similar in size to Manhattan Island"; "These stellar remnants measure about 20 kilometers (12.5 miles) across."; "One sugar cube of neutron star material would weigh about 1 trillion kilograms (or 1 billion tons) on Earth"; "an object with the mass of a sun squished down to the size of a city".
- Say "some giant stars" (not every star). Tons here are metric (1 trillion kg = 1 billion tonnes).

## Chips (bank order, 2×2): "1 kilogram" · "1 ton" · "1 million tons" · "1 billion tons" (bank order, equal size). Headline (frame 0): "A sugar cube of star" with a glowing sugar cube icon.
## aha
- L0: a giant star (big orange disc) flashes and explodes (whoosh + boom-ish click), leaving a tiny bright dot: "neutron star".
- L1: a pile of Earth icons streams into the dot, counter "≈ 500,000 × Earth's mass" (NASA), clicks.
- L2: zoom in (whoosh): the dot next to a simple city skyline silhouette, both labeled "≈ 20 km across" ("not to scale" elsewhere).
- L3: a scoop lifts a sugar cube out of the star; on Earth it sits on a giant scale whose needle spins and spins (no number yet).
## reveal
- L0 on "About" (word 0) or "billion" — pop chip on "billion" (word 2): chip "1 billion tons" ✓; scale readout "≈ 1,000,000,000 tons" / "1 trillion kg" on "trillion". Riser before, chime + confetti end of line.
- L1: tiny cube glowing with "packed tighter than anything on Earth".
## bonus: Sun disc shrinking down to a city-sized dot: "mass of a Sun → size of a city" (NASA).
## Cover: headline + 4 chips; no answer.
