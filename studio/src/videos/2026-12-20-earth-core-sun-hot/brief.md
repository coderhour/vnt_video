# Builder brief: 2026-12-20-earth-core-sun-hot (fun-science short, short-only)

Question `science_fun_facts:f-027` (bank `banks/science_fun_facts.json`). Answer **The surface of the Sun** (choice C, index 2).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-earth-core-sun-hot/meta.json`): don't change it.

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
- Wikipedia, Earth's inner core: "primarily a solid sphere with a radius of about 1,221 kilometers"; "iron–nickel alloy"; "it reaches an estimated temperature of about 5,700 K, comparable to that of the Sun's surface" (5,700 K ≈ 5,430 °C; Alfè 2002: 5,100–5,400 °C); "Iron can be solid at such high temperatures only because its melting temperature increases dramatically at pressures of that magnitude".
- NASA Science, Sun facts: surface (photosphere) "10,000 °F (5,500 °C)". USGS: Kilauea lava about 1,170 °C. NWS: lightning 50,000 °F ≈ 28,000 °C.
- Depth "more than 5,000 km" = Earth radius 6,371 − 1,221 = 5,150 km to the top of the inner core. Always "estimate" / "about".

## Chips (bank order, 2×2): "Boiling water" · "Lava from a volcano" · "The surface of the Sun" · "A lightning bolt" (bank order, equal size, small icons: pot, volcano, sun, bolt). Headline (frame 0): "Hot as…?" with a cut-away Earth.
## aha
- Left: an Earth cut-away (crust, mantle, outer core, inner core; "not to scale"); right: one tall thermometer in °C, log-free linear 0…6,000 ticks (lightning stays OFF the scale until the reveal).
- L0: thermometer marks "100 °C boiling water" then "≈ 1,170 °C lava" (clicks).
- L1: a drill/arrow dives down through the layers (whoosh), depth readout "5,000+ km", layer labels pop.
- L2: arrow reaches the glowing inner core; thermometer climbs to "≈ 5,400 °C" (labelled number, stop there).
- L3: the four chip icons line up next to the thermometer as "?" marks (no positions shown yet).
## reveal
- L0 on "Sun" — pop chip on "surface"/"Sun" (word 2–4): Sun icon slides in at "≈ 5,500 °C", right beside the core's 5,400 mark; tag "almost the same!". Lightning shown off-scale above: "≈ 28,000 °C (off the chart)". Riser before, chime + confetti end of line.
- L1: inner core labeled "iron + nickel".
## bonus: pressure arrows squeezing the inner core from all sides, label "solid: pressure keeps it from melting".
## Cover: headline + 4 chips; no answer.
