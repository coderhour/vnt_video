# Review: 2026-12-15-erase-two-to-ten (Opus reviewer, fresh)

Math: re-solved blind. Scores (1-k)/(1+k) = -(k-1)/(k+1); product over 2..10 = -(1·2)/(10·11) = -1/55;
(1-x)/(1+x) = -1/55 gives 54x = 56, x = 28/27 (D). sol2 boards check: 5/7, 11/9, 56/64 = 14/16. Variant 3..8: +(2·3)/(8·9) = 1/12,
x = 11/13. Trap scores +1/55, 1/109, -1/109, -1/19 all right; every trap story true as spoken. verify.py passes. No math error.
Packaging: title 57 chars, hook first, ends "| AMC 10 Algebra"; card + choices up at ~6.5 s; intro 6.4 s; hook/name unique in hooks.txt;
thumb "Pick Any Pair?" shares no key word with the title, no answer; chapters all >= 10 s; duration 5:25; pinned_comment present.
Merge-rule card removed from sol1-why/sol1-product: OK, the rule (a+b)/(1+ab) is written inside the sol1-why L1 row, so it is still shown.

## Fixes

1. **MUST: sol1-score, numbers show before they are said (code bug).** `Composition.tsx` line 278: the S1 helper
   `const w = (i, p, sk = 0, off = 0) => wf(scene, i, p, sk, off);` drops the 5th `nth` argument, so every `w(…, 0, 0, 1)` hits the
   FIRST match. Results (from words.json): L2 `=-2/4` row + its tag appear at "number **two**" (frame 10, before -1/3 at 50; spoken at 167);
   `(1-3)/(1+3)` at "over three" (80, not 125); L4 `= 2/12` + the 2/12 tag appear at "is **two** over seven" (26, spoken at 141; it even
   shows before 12/7); L5 `× -2/4` / its Fly land at the first "minus" (5, not 57). Fix: line 278 →
   `const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);`. Re-render sol1-score mid frames.
2. **MUST: variant-answer L4, empty screen while "Solve for x."** The three L3 rows end at L4 (`<Win from={L3} to={L4}>`), leaving only
   the "solve for x" chip. Fix: `<Win from={L3} to={L5 - 2}>` and move the chip below the rows: `<Chip x={960} y={660} …>solve for x</Chip>`.
   (Still no `13x = 11` before L5.) NICE add-on: after the reveal, a small row `13x = 11` at y = 640, start `w(4, 'thirteen') + 10`, so the
   step the kid was asked to do is shown.
3. **MUST: traps, choice cards overlap.** Row pitch `RH = 148` equals the card height, and a 56 px `\dfrac` is taller than the card's
   inside (148 − 10 border): A/B/C/E cards touch each other and numerators/denominators sit on/over the borders ("27", "54", "10"). Fix:
   card style `height: 'auto', padding: '4px 20px', border: 4px solid`, `RH = 154`, `ys = [86, 240, 394, 548]`, `dY = 702`
   (D row ends at y 856, above the caption).
4. **MUST: sol1-score, 5/7 tile text is 45 px.** The tile sits in a Board at `scale 0.8`, so `fr(\dfrac57)` (56) renders at 45 px.
   Fix: `c: fr(T\`\dfrac57\`, 64)` (51 px on screen).
5. **MUST: sol1-product L2, score tags −8/10 and −9/11 touch (and the minus signs touch the tag borders everywhere).** Board pitch at
   `SC = 0.9` is 144 px, a 56 px `-\dfrac{8}{10}` tag is wider. Fix: S1Prod `SC = 1.0` (pitch 160, board 1430 px wide, fits), move the
   product row `EqSplit y={440}` → `y={470}`; and in `Tag` change `padding: '2px 1px'` → `padding: '2px 8px'`.
6. **MUST: sol2 L6, "pattern = a check, not a proof" collides with the "sum" header** (note at x 1520, y 110 runs into "sum" at x 1130 and
   to x ≈ 1870). Fix: `<Label x={1500} y={790} … >pattern = a check, not a proof</Label>` (below row 4's "bigger: top" chip, ends y ≈ 850).
7. NICE: sol1-score L5 / sol1-product L2 / variant-answer L1: write the second factor with parentheses, `-\dfrac13\times\left(-\dfrac24\right)`
   and `-\dfrac13\cdot\left(-\dfrac24\right)\cdots\left(-\dfrac9{11}\right)`; "× −2/4" reads as a typo to a kid.
8. NICE: sol1-why L1: under `\dfrac{a+b}{1+ab}` add a small Label "new number" (48 px, `C.muted`, start `w(0, 'new')`), since the rule
   card is gone and the line says "the new number".
9. NICE: question L5–L6: the choice chips don't visibly highlight as each is read (end stills show none lit); brief asked for it. Check the
   `pulses` timing (one pulse per spoken choice).
10. NICE (near-twins): wording echoes `2026-10-30-star-operation` ("Let's give each number a score", "Its score is twelve over seven,
    divided by two over seven", "Multiply it out", "the bottoms cancel", same 5/7 first-merge example) and the description line
    "The board changes every move, so Vantee hunts for something that doesn't" copies `2026-11-29-last-number-standing` sol1-total.
    Visuals are different (tiles, negative score). Description fix: "Every merge changes the board, yet one hidden product stays put."
    Narration: leave unless re-voicing anyway (e.g. sol1-score L1 → "Welcome back! Give every number on the board a score: one minus
    the number, over one plus the number.").
11. NICE: sol1-solve L2 shows an unspoken row `55(1-x) = -(1+x)`; fine as a bridge, or drop it to keep shown == said.

## Fixed
1. done: S1 `w` helper passes `nth`.
2. done: variant-answer rows to L5-2, chip moved to y 660, added `13x = 11` row.
3. done: traps rows RH 148, ys [122,270,418,566], dY 714, card size 52 (first try at ys 86 clipped under the header).
4. done: 5/7 tile `fr(…, 64)`.
5. done: S1Prod SC 1.0, product row y 470; Tag padding 2px 3px and tex 52 (8px padding made tags touch).
6. done: sol2 pattern label at (1500, 776).
7. done: parentheses on negative second factors (sol1-score, sol1-product, variant-answer).
8. done: "new number = (a+b)/(1+ab)" label in sol1-why L1 (y 480, 48 px).
9. skipped: pulses already one per spoken choice keyed to words.json; line stills just sample after the pulse.
10. done: sol1-score L1 re-voiced ("Give every number a score: …"), description line replaced; chapters re-copied (now 2:56 / 3:39 / 4:23 / 5:09).
11. skipped: bridge row kept.
