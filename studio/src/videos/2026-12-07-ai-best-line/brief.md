# Builder brief: 2026-12-07-ai-best-line ("The Math Inside AI" ep 5)

Read `.claude/skills/math-ai/SKILL.md` (series rules), then follow `.claude/skills/math-explainer/SKILL.md` steps 4–7
(voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract: no maths
or meaning changes; reword only lines TTS mishears, and list each rewording. Run
`python3 .claude/skills/math-formula/scripts/challenges.py 2026-12-07-ai-best-line` first (it inserts `last-answer`
(ep 4's challenge) + `challenge` before `summary`; the challenge data is `videos/2026-12-07-ai-best-line/challenge.json`, merged
into `.claude/skills/math-ai/challenges*.json` by the orchestrator). Render both with `lib/Challenge.tsx` as in ep 1's
`Composition.tsx`. After TTS, run `challenges.py --tts 2026-12-07-ai-best-line` once to refresh the meta.json chapter list.
Reuse ep 1's structure (`studio/src/videos/2026-12-07-ai-pixels/Composition.tsx`): `AIPanel`, `AIThumbFrame`, `AI` colours,
`Glow` from `lib/AIView.tsx`; `SignOff`, `BrandMark` from `lib/Brand.tsx`.

## Data (copy from verify.py, never retype differently)
- Plant: `DATA = [(1, 3), (2, 4), (3, 7), (4, 10)]` (day, height cm).
- Rule A "double the day, then add one" = 2d + 1 → guesses 3, 5, 7, 9; errors 0, 1, 0, 1; total 2; mean 1/2 cm;
  squared 0, 1, 0, 1 → 2. Day 2 is one TOO HIGH (5 vs 4), day 4 one TOO LOW (9 vs 10).
- Rule B "triple the day" = 3d → guesses 3, 6, 9, 12; errors 0, 2, 2, 2 (all too high); total 6; mean 1 1/2 cm; squared 0, 4, 4, 4 → 12.
- Dial "double the day, add __": add 0 → guesses 2, 4, 6, 8, errors 1, 0, 1, 2, total 4; add 1 → 2; add 2 → guesses 4, 6, 8, 10,
  errors 1, 2, 1, 0, total 4.
- Day 5: 2·5 + 1 = 11 cm. Day 1000: 2·1000 + 1 = 2001 cm ≈ 20 m.
- NEVER write "best line" / "line of best fit" on screen: rule A is only the winner of A vs B and the best setting of the
  "add __" dial; other lines tie with it (verify.py note).

## Look
- **Two worlds**: the AI's view (the chart: dots, rule lines, red error bars, the total-error meter) on the dark `AIPanel`,
  glowing: dots = `AI` green glow, rule A line green, rule B line amber, error bars = red `#ef4343` with a soft red glow,
  ≥ 12 px thick, each with its number beside it (≥ 44 px). Teaching cards (pause cards, the score tables, math-used,
  challenge, summary text) on the light Vantee background.
- **The chart** (one component, reused everywhere): x = day 0…5 (ticks 1–5, labels "day 1"…), y = height 0…13 cm
  (ticks every 2, label "cm"), ≈ 900×620 px, axes in light gray on the dark panel, gridlines faint. A rule line is drawn
  from day 0.5 to the right edge. An error bar is the vertical segment from the dot to the rule line at that day.
- A small **score table** (light card or the panel's right side) under/next to the chart: rows Day | Real | Guess | Error,
  filled in cell by cell exactly as the lines say them; the "Total" cell at the bottom.
- Every number said is on screen at that moment; no number on screen before it's said in try-its (answers hidden until
  the answer scene). Captions bottom; keep stage above y ≈ 860.
- **One strong motion beat**: `scale` L1: the 4 dots zoom out into a cloud of thousands of faint dots and the two dial
  knobs ("× 2", "+ 1") multiply into a wall of tiny knobs, with a counter "4 → millions of examples", "2 → billions of
  adjustable numbers". Second-strongest (small): the dial in `learn` with the line sliding up and the meter changing.

## gen_image stills (in `studio/public/2026-12-07-ai-best-line/`; exact prompts in `videos/<slug>/packaging.md`)
- `bean.jpg` (1:1): thumbnail + summary. `bean-wide.jpg` (16:9, `bean.jpg` as reference): intro / data scenes.
- Check the ruler has no readable numbers (re-run if it does). No "AI-generated" label is needed on screen: the
  description footer declares it.

## Thumb (`Thumb`, prop `v`, default **b**; details in packaging.md)
- **b** (default): `bean.jpg` left 60 %, a glowing scan line at the leaf tips, right side the dark chart: 4 dots, rule A green line,
  2 red error bars (days 2 and 4) labelled "1"; hook "Being WRONG Helps?" ("WRONG" amber), `chip={false}`.
- **a**: photo left → arrow → chart right with rule B amber line and 3 red bars labelled "2"; hook "Off by HOW Much?".
- **c**: chart only, both lines and all bars, sprout icon; hook "Which Line WINS?".
Never show "3" big (the challenge answer).

## Scene by scene (line numbers 0-based within the scene)
- **intro** (dark): frame 0 = `bean-wide.jpg` full frame, pot left third. L0: slow push-in; a small "day 1 … day 4" tick
  row appears along the ruler (optional). L1 "First, it guesses wrong": a scan line sweeps left→right over the empty right
  half and leaves the dark chart with the 4 dots (heights 3, 4, 7, 10) and rule A's line; at "how wrong" the two red
  bars grow (day 2 down from 5 to 4, day 4 up from 9 to 10). This is thumb b in motion: done by ≈ 0:08. No numbers yet.
- **hello**: name line, then L1: a small ruler icon + "error" red bar icon → a check mark "better rule".
- **recall**: L0 ep 4's decider as a small card: three inputs × weights → score (draw it simply: boxes "×3", "×4", "×2").
  L1 a big "?" over the weights, then the weights get dial icons (adjustable): "learned from examples".
- **data** (dark chart): L0 the photo shrinks to a corner thumbnail. L1 a table appears row by row: "Day 1: 3 cm",
  "Day 2: 4 cm", "Day 3: 7 cm", "Day 4: 10 cm" (each as said). L2 axes draw ("day" across, "height (cm)" up), then each row
  flies into its dot. L3 a dashed ruler-straight line is laid over the dots and visibly misses (it can't touch all four),
  then fades: "messy".
- **rules**: L0 a machine/card "day → rule → height guess". L1 card "Rule A: double the day, then add one" = "2 × day + 1"
  (green). L2 card "Rule B: triple the day" = "3 × day" (amber). L3 both lines draw on the chart through their guesses
  (A: 3, 5, 7, 9; B: 3, 6, 9, 12, small hollow guess dots on each line); the dots they miss pulse once. L4 "Which is better?"
  with a "?" between the two cards.
- **error** (chart with only rule A): L0 day 1: "2 × 1 + 1 = 3" by the day-1 dot; the guess dot lands ON the real dot,
  green tick "0". L1 day 4: "2 × 4 + 1 = 9" shown, guess dot at 9. L2 "real 10": the red bar grows from 9 to 10, label "1 cm".
  L3 the word card "error = how far off" appears with the red bar icon. Table: rows day 1 (Real 3, Guess 3, Error 0) and
  day 4 (10, 9, 1) filled; days 2 and 3 empty.
- **try1** (pause, light card with the chart thumbnail): "Rule A, day 2: guess? error?" + "2 × day + 1", "real: 4 cm",
  `<Countdown seconds={5}>`. Day 2's table row empty. Don't show 5 or the bar yet.
- **try1-answer**: L0 "2 × 2 + 1 = 5", guess dot at 5 (above the real dot at 4). L1 red bar from 5 DOWN to 4, label
  "too high by 1" → "error 1"; table row day 2 (4, 5, 1). L2 a number line 3…6 showing 4 and 5: the gap is 1 whichever
  way; "error ≥ 0, never −1" (strike through "−1").
- **totals**: L0 day 3: "2 × 3 + 1 = 7", dot on dot, "0"; table complete. L1 a "+" bracket on the Error column. L2
  "0 + 1 + 0 + 1 = 2" with the red bars sliding off the chart and stacking end to end into one bar of length 2: "Total error 2".
  Keep "Rule A: total 2" as a chip on screen for the next scenes.
- **try2** (pause): "Rule B: 3 × day. Total error?" with rule B's amber line on the chart and the four real heights
  3, 4, 7, 10 listed; empty table; countdown 5. No guesses or bars yet.
- **try2-answer**: L0 guesses 3, 6, 9, 12 pop on the amber line + table Guess column. L1 Real column 3, 4, 7, 10
  highlighted. L2 the three red bars grow (all from the line DOWN to the dot), Error column 0, 2, 2, 2, "0 + 2 + 2 + 2 = 6".
  L3 two stacked total bars side by side: A "2" (short), B "6" (3× as long), a crown/"wins" on A at "rule A wins!".
- **average** (light card): L0 "mean = total ÷ number of days", the A total bar split into 4 equal pieces. L1 "2 ÷ 4 = 1/2 cm"
  (also "0.5"). L2 "6 ÷ 4 = 1 1/2 cm". L3 the red bars become little squares: a bar of length 1 → a 1×1 square, a bar of
  length 2 → a 2×2 square ("count extra"). L4 "1² = 1", "2² = 4"; then "A: 0 + 1 + 0 + 1 = 2", "B: 0 + 4 + 4 + 4 = 12",
  A still wins.
- **learn** (dark chart + a dial card): L0 a loop diagram appears: "try a rule → measure total error". L1 rule "2 × day + 0":
  its line (green, dashed) and 4 bars (1, 0, 1, 2), a meter "total error 4". L2 the "+ __" dial clicks to 1: the line slides
  up by 1 (smooth slide is fine: every position is a valid line), bars shrink, meter 4 → 2, green "keep ✓". L3 dial to 2:
  line slides up, bars (1, 2, 1, 0), meter 2 → 4 in red, "worse ✗", the dial snaps back to 1 ("undo"). L4 the loop diagram
  completes: "measure → nudge → keep what helps" arrows cycling once. L5 the "2" and "1" in "2 × day + 1" get dial icons,
  beside a tiny decider card with its weight dials (recall look).
- **scale** (dark, the strong motion beat): L0 the loop icon from `learn` spins. L1 (on "Millions of examples") zoom out:
  our 4 dots shrink into a field of thousands of faint dots; label "examples: 4 → millions". Then (on "billions") the two
  dial icons multiply into a wall of tiny dials: "adjustable numbers: 2 → billions". L2 small arrows on dials all turning
  the same way with a compass-like arrow: "which way to nudge?" (sets up ep 6; no number).
- **predict** (chart, rule A, x-axis extended to day 5): L0 "day 5?" at x = 5. L1 "2 × 5 + 1 = 11", a hollow guess dot at
  (5, 11) on the line, "11 cm". L2 a soft green band around days 1–5 "close to the data".
- **limit**: L0 the chart's x-axis zooms out (day 4 squeezes to the left edge) to "day 1000". L1 "2 × 1000 + 1 = 2001 cm".
  L2 "2001 cm ≈ 20 m": a cartoon beanstalk climbs past clouds next to the tiny pot (fairy-tale look, friendly), then a red
  "✗" over it at "won't grow anywhere near that". L3 the 4 real dots stay tiny at the left: "learned from 4 days", the rest
  of the axis a "?" fog. L4 the green "close to the examples" band again.
- **math-used** (light): chips appear per phrase: "Points on a graph", "A rule makes a line: 2 × day + 1",
  "Subtracting: 10 − 9 = 1", "Adding: 0 + 1 + 0 + 1 = 2", "The mean: 2 ÷ 4 = 1/2"; footer "Grade 5–6 math" + `BrandMark`.
  L2: chips gather into one row.
- **last-answer / challenge**: rendered from their `data` as in ep 1 (inserted by challenges.py).
- **summary**: thumbnail-b style split (`bean.jpg` half, chart half with rule A + red bars), text "AI learns by measuring
  its mistakes and making them smaller." L1: `SignOff` text "See you there!" with a small "Next: walking downhill,
  blindfolded" chip.

## Checks before the full render
`node studio/stills.mjs 2026-12-07-ai-best-line --out <scratchpad>/2026-12-07-ai-best-line --lines --sheets < /dev/null` and look at
every sheet: every said number on screen, red bars between the right dot and the right line, nothing over captions,
answers (try1: 5 / 1, try2: 6, challenge: 3) never shown early. Then
`.claude/skills/math-explainer/scripts/render.sh 2026-12-07-ai-best-line <poster_seconds>`.

## Sources (real-world facts)
- "millions of examples": ImageNet challenge "millions of images" (Russakovsky et al. 2015, arXiv:1409.0575, abstract, fetched 2026-12-07).
- "the biggest AIs have billions of adjustable numbers": GPT-3 has "175 billion parameters" (Brown et al. 2020,
  arXiv:2005.14165, abstract, fetched 2026-12-07); bigger models exist, "billions" is a floor.
- "Many AIs square each error first": squared error (mean squared error) is the standard loss for regression; a general
  method fact, no number.
- "A bean plant in a pot won't grow anywhere near twenty meters": common-sense hedge, no number claimed about real plants.
