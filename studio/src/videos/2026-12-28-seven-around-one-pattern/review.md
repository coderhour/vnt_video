# Review: 2026-12-28-seven-around-one-pattern

Own answer before opening the scenes: residues {3,6}, {1,4,7}, {2,5}; pin 3, 2 x 3! x 2! = 24 = B. Variant (1 to 6): 2 x 2 x 2 = 8. verify.py passes. Trap products 48, 72, 144, 12, the swap, the six orders and the mirror ring all check out.

1. MUST: traps, line 1: "already counted" runs out of its 420 px card. Fix: 490 px card.
2. MUST: pin, all lines: the pin head overlaps the chapter pill. Fix: tilt the pin flat to the right.
3. MUST: pin, lines 2-5: the four step cards touch and overlap. Fix: fixed 84 px height, 98 px pitch.
4. NICE: pin, lines 1-3: "2 = ?" and "2 x 6 = ?" read as finished equations. Fix: "= ?" appears with the last factor.
5. NICE: fill, traps C, variant: "6x2x2= 24" has no spaces around the signs. Fix: KaTeX `{}` before each piece.
6. NICE: runs, lines 1-3: right half empty. Fix: card "1 run = 1 color" on "so each".
7. NICE: try1: no figure on the pause card. Fix: small empty ring, choices in two rows.
8. NICE: recap, line 0: empty below the steps. Fix: colored ring on "color pattern", digits on "fill in".
9. NICE: question, line 3: caption "NO 2 neighbors". Fix: caption override "NO two neighbors".

## Fixed

1. Card 490 px wide, text centered inside.
2. Pin at 88 degrees in pin and recap, clear of the pill.
3. Cards at y 484 / 582 / 680 / 778, no contact.
4. "= ?" now fades in with the last x 2.
5. Spacing fixed in all three scenes; the fill equation moved left to clear the check mark.
6. Card added.
7. Ring added, countdown 15 px higher.
8. Ring shows during line 0.
9. Caption changed; no audio or timing changed.
