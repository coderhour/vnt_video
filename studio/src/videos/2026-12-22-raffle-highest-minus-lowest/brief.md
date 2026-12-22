# Builder brief: 2026-12-22-raffle-highest-minus-lowest

Question `amc_practice_amc10_counting_template:c5-090` (AMC 10, level 4). Answer **D, 93/5** (verify.py asserts it by brute
force over all 27,405 picks). Hook pattern: real-world setup (raffle). 59 narration lines. Sign-off: "See you at the next one!"
Title: "Four Numbers From 30: How Far Apart? | AMC 10 Expected Value". **Thumb hook: "Biggest − Smallest?"**
(the title has neither word; runner-up title "4 Raffle Tickets: Highest Minus Lowest?" lost because "Four Numbers From 30"
is what a searcher types and the raffle lives in the video's hook anyway).

## Global rules
- Never highlight 93/5 as the answer, and never show "18.6", before sol1-add line 3 (1-indexed: "78/5 plus 15/5 is 93/5"). The choice row
  in `question` shows all five choices neutrally. No readout may tick through 93/5 earlier.
- Never show 26/5 as "each gap's average" before sol1-equal line 6 (the "shared fairly" line).
- All fractions `\dfrac`, ≥ 48 px. Keep the stage above y ≈ 860.
- Colors: chosen numbers = primary green `#0cc281` tiles; unchosen = grey dots `#cfd6dc`; gap brackets = purple `#7b61ff`;
  "steps onto chosen numbers" = orange/amber arrows (`#f59e0b`); traps red `#ef4343`; correct `#21c45d`.

## The shared figure: number row 1..30 (used in asked, sol1-*, traps-C)
- 30 slots in one row, slot i center x = 132 + (i − 1)·57 (slot 1 at 132, slot 30 at 1785), y = 360. Unchosen = grey dot r = 13;
  chosen = green rounded tile 50×50 with its number in white 34 px inside AND a 52 px label above (y ≈ 285).
  End labels "1" and "30" in 48 px under slots 1 and 30 (y ≈ 430) so the row reads as 1 to 30. No other unchosen labels.
- Example pick: **4, 9, 17, 26** (gaps 3, 4, 7, 8, 4; verify.py asserts). Gap brackets under the row (y ≈ 470) spanning
  slots 1–3, 5–8, 10–16, 18–25, 27–30, each with its count in 52 px below (y ≈ 540).

## Scenes
- **intro** (2 lines, ≤ 8 s): from frame 0 a hat/box at left, four ticket stubs flying out to the right, labelled "4", "9", "17",
  "26" (same example, so it carries on), a double arrow from 4 to 26 with "?" on it. Text "Tickets 1 to 30" small chip.
  Line 2: "on average?" pill.
- **question** (7 lines): full question card by ~8 s: "Four different numbers are chosen at random from 1, 2, 3, …, 30.
  What is the expected value of the largest chosen number minus the smallest?" Choice row A–E: 62/5, 87/5, 88/5, 93/5, 124/5;
  each choice lights in turn on lines 5–7.
- **asked** (3 lines): the number row with 4, 9, 17, 26 as green tiles; line 1 a double arrow from 4 to 26 labelled "26 − 4 = 22".
  Line 2: "Expected = average of (largest − smallest) over every pick". Line 3: counter "C(30, 4) = 27,405 picks" with a
  playful strike-through on "list them all".
- **try1**: pause card, `hold 5`, `<Countdown seconds={5}>`, question + choices still visible.
- **sol1-gaps** (7 lines): line 1 the row builds (dots appear left to right, chosen tiles pop green). Line 2 the 26 grey dots pulse,
  five purple brackets draw. Line 3 bracket counts appear one by one 3, 4, 7, 8, 4 (sum "= 26" at right). Line 4 a walker/arrow
  slides from tile 4 to tile 26, the three MIDDLE brackets (4, 7, 8) glow, the end brackets (3, 4) dim. Line 5 three amber step
  arrows land on tiles 9, 17, 26 (one per chosen number after the smallest; never on tile 4). Line 6 equation row
  "4 + 7 + 8 + 3 = 22" with a green check next to "26 − 4 = 22". Line 7 rule card: "largest − smallest = (3 middle gaps) + 3".
- **sol1-equal** (6 lines): row shrinks to top. Line 1 gap list as five purple boxes: [3][4][7][8][4] "sum 26".
  Line 2 two-way arrow "pick ⟷ gap list". Line 3 the boxes shuffle (animate the boxes swapping places, no invalid states) into
  [8][4][3][4][7] and the row below re-draws as the pick **9, 14, 18, 23** (verify.py asserts). Line 4 swap only the first two
  boxes: [3][4]… ⟷ [4][3]…; the row shows 4, 9, 17, 26 ⟷ 5, 9, 17, 26 with a pairing link. Line 5 text "gap 1 and gap 2: same
  average" then "any two gaps: same average". Line 6 five purple boxes each showing "26/5" with "26 ÷ 5 gaps" above.
- **sol1-add** (4 lines): equation rows on a right panel, left a slim row with the middle three brackets glowing.
  L1 "3 × 26/5 = 78/5". L2 "3 = 15/5" (amber steps). L3 "78/5 + 15/5 = 93/5". L4 Answer badge "D  93/5" (chime at the end of
  the line), small "≈ 18.6" under it.
- **sol2** (9 lines): line 1 a row of 30 cards (same x slots as the number row), shuffle animation (seeded), landing with red cards at
  places 4, 9, 17, 26 and blue elsewhere. Line 2 place numbers 4, 9, 17, 26 shown above the red cards. Line 3 one blue card (place 12)
  lifts and glows; the other blue cards fade. Line 4 a zoom panel: five slots in a row, the four red cards and the blue card; the
  blue card steps (discrete jumps, not a slide) through slots 1→5, each slot ticks "1/5". Line 5 slots 2–4 shaded green "inside",
  slots 1 and 5 grey "outside". Line 6 "P(inside) = 3/5". Line 7 "26 × 3/5 = 78/5" (link back: same as 3 middle gaps).
  Line 8 "78/5 + 3 = 93/5" green check. Line 9 tip card "One item's chance × how many items".
- **traps** (10 lines): jump line 0 → 31/5 → 62/5 → 93/5 → 124/5 (x = 200, 520, 840, 1160, 1480 at y ≈ 380; labels above
  "smallest", "2nd", "3rd", "largest"; each jump arc labelled "26/5 + 1 = 31/5"). L1–2 build the first jump with its label; L3 the
  other jumps draw, the 124/5 tick gets a red chip "E". L4 "124/5 − smallest" with the first jump struck in red. L5 bracket over
  jumps 2–4 (smallest → largest) green "3 jumps = 93/5"; a red bracket over two jumps "A: 62/5". L6–7 a solid bar from 1 to 30 labelled
  "29 long", cut into five equal pieces "29/5" each, three pieces bracketed "3 × 29/5 = 87/5" red chip "B". L8 the bar redraws as
  the true picture: end pieces 26/5, the amber steps only inside the middle (show 3 small amber notches in the middle pieces only).
  L9–10 the number row with 4 and 26: the 21 slots 5–25 highlight red-outline "21 in between" (chip "C: 88/5"), then green step arrows
  count 22 steps: "26 − 4 = 22".
- **variant** (2 lines): card "3 different numbers from 1 to 20. Expected largest − smallest?" with a 20-slot row (slot i center
  x = 200 + (i − 1)·80) and three "?" tiles. **try2**: pause card, `hold 5`, `<Countdown seconds={5}>`, variant still visible.
- **variant-answer** (4 lines): L1 "17 left over → 4 gaps" with four purple boxes. L2 each box "17/4". L3 the two middle boxes glow
  + 2 amber steps. L4 "2 × 17/4 = 17/2", "17/2 + 2 = 21/2" answer badge (chime at end of line).
- **recap** (3 lines): rule card "Random picks → leftover numbers form gaps of equal average size" then "add the gaps you cross + the
  steps". Last line `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Biggest − Smallest?" at 96 px (dark text, the "−" in purple). Figure: a big row of 30 grey dots
across the frame with four green ticket tiles labelled "?" at places 4, 9, 17, 26 and a bold double arrow from the first to the
last tile with a red "?" on it. No answer, no choices, no captions.
