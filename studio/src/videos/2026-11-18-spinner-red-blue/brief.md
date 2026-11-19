# Builder brief: 2026-11-18-spinner-red-blue

Question `amc_practice_amc8_mock_test_template:c2-532` (no bank figure). Answer **18, choice C** (index 2).
`verify.py` checks every number below. Do not change any maths or line meaning. 50 lines.
Hook pattern: real-world setup (Maya paints a game spinner for math club). `caption_digits` is on.

Same batch: `2026-11-18-coin-no-two-heads` also uses the "sum of the two counts before it" chain. Make this one look
different: everything is a round spinner (wheel with a pointer on top), with the row as an unrolled strip of the same wedges.

No figure can be measured for the answer, so nothing needs drawing off-scale. Never show a count of all colorings
(18, or a grid of all 18 spinners) before sol1-three L5.

## Visual language (all scenes)
- **Spinner**: circle, radius ≈ 230 px (≈ 300 px when it is the main figure), 6 equal wedges, a small triangle pointer above
  (static, it never spins: the question says it doesn't turn). Section 1 = the wedge centered at the top (from −120° to −60°
  measured from the +x axis, i.e. centered straight up), then 2, 3, 4, 5, 6 going CLOCKWISE. Section numbers 1–6 in each wedge
  or just outside the rim, ≥ 48 px. Thin white wedge borders (4 px).
- **Paint colors**: red `#e5484d`, blue `#3b82f6`; an unpainted wedge = light gray `#e8eaed`. Trap/error marks stay `#ef4343`
  but always as a ring, ✕ or strike, never as wedge fill, so "red paint" and "wrong" don't blur.
- **Clash mark**: two neighboring red wedges get a thick `#ef4343` outline around both + a small ✕ on their shared border.
- **Row (strip)**: n squares 110 px in a line with 12 px gaps, numbered under each square. Same paint colors.
- KaTeX ≥ 56 px, one idea per row, rows end before x ≈ 1880, stage above y ≈ 860. No "!" factorial, no "choose" notation.

## Scenes (L = line in the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 14 words)
- Frame 0: a math-club table sign "MATH CLUB GAME" (no carnival/fair look: another video uses that) and a big unpainted 6-wedge spinner with a red and a blue paint pot
  beside it. A brush paints one wedge red and one (not adjacent) blue while the line plays. No section numbers yet. Shown: none.

