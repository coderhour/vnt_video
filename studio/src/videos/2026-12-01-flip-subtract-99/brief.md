# Builder brief: 2026-12-01-flip-subtract-99

Question: amc_practice_amc10_number_theory_template:c4-139. Answer B = 1012 (correct_index 1). Variant answer 964.
verify.py asserts every number below. Hook pattern: which is bigger / guess first ("three digits or four digits: which ALWAYS gives a multiple of 99?").
Title: "Reverse It, Subtract: Multiple of 99? | AMC 10 Number Theory". Thumb hook: "3 or 4 Digits?" (no word shared with the title).
Runner-up title "Reverse, Subtract, Divide by 99" lost: the chosen one is a question (curiosity) and still carries "Reverse" + "99" for search.
60 lines (the limit: do not add lines). caption_digits is on. No bank figure: everything is digit tiles + KaTeX rows.
Related (not a duplicate): 2026-11-18-reverse-difference (5-digit N - R, largest divisor). This one counts across lengths and needs the even-length / 11 case.

## Core visual: digit tiles
- Each digit = a rounded tile 110x130, Nunito 80 px, white fill, grey border; gap 14 px. A number is a row of tiles.
- "Flip" animation: the tile row mirrors (tiles swap positions along arcs, ~18 frames), the flipped copy appears below the original.
- A leading zero tile (from a trailing 0) is drawn faded grey and then fades out ("the zeros in front just vanish").
- Subtraction: a "−" sign left of the second row, a rule line, result row below. Result chip turns green (#21c45d) with "= 99 × k" if a multiple of 99, red (#ef4343) with "÷ 99 ✗" if not.
- Sign pattern for 11 (sol2): small +/− badges (40 px, + in #0cc281, − in #7b61ff) above each tile, assigned from the RIGHT.

## Scenes
- **intro** (frame 0): two columns. Left card "3 digits": tiles 3 5 2, flip 2 5 3, "−" and result "?". Right card "4 digits": tiles 1 2 3 4, flip 4 3 2 1, result "?". Big centred question "Which ALWAYS gives a multiple of 99?" at L2, with a "Guess now!" pill. Do NOT show 99 or −3087 results yet (they'd give away the guess).
- **question**: question card by ~8 s (full prompt text, KaTeX for n, 1 ≤ n ≤ 2025, 99). L3: example tiles 1 2 0 0 -> flip 0 0 2 1, the two zero tiles fade -> "21". L4-L5: choice row A 918, B 1012, C 1013, D 1104, E 2025 (≥ 48 px), each chip lights as it is read. L6 name line: no new visual.
- **asked**: L1 three-step strip: "flip" -> "subtract" -> "multiple of 99?" (icons/arrows). L2: "0 = 99 × 0 ✓" chip.
- **try1**: pause card, hold 5, <Countdown seconds={5}>, question + choices visible.
- **sol1-short** (chapter "Length by length"): left: four length cards in a column "1 digit", "2 digits", "3 digits", "4 digits" (L1), each gets a tally later (9, 9, 900, 94). Right stage for the working.
  L2: tile 7 -> flip 7, "7 − 7 = 0 ✓"; tally "1 digit: 9".
  L3: tiles a b; KaTeX rows: (10a + b) − (10b + a). L4: = 9a − 9b = 9(a − b); note "need 11 | (a − b)" (show the in-between row 9a − 9b).
  L5: "|a − b| ≤ 9 ⇒ a = b"; small example 73 − 37 = 36 in red (not a multiple of 99). L6: chips 11, 22, 33, ..., 99 pop in one by one (a quick slide counter ×9 is fine); tally "2 digits: 9".
- **sol1-three**: tiles a b c over c b a; the two b tiles get the same colour and a strike line on L1 ("the tens cancel"). KaTeX: (100a + 10b + c) − (100c + 10b + a) = 99a − 99c (L1-L2 in-between row) = 99(a − c). L2: "ALWAYS" stamp in green. L3: 352 − 253 = 99 = 99 × 1 ✓ (green); tally "3 digits: 900" (100 to 999).
- **sol1-four**: tiles a b c d over d c b a. Rows (one idea per row, check width < 1880):
  L1-L2: (1000a + 100b + 10c + d) − (1000d + 100c + 10b + a) = 999(a − d) + 90(b − c)
  L3: 999 = 990 + 9 and 90 = 99 − 9 (side note) -> row: 990(a − d) + 99(b − c) + 9(a − d) − 9(b − c)
  L4: the 990(...) and 99(...) terms get a green box "multiple of 99" and fade.
  L5: what's left: 9[(a − d) − (b − c)] = 9[(a + c) − (b + d)]  (show both forms).
  L6: "99 | 9X ⇔ 11 | X": highlight (a + c) − (b + d). L7: tiles a b c d with alternating colouring (a, c one colour; b, d the other) -> "11 test ⇒ 11 | n".
- **sol1-count**: L1-L2: 1210 = 11 × 110; tiles 1 2 1 0 -> flip 0 1 2 1 (zero fades) -> 121; 1210 − 121 = 1089 = 99 × 11 ✓ green. L3: 1200 − 21 = 1179, red "not a multiple of 99" (1179 = 99 × 11 + 90; don't need to show remainder).
  L4: number line 1000 ... 2025. L5: tick at 1001 = 11 × 91. L6: tick at 2024 = 11 × 184 (2025 just past it). L7: "184 − 91 + 1 = 94"; tally "4 digits: 94".
  L8: tally column sums: 9 + 9 + 900 + 94. L9: = 1012, Answer reveal (B chip highlighted), chime at END of line.
- **sol2** (chapter "Nine times eleven"): L1: "99 = 9 × 11". Two panels: left "÷ 9", right "÷ 11".
  L2-L3 (left): 352 and 253 with digit sums 3+5+2 = 10 and 2+5+3 = 10; "same digit sum ⇒ 9 | difference" (green "free!").
  L4: tiles 1 2 1 0 with signs from the right: − + − + over 1,2,1,0 (i.e. 0 gets +, 1 gets −, 2 gets +, 1 gets −): sum 0 − 1 + 2 − 1 = 0. L5: rule card "11 | n ⇔ 11 | alternating sum".
  L6: 5-tile example a b c d e with signs + − + − + : first and last both + (circle them). L7: flipped e d c b a still + − + − +: "same sum ⇒ passes the 11 test" green.
  L8: 4 tiles: signs − + − + ; after flip each digit's sign swaps (animate the badges flipping colour).
  L9: 1234: 4 − 3 + 2 − 1 = 2; flip 4321: 1 − 2 + 3 − 4 = −2. L10: "difference ~ 2 − (−2) = 4: not a multiple of 11" and the general row "acts like 2 × (n's sum) ⇒ need 11 | n". (1234 − 4321 = −3087, not a multiple of 11: may show.)
  L11: side note "5 or 6 digits? use the tests".
- **traps** (chapter): red trap cards, one per line, each with its sum:
  A 918: "9 + 9 + 900 = 918 (4-digit numbers forgotten)".
  C 1013: "9 + 9 + 900 + 95: one extra" (e.g. 2025 ÷ 11 ≈ 184.1 rounded up to 185).
  D 1104: "1104 − 918 = 186 four-digit winners needed; only 94" .
  E 2025: "every n? 73 − 37 = 36 ✗".
- **variant** (chapter): variant card: "1 ≤ n ≤ 1500: how many n make n − reverse(n) a multiple of 99?" No choices. **try2** pause 5 s, <Countdown seconds={5}>.
- **variant-sol**: L1 tallies 9, 9, 900 (copied from the earlier column). L2: number line 1000 ... 1500, ticks 1001 and 1496. L3: 11 × 91 ... 11 × 136, "136 − 91 + 1 = 46". L4: 9 + 9 + 900 + 46 = 964, green Answer + chime at line end.
- **recap** (chapter): L1 "Flip keeps the digit sum ⇒ 9 | difference". L2 two chips: "odd length: same alternating sum ⇒ always" / "even length: sign flips ⇒ need 11 | n". L3: <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): "3 or 4 Digits?". Figure: two big tile stacks side by side: 3 5 2 over 2 5 3 with a "−" and "÷ 99 ?", and 1 2 3 4 over 4 3 2 1 with a "−" and "÷ 99 ?". A curved flip arrow on each.
No answer (no 1012), no results of the subtractions, no choice row.
