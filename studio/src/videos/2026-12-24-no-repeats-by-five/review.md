# Review: 2026-12-24-no-repeats-by-five

Blind solve: ends in 0: 9 × 8 = 72, ends in 5: 8 × 8 = 64, total 136 (B) = bank. Variant 48 + 40 = 88.

1. MUST traps L5 (D 152): "forgot one rule for the middle digit" is false. The middle digit has two rules in case 2 (not 5, not the first digit); forgetting one gives 8 × 9 = 72 and 144, only forgetting both gives 8 × 10 and 152. HEAD's "forgot the middle digit's rule" meant all of it. Fix: "if the middle digit could be anything in the second case"; screen label "rule forgotten" → "anything", then "10 choices".
2. MUST sol2 L3-4, variant-answer L2-5: the tray kept the FIRST digit's bars (0 and 5; 0-3) while the middle digit is counted, so 105 or 410 looked impossible. Fix: clear them, bar only what the middle can't use.
3. MUST question: the "AMC 8-style" chip is cut by the question card and crowds the chapter pill. Fix: drop it (badge says it), card up.
4. MUST thumb: 235 touches its tile's edge, the ring on 22 runs over the red tile. Fix: smaller number, tighter ring.
5. MUST try1: no figure on the pause card. Fix: three empty slots (try2 too, it was half empty).
6. NICE sol1, middle digit: "8 choices" over 9 unbarred tiles. Fix: note "not the first digit" beside the tray.
7. NICE variant, try2: "Your turn!" chip squeezed between pill and card, and the pill already says it. Fix: drop it.
8. NICE recap: "Key idea" chip touches the text. Fix: text lower.
9. NICE "not 5" fills its slot edge to edge. Fix: smaller.
10. NICE equations unevenly spaced ("72 +64="). Fix: KaTeX operator spacing.
11. NICE question: choice row off centre; asked: slots tight under the choices. Fix: moved.

## Fixed
- 1: line reworded and re-voiced, labels "anything" → "10 choices"; verify.py asserts the wording and that one forgotten rule gives 72, not 80.
- 2: bars follow the digit being counted (sol2, variant-answer), with "not the two used digits" / "not the first digit".
- 3: chip dropped, card moved up.
- 4: 235 smaller, ring inside the tile.
- 5: three slots on try1 and try2.
- 6: note beside the tray in both sol1 scenes.
- 7: chip dropped in variant and try2.
- 8: text lowered.
- 9: 48 px.
- 10: operator spacing on every equation.
- 11: choice row centred, asked slots and tray lowered.
