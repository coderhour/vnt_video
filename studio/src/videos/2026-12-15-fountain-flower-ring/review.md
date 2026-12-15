# Review: 2026-12-15-fountain-flower-ring (Opus, independent)

Verdict: **FIXES 0 MUST + 4 NICE**. Math right: I re-solved it blind and got 5544 (B); verify.py passes; the variant's 480 is right.

Checked and fine:
- **Ring rule.** "(k−1)^8 + (k−1) for eight beds" and "it holds for any even ring (n instead of 8)" are exactly true (the general form is (k−1)^n + (−1)^n (k−1)). "Counting rows, then fixing the ends" is a fair one-line source. Giving it as a rule to remember is acceptable at Level 5: the bank's own clue gives the rule, and the 2-kind test (L4–L5) checks it on screen.
- **Traps.** Every trap is true as spoken: 6564 = all 4 kinds not required; 6564 − 1032 = 5532; 3^8 = 6561; 4·3^7 = 8748 = rows.
- **Inclusion-exclusion.** The rings that miss 3 kinds are 0, and sol1-addback L4 says so.
- **No leaks.** 5532 and 5556 never show. The chips stay neutral until the reveal. The `=` and the empty answer box land on "gives…" / "is…". "= 12" lands on "twelve" and "0 rings" on "none". The 6-ring stays grey through try2.
- **Off-scale.** The sol2 bar is not to scale: the 4-kinds part is about 60% of the bar, about 3950, which is near no choice.
- **Asked scene after the checkbox change.** I checked it at full scale (frame 1700). All 4 boxes tick by the end of L2 and the ✓ is not clipped. The 8–1 ≠ mark and "touch!" are fine.
- **Packaging.** Intro 5.9 s; card and chips are up at 6 s; total 5:47. The title has 56 chars and shares no word with the thumb hook "No Twin Neighbors?". The thumb reads at phone size and shows no answer. Chapters are all ≥ 10 s and the description has "(Level 5 of 5)". The pinned comment is there. "Sabina" is unique in hooks.txt; the old "Sabine" row at line 120 is stale.
- **Near-twins.** round-table-hats and twin-cards-apart share only template phrases (pause line, "When would you pick this one?", "Now the traps. Choice D"). No copied scenes.

## Fixes
1. **NICE**: sol1-addback L4, one-kind ring. The red `≠` marks sit on pairs that are EQUAL, so a kid reads "these differ". Change the 8 `Neq` marks on the `RRRRRRRR` ring to a red `=` (same size 48, same positions), or drop them and keep only the red X.
2. **NICE**: the ledger rows `k = 4:\; 3^8 + 3` (sol1-four), `k = 3:\; 2^8+2` (sol1-miss) and the same rows in variant-answer. KaTeX renders the `:` as a relation with space on both sides, so it reads "k = 4 : 3^8", like a ratio 4 : 3. Use `k = 4 \;\Rightarrow\; 3^8 + 3`, or the text label `\text{4 kinds: }\,3^8 + 3`. Widths still fit before x ≈ 1880.
3. **NICE**: traps L4/L5, choice E card. `4 \times 3^7 = 8748` has no "where from". Add a 48 px grey label under it at (1160, 330) in card coordinates: "bed 1: 4 kinds · each next bed: 3". Show it from the "four times" word of L4. No narration change.
4. **NICE**: traps L1/L2. The "only 3 kinds!" / "2 kinds" pills sit on the card's bottom red border (y ≈ 785). Move the pill up 40 px (centre y ≈ 745) so it sits inside the card.

## Fixed
1. done: one-kind ring marks are now red "=" (same size/positions).
2. done: ledger rows use `k = 4 \;\Rightarrow\; ...` (sol1-four, sol1-miss, variant-answer).
3. done: grey label "bed 1: 4 kinds · each next bed: 3" under 4 x 3^7 = 8748, from "four".
4. done: traps L1/L2 pills moved up 40 px, inside the card.
