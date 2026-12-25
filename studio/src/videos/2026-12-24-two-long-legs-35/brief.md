# Build brief: 2026-12-24-two-long-legs-35

AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-561` (difficulty 4). Answer **6** (choice B, index 1). Variant answer **7**.
Nearest video: `2026-12-14-longest-eleven-even` (NEAR: format only; build new scenes). Line numbers are 1-based within a scene.

Prompt (verbatim): "An isosceles triangle has whole-number side lengths and a perimeter of \(35\). Each of its two equal sides is longer than the third side. How many such triangles are there?"
Choices (in order): A 5, B 6, C 8, D 9, E 17

## Scenes
- intro / question / asked: tall isosceles triangle, base (800,700)-(1100,700), apex (950,308): legs about 420 px, base 300 px. No length labels, only a pill "perimeter 35". Question card + 5 chips by question L2. asked L1: name tags "leg", "leg" (green), "base" (violet); L2: "leg + leg + base = 35", "leg > base".
- sol1-start: bar of length 35 cut into leg, leg, base. L2 two 18s overflow the bar (red). L3 17 | 17 | 1.
- sol1-list: table leg / base, one row at a time: 17-1, 16-3, 15-5, 14-7, 13-9, 12-11, then 11-13 in red with "stop" (L5). L1: the bar shows one unit leaving each leg and joining the base (+2). L6: the 12, 12, 11 triangle closes.
- sol1-answer: L1 the six good rows light one by one, no counter; L2 "6"; L3 tick on chip B.
- sol2: L2 the base slides out and a third leg slides in, "3 legs > 35". L3 3 x 11 = 33 crossed, 3 x 12 = 36 ticked. L4 "2 legs < 35", 17 marked. L5 number line 12 to 17, "17 - 12 + 1 = 6". L6 small card.
- traps: L1-2 chip D (9): rows 9-17, 10-15, 11-13 in red.
  - L3 chip C (8): "17 - 9 = 8".
  - L4-5 chip E (17): legs 1, 1 lying beside base 33 with a gap.
  - L6 chip A (5): "17 - 12 = 5".
- variant: the same tall triangle, pill "perimeter 41". variant-answer: L1 39 crossed, 42 ticked; L3 2 x 20 = 40; L4 number line 14 to 20; L5 "7".
- try1 / try2: pause card, question (or variant) still visible, `<Countdown seconds={5}>`.
- recap: one card per line; last line = `<SignOff text="Look for an isosceles triangle in your kitchen tonight. See you next time!" />`.

## Not on screen too early
- 6 as the count, or a tick on B, before sol1-answer L2. No leg or base length before sol1-start L2. No row counter in sol1-list.
- Variant: 7 as the count not before variant-answer L5.
- Shown = said: a number appears on the line that speaks it. Numbers at least 48 px, KaTeX at least 56 px. Traps red `#ef4343`, answers green `#21c45d`.

## Thumb
Hook **"How Many Fit?"** ("Fit?" in red); the tall isosceles triangle, pill "perimeter 35", equal marks on the legs, no lengths. Chip "AMC 8 Practice". No answer, no choices.
