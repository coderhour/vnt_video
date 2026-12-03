# Builder brief: 2026-12-02-octopus-hearts (fun-science short, short-only)

Question `science_fun_facts:f-006` (bank `banks/science_fun_facts.json`). Answer **3** (choice 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-02-octopus-hearts/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-11-26-sharks-older-than-trees/` (brief.md, short/Short.tsx): copy its structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal line's answer word (chips equal size, bank order, no ✓, no highlight).
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the narration's (sourced) numbers only.

## Sources
- Live Science, biologist Kirt Onthank: "an octopus has three hearts"; "Each branchial heart's job is to pump blood through the gill it is attached to"; the systemic heart sends blood "to the body". https://www.livescience.com/how-many-hearts-does-an-octopus-have
- Wells et al. 1987, J. Exp. Biol. 131:175: "Jet propulsion is accompanied by cardiac arrest." https://doi.org/10.1242/jeb.131.1.175
- Don't show blue blood or say the blood colour (not in our sources). Blood dots in neutral colours with "colours for teaching".

## Chips (bank order, 2×2): "1" · "2" · "3" · "8", each a big number with a small heart icon; headline (frame 0): "Count the hearts" with a friendly flat octopus drawing (purple/coral).
## aha (cutaway octopus, "simplified drawing")
- L0: big octopus, mantle drawn semi-transparent; the two gills (feathery shapes) light up one on each side of the body.
- L1: a small heart pops on each gill and beats; dots flow through each gill (grey → bright, label "picks up oxygen"). Counter chip "Hearts: 2" (counts ON "two"? the line says "its own small heart": count 1, 2 as each pops).
- L2: "That's two hearts" → counter stays 2; arrows from the gills toward the arms/body with a "?" (the blood must reach the body).
- L3: a third heart in the middle appears as a dark silhouette with a "?" and pulses; counter shows "Hearts: ?" (keep the actual number for the reveal).
## reveal
- L0: on "Three!" (word 0, ≈ frame 3) the middle heart lights, counter "Hearts: 3", the "3" chip pops with green ✓; riser starts 31 frames before the scene start (end of aha); chime + confetti end of line.
- L1: labels: "gills ×2" on the two small hearts, "body ×1" on the big one, appearing on "gills" / "body".
## bonus: octopus jets backwards (streak lines), a heartbeat line beside it goes flat for a beat then resumes ("simplified").
## Cover: headline + octopus + 4 chips; no answer.
