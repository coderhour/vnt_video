# Build brief: 2026-11-30-carry-or-no-carry

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c1-407` (difficulty 5). Answer **188**
(choice C, index 2). Variant (two-digit numbers, ones digit not 0) answer **44** (= 36 + 8).
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` override map (keep in sync if a line is reworded).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920x1080 (y down). Stage above y ~ 860.

**No figure** in the bank. Number theory / counting: the visuals are a column-addition board, a case tree, pair lists and
equation rows. Nothing is to scale, so no off-scale risk.

Bank prompt (verbatim on the question card): "A three-digit number has a units digit that is not \(0\). It is added to the number
formed by reversing its digits. For how many such numbers is the sum a palindrome?"
Choices A 144, B 180, C 188, D 196, E 225. Narration never uses letters for digits ("first / middle / last digit", "outer pair",
"outer total") - so no a/b/c letters on screen either (they would collide with choice letters).

Hook pattern: **which is bigger / guess first** - "More palindromes from three-digit sums, or four-digit sums? Guess now!"
Resolved at sol1-carry L11 (180 vs 8). Sign-off: "You have got this!" (`<SignOff text="You have got this!">` on recap L3).

## Global rules
- Full question card + all 5 choice chips on screen by ~8 s (appear on question L1 "Hi, I'm Vantee."); L4 pulses each chip as said.
- Never show 188, a check on chip C, "+ 8", "36", "x 5", "180" (as a count), "eleven", 1111 (as a sum of the problem) or the case
  tree results before the line that says them. Pre-pause scenes (intro..try1) show NO case split, no 101/20 formula, no counts.
  The asked examples (444, 1030) are fine there.
- 180 first appears on sol1-nocarry L7; 8 on sol1-carry L8; 188 + check on chip C only on sol1-carry L10 (chime at END of line).
- Variant cards (variant, try2) show only the variant question, no answer, no 11, no 36/8. 44 only on variant-answer L5 (chime at end).
- Shown == said. Numbers >= 48 px, KaTeX rows >= 56 px, longest row ends before x ~ 1880. No "mod", no letters a/b/c.
- Colours fixed all video: **outer pair** (first + last digit) = primary `#0cc281` tiles; **middle digit** = secondary
  `#7b61ff` tile; **carry "1"** = error red `#ef4343` small superscript above a column. Traps: red cards; correct counts: success `#21c45d`.

## Shared visual: the addition board
Column addition, right-aligned, centred x ~ 960, tiles 130 px, gap 16 px, 4 column slots (thousands slot empty until used),
column labels above in small grey: "thousands - hundreds - tens - ones".
```
            [G1][P ][G2]      number:   first (green, 1 pip), middle (purple), last (green, 2 pips)
       +    [G2][P ][G1]      reverse:  the two green tiles swap places (fly in an arc); purple stays
       ─────────────────
       [ ]  [ ? ][ ? ][ ? ]   sum row
```
Green tiles carry 1 vs 2 small pips (not numerals) so the swap is visible. Reverse row is made by copying the top row down
and swapping the green tiles in an arc (the "reverse" motion). Reuse at 0.6 scale, top-left (x 80-700, y 140-520) in sol1 scenes,
with the right side (x 760-1860) for text/rows/lists. A column highlight = soft vertical band behind that column.

## Scenes

### intro (chapter "The question" 0:00), 2 lines, <= 8 s
Frame 0: the addition board, big, centred, tiles blank, sum row "? ? ?" with an empty thousands slot drawn dashed.
- L1: the green tiles swap into the reverse row (the motion lands on "reverse").
- L2: two pills fade in under the board: left "3-digit sums" (green outline), right "4-digit sums" (purple outline), a "vs"
  between, and a small "?" over each. "Guess now!" pill pulses. No numbers other than none - nothing counted.

### question, 4 lines
Board shrinks to top-right (scale 0.5). Left: prompt card (verbatim) + choice chip row A-E at y ~ 760 appear on L1.
- L2: highlight "three-digit number" and "units digit that is not 0". Number: 0.
- L3: highlight "reversing its digits" and "palindrome".
- L4: chips pulse in order 144, 180, 188, 196, 225.

