# Review: 2026-12-15-one-reroll-twenty (Opus reviewer, 2026-12-15)

Math: re-solved blind. 8 sure wins; keep 6 or 5 → 1/2 (12 rolls); keep 4 → 1/3 > 2/9 (7 rolls); both ≤ 3 → reroll both, 2/9 (9 rolls).
(8 + 6 + 7/3 + 2)/36 = 55/108 (E). Traps: A 8/36; B 2/9 + 7/9·2/9 = 32/81; C 49/3 ÷ 36 = 49/108 (the 9 small rolls score 0); D 54/108. Variant ≥ 24:
6 wins, keep 6 → 1/2 (6 rolls), keep 5 → 1/3 (8 rolls), keep 4 or reroll both → 1/6 (16 rolls) → 43/108. verify.py passes. Every trap
story is true as spoken. No answer leak before the reveals; no off-scale issue (discrete grid). Packaging OK: title 56 chars, ends
"| AMC 10 Probability", no answer; thumb "Keep or Toss?" shares no title word and reads at phone size; chapters match the timeline
(each ≥ 10 s); "(Level 5 of 5)", pinned_comment present; duration 5:39. Card + choice row on screen at ~6.5 s (fine, the builder's
worry about "choices at question L2" is not a problem). Near-twins (keep-flip-or-reroll, six-card-gamble): no copied scenes or wording.

## Fixes

1. **MUST: sol1-total L4: the rows collide.** At f5270 the `= 55/108` numerator of the `55/3 ÷ 36` row (x 640, y 570) sits on the
   denominator 3 of `7/3` in the row above, and its "108" runs into the top of the choice row's E chip (y 715). Fix: put the division
   row to the RIGHT of the sum row on the same line: `<EqSplit x={1290} y={430} …55/3 ÷ 36 … = 55/108>` (sum row ends at x ≈ 1240), and move
   `AnsBadge` to `x={1480} y={580}` (clear of the choice row, which ends at x ≈ 1040). Also align the four product rows in two clean
   columns: `8 sure wins` (640,160) / `12 × 1/2 = 6` (1100,160); `7 × 1/3 = 7/3` (640,290) / `9 × 2/9 = 2` (1100,290) (now 9× is offset to 1250 and reads as a zig-zag).

2. **MUST: variant-answer L2–L3: the 1/6 results are on screen < 1 s and "keep a 4" has no reason.** Both `1/6` chips start at the last
   word "sixth" (abs 301.1 s) and end at L3 (0.9 s); the legend's "16 rolls: one sixth" shows 0.6 s before the sum replaces it. "Keep a 4"
   never says why (needs a 6: 4 × 6 = 24). Fix: split L2 into two lines (re-voice):
   - L2a: "Keep a five: five or six, one third. Keep a four: only a six works, one sixth."
   - L2b: "Rerolling both wins six times out of thirty-six. That's one sixth too."
   and show `keep a 4: only 6 → 1/6` on L2a, `reroll both: 6/36 = 1/6` on L2b. Then keep the four chip rows on screen through L3
   (end = L4) and, instead of replacing them with the Legend, add a colour swatch + count to each row on L3 ("6 rolls", "8 rolls",
   "16 rolls" bracketing the last two rows), so each 1/6 stays up ≥ 2 s.

3. **MUST: variant-answer L4: "six, plus three" has no "where from".** The 3 (= 6 × 1/2) and both 8/3 (= 8 × 1/3, 16 × 1/6) are never
   derived; sol1-total did derive its terms. Fix: split L4 (re-voice):
   - L4a: "Six sure wins. Six times one half is three. Eight times one third is eight thirds."
   - L4b: "Sixteen times one sixth is eight thirds too. Altogether, forty-three thirds. Divide by thirty-six…"
   On screen: three product rows (purple `6 × 1/2 = 3`, keep-5 colour `8 × 1/3 = 8/3`, slate `16 × 1/6 = 8/3`) at x 830, y 190/300/410
   as said, then `6 + 3 + 8/3 + 8/3 = 43/3` at y 540 and `43/3 ÷ 36 = 43/108` at y 680 (L5); AnsBadge to x 1560, y 190 (right of the rows).
   Re-run tts.py chapters afterwards (variant-answer/recap timestamps move).

