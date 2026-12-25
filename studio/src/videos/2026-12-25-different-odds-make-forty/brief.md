# Builder brief: 2026-12-25-different-odds-make-forty

Question `amc_practice_amc10_counting_template:c2-069` (AMC 10, level 4, no bank figure).
Prompt: In how many ways can \(40\) be written as a sum of different odd positive integers? The order of the terms does not matter, so \(1+39\) and \(39+1\) are the same.
Choices A 27, B 36, C 44, D 46, E 56. Answer **D = 46** (correct_index 3). Variant (total 24) = **11**.
Core trick: parity forces an even number of terms (2, 4, 6); list by the two smallest, or start from 1+3+5+7 and push up in twos (staircase, partitions of 12).
Hook pattern: **trap-first** (as assigned; 44 = the sums of six numbers forgotten). 58 lines, `caption_digits` + `captions` map. L0 = first line of a scene.
`verify.py` asserts every number below. App-first (`"mp4": "pending"`): no video.mp4. Replace the `CHAPTERS` line in meta.json after the voice step.
Nearest videos, not duplicates: `2026-12-25-three-different-make-sixty` (exactly three terms, any parity), `2026-12-24-odd-squares-1811` (largest number of squares).

## Global rules
- 46 appears only as plain choice D (from `question` L3) until the END of `sol1-six` L3. Never highlight chip D or show 10 + 34 + 2 before then.
- 10 not before `sol1-two` L1; 19 as a count not before `sol1-rows` L2; 34 as a count not before `sol1-rest` L3. Never 11 as a count before `variant-answer` L4.
- 34 is also the leftover sum for 1 and 5, and 10, 4 and 1 are both counts and numbers: counts always sit in a filled green pill, terms are plain digits.
- Colors: green `#0cc281` = counts; purple `#7b61ff` = the two smallest numbers / what is pushed; dark `#333` = other numbers; red `#ef4343` = repeats, too big, traps only.
- Math digits at least 48 px, stage above y = 860. Chimes at the END of the answer line. No sliding readouts passing through 46 or 11.

## Shared drawing: odd towers
Towers of unit blocks, one per number, sorted short to tall. Block 22 px high, 90 px wide, baseline y = 800, number label ABOVE the tower, 48 px.
Four towers: left edges x = 240, 380, 520, 660. Six towers: x = 240 + 140i. Heights must be to scale: 1, 7, 11, 21 → 22, 154, 242, 462 px.
Largest four-tower number drawn is 21. The (1, 39) pair and (1, 3, 5, 31) are shown as numbers only, never as towers.
A push of size j adds one band of 2 blocks UNDER the labels on top of each of the j tallest towers (new blocks purple). Always jump by whole pushes, never tween
through even heights.

## Scenes
**intro** (chapter "The question"). Frame 0: towers 1, 3, 5, 7 plus big "□ + □ + … = 40, all odd, all different". L1: "44?" in red, cross on "wrong".

**question**. Full card from the first frame, exact prompt. L0 marks "different odd positive integers", L1 marks the order sentence (1 + 39 and 39 + 1). L2: chips A–C. L3: chips D, E. All plain.

**asked**. L0: name line, card shrinks to the top. L1: three tags appear one by one: "any number of terms", "all odd", "no repeats".
L2: `1 + 3 + 5 + 31 = 40` green check; `5 + 5 + 7 + 23 = 40` both 5s red, cross.

**try1** pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-size** (chapter "Solution 1: Make a Neat List"). L0: two odd bars as 2-wide block strips, each with one block sticking out; they slide together and the extra blocks fit: "odd + odd = even"
(use 3 and 5 blocks, `3 + 5 = 8`). L1: a third odd strip (7), its extra block left alone in red: "odd count → odd total", `3 + 5 + 7 = 15`. L2: row of counts 1…8, the odd ones greyed out; 2, 4, 6, 8 lit.
L3: `1+3+5+7+9+11+13+15 = 64 > 40`, 8 crossed in red, "more than 8: bigger still"; 2, 4, 6 remain as three empty case boxes. These boxes stay at the top right for the whole solution.

**sol1-two**. L0: `1+39`, `3+37`, `5+35`, …, `19+21`. L1: smaller numbers 1, 3, 5, 7, 9, 11, 13, 15, 17, 19 ringed, pill 10; box "2 numbers" gets 10. Small note: "21 + 19 is a repeat".

**sol1-four**. L0: `□ < □ < □ < □`, first two purple. L1: `1 + 3 + □ + □`, `40 - 4 = 36`. L2: pairs 5+31, 7+29, 9+27, 11+25, 13+23, 15+21, 17+19 build one at a time, pill 7.
L3: 19+17 in red, crossed, "17 < 19: already listed".

**sol1-rows**. Table, columns "two smallest | other two add to | third number | sums". Row 1, 3 | 36 | 5–17 | 7 is already there.
L0: 1, 5 | 34 | 7–15; side note 17 + 17 red. L1: 5; then 1, 7 | 32 | 9–15 | 4 (side: 17 + 15 crossed); 1, 9 | 30 | 11, 13 | 2 (15 + 15 crossed); 1, 11 | 28 | 13 | 1 (15 + 13 crossed).
L2: `7 + 5 + 4 + 2 + 1 = 19`, brace over the five rows. Grey note: "1, 13 leaves 26: 15 + 11, already listed".

