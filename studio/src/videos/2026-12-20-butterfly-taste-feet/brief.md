# Builder brief: 2026-12-20-butterfly-taste-feet (fun-science short, short-only)

Question `science_fun_facts:f-026` (bank `banks/science_fun_facts.json`). Answer **With her feet** (choice B, index 1).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-20-butterfly-taste-feet/meta.json`): don't change it.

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
- Wikipedia, Butterfly: taste receptors "on the palps and on the feet"; "A butterfly's sense of taste is coordinated by chemoreceptors on the tarsi, or feet, which work only on contact."; antennae sense "wind and scents".
- Ozaki et al. 2011, Nature Communications (abstract via Europe PMC): "Female butterflies lay eggs on their host only when they detect specific chemicals through their foreleg chemosensilla while drumming on the leaf surface" (swallowtail, Papilio xuthus).
- Say "taste sensors on their feet" (they're on mouthparts too; never "only with feet"). "Many caterpillars" (not all).

## Chips (bank order, 2×2): "With her antennae" · "With her feet" · "With her wings" · "With her eyes" (bank order, equal size). Headline (frame 0): "Butterfly taste test" with a flat butterfly on a leaf.
## aha
- L0: flat butterfly flies to a plant; a few leaves, a caterpillar silhouette "only eats a few kinds of plants".
- L1: she lands; zoom (whoosh); her front legs tap the leaf (click per tap, little ripple marks "tap tap tap").
- L2: antennae glow with scent wisps "smell" (antennae chip greys out softly — no ✓/✗ until reveal; keep all four chips equal); a "?" over her body.
- L3: zoom to the legs on the leaf (DON'T label "feet" yet), little chemical dots rise from the leaf.
## reveal
- L0 on "feet" (word 1, "Her feet!"): chip "With her feet" ✓; taste-sensor dots light up on her feet, label "taste sensors". Riser before, chime + confetti end of line.
- L1: eggs appear on the leaf, "✓ right plant".
## bonus: close-up of front legs labeled "front legs = drumming + tasting" (Ozaki et al., 2011).
## Cover: headline + 4 chips; no answer.
