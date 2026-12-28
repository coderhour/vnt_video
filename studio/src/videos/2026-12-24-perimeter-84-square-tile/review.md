# Review: 2026-12-24-perimeter-84-square-tile
verify.py passes: 6 (D), variant 12. Every number, chip and figure in the scenes matches. No parent leftovers, no leaks.
1. MUST traps, card E: "3, 6, 7, 9 share a factor" is false as written (those four numbers share only 1). Fix: "rows 3, 6, 7, 9: a bigger tile fits".
2. MUST asked, last line: "GCF(length, width) = 2" stays only 1.5 s before the pause card. Fix: hold 0.5 → 1.2.
3. MUST asked: the choices are missing (BUILD.md wants them there). Fix: pill and tile side by side, choice row under them.
4. NICE sol1-catch: "→ a bigger tile fits" vanished after 1.5 s, leaving the bare heading "x and y share a factor" above the opposite conclusion. Fix: one row that stays.
5. NICE sol2, "Pick this when" card: the last line nearly touches the border. Fix: taller card.
6. NICE recap: one rule line ended with a period, the others didn't. Fix: no period.
7. NICE sol1-list: the rule "a shared factor also divides the sum" is stated without a reason. Needs a new narration line.
8. Checked, no change: sol1-list box after "10 − 4 =" lines up and touches nothing, empty and filled.

## Fixed
1. Reworded.
2. Now on screen 2.2 s. Voice clips and word cues unchanged; chapter times updated in meta.json.
3. Choice row added.
4. One row, stays for the whole scene.
5. Card 262 px high.
6. Period removed.
7. Left: true as said, and not worth a narration change.
8. Nothing to fix.
