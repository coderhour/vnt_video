# Review: 2026-12-24-one-digit-repeats-forever

Re-solved before opening the scenes: n = (3 or 9) × only 2s and 5s, so 3, 6, 9, 12, 15, 18 = **6** (D). Variant: 24, 30, 36, 45, 48 = **5**.
`verify.py` passes. Every decimal on screen was redone by long division: all digits and all coloured (repeating) parts are right.

1. MUST, sol1-three / sol1-rest: the tiles sit flush on the tray border (7 tiles fill the "stops" tray edge to edge). Fix: wider trays with a margin on both sides.
2. MUST, sol1-rest: the round "6" badge overlaps the bottom border of the "one digit repeats" tray. Fix: smaller and lower.
3. MUST, sol1-rest L3: "block length 13: 6" is not spoken and has no source. Fix: "digits per block: 1/13: 6 …" + "(long division)", and "block 09 (2 digits)", "block 142857 (6 digits)" to show what is counted.
4. MUST, sol2 L6: 75/900 comes from nowhere and is up too briefly. Fix: show × 75 on top and bottom, 75/9 = 8.333…, then 0.08333…; start earlier.
5. MUST, variant-answer L3: "60, 72" has no source and hides that each belongs to a different list. Fix: 3 × 20 = 60 ends the 3 row, 9 × 8 = 72 ends the 9 row.
6. MUST, variant-answer L6: the "5" is up only briefly. Fix: hold 0.8 → 1.6.
7. MUST, recap L3: 0.0555… is up about 1.3 s before the sign-off covers it. Fix: show it on "paper".
8. MUST, traps: the red card touches the caption. Fix: end the card at y 750.
9. NICE, traps: the strike is red on a red chip, so it only looks like broken letters. Fix: dark strike.
10. NICE, sol2: the strike runs through true equations (3 × 8 = 24, 9 × 4 = 36). Fix: strike only the number.
11. NICE, sol1-stop L3: the voice says "cross them out", nothing is crossed. Fix: a small strike on each tile in the grey tray.
12. NICE, sol1: tiles fly behind the equations and garble them; multiples of 3 light up in violet, the "longer block" colour. Fix: tiles on top, amber light.
13. NICE, question / variant: the phrases to be highlighted are thinner than the rest of the card until their cue. Fix: same weight.
14. NICE, sol2 L4: why n divides 9 × 10s has no example. Fix: add "like 1/6 = 15/90".
15. NICE, spacing: "9 ×10", "3× 7", "2= 6"; in `asked` "1/6 =" sits lower than "0.". Fix: KaTeX spacing, align.

## Fixed

1. Trays 580 wide, tiles 15 px inside the edge on both sides.
2. "6" badge smaller and lower, clear of the tray.
3. "digits per block: 1/13: 6 … (long division)"; the 09 and 142857 blocks now say 2 digits and 6 digits.
4. 1/12 = (1 × 75)/(12 × 75) = 75/900 = (75/9) ÷ 100 = 8.333… ÷ 100, then 0.08333…; starts on "works", stays into the next line.
5. 3 × 20 = 60 and 9 × 8 = 72 end their own rows, both struck on "past", with "past 50".
6. variant-answer hold 1.6: the 5 stays 3.5 s. Recap chapter now 4:58 in meta.json.
7. 0.0555… appears on "paper", about 2.2 s before the sign-off.
8. Red card ends at y 750.
9. Chip strikes are dark.
10. Only 24 and 36 are struck.
11. Tiles in the grey tray are crossed out.
12. Tiles fly on top of the equations; multiples of 3 light up amber.
13. Highlighted phrases keep the card's weight.
14. "like 1/6 = 15/90" added.
15. Spacing and the `asked` row aligned.

`verify.py` now also reads the coloured decimals out of Composition.tsx and checks them by long division, plus the unspoken numbers.
