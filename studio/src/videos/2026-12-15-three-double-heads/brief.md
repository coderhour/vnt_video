# Build brief: 2026-12-15-three-double-heads

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c4-110` (difficulty 5). Answer **187** (choice D,
index 3). Variant (8 flips, exactly 3 doubles) answer **39**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic, different problem): keep visuals different** from `2026-11-29-no-three-heads` (streak table +
tails-as-walls slots), `2026-11-18-heads-two-groups` (marking where groups start/end) and `2026-11-18-coin-no-two-heads`.
Here: a horizontal coin-tile strip with purple ARCS over each double, rounded BLOCK outlines, and gap carets.

**No figure / no to-scale concern.** Counting video: no lengths or areas, nothing used as a ruler.

Bank prompt (verbatim on the question card): "A coin is flipped \(10\) times and the results are written in order as a
string of H's and T's. How many of the \(2^{10}\) strings have exactly \(3\) places where an H is immediately followed by
another H? (In HHHT, there are \(2\) such places.)"
Choices A–E (in this order): 47, 84, 120, 187, 404.

Hook pattern: **surprise claim** ("Domenico claims just four heads can make three double heads. He's right."). It shows
how doubles overlap (the prompt's own HHHT example says the same), makes no size claim, rules out no choice, names no method.

## Global rules
- Never show 187, a ✓ on D, or the sum `7 + 60 + 100 + 20` before sol1-total. 187 first appears on sol1-total L2.
- Pre-pause scenes (intro, question, asked, try1) never show "heads − blocks", blocks, gaps, carets or any case list.
- Never show the variant's answer 39 or its case counts 5 / 24 / 10 before variant-answer; 39 first on variant-answer L5.
  The variant and try2 cards show only the variant question (no choices).
- Full question card AND the A–E choice row on screen by ~8 s (question L2–L4; the intro is one short line).
- Shown == said: the numbers listed per line are the new numbers on that line. Every spoken result stays on screen ≥ 2 s.
- Never a chained false equation: `4 × 15 = 60` and `\dfrac{6 × 5}{2} = 15` are separate rows. Use `\dfrac`, never `\tfrac`.
- Math/labels ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880.
- Answer reveals (sol1-total L2, variant-answer L5): chime at the END of the line.
- Trap cards use `#ef4343`; the correct count uses `#21c45d`.

## Shared visual: the coin strip
A row of square tiles (~110 px, 14 px gap) with a big letter: **H** tiles = primary `#0cc281` fill, white letter;
**T** tiles = light grey fill `#e5e7eb`, dark letter. A **double** = a purple `#7b61ff` arc drawn above the gap between two
adjacent H tiles (arcs of a run overlap-chain, e.g. HHHH shows 3 arcs). A **block** = a rounded purple outline around a
run of H tiles. **Gaps** = small amber carets `^` under the strip, between tails and at both ends.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: strip of 4 H tiles, big, center. On "three double heads" the 3 arcs pop in one by one with a small ×3 counter.
"He's right" → a green ✓ next to the counter. A small name tag "Domenico" with a speech bubble "4 heads → 3 doubles".
Numbers: 4, 3.

### question, 4 lines
Strip shrinks to the top (y ≈ 150). Full prompt card appears on L1 ("Hi, I'm Vantee.") so it's up by ~5 s.
- L2: highlight "flipped 10 times … in order". Numbers: 10.
- L3: highlight "exactly 3 places where an H is immediately followed by another H". Numbers: 3.
- L4: A–E choice chips slide in, one per value as said: 47, 84, 120, 187, 404.

### asked, 2 lines
- L1: strip `H H H T`, 2 arcs, label "double" on the first arc, counter "2 doubles". Numbers: 2.
- L2: strip `H H H H` with 3 overlapping arcs, "3 doubles"; then a goal pill "exactly 3 doubles". Numbers: 4, 3.

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-rule (chapter "Solution 1: count the blocks"), 3 lines
- L1: 10-tile strip `T H H H T T H H T H` (3 doubles; checked in verify.py). Block outlines appear around HHH, HH, H.
  No numbers.
