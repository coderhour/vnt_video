# Builder brief: 2026-12-20-saturn-floats (fun-science short, short-only)

Question `science_fun_facts:f-020` (bank `banks/science_fun_facts.json`). Answer **Saturn** (choice D, index 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-saturn-floats/meta.json`): don't change it.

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
- NASA Science, Saturn facts https://science.nasa.gov/saturn/facts/ : "Saturn is the only planet in our solar system with an average density that is less than water." "The giant gas planet could float in a bathtub if such a colossal thing existed."
- NSSDC planetary fact sheet (kg/m³): Earth 5514, Mars 3934, Jupiter 1326, Saturn 687; NSSDC Saturn sheet: mass 568.32 vs Earth 5.9722 ×10²⁴ kg (ratio 95.16).
- Say "average density" / "on average" (Saturn's core is dense).

## Chips (bank order, 2×2): "Earth" · "Mars" · "Jupiter" · "Saturn": each a flat planet disc (Earth blue/green, Mars red, Jupiter striped tan, Saturn pale gold with rings), ALL DRAWN THE SAME SIZE (no size hint). Headline (frame 0): "Which one floats?"
## aha
- Stage: a huge bathtub of water (flat blue, waterline across the middle, "not to scale" label). A density scale bar on the side: "water = 1,000 kg/m³" marker.
- L0: a balance/idea card: same-size boxes, one heavy one light ("heavy for its size" = dense). Keep it quick.
- L1: the waterline glows "water: 1,000 kg/m³"; Earth drops in and sinks to the bottom (splash, whoosh), readout chip "Earth ≈ 5,514" / "5.5× water".
- L2: Mars sinks ("≈ 3,934", "≈ 4× water"), then Jupiter sinks slowly ("≈ 1,326", "a bit denser than water").
- L3: the fourth disc hovers above the tub, shown only as a dashed/blurred mystery planet (no rings yet, no name) with "H, He" gas puffs. NO number 687 yet.
## reveal
- L0 on "Saturn" (word 0): chip pops ✓; Saturn (now with rings) drops in and bobs at the surface, floating; readout "≈ 687 kg/m³ < 1,000". Riser before, chime + confetti end of line.
- L1: NASA quote card: "could float in a bathtub… if one that big existed" — NASA.
## bonus: Saturn next to a small Earth, mass bar "≈ 95 × Earth's mass".
## Cover: headline + 4 chips; no answer.
