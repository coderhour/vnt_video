# Builder brief: 2026-12-12-wombat-cubes (fun-science short, short-only)

Question `science_fun_facts:f-014` (bank `banks/science_fun_facts.json`). Answer **Wombat** (choice C, index 2).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-12-wombat-cubes/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-12-02-octopus-hearts/` (brief.md, short/Short.tsx) and `studio/src/videos/2026-11-26-sharks-older-than-trees/short/Short.tsx`: copy their structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal (chips equal size, bank order, no ✓, no highlight, no answer number on screen). The aha may build up to it, but the answer NAME / number appears on the reveal's answer word.
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the brief's sourced numbers only. meta.json and short/script.md are already written: don't change them.

## Sources
- Science News Explores (2018) https://www.snexplores.org/article/how-wombats-make-their-unique-cube-shaped-poop : "only those of Australia's wombats come out shaped like cubes"; intestine about 6 m long, the poop "takes on distinct edges only in the last half meter or so"; "Some regions were more stretchy. Others were stiffer."; cubes "may stack better than rounder pellets. They also don't roll away as easily."; wombats "deposit their droppings on top of rocks or logs to mark their territory".
- Yang et al. 2021, Soft Matter (abstract via Europe PMC): "cubes are formed within the last 17 percent of the intestine"; regions with "a four-fold increase in stiffness"; "The corners arise from faster contraction in the stiff regions and relatively slower movement in the center of the soft regions."
- Wikipedia (Wombat): "two flexible and two stiff areas around its intestines". So the cross-section ring = 2 stiff + 2 stretchy arcs, alternating → 4 corners.
- Ig Nobel winners list (improbable.com): 2019 PHYSICS PRIZE to Yang, Lee, Chan, Martin, Edwards, Carver and Hu "for studying how, and why, wombats make cube-shaped poo." Don't copy any Ig Nobel logo; a plain trophy drawing + text.
- Cubes are not formed at the exit (no "square bottom"). Cubes are roughly cubes with rounded corners: draw them so.
- Taste: cartoon-clean, no realistic poop textures: brown rounded blocks/blobs, friendly.

## Chips (bank order, 2×2): "Koala" · "Kangaroo" · "Wombat" · "Platypus", each a flat drawing of the animal (same size, all friendly; the wombat must not look special). Headline (frame 0): "Cube-shaped poop?!" (spoken hook differs).
## aha ("simplified drawing")
- L0 "Let's follow a meal through a mystery animal's long, long gut.": a long winding tube across the stage (a mystery-animal "?" badge at its start, no animal shape), a green leafy meal blob enters and starts travelling.
- L1 "For most of the way, the poop is soft and round.": the blob (now brown) moves along; an inset circle shows its cross-section: round. Label "round".
- L2 "But near the end, the wall has stiff stripes and stretchy stripes.": zoom (whoosh) on the last part of the tube; the wall shows alternating stiff (dark purple) and stretchy (light) stripes; cross-section inset: ring of 2 stiff + 2 stretchy arcs. Labels "stiff", "stretchy".
- L3 "Each squeeze moves the stiff parts faster, and presses in corners!": squeeze animation (the ring contracts, stiff arcs move in faster), the poop cross-section goes from circle to a rounded square over 2–3 squeezes; clicks on each squeeze.
## reveal
- L0 "It's the wombat! Its poop really does come out as cubes.": on "wombat" (word 2) chip C pops ✓ (riser 31 frames before); a friendly flat wombat appears with a few rounded cubes. Chime + confetti end of line.
- L1 "Scientists think cubes don't roll away, so they stay put on rocks and logs, marking its territory.": a log/rock on a slope: a round pellet rolls off, the cube stays put; label "scientists think" (it's a suggestion).
## bonus "the team that figured this out won an Ig Nobel Prize in Physics!": a plain gold trophy + "Ig Nobel Prize · Physics · 2019".
## Cover: headline + 4 animal chips; no answer.
