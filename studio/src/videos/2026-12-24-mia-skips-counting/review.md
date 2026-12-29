# Review: 2026-12-24-mia-skips-counting

Solved blind: 374 (D); variant 139. Every tile, bubble and stripe drawn as said or skipped was compared with a computed list (question, blocks 1–15 and 16–30, variant 1–14, traps, recap, thumb): all correct.

1. MUST, sol1-jump: each block bar is one green half, then one grey half, so "the last number she says" seems to sit mid-block. Fix: draw the real 15-number pattern in every bar.
2. MUST, sol2 Venn: "25" over "×15" reads as the product 25 × 15, and "×3" / "×5" don't read as "multiples of". Fix: labels "3s", "5s", "15s".
3. MUST, sol1-answer L1: the "÷ 3 ✗ / ÷ 5 ✗" chips float with no tile above them for about 50 frames. Fix: show them with the "?" tile.
4. MUST, traps: the strikes on B (15 frames before the line ends) and A flash by. Fix: strike the header chip as soon as the reason is said, the 372 tile too.
5. MUST, traps: the header chip touches the card border. Fix: move it up.
6. MUST, sol1-answer: the ÷ 3 / ÷ 5 chips touch each other. Fix: space them; ÷ 3 violet, as in the other scenes.
7. MUST, sol2 L4–L5: "number 200" touches the tile, sits off its centre and leans towards 375. Fix: centre it over the "?" tile with a gap.
8. NICE, variant and try2: a lone "7" / "says?" on its own line. Fix: smaller card text.
9. NICE, variant-answer: "139" fills the badge edge to edge. Fix: smaller digits for a 3-digit badge.
10. NICE, asked: the "4th → 7" chip is close to the caption; sol2: the Venn too. Fix: move up / shrink.
11. NICE, traps L0 and L4: "Mia never says it" and the three ✗ chips are on screen for about 1.5 s. Fix: show them a few words earlier.
12. NICE, verify.py: the hand-typed said lists in the scenes were not asserted. Fix: add asserts.

## Fixed
1. Every one of the 25 bars shows the real said/skipped pattern; block 25 is outlined and the chip sits near it.
2. Venn labels are "3s", "5s", "15s".
3. The ✗ chips appear with the "?" tile.
4. B is struck (chip and tile) once 3 × 124 is said; A's chip on "only", its tile on "and she skips".
5. Header chips moved up, clear of the card.
6. Chips spaced; ÷ 3 is violet.
7. "number 200" centred over its tile with a gap.
8. Variant card 56 px, pause card 48 px: no lone words.
9. Three-digit badge uses smaller digits.
10. Asked figure moved up, Venn smaller.
11. "Mia never says it" starts on "but", the ✗ chips on "answer".
12. verify.py asserts the three said lists and both skip rules in Composition.tsx.