4. **MUST: variant-answer L3: keep-the-5 colour = win colour.** `TEAL = GRN` (#0cc281) next to win green `OK` (#21c45d): the 8 keep-5 cells
   (column/row 5 with 1–4) are indistinguishable from the 6 wins (sheet-10). Fix: `const TEAL = AMB` (amber, the "second-best keep" colour
   from Solution 1) and `tc` → `ac` in the sum row.

5. **MUST: sol1-moves L3: wrong row for the keep-4 case, and 1/3 / 18 < 20 flash.** While the kept die is a 4 and only 5, 6 are green,
   the row still reads `3 of 6 = 1/2` (it ends at L4). The `1/3` chip lives 0.97 s (starts on "third", the last word; `end={L4}`) and
   "18 < 20" 1.0 s. Fix: end the `3 of 6 = 1/2` row at `c4`; add `EqSplit x={700} y={620} parts={[[T\`2 \text{ of } 6 =\`, A(2,'five',2)], [T\`\dfrac{1}{3}\`, A(2,'third')]]} end={L4}`;
   and replace the single swapping chip at (1180,285) with a persistent column at x 1250 that keeps every result to scene end:
   `6 → 1/2` (y 170, on L2 "half"), `5 → 1/2` (y 290), `4 → 1/3` (y 410), `≤3 → 0` (y 530, L4 "short") (≥ 56 px). Raise
   sol1-moves `hold` 0.5 → 1.2 so "18 < 20" and 2/9 breathe.

6. **NICE: traps L2 (B) and L4 (C): cards mostly empty for ~6 s each.** B, L2: show the mini-grid (`cell={52}`, x 110, y 440): the 8
   wins green at once, the other 28 cells turn slate on "miss" (reroll both everywhere); move the L3 equation to x 680, y 470. C, L4: same
   mini-grid, on "bigger" the purple and amber cells fill (keep the bigger die), the 3×3 block stays white; on L5 it turns red with 0s
   (current L5 behaviour).

7. **NICE: traps L5 (C): link 49 to 55.** Reword: "With both dice three or less, the kept die can't reach twenty. Those nine rolls lose their two wins."
   (matches sol1-total's "nine times two ninths is two"); add `55/3 − 2 = 49/3` (x 680, y 760, red) on "two".

8. **NICE: holds.** sol1-wins hold 0.5 → 1.2 ("8 rolls" chip is up 2.0 s and still scaling in at the line-end still). traps hold 0.6 → 1.2
   (the "+1" chip is up 1.9 s).

9. **NICE: sol2 L1: why eighteen?** Add one line after L1: "Why eighteen? Half, a third and two ninths of eighteen are all whole numbers."
   (on screen: `½·18, ⅓·18, (2/9)·18` → whole, use `\dfrac`, ≥ 56 px, at x 1375, y 220).

10. **NICE: sol1-moves L1 shows "36 − 8 =" but only 28 is spoken.** Reword: "Thirty-six minus eight leaves twenty-eight rolls. Say she keeps a six and rerolls the other die."

11. **NICE: hook vs the batch.** "Ana" is also the character of `2026-12-15-ana-misses-her-hat` (both bank names, so keep it for the app,
    but space the two apart when publishing), and "Guess her best chance!" echoes five-spot-circle-hop's "Guess its chance…". Optional
    new intro (12 words): "Ana's dice show four and three. One reroll. Can she reach twenty?" (no method, no choice ruled out; the
    intro dice already show 4 and 3). Add a hooks.txt row if changed.

12. **NICE: question L4 pulse.** The choice-row pulse is a stagger: at the line-end still only A–C are outlined, which can read as a hint.
    Pulse all five together (or finish the stagger before the line's last 1 s).

## Fixed
1. done: sol1-total rows spaced into two clean columns, division row right of the sum, AnsBadge top right (clear of rows and choice row).
2. done: variant-answer L2 split (keep a 4: only 6 works; reroll both 6/36 = 1/6), four rows stay through the count line, swatch + "6/8/16 rolls" on L3 (reroll voiced, words.json redone).
3. done: variant-answer L4 split into product rows (6x1/2=3, 8x1/3=8/3, 16x1/6=8/3), sum, division, badge; line reworded to pass check ("Sixteen times a sixth ... In total, that is forty-three thirds").
4. done: TEAL = AMB (keep-5 cells amber, distinct from win green).
5. done: sol1-moves `3 of 6` row ends at keep-4, `2 of 6 = 1/3` row added, persistent result column (x 1500), hold 1.2.
6. done: traps B and C mini-grids.
7. done: traps C reworded ("lose their two wins") + 55/3 - 2 = 49/3 in red.
8. done: holds sol1-wins / sol1-moves / traps 1.2.
9. done: sol2 "Why eighteen?" line + 1/2, 1/3, 2/9 of 18 rows (line indexes shifted).
10. done: sol1-moves L1 reworded.
11. skipped: optional intro reword (Ana-at-line-start TTS risk, hooks row); spacing of the two Ana videos noted when publishing.
12. done: choice-row pulse now all five together.
