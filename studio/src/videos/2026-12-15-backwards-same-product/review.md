# Review: 2026-12-15-backwards-same-product (Opus, independent)

Verdict: FIXES 1 MUST + 6 NICE. Math is correct.

Math: re-solved blind. Expanding gives 99AC = 99BD, so AC = BD. Products by cell count for digits 1–9: 1 cell {1,25,49,64,81}, 3 cells {4,9,16,36},
4 cells {6,8,12,18,24}, the other 22 fill 2 cells, and 5+44+12+20 = 81. The sum of squares is 5+88+36+80 = 209.
Sol 2 also checks: 81 + 81 − 9 = 153 trivial pairs. A 4-cell product gives 16 − 4 − 4 = 8 surprises, a 3-cell square gives 9 − 3 − 3 + 1 = 4,
and 2-cell or 1-cell products give 0, so 5·8 + 4·4 = 56 and 153 + 56 = 209.
Variant (digits 1–6): 1 cell {1,9,16,25,36}, 3 cells {4}, 4 cells {6,12}, 10 two-cell products, so 5+9+32+40 = 86.
`verify.py` passes. Every trap story is true as spoken: 81×3 = 243, 209 − 3·16 = 161, 209 + 8 = 217.

No answer leak. 209 and 86 appear only on their reveal lines, the result boxes stay empty before them, and the ✓ goes on the 209 chip only at sol1-table L10.
At line end (rendered at 99.5 % of each line), every spoken number is on screen. The default 93 % stills come before the last word on many lines, so the
"missing" `6 × 1`, `81`, `8 × 2`, `5 × 16` and `+ AC` in those stills are a stills artifact, not a sync bug.
Captions are ≤ 2 lines and the stage stays above y ≈ 860. Chapters are each ≥ 10 s and the total is 6:08.
The title is 57 chars. The thumb hook "Backwards, Same Answer?" shares no word with the title, reads at phone size and leaks nothing.
The hook and the character name are unique in hooks.txt, and there is no near-twin copying. 2026-11-18-reversed-product is column multiplication;
none of the reverse/flip videos uses AC = BD.

## Fixes

1. **MUST: intro is 8.1 s (243 frames), the limit is 8 s.** The card and chips land at about 8.2–8.4 s.
   Cheapest fix: in narration.json, scene `intro`, set `"hold": 0.3` → `"hold": 0`. That saves 9 frames, so the intro runs about 7.8 s.
   If it is still over, re-voice the hook as 12 words:
   "Juniper typed twelve times sixty-three backwards: twenty-one times thirty-six. Same answer!"

2. **NICE: sol2 L3 Venn.** The two "81" labels sit inside the copies-only and swaps-only regions. That reads as 81 + 9 + 81 = 171, but each
   exclusive region really holds 72. Move the 81 labels out of the circles and next to the names: `Copies 81` at (950, 425) and `Swaps 81` at (1215, 425).
   Remove the 81 `Label`s at y = 560. Keep `9` in the overlap.

3. **NICE: sol2 L7 arcs.** `GridArc` (2,8)→(4,4) uses bend = 55 and (8,2)→(4,4) uses bend = −55. Together they draw one smooth curve from (2,8) to (8,2).
   A kid can read that as the mirror pair (2,8)↔(8,2), which is NOT a surprise. Flip the sign of one bend (e.g. 55 / 55, or −55 / −55) so the two arcs
   meet at the 16 cell at a visible angle. Re-check the end still of L7.

4. **NICE: sol1-table L7, "where from" for 44 / 12 / 20.** These come from 22×2, 4×3 and 5×4, but no visual shows it.
   Under each term of `5 + 44 + 12 + 20 = 81`, add small group-colour chips (≥ 48 px) for 5×1, 22×2, 4×3 and 5×4. They can share a row at y ≈ 470.
   Do the same for variant-answer L4: put the carry-over tags `5 × 1`, `1 × 9`, `2 × 16`, `10 × 4` beside the grid, which the brief allows.
   Today 32 and 40 appear unexplained.

5. **NICE: sol2 L1–L2 counts.** "9 times 9" for copies and "another 81" for swaps have no "where from".
   Under `Copies: 9 × 9 = 81`, add a muted 48 px label "AA: 9 ways · CC: 9 ways". Under `Swaps: 81`, add "pick AB freely: 81".

6. **NICE: times-table legibility.** The sol1-table and sol2 grid numbers are about 28–30 px (64 px cells). The traps grid (`GRIDT.cell = 46`) is
   smaller still, about 20 px. At phone size the cell numbers can't be read, but the colours can, and every spoken number is repeated ≥ 48 px in
   the side panel, so this is not blocking.
   If time allows: enlarge the traps mini-grid to `cell: 56` at x = 1180. It fits inside the red card, whose right edge is at x 1800.

7. **NICE: traps L5 (217).** "Eight too many" gives no story for how a kid would get 217. Optional re-voice:
   "Two hundred seventeen is what you'd get if you counted one four-cell product's eight surprises twice."
   Keep the "81 cells ✓" chip.

## Fixed
1. MUST intro: hold 0.3 -> 0, intro 234 frames (7.8 s); card + choices fade in from frame 234, so no re-voice, hooks.txt untouched: done.
2. Venn: "Copies 81" / "Swaps 81" beside the names, inner 81 labels removed: done.
3. L7 arcs: second bend flipped to 55, arcs now meet at 16 at an angle: done.
4. Sources: 5x1 / 22x2 / 4x3 / 5x4 chips in sol1-table L7; 5x1 / 1x9 / 2x16 / 10x4 tags in variant-answer L4 (86 badge moved down to y 700): done.
5. sol2 counts: "AA: 9 ways · CC: 9 ways" and "pick AB freely: 81": done.
6. Traps mini-grid cell 46 -> 56 at x 1180: done (grid headers 28-36 px left as is).
7. 217 story: traps L4 reworded (counted one four-cell product's 8 surprises twice) + new L5 "But our cells add to exactly 81, so nothing is counted twice."; verify.py comment updated, passes: done.
Voice: tts check all lines match, name_check ok, words.json rebuilt, chapters re-copied to meta.json. Duration 371.7 s (6:12).
