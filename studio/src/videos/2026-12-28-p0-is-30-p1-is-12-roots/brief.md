# Build brief: 2026-12-28-p0-is-30-p1-is-12-roots

Question `amc_practice_amc10_number_theory_template:c2-058` (AMC 10, level 4). Answer **C = 7** (index 2): r = -5, -3, -2, -1, 2, 3, 5.
Prompt (verbatim): "A polynomial \(P(x)\) with integer coefficients has \(P(0) = 30\) and \(P(1) = 12\). For how many integers \(r\) is it possible that \(P(r) = 0\)?"
Choices: A \(3\), B \(4\), C \(7\), D \(8\), E \(16\). The bank has no figure.
Variant: P(0) = 20, P(1) = 6 -> **5** (r = -5, -2, -1, 2, 4).
Parent: `2026-12-24-polynomial-swaps-1-and-2026` (same rule, P(1) = 2026 and P(2026) = 1, answer 1).
APP-FIRST: `"mp4": "pending"`, do NOT render video.mp4. Badge "AMC 10-style · Level 4".
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 58 lines.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

## What differs from the parent
- Reused as is (same lines, same clips): asked, try1, sol1-rule, sol2-factor L0-L1, sol2-finish L3, try2, recap L0-L1. Its machine prop, rule box and bracket helpers can be copied.
- New: a 16-card suspect board instead of a number line near 2026; four example machines instead of one; solution 2 starts from the 12 divisors of 12 and builds with a straight line; all traps; the variant.
- LEFTOVERS to remove if you copy the parent's Composition: 2026, 2025, 2027, 2027 - x, 1013, the swap table, Q = -1, answer B, variant numbers 6 and 2, sign-off "Happy solving!".

## Not on screen too early
- Suspect cards: not before sol1-suspects L2 (positives) / L3 (negatives). The 16 there is a count of suspects: neutral grey, never a tick.
- No example polynomial for the question before sol1-build L1. Machines in intro and asked are blank boxes "P".
- No "3 positive", "4 negative", "7 survivors" counter and no highlight on C before sol1-build L5. In sol1-test the kept cards just turn green, no counter.
- 4x - 10 appears in sol1-build L3; the line graph only in sol2-finish.
- Variant: no suspects before variant-a L1, no 5 before L3 (its END).

## Global rules
- Inputs purple `#7b61ff`, outputs green `#0cc281`, r and output 0 orange. Red only for "out" cards and traps. Input gap = purple bracket, output gap = green bracket.
- Machine: rounded box "P", input card left, arrow, output card right.
- Maths >= 48 px, rows end before x ~ 1880, stage above y ~ 860. Double the KaTeX backslashes in JS strings. Write "divides" as a word, not a bar.
- **Suspect board** (sol1-suspects to sol1-build): two rows of 8 cards, 150 x 110, column pitch 185, first card x 220 (centres 295, 480, 665, 850, 1035, 1220, 1405, 1590).
  Top row y 330: 1, 2, 3, 5, 6, 10, 15, 30. Bottom row y 560: -1, -2, -3, -5, -6, -10, -15, -30. A slot under each card (60 px high) for r - 1.

## Scenes
**intro** (<= 8 s). Frame 0: the machine in the centre (about x 750-1170, y 330-590) with a "secret" lock on it, pill "integer coefficients" above.
- L0: 0 -> 30 and 1 -> 12 travel through. L1: a third track ? -> 0 in orange, "Guess now!" pill. Fill no slot.

**question**: full card (text, P(0) = 30, P(1) = 12, choice row) up from L0.
- L0 highlights "integer coefficients", L1 the two equations in turn, L2 underlines "how many integers r", L3 lights each choice as read, L4 nothing new.

**asked**: L0 machine with r -> 0, tag "root: P(r) = 0". L1 three blank machines drop "?" cards into ONE basket "all possible integer roots"; pill "how many different ones?".

