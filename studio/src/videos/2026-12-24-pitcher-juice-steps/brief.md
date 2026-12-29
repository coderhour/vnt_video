# Build brief: 2026-12-24-pitcher-juice-steps

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_arithmetic_template:c1-399`. Answer **4** (index 2, C).
Variant: **3 (jug of 16 cups, 1/4 juice, out 8 + in 8 juice, past 7/8)**. Written new (NEAR). Nearest `2026-12-01-equal-swap-cups` is only the same topic. No bank figure. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): "A pitcher holds 12 cups of a drink that is \(\frac{1}{3}\) juice. Each step, Leo pours out 3 cups and adds 3 cups of pure juice, then stirs. After how many steps is the drink more than \(\frac{3}{4}\) juice for the first time?"
Choices in order: A \(2\), B \(3\), C \(4\), D \(5\), E \(6\).

## Rules for every scene
- Question card + A-E chips on screen by the end of `question`; chips stay for asked and try1. Question card uses the bank prompt.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
One pitcher. **Before the pause: one flat pale-orange drink, no juice / water split, no marks, no step-by-step pictures.** Loop arrow "out 3, in 3 juice, stir".
After the pause a 12-unit bar beside the pitcher: water blue from the left, juice orange, a dashed goal line at 3 units of water. True to scale (100 px per cup): water 800, 600, 450, 337.5, 253 px.

## Scenes
- intro (1): pitcher from frame 0, loop arrow, "steps = ?". No other numbers.
- question (5): L2 "12 cups", `\dfrac13` juice. L3 "out 3, in 3 juice, stir". L4 "first time more than `\dfrac34` juice". L5 chips.
- asked (2): L1 "12 -> 12 -> 12". L2 "juice past `\dfrac34` = ?".
- try1: countdown.
- sol1-water (4): L1 arrows: juice in and out, water only out. L2 `\dfrac23 \times 12 = 8`, bar shows 8 water. L3 "less than `\dfrac14` water", `\dfrac14 \times 12 = 3`, dashed line at 3. L4 the line pulses.
- sol1-steps (7): L1 `\dfrac{3}{12} = \dfrac14` out, `\dfrac34` stays. L2 `8 - 2 = 6`. L3 `6 - 1\tfrac12 = 4\tfrac12`. L4 `\dfrac34 \times 4\tfrac12 = 3\tfrac38`, bar just past the line. L5 "just over `2\tfrac12`", bar crosses the line (row label "next step", not "step 4"). L6 "steps = ?". L7 big "4 steps", chip C ticks. Fractions, no decimals; the exact value is 2 17/32.
- sol2 (6): juice table. L1 `\dfrac34 \times 12 = 9`. L2 start 4, "x `\dfrac34`, + 3". L3 `3 + 3 = 6`, `4\tfrac12 + 3 = 7\tfrac12`. L4 `8\tfrac58`. L5 "almost `9\tfrac12`". L6 note.
- traps (6): chips turn red in turn. L1-L2 A 2: `4 + 3 + 3 = 10`, "juice poured out" missing. L3-L4 B 3: `8, 6, 4, 2` crossed. L5 D 5: `\dfrac14 \times 8 = 2` crossed, `\dfrac14 \times 12 = 3`. L6 E 6: timeline, step 4 is already past.
- variant (3) / try2: jug, "16 cups", `\dfrac14` juice, "out 8, in 8 juice, stir", "more than `\dfrac78` juice". No choices.
- variant-answer (5): L1 `\dfrac34 \times 16 = 12` water. L2 "less than `\dfrac18` water", `\dfrac18 \times 16 = 2`. L3 `\dfrac{8}{16} = \dfrac12`. L4 `12, 6, 3, 1\tfrac12` with 12 tagged "start", "steps = ?". L5 big "3 steps".
- recap (3): L1 shrinking blue bars. L2 the goal line. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you next time!" />`.

## Traps in one line each
A 2 forgets that juice is poured out; B 3 takes away 2 cups of water every step; D 5 waits for a quarter of the starting water (2 cups); E 6 is not the first time.

## Must not be on screen early
"4 steps": before sol1-steps L7 (choice chip only). The goal line at 3 and any water amount: not before the pause. The variant's "3 steps": not before variant-answer L5.

## Thumb
Chip "AMC 8 Practice", hook **"Juicy Enough Yet?"**. Figure: the flat-colour pitcher with the loop arrow, "?". No water bar, no list of amounts, no choices.

## As built (differences from the plan above)
- Written new (no parent Composition copied); bars/rows use `BarRow` (label, bar, red dashed ghost = what left, value label in its own layer above the bars) and `Goal` (dashed line).
- question: card + chips by the start of the scene; right column = pitcher + loop arrow ("out 3, in 3 juice, stir"), "12 cups, 1/3 juice" row and a "first time" chip (the 3/4 stays highlighted in the card).
- sol1-water: pitcher, three arrows (juice out / juice in / water out only), 12-cup bar with 8 cups of water (blue, named) and juice (orange, named), dashed line at 3 cups.
- sol1-steps: rows headed "water": start, step 1-3, "next step" (renamed "step 4" with the answer); every row has its value on one line ("4 1/2", "just over 2 1/2"), right of the goal line where needed; the equation also shows the 1/4 that leaves.
- sol2: rows headed "juice", values inside the bars, "almost 9 1/2" right of the step 4 bar, goal line at 9. variant-answer: 16-cup bar at 75 px per cup, water / juice named, rows 12, 6, 3, 1 1/2 and the line at 2 cups.
- traps: five answer boxes at the top (A, B, D, E turn red in turn), card below; A and B keep their story line while the sum appears; D sets 1/4 of the starting water beside 1/4 of the whole pitcher (nothing struck); E = a 1-6 timeline.
- verify.py also reads the bar widths and goal lines out of Composition.tsx.
