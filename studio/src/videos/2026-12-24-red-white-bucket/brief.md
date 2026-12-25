# Build brief: 2026-12-24-red-white-bucket

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_mock_test_template:c2-884`. Answer **40** (index 3, D).
Variant: **30 (blue : yellow = 2 : 3, out 5 mix, in 5 blue)**. Written new (NEAR). Sibling `2026-12-24-almonds-cashews-scoop` has the same key idea with a known total; keep figures and colours different, and publish apart. No bank figure. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): "A bucket holds red and white paint in the ratio \(3:5\). Leo pours out \(8\) liters of the mixed paint and then adds \(8\) liters of red paint. Now the bucket has equal amounts of red and white. How many liters were in the bucket at the start?"
Choices in order: A \(16\), B \(24\), C \(32\), D \(40\), E \(48\).

## Rules for every scene
- Question card + A-E chips on screen by the end of `question`; chips stay for asked and try1. Question card uses the bank prompt.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
A bucket of pink mixed paint. **Before the pause: one flat pink, no split, no level marks, no labelled lengths.** The ratio is shown only as 3 red + 5 white part boxes beside it (equal boxes, "parts", no litres).
White boxes need a grey outline on the light background.

## Scenes
- intro (1): bucket from frame 0, a red pour going in, floating "?". No numbers.
- question (6): L2 "red : white = 3 : 5" + boxes. L3 "out 8 L mix", then "in 8 L red". L4 "red = white". L5 "start = ? L". L6 chips.
- asked (2): L1 red "behind", white "ahead", then "tie". L2 boxes 3 and 5, "size of a part = ?".
- try1: countdown.
- sol1-parts (4): L1 a ladle of mix leaves. L2 two rows of boxes: 3 red, 5 white, tag "after the pour". L3 bracket over the 2 extra white boxes. L4 "8 L red" fills exactly 2 boxes on the red row: `2 parts = 8 L`.
- sol1-total (5): L1 `1 part = 4 L`. L2 `3 + 5 = 8`, `8 x 4 = 32`. L3 tag "after the pour" pulses on 32. L4 the ladle comes back, `32 + 8 = ?`. L5 big "40 L", chip D ticks.
- sol1-check (2): L1 table "15 red, 25 white", "-3, -5". L2 "12, 20", "+8", "20 = 20" tick.
- sol2 (6): one bar for all the paint, cut in 8 equal cells. L1 only white highlighted. L2 end bar: `\dfrac12` white. L3 start bar: `\dfrac58`, `\dfrac12 = \dfrac48`, one cell glows `\dfrac18`. L4 ladle: 8 L = 3 red + 5 white. L5 `\dfrac18 = 5` L, `8 x 5 = 40`. L6 note.
- traps (6): chips turn red in turn. L1-L2 C 32: "after the pour"; then "no pour" crossed. L3-L4 B 24: ladle "5 red, 3 white" crossed, correct "3 red, 5 white". L5 E 48: `40 + 8`. L6 A 16: "6 red, 10 white" -> "11 red, 5 white", not equal.
- variant (3) / try2: tub, boxes 2 blue + 3 yellow, "out 5 L mix", "in 5 L blue", "blue = yellow", "start = ? L". No choices.
- variant-answer (5): L1 rows 2 and 3, "after the pour". L2 `1 part = 5 L`. L3 `5 x 5 = 25`, `25 + 5 = ?`. L4 big "30 L". L5 yellow `18 - 3 = 15`, half of the tub.
- recap (3): L1 rows with the same ratio. L2 the gap fills. L3 `<SignOff start={at('recap', 2, 0.1)} text="Keep mixing colors!" />`.

## Traps in one line each
A 16 ends 11 to 5; B 24 swapped the poured amounts; C 32 is the amount after the pour (or no pour at all); E 48 adds 8 once too often.

## Must not be on screen early
40 as a result: before sol1-total L5 (choice chip only). "2 parts = 8 L", 4, 32: not before the pause. 25, 30: not before variant-answer L3 / L4.

## Thumb
Chip "AMC 8 Practice", hook **"How Full Was It?"**. Figure: the flat pink bucket, "out 8 L", "in 8 L red" arrows, "?". No part boxes, no choices.
