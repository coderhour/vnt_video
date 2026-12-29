# Review: 2026-12-24-jamming-printer-pair
Maths: verify.py passes; every drawn minute counted by hand against the voice. A stops at 4, 8, 12, 16, 20. Totals 170 a round, 680 at 16, 730 / 780 / 830 at 17 / 18 / 19, 850 at 20. Variant: 110 a round, 440 at 12, 490 at 13. All agree.

1. **MUST** sol1-count:3: words.json puts "780" at frame 97, the audio says it at 68 (waveform + re-transcribed clip): label and bar are 1 s late. Fix: fixed offset 68.
2. **MUST** variant-answer:1: "110" is cued at 159, said at 133; the result is up for only 1.2 s. Fix: fixed offset 133.
3. **MUST** traps:1 (B): strike and red cells land at "time", before "never jams" is said; cued on "never" they would be up 1.2 s. Fix: end the scene after trap B (new scene `traps-cd`, hard cut, no new voice), cue on "never".
4. **MUST** sol2:5: "20 minutes" chip up 1 s. Fix: start at "alone".
5. **MUST** sol1-count:4: "so A jams again" up 0.9 s. Fix: keep it until "twenty" in the next line.
6. **MUST** sol2:0 "Repair: fix the jams" up 1 s; recap:1 "Look for the round!" up 1.6 s. Fix: start at "too" and at "stops".
7. **MUST** sol1-cycle:0: two "90 pages" blocks of different widths (750 and 510), though both are 3 minutes. Fix: 215 px a minute, so both fit in full.
8. **NICE** sol1-cycle:0-3 (and variant-answer:0): empty lower third. Fix: rows a bit larger and lower, goal line "How many pages in every round?" until the sum replaces it.
9. **NICE** sol2:1-2: empty lower third. Fix: page bar: full in the guess, loses 30 at each red minute (730 left), refills to 780, 830, 850.
10. **NICE** traps C: "17 + 1 = 18" is complete before "just one jam" is said, and brief.md doesn't mention it. Fix: "+ 1" with the stop cell, "= 18" at "one"; brief updated.
11. **NICE** sol1-count: the 4-minute "170" blocks sit right above 1-minute cells of the same width. Left: the "minute 17 18 19" row labels the cells.

## Fixed
1. "780" at line start + 68 (noted in brief.md).
2. "110" at line start + 133; up 2 s.
3. Split into `traps` + `traps-cd`; strike, red cells and the correction start on "never" and stay 2.1 s. Voice unchanged; chapters in meta.json moved 1 s.
4. Chip starts at "alone" (2.5 s), moved beside the second row.
5. "so A jams again" stays until "twenty" (2.3 s); 850 - 830 = 20 follows.
6. Both labels start earlier and stay over 2 s.
7. 215 px a minute; both "90 pages" blocks are 645 px.
8. Rows larger and lower, goal line added (both rounds scenes).
9. Page bar added; its label turns to "Pages really done:" at the first red minute, so it is never wrong.
10. "17 + 1 = 18" builds with the voice; brief.md describes it. verify.py checks the new scene and the 730 on the bar.
11. Left as is (labelled "minute 17 18 19").
