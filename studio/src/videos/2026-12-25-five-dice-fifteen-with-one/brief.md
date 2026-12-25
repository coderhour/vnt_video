# Builder brief: 2026-12-25-five-dice-fifteen-with-one

Question id: `amc_practice_amc10_counting_template:c5-032` (AMC 10, level 4, no bank figure). Answer **530, choice C** (index 2).
Prompt: Five fair six-sided dice are rolled. In how many outcomes is the sum 15 and at least one die shows a 1? (Outcomes are ordered, so (1,2,3,4,5) differs from (5,4,3,2,1).)
Choices: A 121, B 500, C 530, D 560, E 651.
Core trick: count all sum-15 rolls (share dots with bars, cap at 6), take away the rolls with no 1: 651 − 121.
Variant: four dice, sum 12, at least one 1 → **90** (125 − 35; the twist: the "no 1" count needs no cap).
`verify.py` brute-forces every count and checks the dot rows below. 60 narration lines (the maximum; expect just under 7 min, so don't add holds).
Line numbers start at 0 within each scene. Hook pattern: **trap-first** (as assigned), trap = 651. App-first: no mp4 (`"mp4": "pending"`).
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

Near relatives, not duplicates: `2026-11-16-candies-one-to-five` and `2026-12-21-five-digits-make-twenty` (dots and bars with a cap). New here: "at least one 1", so two capped counts are subtracted.

## Packaging
1. **"5 Dice, Sum 15: How Many Rolls Show a 1?" + "Where's the Dot?"** (chosen)
2. "Roll 5 Dice, Get 15, Spot a 1: How Many Ways?" + "Count Every Roll?"
3. "530 or 651? Five Dice That Add to 15" + "One Tiny Dot"
4. "Can You Count Every 15 With Five Dice?" + "Need a One"
5. "The Little Dot Trap: Five Dice, Sum 15" + "How Many Rolls?"

Pair 1 beats pair 2: it puts dice and the sum in the first 14 characters, and its thumb adds a small puzzle of its own.
Full title: "5 Dice, Sum 15: How Many Rolls Show a 1? | AMC 10 Counting" (58 chars).

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook "Where's the Dot?" at 96 px, "Dot?" in red. Figure: five big dice showing 5, 4, 3, 2 and a blank die with a red "?", and "= 15" after them.
(5 + 4 + 3 + 2 = 14, so the hidden die is a 1.) No bars, no 530, no 651.

## Shared visuals
- **Dice:** rounded squares, about 150 px, normal pips. A 1 has a green face `#0cc281` with a white pip; every other die is white with dark pips.
- **Dot row:** N spots in one line, pitch 110 px, y ≈ 430, centred on x = 960 (14 spots: x = 245 + 110·(i − 1), i = 1…14; 9 spots: 520 … 1400; 8 spots: 575 … 1345).
  Dot = violet disc 56 px; bar = amber vertical line 12 × 120 px. Every spot holds exactly one dot or one bar.
  Under the row: the matching dice, one per group, in the same order. Tint each group and its die alike.
- Rows to draw (o = dot, | = bar), each checked in verify.py:
  - R1 `oo||oooo|o|ooo`, 1 dot given to each die: dice 3, 1, 5, 2, 4 (sum 15).
  - R2 `o|ooooooo||o|o`, 1 given: second die would show 8 (red, "8 ✗"). After it is handed 6, the row of 8 spots is `o|o||o|o`.
  - R3 `oo||o|o|o`, 2 given: dice 4, 2, 3, 3, 3 (sum 15). Bad example: `||ooooo||`, third die would show 7 (red).
  - R4 `|o|ooo|oo`, 2 given, four dice: 2, 3, 5, 4 (sum 14).
  - R5 `oo|o||ooooo`, 1 given, four dice: 3, 2, 1, 6 (sum 12).
- Fractions of products use `\dfrac`, digits ≥ 48 px.

## Global rules
- 530 only as an unmarked choice before sol1-total L0; there C turns green, chime at the END of the line.
- 651 appears in the intro as the tempting answer (red, no working). Don't explain it, and don't show 121 as "no 1s", before sol1.
- 1001 not before sol1-choose L2; 651 as a result not before sol1-cap L5; 121 as a result not before sol1-no-ones L3.
- 68, 18 and 340 / 180 / 10 only on the lines that earn them. 90, 125 and 35 only in variant-answer, on their lines.
- Every full roll drawn adds to 15 (variant: 12), except the over-limit examples, which are marked ✗.
- Every spoken number is on screen at that moment. Stage above y ≈ 860.

## Scenes
1. **intro** (≤ 8 s). Frame 0: five dice 3, 3, 3, 2, 4 with "sum 15". L0: "651" lands with a red ✗. L1: a single green pip drops beside the dice, chip "one little dot?". No answer, no method.
2. **question**. Full question card with dice from L0. L1: highlight "sum is 15", then "at least one die shows a 1". L2: dice 1 2 3 4 5 above 5 4 3 2 1, "≠" between, "2 outcomes". L3: choices A–E pulse in order.
3. **asked**. L0 name line. L1: two check boxes "sum = 15" and "at least one 1"; dice 1 2 3 4 5 tick both; dice 1 1 3 4 6 also tick both ("more is fine").
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-plan**. L0: big box "all rolls with sum 15", an inner grey part "no 1" slides out. L1: what stays glows green, "at least one 1". No numbers.
6. **sol1-dots**. L0: five dice get one pip each, "5 used", `15 − 5 = 10`, ten loose dots. L1: dots form a row, four bars drop in to make R1. L2: groups 1 and 2 light with their dice, then the rest; dice 3, 1, 5, 2, 4.
   L3: circle the two adjacent bars; the second die stays at 1 (green). Chip "each row of dots and bars = one ordered roll".
7. **sol1-choose**. L0: 14 empty spots numbered 1–14; four light up. L1: `14 × 13 × 12 × 11 = 24,024`. L2: two bars swap, same picture; `4 × 3 × 2 × 1 = 24`, `24,024 ÷ 24 = 1001`.
8. **sol1-cap**. L0: a die with 1 pip plus five slots, "at most 5 more". L1: R2, die shows 8 ✗; six of its dots lift off as a red block, `10 − 6 = 4`. L2: 8-spot row `o|o||o|o`, `(8 × 7 × 6 × 5) ÷ 24 = 70`.
   L3: the red block hops over dice 1–5, `5 × 70 = 350`. L4: two red blocks, `6 + 6 = 12 > 10` ✗, "nothing counted twice". L5: `1001 − 350 = 651`, label "sum 15" (neutral colour).
9. **sol1-no-ones**. L0: five dice with two pips each, `15 − 10 = 5` left. L1: R3 with its 9 spots, `(9 × 8 × 7 × 6) ÷ 24 = 126`. L2: "2 + 4 = 6, so at most 4 more"; `||ooooo||` makes a 7 ✗.
   L3: the group of five hops over the five dice, `126 − 5 = 121`, label "no 1".
10. **sol1-total** (hold 1.5). Box from scene 5 with 651, the 121 part slides out, `651 − 121 = 530`. C green, chime. **The one strong motion beat.**
11. **sol2-plan**. Table with rows "one 1", "two 1s", "three 1s", "four 1s", "five 1s", count column empty.
12. **sol2-one**. L0: green 1 hops through the five places, "5 places". L1: other four dice, `15 − 1 = 14`, two pips each, `14 − 8 = 6` left. L2: R4 with its 9 spots, `(9 × 8 × 7) ÷ 6 = 84` (small: `3 × 2 × 1 = 6 orders of the bars`).
    L3: die with 2 pips + 5 = 7 ✗; hand it a block of five, one dot left hops over all four dice. Small note `5 + 5 > 6: only one die can go over`. L4: `4 × 4 = 16`, `84 − 16 = 68`. L5: `5 × 68 = 340` into the table.
13. **sol2-two**. L0: two green 1s step through pairs, `5 × 4 ÷ 2 = 10`. L1: `15 − 2 = 13`, dice 2 to 6 only, empty list. L2: `6, 5, 2 → 6`; `6, 4, 3 → 6` (show the six orders of 6, 5, 2 small). L3: `5, 5, 3 → 3` (show 553, 535, 355); `5, 4, 4 → 3`.
    L4: `6 + 6 + 3 + 3 = 18`, `10 × 18 = 180` into the table.
14. **sol2-rest**. L0: `15 − 3 = 12 = 6 + 6`, two sixes step through the 10 pairs, `10 × 1 = 10` into the table. L1: `15 − 4 = 11 > 6` ✗, `1 + 1 + 1 + 1 + 1 = 5` ✗, both rows get 0.
15. **sol2-total**. L0: `340 + 180 + 10 = 530`, green check, soft chime. L1: tip card "Few cases, or a check".
16. **traps**, one red card at a time, working shown:
    L0 E 651: `1001 − 350 = 651`, then the missing step `− 121` in red. L1 A 121: `126 − 5 = 121`, dice 4, 2, 3, 3, 3 with "no 1 ✗".
    L2 B 500: list with 5, 4, 4 crossed out, `6 + 6 + 3 = 15`, `340 + 150 + 10 = 500`. L3 D 560: 5, 5, 3 marked "6 orders?", `6 + 6 + 6 + 3 = 21`, `340 + 210 + 10 = 560`, then "3 orders" in green.
17. **variant**. L0: four dice. L1: question as full text, "sum 12", "at least one 1". Dice blank.
18. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant question visible.
19. **variant-answer** (hold 1.5). L0: `12 − 4 = 8`, R5 with its 11 spots, `(11 × 10 × 9) ÷ 6 = 165`. L1: block of six, `8 − 6 = 2` left, 5 spots, `(5 × 4 × 3) ÷ 6 = 10`, `4 × 10 = 40`. L2: `165 − 40 = 125`, "sum 12".
    L3: `12 − 8 = 4` left, "2 + 4 = 6 ✓", 7 spots, `(7 × 6 × 5) ÷ 6 = 35`, "no 1". L4: `125 − 35 = 90`, badge, chime.
20. **recap**. L0: "at least one 1 = all − no 1s" with the box from scene 5. L1: a die at 6 bounces a seventh dot off. L2: SignOff.
