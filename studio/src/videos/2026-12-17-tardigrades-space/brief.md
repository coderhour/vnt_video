# Builder brief: 2026-12-17-tardigrades-space (fun-science short, short-only)

Question `science_fun_facts:f-017` (bank `banks/science_fun_facts.json`). Answer **Tardigrades (water bears)** (choice B, index 1).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-17-tardigrades-space/meta.json`): don't change it.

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
- Wikipedia (Tardigrade), verbatim: "eight-legged segmented micro-animals"; "usually about 0.5 mm (0.02 in) long when fully grown"; "also known as water bears"; tun: "drawing their legs in and forming a desiccated cyst, the cryptobiotic 'tun' state"; "In 2007, samples of 30 tardigrades and 30 eggs, all dehydrated, were taken on the FOTON-M3 mission and exposed to vacuum, to both vacuum and UVA & B light, or to both vacuum and the full range of solar ultraviolet, for 10 days"; "Vacuum exposure alone had no significant effect on any metric"; "Exposure to full solar ultraviolet was much more lethal, with only three subjects of M. tardigradum surviving."
- Jönsson et al. 2008, Current Biology 18(17) R729, "Tardigrades survive exposure to space in low Earth orbit".
- Don't say "indestructible", "immortal" or "survive anything". Don't show numbers beyond 10 days, 2007, 0.5 mm, 8 legs, "3".

## Chips (bank order, 2×2): "Ants" · "Water bears" (with a small "tardigrades" sub-label) · "Spiders" · "Fleas", each a friendly flat drawing, same size (the tardigrade must not look special: no glow). Headline (frame 0): "Who survived space?"
## aha
- L0 "In 2007, scientists put tiny animals on the outside of a spacecraft.": a flat capsule orbiting a curved Earth limb; a small box on its OUTSIDE opens (whoosh, zoom); chip "2007"; the animals inside are "?" mystery dots (no shape).
- L1 "Out there: no air, no water, and harsh ultraviolet light…": three icons tick in (clicks): "no air" (vacuum), "no water" (crossed drop), "UV" (Sun with purple rays).
- L2 "The animals were sent up dried out, curled into little barrels called tuns.": the dots shown as tiny dried barrels, label "tun (dried out)", still not recognisable as which animal (a barrel shape is fine).
- L3 "Ten days later, back on Earth, scientists added water...": day counter 1→10 (clicks), then a dish on Earth, water drop falls on a tun; it starts to swell. No legs yet.
## reveal
- L0 "Tardigrades, also called water bears! Some of them woke up.": on "Tardigrades" (word 0) chip B pops ✓ (riser 31 frames before); the tun unfolds into a cute 8-legged water bear that walks a little. Chime + confetti end of line.
- L1 "The vacuum of space alone had no real effect… Full sunlight was much deadlier, but even then, a few survived.": two small panels: "vacuum only" (✓ fine) vs "vacuum + full UV" (most ✗, a few ✓, chip "only 3 survived" is OK).
## bonus "only about half a millimeter long, and it has eight legs": a ruler "0.5 mm" next to the water bear, legs counted 1…8 (clicks).
## Cover: headline + 4 chips; no answer.
