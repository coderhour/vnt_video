# Builder brief: 2026-12-02-banana-berry (fun-science short, short-only)

Question `science_fun_facts:f-008` (bank `banks/science_fun_facts.json`). Answer **Banana** (choice 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-02-banana-berry/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-11-26-sharks-older-than-trees/` (brief.md, short/Short.tsx): copy its structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal line's answer word (chips equal size, bank order, no ✓, no highlight).
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the narration's (sourced) numbers only.

## Sources
- Colorado State Univ. (Little Shop of Physics): "Berries, by definition, develop from the ovary"; "pumpkins, oranges, and bananas are all berries"; strawberry: "the juicy red part of which develops from the receptacle"; its "seeds" are "individual fruits!" (each a dry achene with one seed); "this rules out blackberries and raspberries, which are both aggregate fruits". https://www.lsop.colostate.edu/?p=4277
- McGill OSS: "a berry has seeds and pulp ... that develop from the ovary of a flower"; bananas are berries. https://www.mcgill.ca/oss/node/6843
- Don't draw seeds inside the banana prominently (supermarket bananas are seedless); show the flesh labelled "from the ovary".

## Chips (bank order, 2×2): Strawberry · Raspberry · Banana · Blackberry (drawing + name). Headline (frame 0): "Which one is a berry?"
## aha
- L0: a simple flower diagram (petals, the ovary at the base highlighted in a colour), rule card: "Berry = flesh grows from the flower's OVARY" (amber). "simplified drawing".
- L1: strawberry big: the red part labelled "from the base of the flower" (on "base"); zoom on one 'seed' → "a tiny fruit!" callout; strawberry chip gets a red ✗.
- L2: raspberry and blackberry: each shown as a cluster of little balls with "many tiny fruits" label; both chips red ✗ (on "Not berries").
- L3: "That leaves just one": the banana chip alone not crossed, dim the others; riser 31 frames before the scene ends. Don't ✓ yet.
## reveal
- L0: on "banana" (word 1, ≈ 0.08 of the line) the banana chip pops green ✓; the banana unpeels / cross-section with flesh labelled "from the ovary"; chime + confetti end of line.
- L1: summary: banana "berry ✓", strawberry "not a berry ✗".
## bonus: a pumpkin pops in next to the banana with "berry too ✓".
## Cover: headline + 4 chips; no answer.
