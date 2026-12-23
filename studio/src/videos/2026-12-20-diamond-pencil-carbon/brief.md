# Builder brief: 2026-12-20-diamond-pencil-carbon (fun-science short, short-only)

Question `science_fun_facts:f-024` (bank `banks/science_fun_facts.json`). Answer **Carbon** (choice B, index 1).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-diamond-pencil-carbon/meta.json`): don't change it.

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
- Wikipedia, Diamond: "Diamond is a solid form of pure carbon with its atoms arranged in a crystal."; "Diamond has the highest hardness and thermal conductivity of any natural material."; Mohs 10; "Most were formed at depths between 150 and 250 kilometres".
- Wikipedia, Graphite: "Graphite is a crystalline allotrope (form) of the element carbon."; Mohs 1–2; layered sheets.
- Wikipedia, Pencil: "Most pencil cores are made of graphite powder mixed with a clay binder."; "the black core of pencils is still referred to as lead, even though it never contained the element lead."
- Say "made of carbon atoms" (natural diamonds carry tiny impurities), not "100% pure".

## Chips (bank order, 2×2): "Lead" · "Carbon" · "Silicon" · "Iron" (bank order, equal size; element-tile style squares with symbols Pb, C, Si, Fe). Headline (frame 0): "Diamond = pencil?" with a flat diamond and a pencil.
## aha
- L0: the "Lead" chip shakes and gets a red ✗ stamp ("never had any lead"); the pencil tip opens to show "graphite + clay".
- L1: zoom into the pencil tip (whoosh): hexagon-grid sheets (gray dots + lines), the top sheet slides off onto paper leaving a gray stroke.
- L2: zoom into a diamond (whoosh): the same dots in a 3D lattice (tetrahedral bonds drawn flat), "locked together". Atoms are UNLABELED and same color as graphite's.
- L3: graphite sheet and diamond lattice side by side, both atoms pulse with "?" tag. No "C" yet.
## reveal
- L0 on "Carbon" (word 0): chip "Carbon" pops ✓, every atom gets a "C" label. Riser before, chime + confetti end of line.
- L1: hardness bar "Mohs 10" (diamond) vs "Mohs 1–2" (graphite).
## bonus: Earth cross-section wedge, a depth band "150–250 km" with tiny diamonds ("not to scale").
## Cover: headline + 4 chips; no answer.
