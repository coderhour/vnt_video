# Review: 2026-12-24-one-cut-folded-corner
Solved blind: 3 (B); variant 5. verify.py recomputes both (flood fill and gluing). Every number, label, chip letter and equation on screen matches the narration and the question; no parent leftovers, no leaks.

1. MUST sol1-unfold L3: label "open the bottom fold" runs from the screen edge into the sheet. Fix: two lines (same for "open the left fold").
2. MUST sol1-unfold, sol2-open, variant-answer: the sheet's corner sits under the chapter pill and the loose triangles touch the caption. Fix: sheet at 94 %.
3. MUST sol1-layers: the back layers of the stack run behind the caption. Fix: smaller offset.
4. MUST asked: "open edge" touches the cut and the right side. Fix: lower and a little to the left.
5. NICE question: the card grows by a line ("there?") when phrases are highlighted. Fix: wider card.
6. NICE sol1-unfold L2: "2 bigger triangles" passes x 1880. Fix: 60 px, shifted.
7. NICE pause cards: rings and chips touch the caption, "Pause & try it!" passes x 1880, the "2" is at the screen edge. Fix: shift.
8. NICE variant: "6" isn't centered under its bracket. Fix: center it.
9. NICE sol1-rest L5: chip B vanishes for a moment as it turns green. Fix: never scale below 1.
10. NICE variant L1: "16" touches the chapter pill. Fix: 9 px lower.

## Fixed
1. Both "open the … fold" labels on two lines, clear of the sheet and the screen edge.
2. Open sheet drawn at 94 % in sol1-unfold, sol1-rest, sol2-open and variant-answer; the 12 labels moved with it.
3. Stack offset 8 px per layer.
4. "open edge" lower and further left.
5. Question card 960 px wide: stays at 8 lines.
6. "2 bigger triangles" 60 px, ends before x 1880.
7. Pause cards shifted: nothing touches the caption or passes the margins.
8. "6" centered under its bracket.
9. Chip B stays visible while it turns green.
10. "16" clear of the chapter pill.