**question** (full question card + choice row on screen from this scene's first frame)
- Card text: the bank prompt (6 equal sections, red or blue, no two sections that share a side both red, how many colorings,
  turned colorings count as different). Choices row: A 13, B 17, C 18, D 20, E 21. Spinner (unpainted) beside the card.
- L2 on "share a side": two neighboring wedges flash red with the clash mark, then clear. Shown: 6 + choices.
- L3 on "doesn't turn": a tiny "no turning" icon on the pointer (curved arrow, struck). Shown: 6 + choices.
- L4 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 numbers 1–6 appear on the spinner wedges one by one clockwise from the top. Then wedges 2 and 3 go red + clash ✕;
  then clear and 2 and 3 go blue with a green check ("blue next to blue: fine"). Shown: 1–6.
- L2 wedges 6 and 1 pulse with an arc arrow between them, tag "6 touches 1!". Goal chip "Count every allowed coloring". Shown: 6, 1.

**try1** pause card, `<Countdown seconds={5}>`, question card still visible.

**sol1-few** (chapter "Solution 1: count the reds")
- Right side: tally table `reds | colorings`, fills row by row when each count is said.
- L1 table header only. Shown: none.
- L2 spinner all blue; tally `0 | 1`. Shown: 0, 1.
- L3 one red wedge slides around the spinner, wedge by wedge (step from wedge to wedge, never a smooth tween), faint ghosts,
  "×6" counter; tally `1 | 6`. Shown: 1, 6.

**sol1-two**
- L1 wedge 1 red, label "first red: 6 choices". Shown: 6.
- L2 wedge 1 and its neighbors 2 and 6 grayed with a "skip" hatch; wedges 3, 4, 5 outlined green and numbered "spot 1, 2, 3"
  (or tick marks): "3 spots"; the two grayed neighbors tagged "2 neighbors". Shown: 2, 3 (and the section numbers).
- L3 a pair example: {1, 3} reached from 1 and from 3 (two small spinners both showing reds at 1 and 3, an "=" between them,
  tag "same pair, counted twice"); ONE row `6 \times 3 \div 2 = 9` (never show 6 × 3 = 18: 18 is the answer); tally `2 | 9`.
  Shown: 6, 3, 2, 9.

**sol1-three**
- L1 a red wedge with a short clockwise arrow to the next wedge, which turns blue: "every red → blue right after". No numbers.
- L2 three reds, each arrow pointing to its own blue, 3 + 3 = 6 sections filled. Row `3 + 3 = 6`. Shown: 3, 3, 6.
- L3 two small spinners: reds at 1, 3, 5 and reds at 2, 4, 6; tally `3 | 2`. Shown: 1, 3, 5, 2, 4, 6, 2.
- L4 row `4 + 4 = 8 > 6`, red ✕ (tag "4 or more reds"); tally rows `4+ | 0` grayed. Shown: 4, 4, 8, 6.
- L5 row `1 + 6 + 9 + 2 = 18`, choice C chip goes green; Answer reveal + chime at the END of the line. Shown: 1, 6, 9, 2, 18, C.

**sol2-row** (chapter "Solution 2: cut it open")
- L1 scissors snip the spinner rim between wedges 6 and 1; the wedges unroll into a straight strip 1 2 3 4 5 6 (animate the unroll).
  Shown: section numbers 1–6.
- L2 the strip's two end squares get a dashed gap between them "ends DON'T touch". Shown: 6.
- L3 a count chain appears under the strip: boxes labelled `row of 1`, `row of 2`, … `row of 6`. Fill `row of 1` = 2 (R, B
  squares listed) and `row of 2` = 3 (BB, BR, RB listed; RR shown struck). Shown: 1, 2, 2, 3.
- L4 a generic row "[any good row] + B". No numbers.
- L5 "[any good row] + B R" (the B is forced, highlighted). No numbers.

**sol2-build**
- L1 rule card "new count = sum of the two counts before it"; `row of 3` = 2 + 3 = 5 (arcs from the two previous boxes). Shown: 2, 3, 5.
- L2 `row of 4` = 3 + 5 = 8, `row of 5` = 5 + 8 = 13, `row of 6` = 8 + 13 = 21. Shown: 3, 5, 8, 13, 21.
- Keep the chain 2, 3, 5, 8, 13, 21 on screen through sol2-tape and traps (traps and the variant point back at it).

**sol2-tape**
- L1 the strip bends back into the spinner; a tape strip on the 6|1 joint; wedges 6 and 1 pulse. Shown: 21, 6, 1.
- L2 strip again with squares 1 and 6 red; squares 2 and 5 turn blue (forced). Shown: 2, 5 (labels).
- L3 three strips listed: R B B B B R, R B B R B R, R B R B B R (middle two = BB, BR, RB, the order the voice says), each struck;
  tag "3 to drop". Shown: 3.
- L4 row `21 - 3 = 18`, green check "Same answer!". Shown: 21, 3, 18.
- L5 compare chip: "Count the reds: small spinners" vs "Cut it open: big spinners (like 12 sections)". Shown: 12.

**traps** (chapter "Common traps"; one trap card per choice, the card stays for its lines)
- L1 card **E 21**: the uncut strip with chain box `row of 6` = 21 ringed red; the 6|1 joint flashes. Shown: 21, 6, 1.
- L2 card **A 13**: spinner with wedge 1 painted blue (locked icon). Shown: 13, 1.
- L3 wedges 2–6 lift out as a strip of five; chain box `row of 5` = 13. Then wedge 1 flips red with a "?" Shown: 2, 6, 5, 13, 1.
- L4 wedge 1 red, wedges 2 and 6 blue (forced), wedges 3–5 as a strip of three. Shown: 1, 2, 6, 3, 5, 3.
- L5 chain box `row of 3` = 5; row `13 + 5 = 18`, green check. Shown: 5, 13, 18.
- L6 card **D 20**: row `21 - 1 = 20`; one strip R B B B B R. Shown: 20, 21, 1.
- L7 that strip gets the label "red, 4 blues, red" and is struck; then the other two strips R B B R B R and R B R B B R appear
  (struck, the "middle 2" squares boxed, their reds highlighted); tag "3 to drop, not 1". Strike the WHOLE `21 - 1 = 20` row
  (every term, so no false equation stays). Shown: 4, 2 (as "middle 2"), 3, 1.
- L8 card **B 17**: tally from sol1 with the `0 | 1` row faded out; row `6 + 9 + 2 = 17`; then the all-blue spinner pops back in
  with a green "counts too!". Shown: 6, 9, 2, 17.
- L9 habit card "On a circle, check where the two ends meet" with the taped 6|1 joint. No numbers.

**variant** (chapter "Your turn: seven sections")
- L1 "Your turn!" card; a 7-wedge spinner (unpainted, numbered 1–7), "Same rule: no two reds side by side". Shown: 7.
  Nothing else: no chain past 21, no 34, no 29.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible. No working, no answer.

**variant-answer** (chapter "Seven sections: the answer")
- L1 the 7-spinner unrolls to a strip of 7; chain gets `row of 7` = 13 + 21 = 34. Shown: 7, 13, 21, 34.
- L2 strip with squares 1 and 7 red, squares 2 and 6 blue (forced). Shown: 2, 6 (labels).
- L3 squares 3–5 boxed "row of 3" → chain box 5; row `34 - 5 = 29`, success green, chime at the END of the line. Shown: 3, 5, 34, 29.
- L4 check panel: spinner wedge 1 blue, wedges 2–7 as a strip of six → 21. Shown: 1, 6, 21.
- L5 wedge 1 red, wedges 2 and 7 blue, wedges 3–6 as a strip of four → 8; row `21 + 8 = 29`, green check. Shown: 1, 4, 8, 21, 29.

**recap** (chapter "Recap")
- L1 card "On a circle, the first and last sections are neighbors too" with the 6|1 joint highlighted. No numbers.
- L2 card adds "Count the straight row, then take out the rows whose ends clash" with `21 - 3 = 18` small underneath.
  Shown: 21, 3, 18.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go color a spinner!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Red Can't Touch Red"** (the two "Red" in red `#e5484d`).
- Figure big: the 6-wedge spinner with the pointer, a few wedges painted (e.g. 1 red, 2 blue, 3 blue, 4 red, 5 blue, 6 unpainted),
  plus one extra small spinner with wedges 2 and 3 both red and the clash ✕. No 18, no choice numbers, no chain, no captions.

## meta.json (step 7)
- **title**: `Red Can't Touch Red: How Many Spinners? | AMC 8 Counting` (56 chars)
- **description**:
  ```
  Six spinner sections, each red or blue, and no two reds side by side. How many ways can you color it?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting colorings around a circle, solved by sorting by the number of reds and by cutting the circle open into a row. (Level 5 of 5)
  Vantee counts it two ways, explains every wrong choice, and gives you a seven-section spinner to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A spinner has 6 equal sections around a circle. Each is red or blue, and no two sections that share a side are both red. How many colorings are possible? Comment your answer before you watch the solution!`
- `created`: 2026-11-18, `question_id`: `amc_practice_amc8_mock_test_template:c2-532`, `posts`: [].

## TTS watch-outs
- "blue blue, blue red, or red blue" may blur in `--check`. Permitted reword: "blue then blue, blue then red, or red then blue".
- "Maya" at the start of the intro: if misheard, "A girl named Maya…" is NOT allowed (word count); use "Maya" → "Mia" instead.
- Report every reworded line.