**try1** (pause): `<Countdown seconds={5}>`, question and choices visible.

**sol1-rule** (chapter), as the parent. Tag the machine "a small example" (not the question's P).
- L0 x² + 3x. L1 P(2) = 4 + 6 = 10, P(5) = 25 + 15 = 40. L2 brackets 5 - 2 = 3 and 40 - 10 = 30, row 30 = 3 x 10, pill "Luck?".
- L3 5² - 2² = (5 - 2)(5 + 2) = 3 x 7 = 21. L4 3·5 - 3·2 = 3(5 - 2) = 9; (5 - 2) glows in both rows; small total 21 + 9 = 30.
- L5 a² - b² = (a - b)(a + b); a³ - b³ = (a - b)(a² + ab + b²); "and so on"; chip "+7 and +7: 7 - 7 = 0". L6 boxed rule "a - b divides P(a) - P(b)", pill "integer coefficients". Aha beat; keep a small copy in a corner for the next two scenes.

**sol1-suspects**
- L0 P(r) = 0. L1 inputs r and 0 (bracket r - 0 = r), outputs 0 and 30 (bracket 0 - 30 = -30, tag "30 apart").
- L2 "r divides 30"; top row of the board pops in card by card as read. Pairs 1·30, 2·15, 3·10, 5·6 flash. L3 bottom row; `8 + 8 = 16 suspects`.

**sol1-test**: board stays; header row "r - 1 divides 12".
- L0 inputs r and 1 (bracket r - 1), outputs 0 and 12 (bracket 0 - 12 = -12, tag "12 apart"), then the header.
- L1 card 1: `1 - 1 = 0`, `0 x integer = 0, never 12`, red cross.
- L2 cards 2, 3, 5: slots 1, 2, 4, green, tag "still possible". Small row `12 = 1·12 = 2·6 = 4·3`.
- L3 cards 6, 10, 15, 30: slots 5, 9, 14, 29, red.
- L4 cards -1, -2, -3, -5 lift. L5 slots -2, -3, -4, -6, green. Small row `12 = (-2)(-6) = (-3)(-4)`.
- L6 cards -6, -10, -15, -30: slots -7, -11, -16, -31, red.

**sol1-build**: the green cards on top in one row; machine rows below, one per line. Each row: formula, value at 0, value at 1.
- L0 cards still "possible?", label "need a real P".
- L1 `3(x - 2)(x - 5)`. L2 at 0: `3·(-2)·(-5) = 30`; at 1: `3·(-1)·(-4) = 12`; ticks on 2 and 5.
- L3 `(x - 3)(4x - 10)`: at 0 `(-3)(-10) = 30`; at 1 `(-2)(-6) = 12`; tick on 3. Small note "where from? see Solution 2".
- L4 `(x + 1)(x + 5)(6 - 5x)`: at 0 `1·5·6 = 30`; at 1 `2·6·1 = 12`; ticks on -1, -5. Then `(x + 2)(x + 3)(5 - 4x)`: at 0 `2·3·5 = 30`; at 1 `3·4·1 = 12`; ticks on -2, -3.
- L5 `3 + 4 = 7`, answer chip **7 · C**, light confetti, chime at the END of the line.

**sol2-factor** (chapter)
- L0 `P(x) = (x - r) · Q(x)`, (x - r) orange. L1 pill "integer coefficients too"; side note "x - r starts with 1·x, so each division step divides by 1".
- L2 `(1 - r) · Q(1) = 12`. L3 `(0 - r) · Q(0) = 30`, then `-r · Q(0) = 30`.
- L4 `1 - r = 1, 2, 3, 4, 6, 12` and the negatives (12 values, against 16 for 30); then the r cards in order: -11, -5, -3, -2, -1, 0, 2, 3, 4, 5, 7, 13.
- L5 red crosses on -11, 0, 4, 7, 13. Left: -5, -3, -2, -1, 2, 3, 5.

**sol2-finish**: equations left, small graph right.
- L0 r = 3: `-3 · Q(0) = 30 -> Q(0) = -10`; `(1 - 3) · Q(1) = 12 -> Q(1) = -6`.
- L1 graph of y = 4x - 10: points (0, -10) and (1, -6), rise bracket "+4". Axes x from -0.5 to 2, y from -12 to 0 (y squeezed: label the two points, no slope angle claims). Row `Q(x) = 4x - 10`, `P(x) = (x - 3)(4x - 10)`: the machine from Solution 1.
- L2 general row `Q(x) = Q(0) + (Q(1) - Q(0)) · x`, tag "integers in, integer coefficients out". Table r: Q(x) for all seven:
  -5: 6 - 4x | -3: 10 - 7x | -2: 15 - 11x | -1: 30 - 24x | 2: 3x - 15 | 3: 4x - 10 | 5: 3x - 6. A tick on each.
- L3 two tip cards "build P -> factor" / "cut the list -> gap rule".

**traps** (chapter): choice row on top from the first frame, C green. One card per line.
- L0 A 3: 2, 3, 5 only; "a root can be negative". L1 B 4: -1, -2, -3, -5 only.
- L2 D 8: 1, 2, 3, 5, 6, 10, 15, 30; "P(1) = 12 not used, negatives missing".
- L3 E 16: the same with both signs; "P(1) = 12 not used"; example `6 - 1 = 5 does not divide 12`.

**variant-q** (chapter): new card. L0 P(0) = 20, P(1) = 6, pill "integer coefficients". L1 "How many different integers can be a root?" (tag "of some such P").

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**
- L0 "r - 1 divides 6": r - 1 = -6, -3, -2, -1, 1, 2, 3, 6 (8 values, 20 has 12). L1 add 1: cards -5, -2, -1, 0, 2, 3, 4, 7, each under its r - 1.
- L2 "r divides 20": red crosses on 0, 3, 7.
- L3 worked row for r = 4: `-4 · Q(0) = 20 -> Q(0) = -5`, `-3 · Q(1) = 6 -> Q(1) = -2`, `P(x) = (x - 4)(3x - 5)`. Others small: -5: 4 - 3x | -2: 10 - 8x | -1: 20 - 17x | 2: 4x - 10. Count badge **5**, chime at the END. No choice letter.

**recap** (chapter): L0 boxed rule with one input and one output bracket. L1 steps "suspects -> test -> build" with the seven green cards. L2 `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 3 positive roots only · B 4 negative roots only · D 8 positive divisors of 30 · E 16 all divisors of 30.

## Title and Thumb
Title: "P(0) = 30, P(1) = 12: Which Roots Fit? | AMC 10 Polynomials". Runner-up "Two Clues, a Secret Polynomial | AMC 10 Polynomials" + "Find r": the two equations are the puzzle at a glance.
Thumb: `ThumbFrame` chip "AMC 10 Practice", hook **"What makes zero?"** ("zero?" red). Figure, big: the machine "P" with tracks 0 -> 30, 1 -> 12, ? -> 0 (orange). No suspect cards, no count, no choice row.

## As built
- Intro shows the question card and choices from L1 (before frame 240); asked and both pause cards show the question, choices and the clue machine.
- Build: columns "at x = 0" / "at x = 1" with the formula column on the left; "3 positive + 4 negative = 7" then the 7 · C chip in L5.
- sol2-factor L4: the 12 r cards sit in one row, crosses above the five that fail; sol2-finish L1 has a small graph of 4x - 10.
- Voice rewords: sol1-suspects L3 ("negative versions ... as well"), sol1-test L6 ("All out!").
- Review: suspect board at y 285 / 485 (cards 96 high, slot +104) so the footer row (y 690) clears two-line captions; `= 7` waits for "seven"; variant-a rows labelled "r − 1" and "r"; trap numbers come up with the choice's value.