- L2: a separate 5-H strip, 4 arcs, row "5 heads → 4 doubles". Numbers: 5, 4.
- L3: rule card `doubles = heads − blocks` (stays on screen, top-right, for all of Solution 1), then `heads − blocks = 3`.
  Numbers: 3. Don't put "6 − 3" on screen (not said).

### sol1-cases, 2 lines
A table, columns "heads" / "blocks":
- L1: rows 4/1, 5/2, 6/3, 7/4, one per spoken pair. Numbers: 4, 1, 5, 2, 6, 3, 7.
- L2: red row 8/5 with a note "5 blocks need 4 tails · only 2 tails" and strike the ROW (not an equation). Numbers: 8, 5, 4, 2.

### sol1-jobs, 2 lines
- L1: "Job 1" chip: 5 H tiles, a dashed cut line drops into one of the spots between heads (HH | HHH). No numbers.
- L2: "Job 2" chip: a row of T tiles with carets in every gap (ends too); two H blocks drop into two different carets.
  Note "one block per gap". No numbers spoken → no number labels.

### sol1-four, 1 line
4-H block + 6 T tiles with 7 carets. Slide the block caret to caret (faint ghosts, ×n counter → ×7, never pop all in).
Row "7 gaps → 7 strings". Numbers: 4, 1, 6, 7.

### sol1-five, 2 lines
- L1: 5 H tiles, 4 cut spots marked; the 4 splits (H|HHHH, HH|HHH, HHH|HH, HHHH|H) step in as small chips. Row "4 splits".
  Numbers: 5, 2, 4.
- L2: 5 T tiles, 6 carets. Rows `\dfrac{6 × 5}{2} = 15` then `4 × 15 = 60`. Numbers: 5, 6, 2, 15, 60 (4 is from L1).

### sol1-six, 2 lines
- L1: 6 H tiles, 5 cut spots; row `\dfrac{5 × 4}{2} = 10` "splits". Numbers: 6, 3, 5, 4, 2, 10.
- L2: 4 T tiles, 5 carets; 3 carets lit, 2 greyed "left out"; row "10 ways"; then `10 × 10 = 100`. Numbers: 4, 5, 3, 2, 10, 100.

### sol1-seven, 2 lines
- L1: 7 H tiles, 6 cut spots; row `\dfrac{6 × 5 × 4}{6} = 20`. Numbers: 7, 4, 3, 6, 5, 20.
- L2: 3 T tiles, 4 carets, all 4 filled by blocks; row "20 strings". Numbers: 3, 4, 20.

### sol1-total, 2 lines
- L1: case table now has a "strings" column: 7, 60, 100, 20; row `7 + 60 + 100 + 20`. Numbers: 7, 60, 100, 20.
- L2: `= 187` big, D chip turns green ✓ (strong motion beat; chime at line end). Numbers: 187.

### sol2 (chapter "Solution 2: squash the doubles"), 3 lines
- L1: strip `T H H H T T H H T H` with arcs; the second head of each double (flips 3, 4 and 8) tinted amber "extra".
- L2: the 3 amber tiles lift out; the strip closes up to 7 tiles `T H T T H T H`. Counter "10 → 7". Numbers: 3, 10, 7.
- L3: the 7-tile strip (no arcs: "no two heads touch"), the 3 amber tiles hover above, then hop back right after lone
  heads to rebuild. Numbers: 3.

