# Builder brief: 2026-12-02-sunlight-8-minutes (fun-science short, short-only)

Question `science_fun_facts:f-009` (bank `banks/science_fun_facts.json`). Answer **About 8 minutes** (choice 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-02-sunlight-8-minutes/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-11-26-sharks-older-than-trees/` (brief.md, short/Short.tsx): copy its structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal line's answer word (chips equal size, bank order, no ✓, no highlight).
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the narration's (sourced) numbers only.

## Sources
- NASA Space Place: "it takes light about 8 minutes and 20 seconds for it to get to us – and light is the fastest thing in the universe." https://spaceplace.nasa.gov/all-about-the-sun
- NASA Sun facts: "about 93 million miles (150 million kilometers) from Earth". https://science.nasa.gov/sun/facts/
- NASA Webb explainer: moonlight "is still 1.3 seconds old by the time it reaches your eyes." https://science.nasa.gov/mission/webb/science-overview/science-explainers/how-does-webb-see-back-in-time
- Positions along the path are to scale in TIME (fraction = t / 500 s): 8 s → 1.6 %, 1 min → 12 %, 2 min → 24 %, 4 min → 48 %, 8 min 20 s → 100 %. Sizes of Sun/Earth and Moon distance are not to scale: label "not to scale".

## Chips (bank order, 2×2): "Instantly" (flash icon) · "8 seconds" · "8 minutes" · "8 hours" (each with a small clock). Headline (frame 0): "Sun to Earth: how long?"
## aha — a long path (vertical, Sun at top y≈260, Earth near y≈1200, or a diagonal) with a clock readout chip "0:00".
- L0: Sun and Earth, bracket along the path: "150 million km" on "kilometers", "93 million miles" on "miles". "not to scale".
- L1: a bright light dot leaves the Sun (whoosh), clock starts.
- L2: on "Eight seconds" clock "0:08"; zoom onto the Sun (scale ~3): the dot has moved 1.6 % of the path: "barely left!".
- L3: zoom out; clock fast-forwards ("sped up" label): 1:00, 2:00, 4:00 ON those words (dot at 12/24/48 %), then keeps going to ~90 % by the end of the scene, clock under 8:00 ("7:30"). Riser 31 frames before the scene ends.
## reveal
- L0: on "eight minutes" (≈ word 1–2) the dot reaches Earth, clock "8:20", "8 minutes" chip pops with green ✓; chime + confetti at end of line.
- L1: a person on Earth looking at the Sun, the Sun drawn with a "8 minutes ago" tag.
## bonus: the Moon beside Earth, a short dashed path Moon→Earth, "1.3 s" readout. "not to scale".
## Cover: headline + 4 chips; no answer.
