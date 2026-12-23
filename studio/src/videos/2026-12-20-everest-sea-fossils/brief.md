# Builder brief: 2026-12-20-everest-sea-fossils (fun-science short, short-only)

Question `science_fun_facts:f-023` (bank `banks/science_fun_facts.json`). Answer **Bits of fossil sea creatures** (choice B, index 1).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-everest-sea-fossils/meta.json`): don't change it.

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
- Wikipedia, Mount Everest (Geology): the Qomolangma Formation "runs from the summit to the top of the Yellow Band"; "Ordovician limestone"; "petrographic analysis of samples of the limestone from near the summit revealed them to be composed of carbonate pellets and finely fragmented remains of trilobites, crinoids, and ostracods"; "fossiliferous, marine limestone" (IUGS heritage listing, October 2022); rocks deformed "during the Cenozoic collision of India with Asia".
- Ordovician ≈ 487–443 million years ago (Wikipedia) → "more than 440 million years". First dinosaurs ≈ 230 million years ago (bank f-001 sources).
- Honesty: fragments seen under a microscope, not whole skeletons; "some samples" (others too deformed to tell). No summit altitude number.

## Chips (bank order, 2×2): "Volcanic lava rock" · "Bits of fossil sea creatures" · "Dinosaur bones" · "Iron from a meteorite" (bank order, equal size, short icon each: lava drop, shell, bone, meteor). Headline (frame 0): "Top of Everest?" with a flat mountain peak.
## aha
- L0: Everest peak (flat SVG, snow cap), zoom to the summit (whoosh); the rock layer labeled "limestone".
- L1: a microscope circle pops over a sample: tiny broken fragments (no identifiable whole animal yet), label "under a microscope".
- L2: time rewinds (clock/counter "440+ million years ago"): the same rock layer sits under blue sea water ("simplified drawing").
- L3: two plates "India" → "Asia" push together (whoosh), the sea-floor layer folds and rises up, up, up to the summit; altitude marker "8,849 m"? NO — don't show any altitude (not sourced); just arrows.
## reveal
- L0 on "Fossil" (word 0): chip "Bits of fossil sea creatures" pops ✓; small flat drawings: trilobite, crinoid (sea lily), ostracod labels. Riser before, chime + confetti end of line.
- L1: split: top of mountain / bottom of the sea, the same layer.
## bonus: a timeline bar: "> 440 million years ago: these sea animals" … "~230 million years ago: first dinosaurs".
## Cover: headline + 4 chips; no answer.
