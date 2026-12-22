# Builder brief: 2026-12-22-fractions-on-a-budget

Question `amc_practice_amc10_mock_test_template:c3-004` (AMC 10, level 5). Answer **58 (choice C)**, at x = 5/2, y = 3, z = 7/2.
`verify.py` asserts everything below (incl. the variant, answer 7). 60 narration lines. Hook pattern: trap-first (52).
Title: "Three Fractions, One Budget of 19 | AMC 10 Inequalities". Thumb hook: **"Think It's 52?"**.
Line refs = `scene[line index]` (0-based, as in narration.json).

## Global rules
- Never show 58 (or "Choice C" highlighted, or x = 2.5 / y = 3 / z = 3.5) before `sol1-reach[4]`. 52 may appear from `sol1-rule[5]`
  but only as the floor of the *leftover fractions* (label it "fractions only", never as "answer").
- The "+6 kept safe" must stay visible as a small green chip "+ 6 (kept safe)" from `shift[5]` to `sol1-reach[4]` (top-right corner),
  then it slides into the total at `sol1-reach[4]`. This is the core of the trap; the kid must keep seeing it.
- Colours for the three pieces everywhere: a / u / x-fraction = primary green `#0cc281`, b / v / y-fraction = purple `#7b61ff`,
  c / w / z-fraction = amber `#f5a524`. Traps in red `#ef4343`, correct in `#21c45d`.
- Budget bar (reused figure): a horizontal bar, x 260→1660 (1400 px = 13 units, 107.7 px per unit), y 560, height 90, split into
  a | b | c segments. Its widths are DRIVEN by values: equal thirds (13/3 each) until `sol1-reach[0]`, then tween to the fair share
  a = 1.5, b = 4, c = 7.5 (162 / 431 / 808 px) with labels under each segment; for the equal-split trap (`traps[5]`) tween back to thirds.
  Tween is fine here (every split is a valid state; the readout is NOT shown during the tween so no choice value flashes by).
- All maths ≥ 48 px; use `\dfrac`. Fractions in the question card: `\dfrac{x+8}{x-1}+\dfrac{2y+30}{y-1}+\dfrac{3z+72}{z-1}` (fits at 64 px, ~1300 px wide).

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: the condition `x + 2y + 3z = 19` and the three-fraction sum big, centred. Line 0: a red
chip "52?" pops beside the sum, gets a red strike at the line end. Line 1: the budget bar (equal thirds, coloured) appears under the sum,
label "budget = 19" (no 13 yet).

**question**: full question card by ~8 s: "Real numbers x > 1, y > 1, z > 1 satisfy x + 2y + 3z = 19. Smallest possible value of [sum]?"
Lines 2–3: highlight the fraction being read (green, then purple, then amber). Line 4: choice row (A) 46 (B) 52 (C) 58 (D) 64 (E) 70, each
lighting as read. No choice highlighted as right.

**asked**: line 0: `x + 2y + 3z = 19` boxed with "fixed"; x, y, z small sliders/arrows "can move". Line 1: "goal: the LOWEST total" with a
down arrow on the sum.

**try1**: pause card, `<Countdown seconds={5}>`, question + choices visible.

**shift** (chapter "Shift and split"). Right panel equation rows, one per line:
- [1] `u = x − 1, v = y − 1, w = z − 1` and `u, v, w > 0`.
- [2] `x + 8 = (x − 1) + 9` → `\dfrac{x+8}{x-1} = 1 + \dfrac{9}{u}` (green). Show the 9 = 8 + 1 by colour: the "−1" pulled out, 9 left.
- [3] `2y + 30 = 2(y − 1) + 32` → `2 + \dfrac{32}{v}` (purple).
- [4] `3z + 72 = 3(z − 1) + 75` → `3 + \dfrac{75}{w}` (amber).
- [5] the three whole numbers 1, 2, 3 fly together into "1 + 2 + 3 = 6"; the green "+ 6 (kept safe)" chip parks top-right (see global rule).
- [6] `x + 2y + 3z = (u+1) + 2(v+1) + 3(w+1) = u + 2v + 3w + 6` (show the middle row; it is the working).
- [7] `u + 2v + 3w = 19 − 6 = 13`. Note: this second 6 is a DIFFERENT 6 (from the budget) — draw it grey, not green, so it never
  looks like the kept-safe chip.

**budget**: budget bar returns (equal thirds), now labelled "13".
- [0] segments labelled `a = u`, `b = 2v`, `c = 3w`.
- [1] `a + b + c = 13`; a small "$13" tag on the bar.
- [2] rows: `\dfrac{32}{v} = \dfrac{64}{2v} = \dfrac{64}{b}`, `\dfrac{75}{w} = \dfrac{225}{3w} = \dfrac{225}{c}`.
- [3] the leftover sum `\dfrac{9}{a} + \dfrac{64}{b} + \dfrac{225}{c}`, then each top morphs to `3^2`, `8^2`, `15^2` (Mark sweep on each).

