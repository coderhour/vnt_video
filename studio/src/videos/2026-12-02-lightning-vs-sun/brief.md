# Builder brief: 2026-12-02-lightning-vs-sun (fun-science short, short-only)

Question `science_fun_facts:f-007` (bank `banks/science_fun_facts.json`). Answer **A lightning bolt** (choice 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-02-lightning-vs-sun/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-11-26-sharks-older-than-trees/` (brief.md, short/Short.tsx): copy its structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal line's answer word (chips equal size, bank order, no ✓, no highlight).
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the narration's (sourced) numbers only.

## Sources
- NOAA NWS: "As lightning passes through air, it can heat the air to 50,000 degrees Fahrenheit (about 5 times hotter than the surface of the sun)." "The sound of thunder travels about a mile every 5 seconds." https://www.weather.gov/safety/lightning-science-overview
- NASA: the photosphere "is a relatively cool 10,000 °F (5,500 °C)". https://science.nasa.gov/sun/facts/
- USGS: Kīlauea eruption temperature "about 1,170 degrees Celsius (2,140 degrees Fahrenheit)". https://www.usgs.gov/faqs/how-hot-hawaiian-volcano
- On screen: lava "≈ 2,100 °F" (small "1,170 °C"), Sun's surface "≈ 10,000 °F" (small "5,500 °C"), lightning "up to ≈ 50,000 °F" (small "≈ 28,000 °C"). Note "for a split second" on the lightning label.

## Chips (bank order, 3 stacked wide chips or 3 in a row, equal): "Lava" (volcano/lava drawing) · "The Sun's surface" (sun) · "Lightning" (bolt). Headline (frame 0): "Hot, hotter, hottest?"
## aha — a tall thermometer, TO SCALE 0 → 50,000 °F (it is the evidence), ticks 0 / 10,000 / 20,000 / 30,000 / 40,000 / 50,000; readout chip shows the current °F.
- L0: lava icon slides in; the column rises to 2,100: a tiny sliver; zoom in (scale ~3 on the bottom) to show it, then back out on the next line.
- L1: Sun icon; column rises to 10,000 (one fifth); "Way hotter than lava!" label.
- L2: dark sky flash at the end ("split second"); the column starts to surge but the camera holds the top hidden / readout shows "???" (no number yet). Riser 31 frames before the scene ends.
## reveal
- L0: on "Lightning!" (word 0) the column shoots to 50,000, the lightning chip pops with green ✓, readout "≈ 50,000 °F"; chime + confetti at end of line.
- L1: five Sun-surface blocks (10,000 each) stack beside the column up to the lightning mark: "×5" appears on "five".
## bonus: a flash, then a counter "1 · 2 · 3 · 4 · 5 seconds" ticking with clicks and a "≈ 1 mile" bracket from the flash to a listener (ours, simple). 
## Cover: headline + 3 chips; no answer, no thermometer values.