**sol1-rest**. Same table, new page. L0: 3, 5 | 32 | 7–15 | 5; 3, 7 | 30 | 9, 11, 13 | 3; 3, 9 | 28 | 11, 13 | 2; `5 + 3 + 2 = 10`. Grey note: "3, 11 leaves 26: 13 + 13 repeats".
L1: 5, 7 | 28 | 9, 11, 13 | 3; 5, 9 | 26 | 11 | 1; `3 + 1 = 4`. Grey note: "5, 11 leaves 24: 13 + 11, already listed". L2: 7, 9 | 24 | 11 | 1, written out `7 + 9 + 11 + 13 = 40`. Grey note: "7, 11 leaves 22: 13 + 9, already listed".
L3: `9 + 11 + 13 + 15 = 48 > 40` red cross; then `19 + 10 + 4 + 1 = 34`; box "4 numbers" gets 34.

**sol1-six**. Six towers 1, 3, 5, 7, 9, 11. L0: `1+3+5+7+9+11 = 36`, "+4". L1: 11 → 15 (four purple blocks), row `1+3+5+7+9+15`; reset; 9 → 11 and 11 → 13 together, row `1+3+5+7+11+13`.
L2: two small failed examples: 7 + 4 = 11 "11 repeats" red; 9 + 4 = 13 "same as 1+3+5+7+11+13" grey. Pill 2 into box "6 numbers".
L3: the boxes line up `10 + 34 + 2 = 46`, chip D green, chime (the strong beat).

**sol2-push** (chapter "Solution 2: Push Up in Twos"). Four towers on the left, notes on the right (x 900–1850). L0: 1, 3, 5, 7, `1+3+5+7 = 16`.
L1: `40 - 16 = 24`, `24 ÷ 2 = 12` "12 steps of 2". L2: brackets over the top 1, 2, 3, 4 towers in turn, each showing its purple band, then resetting to 1, 3, 5, 7.
L3: the four pushes as cards "top 1: 1 step", "top 2: 2 steps", "top 3: 3 steps", "all 4: 4 steps"; note "gaps stay or grow".
L4: towers 1, 7, 11, 21, reached by whole pushes in this order: top 3 twice (1, 7, 9, 11), top 2 once (1, 7, 11, 13), top 1 four times (1, 7, 11, 21). Gap brackets 2 → 6 "+4", 2 → 4 "+2", 2 → 10 "+8";
beside them "2 pushes of the top 3", "1 push of the top 2", "4 pushes of the top 1"; the smallest is still 1, so 0 pushes of all four; `3 + 3 + 2 + 1 + 1 + 1 + 1 = 12`.
L5: `12 = 3+3+2+1+1+1+1` ↔ `1 + 7 + 11 + 21`, double arrow, "one sum ↔ one way".

**sol2-count**. Coin-style discs 1, 2, 3, 4. L0: number of 2s: 0 1 2 3 4 5 6, number of 1s below: 12 10 8 6 4 2 0; pill 7.
L1–L2: row "no 4s": 3s used 0, 1, 2, 3, 4 | left 12, 9, 6, 3, 0 | ways 7, 5, 4, 2, 1; `= 19`. Under it, small: "left 9: zero to four 2s → 5 ways" so the 5 has a reason.
L3: row "one 4", left 8: 3s 0, 1, 2 | left 8, 5, 2 | ways 5, 3, 2; `= 10`. L4: row "two 4s", left 4: 3s 0, 1 | left 4, 1 | ways 3, 1; `= 4`. Row "three 4s", left 0 | 1.
L5: `19 + 10 + 4 + 1 = 34`, then `10 + 34 + 2 = 46`, green, chime. L6: pills "big total → pushes", "small total → list".

**traps** (chapter "Common traps"). One red card at a time, choice chip top left:
- C (L0): `46 - 2 = 44`, the two six-number sums dashed red.  - B (L1): `46 - 10 = 36`, the pair box dashed.
- E (L2): `46 + 10 = 56`, `1 + 39` and `39 + 1` ringed "same sum".  - A (L3): `46 - 19 = 27`, the five rows starting with 1 dashed.

**variant** (chapter "Your turn: a variant"). Card: "How many ways can different odd positive integers add up to 24? Order doesn't matter." Towers 1, 3, 5, 7, no counts.
**try2** pause, `<Countdown seconds={5}>`, card visible.
**variant-answer**. L0: `1+3+5+7+9+11 = 36 > 24`, cross; boxes "2 numbers", "4 numbers". L1: 1+23, 3+21, 5+19, 7+17, 9+15, 11+13; pill 6.
L2: 1, 3 | 20 | 5+15, 7+13, 9+11 | 3; 1, 5 | 18 | 7+11 | 1; small grey note "1, 7 leaves 16: 9 + 7, already listed". L3: 3, 5 | 16 | 7+9 | 1; note `5+7+9+11 = 32 > 24`; `3 + 1 + 1 = 5`.
L4: `6 + 5 = 11`, green, chime.

**recap** (chapter "Recap"). L0: three boxes "2, 4 or 6 numbers" → "list each size". L1: towers 1, 3, 5, 7 with one band pushed onto the top two.
L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Title and Thumb
Pairs considered (title hook / thumb hook):
1. "Different Odds Make 40: Count Every Way" / "Think It's 44?" (chosen)
2. "Odd Numbers That Add to 40: Not 44!" / "What's Missing?"
3. "1 + 3 + 5 + 31 = 40: How Many More?" / "Odd Only"
4. "Make 40 Without Repeats" / "All Odd, All Different"
5. "Four Odd Towers, 40 Blocks" / "Push Them Up"
1 beats 2: the title states the whole puzzle and the thumb carries a concrete trap that a viewer who tried it will recognise.

`Thumb` (`ThumbFrame`): chip "AMC 10 Practice". Hook 96 px "Think It's 44?" ("44" red). Figure: towers 1, 7, 11, 21 to scale, numbers inside or above at 90 px or more, "= 40" at the end. No 46, no choices.
