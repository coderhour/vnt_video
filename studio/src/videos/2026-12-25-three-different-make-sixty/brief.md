# Builder brief: 2026-12-25-three-different-make-sixty

Question `amc_practice_amc10_counting_template:c5-079` (AMC 10, level 4, no bank figure).
Prompt: In how many ways can \(60\) be written as a sum of three different positive integers, if the order of the terms does not matter?
Choices A 270, B 271, C 280, D 300, E 1626. Answer **B = 271** (correct_index 1). Variant (total 20) = **24**.
Core trick: list by smallest number (28, 26, 25, 23 ...), or count ordered sums with 2 cuts in 59 gaps, remove matches, divide by 6.
Hook pattern: **trap-first** (as assigned; 300 is what you get if equal numbers are allowed). 59 lines, `caption_digits` + `captions` map.
`verify.py` asserts every number below. App-first (`"mp4": "pending"`): no video.mp4. Replace the `CHAPTERS` line in meta.json after the voice step.

Nearest existing video: `2026-11-30-million-three-factors` (unordered PRODUCTS of three, equal factors allowed, split primes). Here it is a SUM with
different terms, and Solution 1 is a list by smallest number. Not a duplicate.

## Global rules
- 271 may appear only as plain choice B (from `question` L2) until the END of `sol1-add` L4. Never highlight chip B, or show 145 + 126, before then.
- `sol1-more` shows only the counts 28, 26, 25, 23. The other counts appear in `sol1-pattern`.
- 1711 not before `sol2-cuts` L2; 1626 (outside choice E) not before `sol2-divide` L0. Never 24 before `variant-answer` L2.
- Colors: green `#0cc281` = smallest, purple `#7b61ff` = middle, dark `#333` = biggest. Same three colors in every sum and strip. Red `#ef4343` = matching
  numbers / traps only. In the pattern scene, column colors mean odd / even starts (green / purple): show that small legend there.
- Math digits at least 48 px, stage above y = 860. Chimes at the END of the answer line. No sliding readouts passing through 271, 300 or 24.

## Shared drawing: the 60-candy strip
60 dots, radius 9, centers x = 240 + 24(i − 0.5) for i = 1..60, y = 420 (strip runs x 240–1680). Gap k is at x = 240 + 24k, k = 1..59.
A cut is a vertical bar at its gap, 120 px tall. A bracket under each pile carries its number.
- 10 | 20 | 30: cuts at x = 480 and 960.   - 15 | 15 | 30: cuts at x = 600 and 960.   - 20 | 20 | 20: cuts at x = 720 and 1200.
Always draw piles to scale from these numbers.

## Scenes
**intro** (chapter "The question"). Frame 0: strip already on screen, uncut, big "60 = □ + □ + □" above it. L0: two cuts drop in at 480 and 960; boxes stay empty.
L1: "300?" in red with a cross on "wrong".

**question**. Full question card from the first frame, exact prompt. L0 marks "three different positive integers", L1 marks "order … does not matter".
L2: chips A, B, C. L3: chips D, E. All plain.

**asked**. L0: name line, strip with 10 | 20 | 30. L1: `10 + 20 + 30 = 60` with a check; `30 + 10 + 20` fades in beside it, both ringed "1 way".
L2: strip becomes 15 | 15 | 30 (jump-cut the bars, no slide); the two 15s turn red, cross.

**try1** pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-one** (chapter "Solution 1: Make a Neat List"). L0: header `smallest < middle < biggest` in the three colors. L1: `10 < 20 < 30` ringed; its reordered copies grey out.
L2: row "1 + ? + ?", side note `? + ? = 59`. L3: list builds: 1+2+57, 1+3+56, 1+4+55, …, 1+29+30. L4: next line 1+30+29 in red, struck, note "30 > 29".
L5: brace on the middle column "2 to 29", `29 - 2 + 1 = 28`, tag "28 sums".

**sol1-more**. Table, columns "smallest | other two add to | middle | sums"; row 1: 1 | 59 | 2–29 | 28 already there.
L0: 2 | 58 | 3–28. L1: count 26; side note 2+29+29 with red 29s, crossed. L2: 3 | 57 | 4–28 | 25. L3: 4 | 56 | 5–27 | 23.

**sol1-pattern**. Table shrinks to the left; L0: −2, −1, −2 arrows between 28, 26, 25, 23. L1: the start column 2, 3, 4, 5 lights with "+1" arrows. L2: the end column
29, 28, 28, 27 lights: "−1, same, −1". The "other two add to" column 59, 58, 57, 56 lights with it.
L3: the table gives way to 19 columns, one per smallest number: centers x = 276 + 76(a − 1), width 56, baseline y = 760, height 18 px per sum.
Counts above, in order: 28 26 25 23 22 20 19 17 16 14 13 11 10 8 7 5 4 2 1; smallest number 1–19 below at y = 810. Then column 19 is ringed: `19 + 20 + 21 = 60`
(write it in the empty top right, x 1100–1800, y 150–300). L4: under it `20 + 21 + 22 = 63 > 60`, red cross.

