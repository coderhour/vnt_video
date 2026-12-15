# Review: 2026-12-14-perimeter-100-no-factor

Verdict: FIXES 2 MUST + 4 NICE. Math is correct: I re-solved it blind (a = 1..25 with gcd(a, 50) = 1 gives 1, 3, 7, 9, 11, 13, 17, 19, 21, 23, so 10)
and `verify.py` passes (answer 10 = B, variant 6). The variant (a + b = 21, a = 1..10, cross out 3, 6, 9, 7, so 6) is right. Every trap story is true as spoken
(A: 25 − 12 − 5 = 8 counts 10 and 20 twice; C: 25 − 12 − 1 = 12 lets 5×45 and 15×35 through; D: 20 = 2 × 10; E: 25 = no check).
No answer leaks: the 10 box, the green survivors and the B ✓ appear only at sol1-five L4. Variant strikes start at variant-answer L2, and the 6 appears at L4.
The figure has no numbers before the pause. Intro 6.1 s, the card and choices are up by about 6.5 s, the total is 5:09, and every chapter is ≥ 10 s.
Title is 54 chars, and the thumb hook shares no word with it. The description has chapters and "(Level 5 of 5)", and the pinned comment is present. No wording is copied from the near-twins.

1. **MUST: sol2 L6–L8, the 7 ↔ 43 arc runs through the chapter pill.** At frame 5900 the path's top run sits at y = 50 and its left leg at
   x = 560, both inside the pill "Solution 2: count, then pair up" (x ≈ 60–640, y ≈ 45–112). The grid's left edge (596) is inside the pill's
   x-range, so no route over the top and down the left can clear the pill. Fix: move the grid and the right panel right, and the arc with them:
   - `GX = 596` → `GX = 700` (the grid then spans x 700–1424);
   - arc path: `V 68 Q ${cx7} 50 ${cx7 - 18} 50 H 688 Q 670 50 670 68 V ${cy43 - 18} Q 670 ${cy43} 688 ${cy43} H ${GX}`
     (the left leg moves to x = 670, 30 px clear of the pill, with a top run at y = 50 to the right of the pill);
   - right panel: the `odd: 25`, `7 × 43` and `43 × 7` chips x 1380 → 1470, the "=" label x 1500 → 1590;
     "Pick this when" Card x 1360 → 1450, w 510 → 430, its Label x 1380 → 1470, w 470 → 390 (48 px, it wraps to 4 lines, which fits inside h 310).
   The left panel (x 60–560) is unchanged. Re-check frames 5800, 5900, 6100 and 6280.
2. **MUST: sol1-five L5, the survivor chips overlap.** At frame 4815 the two-digit chips 11, 13, 17, 19, 21 and 23 overlap their neighbours (step 112 px is
   narrower than a 52 px two-digit chip). The mini choice row also wraps, putting "E 25" on a second line at y ≈ 780–860. Fix:
   - `ChoiceRow x={1180} y={685} size={48} gap={8} pad="4px 12px" wrap={700}`, so all 5 chips sit on one row ending before x ≈ 1880.
     If it still wraps, drop `wrap` and use `pad="4px 10px"`.
   - survivors: `SX = 30`, x = `SX + k * 118` for k < 4 (the one-digit chips 1, 3, 7, 9), then two-digit chips at `SX + 4 * 118 + (k − 4) * 128`
     (23 ends at about x 1270, which is clear because the choice row is now one line at y 685–745). Simpler alternative: give every chip
     a fixed `width: 112` with centred text and a step of 124 from SX = 20 (ends at x 1248).
3. NICE: sol1-why L1–L4, the 25 % table ghost sits behind the text rows ("3 divides a", "→ 3 divides a + b = 50", the rule card) and makes them noisy.
   Dim the table to 8 % (`dim={0.08}`) for this scene. Also, the "3 ✗" stamp's lower edge almost touches the green rule card (L3): move the stamp up 20 px.
4. NICE: variant-answer L2 (and the struck chips in sol1), the strike bar is drawn from width 0 with a 5 px radius. For the first frames it shows as a red dot left of the
   number (".7 × 14", ".3 × 18"). Render the bar only when `sk > 0.08`, or start it at `width: 20 + 150 * sk`.
5. NICE: the captions mix "one" with digits: "from one up to 25" (sol1-list L1), "from one to 49" (sol2 L1, L3) and "from one to 10" (variant-answer L2).
   With `caption_digits` on, make these captions show "1", so they match the screen's "a = 1 … 25" and the grid. Fix this in the caption mapping only, not the voice.
6. NICE: sol2 L7 says "Ten rectangles again!", but a kid may wonder about 25 × 25, the one rectangle that would not show up twice. It is already
   struck as a multiple of 5, so the halving is exact. Leave the voice as is. Optionally add a small grey note under the 7 × 43 pills on L6:
   "25 is out (multiple of 5)" (48 px, x 1470, y 560 after fix 1). Only add it if the voice says it: otherwise skip.

## Fixed
1. done: GX 700, arc left leg x 670, right panel chips/card moved as specified; stills checked (arc clear of pill).
2. done: SX 20, chip steps 118/128, ChoiceRow gap 6, pad 4px 9px, no wrap (one row ending ~x 1900); no overlaps.
3. done: table dim 0.08; "3 ✗" stamp up 20 px.
4. done: strike bar drawn only when sk > 0.08 (both Table and variant chips).
5. done: narration.json "captions" overrides for the 3 "from one to" lines (voice unchanged).
6. skipped: voice does not say it.
