# Review: 2026-12-14-eighteen-brackets-product

Verdict: **FIXES 3 MUST + 4 NICE**. The math is right. Re-solved blind: each bracket = (n+1)²/(n(n+2)),
product = (19/1)·(2/20) = 19/10 (C). Variant n = 2..9: (10/2)·(3/11) = 15/11. verify.py: all checks pass. Trap stories are
true as spoken: B = stop at 17 → 2·18/19 = 36/19, D = one more bracket → 2·20/21 = 40/21, A = drop the 2 → 19/20,
E > 2 while the running product 2(n+1)/(n+2) < 2. The tally counts are true: 3..18 twice top and bottom, 2 and 19 twice on
top and once on the bottom, 1 and 20 once on the bottom only. No answer leaks: 38/20, 19/10 and ✓C appear only at
tally L6/L7, and 15/11 only at variant-answer L4. Packaging checks pass: the card and choices are on screen at 7.3 s,
the intro is 7.3 s, the length is 5:16, the chapters match the timeline (each ≥ 10 s), the title is 54 chars,
"(Level 5 of 5)" and pinned_comment are present, and meta.json is valid. The near-twin shares only the stock pause lines.

1. **MUST: Thumb** (`Thumb`, Composition.tsx ~886). The four brackets are KaTeX size 40, so the denominators render at
   about 28 px. At phone size (320×180) the figure is a grey smear and only the hook reads. Fix: drop BR(2,4) and BR(3,5).
   Show two rows using `\dfrac` so the digits keep full size: row 1 `BR(1,3)` + `\cdots`, row 2 `\cdots` + `BR(18,20)`,
   both at `size={72}` (every digit ≥ 48 px). Shrink the calculator to 130×180 (keypad 20 px tall, screen 56 px), and keep
   the column width at 690. The hook "Multiply Them All?" stays.
2. **MUST: asked L1** (`Asked`, ~390). The "+2" labels (Arc y=430, label top +4 → y≈434) overlap the denominators of chips
   A (20) and E (9) in the `ChoiceRow y={330}`, which end at y≈460. Fix: move the elements down. `Arc` cx 560/1360
   y={470}; `Lbl` "two apart" y={580}; "first number" `Line` y={725}; `Pill` "18 brackets" y={725}; "product = ?" `Line`
   y={795}. Everything still ends above y≈860.
3. **MUST: sol1-tally L3 sync.** At the line's last frame, the purple bottom ticks have only reached column 11, although
   "…and twice on the bottom" is already spoken. The sweep spills into L4's "cancel". Fix in `Tally1`: make both
   sweeps start earlier and run faster. `c.ts = w(2,'twice',0) + (k-3)*1.2`, `c.bs = w(2,'twice',1) - 6 + (k-3)*1.2`,
   so all 16 columns are filled before "bottom" ends.
4. NICE: **traps L5.** The `19/20 < 1` row (y≈590–695) sits right on top of the choice row (top ≈700) and only goes
   fully red at the very end of the line. Fix: move the three rows ("each bracket > 1", "product > 1", "19/20 < 1") up 50 px.
   Fade in the 19/20 row on "bigger" (2nd), not at the line end, so the A ✗ lands while the line is still spoken.
5. NICE: **variant-answer L1.** The 10×10 dot grid is still drawing its last row when the line ends ("ten times ten" is
   said at frame 118 of 143). Its "10 × 10" label also sits ~50 px lower than the "3 × 3" label. Fix: halve the per-row
   stagger so the grid completes by the word "ten" (2nd), and align both labels on one baseline.
6. NICE: **sol1-squares L5.** The confetti burst covers the "9" label of the 3×3 grid at the end of the line. Fix: start
   the confetti at the "perfect squares!" pill's x (≈1440) with a radius ≤ 120 px, or move the "9" label to the left of
   its grid.
7. NICE: **packaging repetition.** The thumb hook "Multiply Them All?" echoes the hook of `2026-12-14-thousand-divisors-zeros`
   ("…dares herself to multiply them all"). The title's "No Calculator" is also already the thumb hook of 3 batch videos
   (root-past-a-million, round-roots-even, two-power-tests). Neither is a rule break. If changed, the thumb hook could be
   "Help Wendell?" (shares no word with the title).

## Fixed
1. Thumb: done (two rows at size 72 with \dfrac, calculator 130x180).
2. asked L1: done (arcs/labels/first-number/pill/product moved down, product row kept clear of the caption).
3. sol1-tally L3 sync: done (sweeps start earlier, 0.7 f per column; all columns filled by line end).
4. traps L5: done (rows up 50 px, 19/20 row fades in on 2nd "bigger", A cross on "too").
5. variant-answer L1: done (dot stagger 0.12, both labels at y=550, 3x3 grid centred on the 10x10).
6. sol1-squares L5: done (the "9" label moved left of its grid).
7. packaging repetition: skipped (not a rule break).