**sol1-add**. Same columns, odd starts green, even starts purple. L0: green counts pulled into a row: 28 25 22 19 16 13 10 7 4 1.
L1: arcs pair outer with outer (28+1, 25+4, 22+7, 19+10, 16+13), `5 × 29 = 145`. L2: purple row: 26 23 20 17 14 11 8 5 2.
L3: arcs 26+2, 23+5, 20+8, 17+11, lone 14 in the middle; `4 × 28 + 14 = 126`. L4: `145 + 126 = 271`, chip B green, chime (the strong beat).

**sol2-cuts** (chapter "Solution 2: Cut, Clean Up, Divide"). Strip. L0: cuts at 480 and 960, "3 piles". L1: small ticks at all 59 gaps, "59 gaps", then `59 × 58`.
L2: the two cuts labelled 1st / 2nd swap labels, same piles; `\dfrac{59 \times 58}{2} = 1711`. L3: six orders of 10, 20, 30 in a 3 × 2 grid;
`3 × 2 × 1 = 6` with labels "spots for 10", "spots for 20", "spot for 30".

**sol2-clean**. L0: `1711 ÷ 6` with a red "not yet". L1: (15, 15, 30), (15, 30, 15), (30, 15, 15), tag "3 orders", red 15s.
L2: number track 1 … 29, "matching number", with `2 × 29 = 58 < 60`. L3: 20 lifts out of the track; 20 + 20 + 20, "1 order"; strip cut at 720 and 1200.
L4: `29 - 1 = 28`, then `28 × 3 = 84`.

**sol2-divide**. L0: `1711 - 84 - 1 = 1626`. L1: 10, 20, 30 with its six orders shrinking into one card, "× 6 each". L2: `1626 ÷ 6 = 271`, green, chime. L3: pills "big total → cuts", "small total → list".

**traps** (chapter "Common traps"). One red card at a time, choice chip top left:
- D (L0): `271 + 28 + 1 = 300`, labels "all different", "two match", "20 + 20 + 20".
- E (L1): `1711 - 84 - 1 = 1626`, missing step `÷ 6` in a red dashed box.
- C (L2–L3): `1711 - 28 - 1 = 1682`, `1682 ÷ 6 ≈ 280.3` (keep ≈, it is not exact). L3: `28` corrected to `28 × 3`, with the three orders of 15, 15, 30.
- A (L4): the 19 columns, last one missing, red dashed outline at 19; `271 - 1 = 270`, "19 + 20 + 21".

**variant** (chapter "Your turn: a variant"). Card: "How many sums of three different positive integers make 20? Order doesn't matter." Row of 20 dots, uncut.
**try2** pause, `<Countdown seconds={5}>`, card visible.
**variant-answer**. Table: L0: 1 | 19 | 2–9 | 8. L1: 2 | 18 | 3–8 | 6; 3 | 17 | 4–8 | 5; 4 | 16 | 5–7 | 3; 5 | 15 | 6–7 | 2; then `6 + 7 + 8 = 21 > 20` crossed.
L2: `8 + 6 + 5 + 3 + 2 = 24`, green, chime. Right panel: L3 `\dfrac{19 \times 18}{2} = 171`. L4 `9 × 3 = 27`, matching number 1 to 9 (`2 × 9 = 18 < 20`), "20 ÷ 3: not whole".
L5 `171 - 27 = 144`, `144 ÷ 6 = 24`, check.

**recap** (chapter "Recap"). L0: `smallest < middle < biggest`. L1: "count orders → remove matches → ÷ 6" as three pills.
L2: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Title and Thumb
Pairs considered (title hook / thumb hook):
1. "3 Different Numbers Add to 60: Not 300!" / "No Twins Allowed" (chosen)
2. "Make 60 From Three Numbers" / "Think It's 300?"
3. "60 Candies, 3 Unequal Piles" / "How Many Ways?"
4. "Two Cuts, 59 Gaps" / "Where Do They Go?"
5. "15 + 15 + 30 Doesn't Count!" / "Spot the Rule"
1 beats 2: the title carries the trap and the search words, so the thumb is free to show why 300 fails.

`Thumb` (`ThumbFrame`): chip "AMC 10 Practice". Hook 96 px "No Twins Allowed" ("Twins" red). Figure: one thick bar cut to scale into 15 | 15 | 30
(e.g. widths 270, 270, 540 px), numbers inside at 110 px, the two 15s red with one big red cross over them, "= 60" at the end. No 271, no 300, no choices.
