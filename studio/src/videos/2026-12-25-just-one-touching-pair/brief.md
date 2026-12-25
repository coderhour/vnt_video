# Builder brief: 2026-12-25-just-one-touching-pair

Question `amc_practice_amc10_counting_template:c1-241` (AMC 10, level 4, no figure in the bank). On-screen text, exact:
"How many 4-element subsets of {1, 2, 3, …, 12} contain exactly one pair of consecutive integers? For example, {2, 3, 7, 10} counts, but
{2, 3, 4, 9} and {2, 3, 7, 8} do not."
Choices A 84, B 168, C 252, D 369, E 495. Answer **C, 252**. Variant (3 of 10 chairs, exactly one pair side by side): **56**.
Core trick: glue the consecutive pair into one block, drop 3 pieces into the 9 gaps around the 8 unchosen numbers, times 3 for which piece is the block.
`verify.py` (brute force of all 495 picks, both solutions, traps, hook, variant) passes. 59 narration lines (don't add any).
Hook pattern: **surprise** (369 of the 495 picks, 74.5%, have at least one neighbor pair; paid off in `traps` line 4).
Sign-off: `<SignOff text="Happy solving!" />`. Line numbers start at 0 within each scene (as in `at(scene, i)`).
Relative, not a duplicate: `2026-11-30-no-neighbor-even-sums` (no pair at all, parity of the sum).

## Packaging
Title + thumb-hook pairs considered:
1. **"Pick 4 of 12 With Just One Neighbor Pair | AMC 10 Counting" + "84? Not Yet!"** (chosen, 58 chars)
2. "Exactly One Touching Pair: How Many Picks? | AMC 10 Counting" + "Think It's 369?"
3. "4 Numbers, 1 Pair of Neighbors | AMC 10 Counting" + "Glue Them!"
4. "Consecutive, but Only Once | AMC 10 Counting Subsets" + "One Pair Only"
5. "Why Do Most Picks Have Neighbors? | AMC 10 Counting" + "3 in 4?!"
Pair 1 beats pair 2 because the title tells the whole puzzle in 40 characters and the thumb names the wrong choice people stop at one step too early.

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook "84?" (error red) / "Not Yet!". Figure: tiles 1–12 in two rows of six, big; 2 and 3 violet and joined by
a glue bar, 7 and 10 amber, the rest grey. No answer, no gap marks, no choices.

## Figures (screen px, y down)
**Strip (main figure):** 12 tiles, 120 × 120, centre x = 190 + 140·(k − 1) for number k (190 … 1730), y = 380. Numbers ≥ 56 px. Equal spacing always: 20 px between tiles.
Colours, whole video: pair / block = violet `#7b61ff` with a thick glue bar joining the two tiles; loner = amber; blocked = light red hatch with a small ✗;
free = white with green outline; plain = light grey. "Touching pair" = a short arc above two neighboring tiles.
Rows of maths go below at y = 540–840.
**Gap board (sol2):** 8 blank grey tiles, 110 × 110, no numbers, centre x = 260 + 200·i, i = 0…7 (260 … 1660), y = 420. Gap slots = nine dashed carets at
x = 160 + 200·g, g = 0…8 (160 … 1760). The sample uses gaps g = 1, 4, 6 (after 1, 4 and 6 blanks). Pieces hover above their caret at y = 270, then all tiles close
up into the 12-tile strip geometry and number themselves 1–12. Checked: block first = 2, 3, 7, 10; second = 2, 6, 7, 10; third = 2, 6, 9, 10.
**Variant board:** 10 chairs, centre x = 285 + 150·(k − 1) (285 … 1635), y = 380, numbered 1–10. Gap board: 7 blanks at x = 360 + 200·i (360 … 1560), 8 gaps at
x = 260 + 200·g (260 … 1660).

## Global rules
- 252, and any highlight on choice C, not before `sol1-total` line 1 (badge + chime at the END of that line). The choice row stays neutral until then.
- The numbers 369 and 74.5% never appear before `traps` line 4; the intro shows only the words "about 3 in 4".
- 84 not before `sol2-count` line 0 (it is fine as a neutral choice). 126 not before `traps` line 3.
- No glue bar, block or gap carets before `sol2-glue`; in solution 1 the pair is just two violet tiles.
- Variant: 28, 56, blanks and gaps not before `variant-answer`.
- Never leave a "good" pick on screen with a second touching pair. A bad pick always shows its arcs and a red ✗.
- Set notation on question cards; "{ }" with commas, numbers in increasing order.
- Stage above y ≈ 860. Maths ≥ 48 px.

## Scenes
1. **intro** (2 lines, ≤ 8 s). Frame 0: the strip 1–12, all plain. Line 0: four picks flash in turn, each held about 0.7 s with its arcs: {1, 5, 6, 11}, {2, 3, 4, 9}, {3, 4, 8, 9},
   {2, 5, 8, 11} (this one has no arc); pill "about 3 in 4 have neighbors". Line 1: pill "exactly ONE pair?"; strip back to plain.
2. **question** (5 lines). Full question card (all sentences) and choice row from line 0; small strip under the card. Line 1: highlight "exactly one pair of consecutive integers".
   Line 2: 2, 3, 7, 10 light up, one arc on 2–3, ✓. Line 3: 2, 3, 4, 9 with arcs 2–3 and 3–4, ✗; then 2, 3, 7, 8 with arcs 2–3 and 7–8, ✗. Line 4: choices pulse A to E.
3. **asked** (4 lines). Line 0: name line. Line 1: chips 7, 3, 10, 2 shuffle into {2, 3, 7, 10}, "same pick". Line 2: 2, 3, 4, 9 with the two arcs drawn on "two with three" and
   "three with four", label "2 pairs ✗". Line 3: goal card: violet pair + amber loner + amber loner.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-end** (6 lines). Line 0: goal card shrinks to a corner; strip. Line 1: 1, 2 violet; 3 blocked. Line 2: 4–12 free, bracket "9 numbers, choose 2".
   Line 3: `\dfrac{9 \times 8}{2} = 36`, note "4, 7 = 7, 4". Line 4: eight arcs sweep over 4–5, 5–6, …, 11–12 with a ×1…×8 counter. Line 5: `36 - 8 = 28`;
   then the mirror: 11, 12 violet, 10 blocked, 1–9 free. Table opens (bottom right): "1–2 and 11–12: 28 each".
6. **sol1-next** (4 lines). Line 0: the pair slides to 2, 3 (tile to tile); 1 and 4 blocked. Line 1: 5–12 free, `\dfrac{8 \times 7}{2} = 28`. Line 2: seven arcs 5–6 … 11–12, counter ×7,
   `28 - 7 = 21`. Line 3: mirror 10, 11 violet, 9 and 12 blocked. Table row "2–3 and 10–11: 21 each".
7. **sol1-middle** (6 lines). Line 0: pair on 3, 4; 2 and 5 blocked; free 1 and 6–12, two brackets "piece 1", "piece 2"; `\dfrac{8 \times 7}{2} = 28` returns, small. Line 1: "0 pairs"
   under the 1; six arcs 6–7 … 11–12, "6 pairs". Line 2: `28 - 6 = 22`. Line 3: pair on 4, 5; 3 and 6 blocked; free 1–2 (1 arc) and 7–12 (5 arcs); `1 + 5 = 6`.
   Line 4: rule card "piece of n numbers → n − 1 pairs", `8 - 2 = 6`. Line 5: the pair steps through starts 3, 4, …, 9 with a ×1…×7 counter; `22` each. Table row "3–4 up to 9–10: 22 each, 7 spots".
8. **sol1-total** (2 lines, hold 1.5). Line 0: the three table rows complete: `2 \times 28 = 56`, `2 \times 21 = 42`, `7 \times 22 = 154`. Line 1: `56 + 42 + 154 = 252`,
   badge "C  252", chime at the end.
9. **sol2-glue** (5 lines). Line 0: strip with 2, 3, 7, 10 lit; the glue bar snaps 2 and 3 into a block. Line 1: the three pieces lift out: block, loner, loner. Line 2: the 8 others lose their
   numbers and spread into the gap board. Line 3: the seven inner carets, then the two end carets, "9 gaps". Line 4: pieces drop at g = 1, 4, 6; then a small red inset: two loners in one gap touch, arc, ✗.
10. **sol2-count** (7 lines, hold 1.5). Line 0: three carets glow, `\dfrac{9 \times 8 \times 7}{6} = 84`. Line 1: the three gaps with order tags 1-2-3 shuffled, `3 \times 2 \times 1 = 6` orders. Line 2: "1st / 2nd / 3rd"
    markers above the pieces. Line 3: block in the first slot; tiles close up and get numbers → {2, 3, 7, 10}. Line 4: block second → {2, 6, 7, 10}; block third → {2, 6, 9, 10}; the three
    results stacked as rows. Line 5: `84 \times 3 = 252`, soft chime. Line 6: tip card "Must stay apart? Use gaps."
11. **traps** (6 lines), one red card at a time, choice letter on each. Line 0: A, `\dfrac{9 \times 8 \times 7}{6} = 84`, "which piece is the block?". Line 1: B, `84 \times 2 = 168`, block shown first and last, the middle slot greyed "forgotten".
    Line 2: E, `\dfrac{12 \times 11 \times 10 \times 9}{24} = 495`, "no rule". Line 3: D, gap board with four loners, `\dfrac{9 \times 8 \times 7 \times 6}{24} = 126`, "no neighbors".
    Line 4: `495 - 126 = 369`, `369 \div 495 \approx 74.5\%`, echo of the intro pill "about 3 in 4". Line 5: "at least one ✗ / exactly one ✓"; {2, 3, 4, 9} with its two arcs.
12. **variant** (3 lines). Chair row and full variant card in text: "Ten chairs stand in a row. Choose three so that exactly one pair of your chairs is side by side. How many ways?"
    Line 1: example chairs 2, 3, 8 lit with one arc ✓, and 4, 5, 6 with two arcs ✗.
13. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.
14. **variant-answer** (4 lines, hold 1.5). Line 0: block + loner lift out of 2, 3, 8. Line 1: 7 blanks, then 8 carets, "8 gaps". Line 2: `\dfrac{8 \times 7}{2} = 28`; sample gaps g = 1, 5.
    Line 3: block left → 2, 3, 8; block right → 2, 7, 8; `2 \times 28 = 56`, badge, chime.
15. **recap** (3 lines, hold 1.5). Line 0: block and loners drop into gaps of the original board. Line 1: the block hops first, second, third, `× 3`. Line 2: SignOff `start={at(scene, 2, 0.1)}`.
