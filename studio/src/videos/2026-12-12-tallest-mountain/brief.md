# Builder brief: 2026-12-12-tallest-mountain (fun-science short, short-only)

Question `science_fun_facts:f-011` (bank `banks/science_fun_facts.json`). Answer **Mauna Kea** (choice C, index 2).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-12-tallest-mountain/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-12-02-octopus-hearts/` (brief.md, short/Short.tsx) and `studio/src/videos/2026-11-26-sharks-older-than-trees/short/Short.tsx`: copy their structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal (chips equal size, bank order, no ✓, no highlight, no answer number on screen). The aha may build up to it, but the answer NAME / number appears on the reveal's answer word.
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the brief's sourced numbers only. meta.json and short/script.md are already written: don't change them.

## Sources
- NOAA https://oceanservice.noaa.gov/facts/highestpoint.html : Everest "8,848 meters" (29,029 ft) "the highest point above global mean sea level"; "Mauna Kea originates deep beneath the Pacific Ocean, and rises more than 10,210 meters [33,500 feet] from base to peak"; "Everest is not the tallest mountain on Earth, either. That honor belongs to Mauna Kea"; Chimborazo summit "over 2,072 meters" farther from Earth's center than Everest's peak.
- USGS https://www.usgs.gov/volcanoes/mauna-kea : Mauna Kea 4,207 m (13,803 ft) above sea level, a shield volcano on the Island of Hawaiʻi.
- So at least 10,210 − 4,207 ≈ 6,000 m of Mauna Kea is under the sea. Don't state Everest's own base-to-peak height (not sourced): the argument is that even its full 8,848 m from sea level is less than 10,210.
- Don't explain WHY Chimborazo is farther (bulge) and don't call it "the farthest point" — just "farther from Earth's center than Everest's peak".

## Chips (bank order, 2×2): "Mount Everest" · "K2" · "Mauna Kea" · "Kilimanjaro", each with the SAME small flat mountain icon (no snow-vs-volcano tell). Headline (frame 0): "Bottom to top: which wins?" (the spoken hook differs).
## aha (side cutaway, one vertical metre scale shared by everything, "not to scale" only if you exaggerate widths)
- L0 "The peak of Everest is the highest point above sea level: 8,848 m": a sea-level line across the stage; Everest on land (grey rock, snow cap) to the left, rising from land; a height arrow from sea level to the peak, readout "8,848 m above sea level".
- L1 "But we said from the bottom. So let's look under the sea.": camera pans down (whoosh) below the sea line into a blue ocean; to the right, a small island peak pokes above the water.
- L2 "Down here, one mountain keeps going, all the way to the ocean floor!": the island's mountain is revealed underwater as a broad dark silhouette going all the way down to the ocean floor (≈6,000 m below sea level, scale-true); a counter climbing from the floor up as the camera pans back up. NO name label yet (just "?").
## reveal
- L0 "Mauna Kea, in Hawaii! From base to peak, it's more than 10,200 meters.": on "Mauna" (word 0) the silhouette lights (volcano brown/green), label "Mauna Kea · Hawaii", chip C pops ✓ (riser 31 frames before); readout "10,200+ m base to peak" on "ten thousand". Chime + confetti end of line.
- L1 "Even measured from sea level, Everest is shorter!": two arrows side by side on the same scale: Everest 8,848 m (from sea level) vs Mauna Kea 10,200+ m (from ocean floor): Everest's visibly shorter.
## bonus "...the peak of Chimborazo, in Ecuador, is even farther from Earth's center than Everest's!": a simple Earth circle with a centre dot; two arrows from the centre to two small peaks labelled "Chimborazo (Ecuador)" and "Everest", the Chimborazo arrow longer, note "+2,000 m farther from Earth's center" (sourced: over 2,072 m) and "not to scale".
## Cover: headline + 4 chips + a mountain-and-sea drawing that doesn't hint (no underwater part); no answer.