**sol1-rule** (chapter "Solution 1: the fair-share rule"):
- [0] title card "Titu's lemma" (small grey "(a form of Cauchy-Schwarz)").
- [1]–[2] the rule: `\dfrac{p^2}{a}+\dfrac{q^2}{b}+\dfrac{r^2}{c} \ge \dfrac{(p+q+r)^2}{a+b+c}` (a, b, c > 0).
- [3] under it: "equal when a : b : c = p : q : r" + "fair share" pill.
- [4] substitute: p, q, r → 3, 8, 15; `3 + 8 + 15 = 26`.
- [5] `\dfrac{3^2}{a}+\dfrac{8^2}{b}+\dfrac{15^2}{c} \ge \dfrac{26^2}{13} = \dfrac{676}{13} = 52`, with a label "fractions only" under the 52.

**sol1-reach**: the budget bar.
- [0] bar re-split 3 : 8 : 15 (tween from thirds to 162 / 431 / 808 px), segment labels "3 parts", "8 parts", "15 parts".
- [1] "26 parts → 13, each part = 1/2"; labels become `a = 1.5`, `b = 4`, `c = 7.5`.
- [2] three result chips under the segments: `9/1.5 = 6`, `64/4 = 16`, `225/7.5 = 30`.
- [3] `6 + 16 + 30 = 52`, "floor reached!" (green tick on the ≥ turning into =).
- [4] the kept-safe "+ 6" chip slides in: `52 + 6 = 58`, Answer badge "58 · Choice C", chime at line END.
- [5] `x = 2.5, y = 3, z = 3.5` and check `2.5 + 6 + 10.5 = 19`; fraction values `7 + 18 + 33 = 58` (each under its coloured fraction).

**sol2** (chapter "Solution 2: squares are never negative"). Left: three rows building, one per piece; right: the sum.
- [1] reminder chips: `2a = 3`, `2b = 8`, `2c = 15` (from a = 1.5, b = 4, c = 7.5).
- [2] `(2a − 3)^2 \ge 0` (green).
- [3] `4a^2 − 12a + 9 \ge 0`.
- [4] `4a − 12 + \dfrac{9}{a} \ge 0` (÷ a, with "a > 0" note).
- [5] `\dfrac{9}{a} \ge 12 − 4a` (boxed).
- [6] purple row: `(2b − 8)^2 \ge 0 \;\Rightarrow\; \dfrac{64}{b} \ge 32 − 4b`.
- [7] amber row: `(2c − 15)^2 \ge 0 \;\Rightarrow\; \dfrac{225}{c} \ge 60 − 4c`.
- [8] add: `\dfrac{9}{a}+\dfrac{64}{b}+\dfrac{225}{c} \ge 104 − 4(a+b+c) = 104 − 4 \times 13 = 52` (show 12 + 32 + 60 = 104 as a small side note).
- [9] "When to pick it" card: "forgot the rule / want to see WHY". (+ 6 → 58 can stay as a small grey note.)

**traps** (chapter "Common traps"). Trap cards, each with its sum:
- [0]–[1] B 52 card (red): "`676/13 = 52` … forgot `+ 6`" → green fix `52 + 6 = 58`.
- [2] A 46: `52 − 6 = 46` (subtracted instead of added).
- [3] D 64: `52 + 6 + 6 = 64` (added twice).
- [4] E 70: number line with a green dot at 58 labelled "reached"; 64 and 70 sit to its right, greyed ("can't be the smallest").
- [5] budget bar tweens back to equal thirds `13/3` each; card `6 + \dfrac{9 + 64 + 225}{13/3} = 6 + \dfrac{3 \cdot 298}{13} \approx 74.8`
  (on screen "≈ 74.8", voice says "about seventy-five"); pill "fair share ≠ equal share".

**variant** (chapter "Your turn: a variant"): card "x > 1, y > 1, x + 2y = 19. Smallest value of
`\dfrac{x+3}{x-1} + \dfrac{2y+16}{y-1}`?" (no choices). **try2**: pause card, `<Countdown seconds={5}>`, variant visible.

**variant-answer**:
- [0] `a = x − 1`, `b = 2(y − 1)`, `a + b = 19 − 1 − 2 = 16`.
- [1] `3 + \dfrac{4}{a} + \dfrac{36}{b}` (from 1 + 4/a and 2 + 18/v = 2 + 36/b); tops `2^2`, `6^2`.
- [2] `\dfrac{8^2}{16} = 4`; two-piece budget bar 16 split 2 : 6 → a = 4, b = 12.
- [3] `4 + 3 = 7` Answer badge, chime at line end; `x = 5, y = 7` (check 5 + 14 = 19).

**recap** (chapter "Recap"): three-step card: 1 "Shift: clean bottoms" 2 "Split off whole numbers (keep them!)" 3 "Share the budget in the
ratio of √tops". Last line: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): "Think It's **52**?" with 52 in red. Figure: the three coloured fractions `\dfrac{x+8}{x-1} + \dfrac{2y+30}{y-1} + \dfrac{3z+72}{z-1}`
large across the middle, and under them the budget bar in three colours labelled `x + 2y + 3z = 19` (equal thirds, no sizes, no 13/58).
No answer, no choices. Thumb hook shares no word with the title.

## TTS watch-outs
- `sol1-rule[0]` "Titu's lemma": if `--check` mishears it ("Tito's"), reword to "Contest kids call it the fair-share rule, or Titu's lemma."
  or drop the name from the voice (keep it on screen) and report it.
- "two hundred twenty-five" must stay in full; "one and a half", "seven and a half" (no decimals spoken).
