# Review: 2026-12-24-leg-24-triangles
Blind answer 7 (D), variant 4: agree with the script, the bank and every number on screen. verify.py recomputes by brute force. No parent leftovers found.

1. MUST leg-parity L3–6: the red ✗ after 36.5 touches the card's border. Fix: smaller formula.
2. MUST leg-parity L4–6: "576 is even" sits on top of the 2u / 2v row; "576 ⇒" is glued together. Fix: spread the rows.
3. MUST traps L2: "b = 143" touches its bar and the last row sits on the card's border. Fix: wider label column, bars higher.
4. MUST try1: the triangle's top touches the choice chips. Fix: smaller triangle.
5. MUST question: the last choice chip is fully in at frame 247 (limit 240). Fix: faster stagger.
6. NICE traps L2, L3: the card is empty for half the line. Fix: bars start on the spoken "four" / "three".
7. NICE answer L1: single "]" brackets look like a typo. Fix: a ✓ per counted pair.
8. NICE leg-list: u and v heads sit on the line; the 12 · 12 row is off its columns. Fix: move both.
9. NICE asked: the leg glow touches the "24" label. Fix: thinner glow.

## Fixed
1. Formula 58 px, ✗ clear of the border.
2. Rows re-spaced, arrow moved right.
3. Label column 210 px, bars start at y 425.
4. Triangle scaled to 0.62.
5. Chips start at 0, 2, 4, 6, 8: all in by frame 239 (checked on a still).
6. Bars start on "four" / "three".
7. Brackets replaced by ✓.
8. Heads raised, 12 · 12 aligned.
9. Glow 26 px.
Stills (`--lines` and `--at 0.5`) re-read after the last change; verify.py and meta.json pass. No narration change. 5:10.
