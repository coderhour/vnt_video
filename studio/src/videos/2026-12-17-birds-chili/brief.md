# Builder brief: 2026-12-17-birds-chili (fun-science short, short-only)

Question `science_fun_facts:f-018` (bank `banks/science_fun_facts.json`). Answer **Bird** (choice C, index 2).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-17-birds-chili/meta.json`): don't change it.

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
- Wikipedia (Capsaicin), verbatim: "The seeds of Capsicum plants are dispersed predominantly by birds."; "In birds, the TRPV1 channel does not respond to capsaicin or related chemicals, but mammalian TRPV1 is very sensitive to it."; seeds eaten by birds "pass through the digestive tract" (can germinate later); "Ground or crushed dried chili pods may be used in birdseed to deter rodents, taking advantage of the insensitivity of birds to capsaicin."
- Tewksbury & Nabhan 2001, Nature 412:403, "Directed deterrence by capsaicin in chilies": capsaicin "selectively discourages vertebrate predators without deterring more effective seed dispersers" (seed predators = rodents).
- Say "most mammals" (tree shrews / naked mole-rats are exceptions). TRPV1 can be named on screen as "heat sensor (TRPV1)".

## Chips (bank order, 2×2): "Mouse" · "Dog" · "Bird" · "Monkey", each a friendly flat animal drawing, same size. Headline (frame 0): "Chili, no burn?"
## aha (a big flat red chili pepper; "simplified drawing")
- L0 "The burn comes from capsaicin…": chili pops in, zoom on its cut-open inside: small orange dots labelled "capsaicin".
- L1 "It switches on a heat sensor in your mouth, and your brain shouts: fire!": a tongue with a little sensor (lock shape, label "heat sensor (TRPV1)"), capsaicin key clicks into it, sensor lights red, a speech bubble "FIRE!" with flames (whoosh).
- L2 "Most mammals, like us, have a very sensitive version of that sensor.": row of sensor icons labelled "most mammals" lighting red (clicks). Don't dim or cross out the chips (no elimination on the chips).
- L3 "But one animal here has a sensor that just ignores capsaicin.": a sensor drawn different (key bounces off, stays grey), labelled "?" — no animal shown yet.
## reveal
- L0 "The bird! It can eat chili peppers without feeling the burn.": on "bird" (word 1) chip C pops ✓ (riser 31 frames before); a flat bird happily eats the chili, its sensor stays grey, label "no burn". Chime + confetti end of line.
- L1 "…seeds a bird swallows pass right through and can still sprout. Rodents chew them up.": split: left, seed passes through the bird → lands → sprout (✓ "can still sprout"); right, a rodent chews a seed into crumbs (✗).
## bonus "people mix chili into birdseed, to keep hungry rodents away": a bird feeder with red chili flakes in the seed; bird eating, a rodent backing off.
## Cover: headline + 4 chips; no answer.
