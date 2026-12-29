# Review: gift-cards-exactly-hundred
1. MUST sol2 L8: the red label "7 threes: too much" was up only 1.4 s (its row 2.5 s). Keep both until the 11.
2. MUST sol2 L2: "odd number of fives" was up about 1 s. Keep both rules until the first pick of L3.
3. MUST captions broke inside maths phrases ("4 / threes is 12", "1 or / 3 fives", "3 plus / 2 plus 2"). Non-breaking spaces.
4. NICE sol2 L4-L5, sol1-list L5, variant-answer L4-L5: 2-3 s with only the full line at the right while the voice says what is left. Show the sorted card's blocks and "N left", as sol1-list L3 does.
5. NICE short labels (under 2 s): "so threes: an even/odd number" (sol1-list L1, L3), "check every case" (traps L2), "sort by the fours" and "number of 3 -> even" (variant-answer L1-L2). Start earlier or end later.
Checked, no change: "Use one five. Fifteen is left." and "Use one three. Seventeen is left." sound natural and match the "left" column and the blocks (units of $5).

## Fixed
1. Row, label and full line stay until "eleven" (4.7 s for the label).
2. Rules stay until "zero" in L3; the full line is short until then.
3. Caption overrides with non-breaking spaces; timeline.json rebuilt, no line re-voiced.
4. New StartRow helper; frames at the step edges checked, no blink.
5. Cues moved; no narration change.