### sol2-count, 5 lines
A table "lone heads | places | shares | strings" filled line by line.
- L1: row 1 | 7 | 1 | 7 (slide one H through 7 spots ×7). Numbers: 7, 3 (extras), 7.
- L2: two H tiles with 3 amber extras split as chips `3 + 0`, `2 + 1`, `1 + 2`, `0 + 3` → "4 ways". Numbers: 2, 3, 0, 1, 4.
- L3: rows 2 | 15 | 4 | 60, then 3 | 10 | 10 | 100. Numbers: 15, 60, 3, 10, 100.
- L4: strip `H T H T H T H` (the only way), row 4 | 1 | 20 | 20; tag "same total!" beside the strings column (no 187 row:
  not said here; the column 7, 60, 100, 20 visibly matches Solution 1's). Numbers: 4, 7, 1, 20.
- L5: "When to use it" pill: "A pattern overlaps itself → squash the overlap, count, grow it back." No numbers.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by the choice letter + value; the voiced card full opacity, others dimmed.
- L1 (B, 84): 10 tiles with 9 neighbor-place markers between them; 3 markers picked → "3 of 9 places → 84". Numbers: 84, 3, 9.
- L2: two mini examples: places 1, 2, 3 picked → `H H H H` then 6 "?" tiles, tag "many ways"; places 1, 2, 4 picked →
  flips 1–5 all H, the forced extra arc at place 3 flashes red, tag "impossible" (verify.py checks both). No numbers spoken
  except via the place markers (keep place numbers off; mark them by highlight only).
- L3 (E, 404): row "at least 3 doubles → 404"; chips "3", "4", "5", … with 4+ in red. Numbers: 404, 3, 4.
- L4: row "exactly 4 doubles: 116 strings". Numbers: 4, 116.
- L5 (C, 120): "3 of 10 flips → 120". Numbers: 120, 3, 10.
- L6: 10 tiles; the last tile has no arrow to a next flip (grey X); 9 neighbor places highlighted; "rest still needs
  counting". Numbers: 9.
- L7 (A, 47): row `47 < 60` with tag "five-heads case alone". Numbers: 47, 5, 60.

### variant (chapter "Your turn: eight flips"), 1 line
8 blank "?" tiles, card "8 flips · exactly 3 doubles · how many strings?". Numbers: 8, 3.

### try2 (pause, hold 5)
PauseCard over the variant card, `<Countdown seconds={5}>`.

### variant-answer (chapter "Eight flips: the answer"), 5 lines
Same case-table style as Solution 1.
- L1: rule chip `heads − blocks = 3`; row 4 heads | 1 block | 4 tails, 5 gaps | 5. Numbers: 3, 4, 1, 5.
- L2: row 5 | 2 | 4 splits × `\dfrac{4 × 3}{2}` = 6 → row `4 × 6 = 24` (separate rows). Numbers: 5, 2, 4, 3, 6, 24.
- L3: row 6 | 3 | 10 splits, 2 tails, 3 gaps → 10. Numbers: 6, 3, 10, 2.
- L4: red row 7 | 4 | "needs 3 tails · only 1"; then `5 + 24 + 10`. Numbers: 7, 4, 3, 5, 24, 10.
- L5: `= 39`, green badge "39 strings" (chime at line end). Numbers: 39.

### recap (chapter "Recap"), 2 lines
- L1: card "Overlapping pattern? Count blocks: doubles = heads − blocks" with the 5-H strip and 4 arcs. No new numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep flipping!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip **"AMC 10 Practice"**. Hook at 96 px: **"Spot Every HH"** (shares no word with the title). Figure: the coin strip
`T H H H T T H H T H` big with the purple arcs over its doubles and a "?" count badge. Never 187, no choice row, no blocks rule.

## Title + thumb pairs
1. `Exactly 3 Double Heads in 10 Coin Flips? | AMC 10 Counting` (58) / "Spot Every HH"  ← picked
2. `Four Heads, Three Doubles?! | AMC 10 Counting` (45) / "Count the HH"
3. `Exactly Three HH in Ten Flips: How Many? | AMC 10 Counting` (58) / "Overlaps Count!"
4. `When Heads Overlap: 10 Coin Flips | AMC 10 Counting` (51) / "HHHH = 3 Pairs?"
5. `Ten Flips, Three HH Spots | AMC 10 Counting` (43) / "Hidden Doubles"
Picked 1 over 2: it carries the search words ("coin flips", "double heads", "10") a parent types; 2 reads well but has no
"coin" for search. Query test: "AMC 10 coin flip counting", "exactly 3 HH in 10 coin flips", "consecutive heads counting
problem" → coin flips / AMC 10 Counting in title, HH + consecutive heads in description lines 1 and 3.
