# Builder brief: 2026-12-02-goldfish-memory (fun-science short, short-only)

Question `science_fun_facts:f-005` (bank `banks/science_fun_facts.json`). Answer **A month or more** (choice 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-02-goldfish-memory/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-11-26-sharks-older-than-trees/` (brief.md, short/Short.tsx): copy its structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal line's answer word (chips equal size, bank order, no ✓, no highlight).
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the narration's (sourced) numbers only.

## Sources (every spoken claim)
- Agranoff, Davis & Brink 1966, Brain Research 1:303 (Univ. of Michigan): goldfish in a shuttle box; "a light is turned on... Twenty seconds later, an intermittent electric shock is applied"; "If a fish swims over the barrier with the light stimulus alone and thus avoids being shocked, a correct response is scored"; "If we now interpose a time interval between trial 20 and 21 such as an hour, a day, a week, or a month, there is little effect on the scores". https://web.archive.org/web/2/https://deepblue.lib.umich.edu/bitstream/2027.42/33473/1/0000878.pdf
- Gee, Stephenson & Wright 1994, J. Exp. Anal. Behav. 62:1: goldfish pressed a lever for food, fed 1 h a day at the same time; responding "suggested that the fish were able to exhibit temporal discrimination in anticipation of feeding time" (hence "seem to know"). https://researchportal.plymouth.ac.uk/en/publications/temporal-discrimination-learning-of-operant-feeding-in-goldfish-c/

## Chips (bank order, 2×2): "3 seconds" (stopwatch) · "1 minute" (clock) · "A month or more" (calendar) · "Can't learn" (crossed-out lightbulb or "?"). Headline (frame 0): "Goldfish memory: how long?" with a small goldfish drawing.
## aha
- L0: side-view tank (water, gravel), a low barrier in the middle, a goldfish (orange, friendly, flat) on the left, a lamp at the left end (off).
- L1: lamp turns on (yellow glow, click), a small "mild shock" zap icon on the left half (gentle, not scary, appears ~1 s after the light, label "mild shock"), the fish swims over the barrier to the right side before it; the zap fades.
- L2: repeat 2–3 times sped up ("sped up" label): light on → swim over at once; a chip "Learned ✓" (this ✓ is about learning, not the answer: use blue, not the answer-green).
- L3: the wait: a big calendar/readout flips ON the words: "1 hour" → "1 day" → "1 week" → "1 month" (estimate word positions in the line), the fish idles. No answer yet.
## reveal
- L0: lamp on again → fish swims over immediately; on "month" (≈0.62 of line 0) the "A month or more" chip pops with a green ✓ (riser before, chime + confetti at end of line).
- L1: "3 seconds" chip gets a red rotated "MYTH" stamp (SFX.buzz 0.2).
## bonus: a lever in the tank with a food pellet dropping when the fish nudges it, and a clock face showing the same time with "every day" label. "simplified drawing".
## Cover: headline + 4 chips + Fun Science chip; no answer.
