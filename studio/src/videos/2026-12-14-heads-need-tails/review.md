# Review: 2026-12-14-heads-need-tails (Opus, independent)

Verdict: **FIXES 3 MUST + 4 NICE**. No math error.

Checked: re-solved blind (tilings of 5 by 1s and 2s = 8 → 8/32 = 1/4, C; variant tilings of 7 by 1s and 3s = 1+5+3 = 9 → 9/128);
verify.py passes; every trap story true as spoken (13 no-HH rows, 5 end in H; 16 end in T and HHTTT fails; 5 = count for 4 flips;
1+4+1 = 6 → 6/32 = 3/16). No answer leak: 8 / 8/32 / 1/4 / ✓C only on sol1-count L7–L8, ladder values only on their lines,
13/16/"5 end in H" only in traps, 9 / 128 / 9/128 only on VA L4–L6, chimes at line ends. Before the pause only TTTTT is marked.
Question card + A–E chips at 5.0 s, intro 5 s. Hook (Fenna, "without flipping a single head") unique in hooks.txt, true, no leak.
Title 57 chars, ends "| AMC 8 Probability"; thumb "Pass Fenna's Test?" shares no key word, reads at phone size, no answer.
Description has "(Level 5 of 5)", chapters match timeline (shortest 17.6 s), pinned_comment present, 4:52 total.
Near-twins (coin-no-two-heads, ht-th-switches, tails-never-lead): no copied scenes or wording; visuals (slot-filling blocks,
front-built ladder) are distinct.

## Fixes

1. **MUST: sol2 L2, example rows: H/T letters are ~34 px** (`Blk` P=84 → coin 58 px → letter 34 px). Move the examples off the
   ladder into the empty right stage (the template rows only appear from L3, so nothing clashes) at P=130 (letter 52 px):
   - "1 flip" example: `<Blk kind="T" x={700} y={150} P={130} …/>`
   - "2 flips" examples: `<Blk kind="T" x={700} y={370} P={130}/>`, `<Blk kind="T" x={830} y={370} P={130}/>`,
     `<Blk kind="HT" x={1060} y={370} P={130}/>`
   - keep the same start/end frames; add 48 px grey labels "1 flip" at (700, 90) and "2 flips" at (700, 300) so each example
     still reads as belonging to its ladder row.
2. **MUST: traps B (L8–L9), block rows: H/T letters are 40 px** (`BRow` P=100). Use P=120 (letter 48 px):
   L8 row `BRow kinds={['HT','HT','T']} x0={720} y={450} P={120}`; L9 rows y = 410, 540, 670 (inside the card's translateY(40):
   last row bottom = 830 < card bottom 840), P=120 (width 600 → ends x 1320); move "T first, middle, last" to x=1380, y=560.
3. **MUST: traps D (L2), the five no-HH rows: letters 46 px** (`CoinRow size={80}`). Use `size={84}` with the same positions and
   gap 12 (left column ends x 1188 < 1300; right column ends x 1768 < card edge 1860; pitch 100 ≥ 84 so rows don't touch).
4. NICE: question scene, shrunken TTTTT row at the top: letters 46 px. End the shrink at 84 px: `const size = 150 - 66 * k;`.
5. NICE: variant-answer L2, the HTT capsule races through its 5 spots in 1.6 s (12-frame steps starting on the first "five"),
   too fast to count along with, and the tally "→ 5 rows" lands before the ×5. Spread the steps over "single tails: five spots,
   five rows": `const stepA = [0, 18, 36, 54, 72].map((d) => w(1, 'single') + d);` (scene frames 284…356; ×5 lands on the
   second "five" at 355). Steps keeps `one` as its first start.
6. NICE: traps L4 (choice E): the kid never hears why 16 rows makes one over two. Line →
   "Sixteen of the thirty-two rows end in tails. But heads, heads, tails, tails, tails still breaks the rule."
   On screen "16 of 32 rows end in T" (16 on "sixteen", 32 on "thirty-two"); re-voice that line only and rerun `--check`.
7. NICE: captions mix words and digits on the same line: "One plus 4 plus 3 is 8", "One over 4! Choice C.",
   "glue the 2 together", "one plus 4 plus one". If the caption pass allows a per-line override, use "1 + 4 + 3 is 8 good rows…",
   "1 over 4! Choice C.", "glue the two together" (the last "two" is not a count).

## Fixed
1. done (sol2 L2 examples moved to right stage, P=130, labels added)
2. done (traps B rows P=120, label moved to x=1380)
3. done (traps D rows size 84)
4. done (question shrink ends at 84)
5. done (HTT capsule steps spread over "single tails: five spots")
6. done (L4 line re-voiced "Sixteen of the thirty-two rows…", on-screen "16 of 32 rows end in T"; tts check, words.json, chapters re-synced: 3:58)
7. skipped (no per-line caption override; caption_digits is global)