### asked, 2 lines
Two example sums as stacked additions (right half), each with a verdict badge.
- L1: "A palindrome reads the same both ways" label; 123 + 321 = 444 builds; 444's two 4s at the ends get a mirror arc, green check. Numbers: 123, 321, 444.
- L2: 119 + 911 = 1030 builds; ends 1 and 0 get a red arc, red x. Numbers: 119, 911, 1030.

### try1 (pause, hold 5)
Question card + chips stay visible, `<Countdown seconds={5}>` ring right side. Calm. No hints.

### sol1-setup (chapter "Solution 1: add column by column"), 4 lines
Board full-size centre-left (x ~ 300-900).
- L1: board rebuilds: number row, then reverse row.
- L2: the two green tiles flash and swap again; label "outer pair" in green under them.
- L3: tens column highlight: label "middle + middle" (purple). Then hundreds and ones columns highlight together, each labelled
  "outer total" (green) - same words in both, showing the two end columns add the same thing.
- L4: big "Carry?" with a red superscript "1" ghosted over the columns, fading in and out.

### sol1-nocarry, 7 lines
Right side: case tree header row, three boxes: "No carry" | "Tens carries" | "Ones carries" (only box 1 active; boxes 2-3 grey outlines).
- L1: sum row fills: hundreds tile = green "outer total", tens = purple "2 x middle", ones = green "outer total". Number: none beyond "2 x" label.
- L2: mirror arc between the two green sum tiles, green "palindrome every time" tag.
- L3: two conditions appear as rows: `outer total ≤ 9`, `2 × middle ≤ 9`. Numbers: 9, 9.
- L4: middle-digit chips 0 1 2 3 4 appear one by one; "5 choices". Numbers: 0-4, 5.
- L5: pair list column "total 2: (1,1)". Numbers: 2, 1.
- L6: list grows: "total 3: (1,2) (2,1)" ... down to "total 9: 8 pairs" (show totals 2..9 with counts 1..8 as a staircase of dots,
  one row per total, 1 to 8 dots - draw the dots, don't print all 36 pairs). Numbers: 3, 2, 9, 8.
- L7: staircase brace "1 + 2 + … + 8 = 36", then row `36 × 5 = 180`; box 1 shows 180 in green. Numbers: 36, 5, 180.

### sol1-carry, 11 lines
Case boxes stay at the top right; board at left.
- L1: box 2 active. Board: red "1" carry over the hundreds column; hundreds sum tile reads "outer total + 1", ones reads
  "outer total"; red x on the mirror arc. Box 2 shows "never" in red. Number: 1.
- L2: box 3 active. Red "1" carry over the tens column; condition row `outer total ≥ 10`; dashed thousands slot becomes solid. Number: 10.
- L3: row `sum < 2000` (max 999 + 999 = 1998 small under it is optional - only if said... it is NOT said, so show just "< 2000");
  thousands tile "1"; ones tile gets "1" in a ghost with a mirror arc. Numbers: 2000, 1.
- L4: ones column: "last digit of outer total = 1" -> "outer total = 11" (10..18 range, only 11 ends in 1). Number: 11.
- L5: tens tile label "2 × middle + 1" with a purple "odd" tag. Number: 1 (the carry), 2.
- L6: sub-branch "no tens carry": hundreds tile "1", tens tile must be "1" -> middle tile "0". Numbers: 1, 0.
- L7: sub-branch "tens carries": hundreds tile "2", tens tile "odd", red x. Number: 2.
- L8: pair list `(2,9) (3,8) … (9,2)` with "8 numbers" (show 209 + 902 = 1111 as the example stack on the board). Numbers: 11, 2, 9, 8.
- L9: row `180 + 8 =` . Numbers: 180, 8.
- L10: `188` in success green, chip C ticked, chime at the END of the line. Number: 188.
- L11: back to the intro's two pills: "3-digit sums: 180" (green, bigger) vs "4-digit sums: 8". Numbers: 180, 8.

### sol2 (chapter "Solution 2: place value"), 10 lines
Equation rows on the right, a small place-value table on the left: rows "number" / "reverse", columns 100 / 10 / 1.
- L1: first digit sits under 100 in the number and under 1 in the reverse -> "100 + 1 = 101" for each green digit. Number: 101.
- L2: middle digit under 10 in both rows -> "10 + 10 = 20". Numbers: 10, 20.
- L3: main formula row: `sum = 101 × (outer total) + 20 × (middle)`. Numbers: 101, 20.
- L4: example row `101 × 5 = 505`, then `+ 20 × middle`. Numbers: 5, 505, 20.
- L5: middle 0..4 adds 0, 20, 40, 60, 80: the tens digit of 505 steps 0→2→4→6→8, ending on 585 (green, mirror arc). Then middle 5:
  `505 + 100 = 605`, the 5→6 front digit flashes red. Numbers: 4, 585, 5. (Do NOT let a readout pass through 180/188.)
- L6: row `outer total ≥ 10`: "starts with 1, ends in the total's last digit" -> `outer total = 11`. Numbers: 10, 1, 11.
- L7: row `1111 + 20 × middle`, with "≤ 180" bracket under the 20 × middle. Numbers: 1111, 20, 180.
- L8: number line from 1111 to 1291, ticks every 20 (dots at 1111, 1131, …, 1291); palindrome markers at 1111 (green) and 1221 (purple,
  sitting BETWEEN ticks 1211 and 1231); bracket "110" from 1111 to 1221, red "not a multiple of 20". Numbers: 1221, 110, 20.
  (Label only 1111, 1221, 1291 to avoid clutter; 1291 is the end of the reach, not said - show it small or leave it unlabelled.)
  -> Prefer: leave the right end unlabelled (only "≤ 180" from L7 explains it).
- L9: `middle = 0`, the 8 numbers chip "8 numbers" (same as sol1). Numbers: 0, 8.
- L10: "When would you pick this one?" card: "one formula for every sum".

### traps (chapter "Common traps"), 7 lines
Red trap cards, one per wrong choice, each showing its arithmetic; then a green counter-example stack.
- L1-L2: card A "144": `36 × 4 = 144` ("middle stopped at 3"). L2: green stack 143 + 341 = 484, mirror arc. Numbers: 144, 3, 36, 4 / 4, 143, 341, 484.
- L3-L4: card B "180": "no-carry case only". L4: stack 209 + 902 = 1111 green. Numbers: 180 / 209, 902, 1111.
- L5: card D "196": `180 + 2 × 8 = 196` -> the line says "one hundred eighty plus sixteen": show `180 + 16 = 196` with "8 counted twice" above. Numbers: 196, 8, 180, 16.
- L6-L7: card E "225": `45 × 5 = 225` ("total 10 as no carry"; 45 = 36 + 9 pairs, show small "36 + 9" only if wanted - not said, so omit).
  L7: red stack 109 + 901 = 1010, red x on the mirror arc. Numbers: 225, 10, 45, 5 / 109, 901, 1010.

### variant (chapter "Your turn: a variant"), 2 lines
Card: "Two-digit number, ones digit not 0, plus its reverse. How many sums are palindromes?" Small 2-column board (green
tiles 1 pip / 2 pips swapping). Numbers: 0.

### try2 (pause, hold 5)
Variant card stays, Countdown 5.

### variant-answer (chapter "Variant: the answer"), 5 lines
- L1: 2-column board, both columns labelled "pair total"; row `sum = 11 × (pair total)`. Number: 11.
- L2: "no carry: total ≤ 9" -> `11 × 7 = 77` example with mirror arc; "36 pairs" (reuse the 1..8 dot staircase from sol1, small). Numbers: 9, 77, 36.
- L3: "carry: starts with 1, ends in 1" -> `total = 11`, `11 × 11 = 121`, "8 pairs". Numbers: 1, 11, 121, 8.
- L4: `36 + 8 =`. Numbers: 36, 8.
- L5: `44` success green, chime at END; small echo badge "same 36 and 8". Numbers: 44, 36, 8.

### recap (chapter "Recap"), 3 lines
- L1: card "Write the sum in terms of the digits": `101 × (outer total) + 20 × (middle)`.
- L2: the case tree (no carry / carry) with "check each, then add".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Carry or No Carry?"** with "Carry" in red `#ef4343` on the first word.
Figure: the addition board, big (right 60 %): green/purple/green tiles over the swapped reverse row, a red carry "1" over the tens
column, and the sum row "? ? ?" with a mirror arc. No numbers that are answers or choices, no captions.
Title "Number + Its Reverse = Palindrome? | AMC 10 Number Theory" shares no key word with the hook.
