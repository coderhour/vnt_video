# Build brief: 2026-12-24-juice-tub-two-refills

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_arithmetic_template:c1-350`. Answer **19/40** (index 2, C).
Variant: **3/8 (cooler of 24 cups, 1:3; out 8 + 8 water, out 6 + 6 juice)**. Written new (NEAR). Nearest `2026-10-31-juice-jugs` is a two-jug problem; `2026-11-18-tank-drain-twice` is a different question. No bank figure. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): "A tub holds 40 cups of juice and water in the ratio \(3:5\). Kai pours out 8 cups of the mix and adds 8 cups of water. Then he pours out 10 cups of the mix and adds 10 cups of juice. What fraction of the tub is now juice?"
Choices in order: A \(\frac{9}{40}\), B \(\frac{3}{10}\), C \(\frac{19}{40}\), D \(\frac{1}{2}\), E \(\frac{11}{20}\).

## Rules for every scene
- Question card + A-E chips on screen by the end of `question`; chips stay for asked and try1. Question card uses the bank prompt.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
A wide tub. **Before the pause it is one flat mixed colour, with no juice / water split, no level marks and no amounts drawn to scale**, so nothing can be measured.
After the pause, add a 40-cell bar beside it (5 rows of 8, one cell = 1 cup): juice orange, water light blue. Cells leave and arrive one group at a time.

## Scenes
- intro (1): tub from frame 0, arrows out / in / out / in, floating "?". No numbers.
- question (6): L2 "40 cups", "juice : water = 3 : 5". L3 step card "out 8 mix, in 8 water". L4 step card "out 10 mix, in 10 juice". L5 underline the ask. L6 chips.
- asked (2): L1 "40 -> 40 -> 40". L2 "juice at the end = ? cups".
- try1: countdown.
- sol1-start (2): L1 8 boxes, 3 orange + 5 blue. L2 `40 / 8 = 5`, `3 x 5 = 15`; the 40-cell bar fills with 15 orange, 25 blue.
- sol1-first (4): L1 `\dfrac{8}{40} = \dfrac15`. L2 one fifth of the orange cells highlighted. L3 `15 - 3 = 12` (3 orange and 5 blue cells leave). L4 8 blue cells arrive, "juice 12".
- sol1-second (6): L1 `\dfrac{10}{40} = \dfrac14`. L2 `12 / 4 = 3`. L3 `12 - 3 = 9` (3 orange and 7 blue leave). L4 10 orange arrive, `9 + 10 = ?`. L5 big "19 of 40 cups". L6 `\dfrac{19}{40}`, chip C ticks.
- sol2 (6): water table. L2 `40 - 15 = 25`. L3 `25 - 5 = 20`, `20 + 8 = 28`. L4 `28 - 7 = 21`, "+0". L5 `21 + 19 = 40` with a tick. L6 note.
- traps (6): chips turn red in turn. L1 A `\dfrac{9}{40}`: bar before the last refill. L2 B `\dfrac{12}{40}`: bar after step 1. L3-L4 E `12 + 10 = 22`, then the missing "-3". L5-L6 D `20 = 10 + 10`, "only 9 left".
- variant (3) / try2: cooler, "24 cups", "1 : 3", two step cards (out 8, in 8 water; out 6, in 6 juice). No choices, no split drawn.
- variant-answer (5): 24-cell bar. L1 `24 / 4 = 6`, 6 orange. L2 `\dfrac{8}{24} = \dfrac13`, juice 4. L3 `\dfrac{6}{24} = \dfrac14`, juice 3. L4 `3 + 6 = 9`, `\dfrac{9}{24} = ?`. L5 big `\dfrac38`.
- recap (3): L1 a slice leaves the bar with both colours in it. L2 the chain "15 -> 12 -> 9 -> 19". L3 `<SignOff start={at('recap', 2, 0.1)} text="See you next time!" />`.

## Traps in one line each
A 9/40 before the last refill; B 3/10 after step 1 only; D 1/2 one cup too many; E 11/20 forgot the juice lost in the second pour.

## Must not be on screen early
19 / 40 as a result: before sol1-second L5 (choice chip only). 15, 12, 9: not before the pause. 9/24, 3/8: not before variant-answer L4 / L5.

## Thumb
Chip "AMC 8 Practice", hook **"How Much Juice?"**. Figure: the flat-colour tub, "40 cups", an "out" and an "in" arrow, "?". No split bar, no choices, no fractions.

## As built (where it differs from the plan above)
- Source: written new on the helpers of `2026-12-21-only-one-triangle`; no parent scene reused.
- The bar is re-dealt before each second pour ("stirred: every row is the same", labelled in sol1-second, sol2 and the cooler): tub 5 rows of 8 (3 juice each), then 4 rows of 10 (3 juice each); cooler 3 rows of 8 (2 juice each), then 4 rows of 6 (1 juice each). A pour is always one whole row, so "same part of everything" can be seen.
- asked L1 shows `40 - 8 + 8 = 40` and `40 - 10 + 10 = 40`. try1's small tub says only "40 cups" (the ratio is in the card).
- sol1-start: the 8 parts are 8 tall columns that split into 5 cups each.
- traps: C stays green, the bar and the red chip switch on the same frame. E shows a fifth row (the refill without the pour), then the poured row leaves (counter 12, 22, 19).
- question / variant: the figure starts in the centre and slides left before step card 1.
- Fixed offsets from the waveform (words.json bunches them): intro refills at 26 and 91; cooler "9/24" 10 frames before its words.json cue; question L6 choices at 0, 61, 102, 161, 203.
- Captions: overrides for "1/5 of the tub", "1 to 3", "1 cup too many"; no-break spaces keep number + noun together.
