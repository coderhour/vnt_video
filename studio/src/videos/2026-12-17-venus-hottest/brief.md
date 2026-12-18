# Builder brief: 2026-12-17-venus-hottest (fun-science short, short-only)

Question `science_fun_facts:f-015` (bank `banks/science_fun_facts.json`). Answer **Venus** (choice B, index 1).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-17-venus-hottest/meta.json`): don't change it.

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
- NASA Science, Venus facts https://science.nasa.gov/venus/facts/ : "surface temperatures hot enough to melt lead — about 872 degrees Fahrenheit (467 Celsius)"; "Its thick atmosphere traps heat in a runaway greenhouse effect"; "The atmosphere is mostly carbon dioxide"; average distance "108 million kilometers", 0.72 AU.
- NASA Science, Mercury facts https://science.nasa.gov/mercury/facts/ : "day temperatures can reach highs of 800°F (430°C)"; "temperatures can dip as low as -290°F (-180°C)"; "Mercury is not the hottest planet in our solar system – that title belongs to nearby Venus"; "58 million kilometers", 0.4 AU.
- NSSDC Venus sheet: 96.5% CO2. Lead melts at 327.46 °C (Wikipedia, Lead).
- Never say "the hottest planet" without "surface" on screen (Jupiter's core is hotter); the chip headline asks about the surface. Don't claim Venus is hot "day and night" (not in our sources).

## Chips (bank order, 2×2): "Mercury" · "Venus" · "Earth" · "Mars", each a flat planet disc (Mercury grey, Venus pale yellow, Earth blue/green, Mars red), same size. Headline (frame 0): "Hottest surface?"
## aha (a Sun at the left edge, planets on an orbit line to the right, "not to scale" label; one big thermometer on the right side in °C with ticks 0…500)
- L0 "Mercury is closest to the Sun. Its days reach about 430…": Mercury highlighted next to the Sun, thermometer rises to 430 °C, readout chip "Mercury: 430 °C" (day side).
- L1 "Venus is almost twice as far away…": a distance bar "58 million km" vs "108 million km" (whoosh); Venus drawn farther out; a "?" cooler tag.
- L2 "But Venus wears a thick blanket of carbon dioxide…": zoom on Venus (whoosh): a thick hazy atmosphere layer wraps it, label "thick CO₂ air"; sunlight arrows go in, heat arrows bounce back inside the blanket ("simplified drawing").
- L3 "Watch the thermometer climb... and climb... right past Mercury!": a second (Venus) mercury column climbs on the same thermometer, passing the 430 mark (clicks), still climbing at line end, NO final number yet.
## reveal
- L0 "Venus! About 467 °C. That's hot enough to melt lead!": on "Venus" (word 0) chip B pops ✓ (riser 31 frames before); thermometer stops at 467 with readout "≈ 467 °C" on the number; a lead block melting into a puddle tag "lead melts at 327 °C". Chime + confetti end of line.
- L1 "Its thick air traps the heat: a runaway greenhouse effect.": label "runaway greenhouse effect" over the blanket drawing.
## bonus "at night, Mercury drops to about −180 °C": Mercury night side dark blue, thermometer plunges to "−180 °C" with a snowflake.
## Cover: headline + 4 planet chips; no answer.
