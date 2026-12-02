# Build brief: 2026-12-01-no-doubles-chains

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c4-058` (difficulty 5). Answer **93600** (choice D, index 3).
Variant (1 to 15) answer **5760**. `verify.py` brute-forces all 2^20 subsets (and 2^15 for the variant), checks every trap sum.
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every reworded line).
Turn `caption_digits` on (big spelled-out numbers). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on 1920x1080 (y down). Stage above y ~ 860. App-first: no full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "How many subsets of \(\{1,2,3,\ldots,20\}\), including the empty set, contain no two
numbers where one is exactly twice the other?" Choices: A 27648, B 46800, C 72000, D 93600, E 187200 (>= 48 px).

Hook pattern: **surprise** ("over a million subsets ... ten tiny puzzles"; 2^20 = 1,048,576, ten chains: both asserted). Paid off in chains L8.
Sign-off: `<SignOff text="See you at the next one!" />` on recap L4.
Title: "Subsets of 1 to 20 With No Doubles | AMC 10 Counting". Thumb hook: **"3 and 6? Banned!"** (no word shared with the title).
Related earlier videos (not duplicates): 2026-11-17-subsets-no-neighbors (Fibonacci row count), 2026-11-07-no-double-triple (max size, not a count).

## Global rules
- No "93600", no check on chip D, no green badge before multiply L6 (chime at END of L6). 72000 / 46800 / 187200 / 27648 appear only as chips until traps.
- The core figure ("chain board", reused in most scenes): number bubbles (circle r = 44, number 48 px) in rows, 150 px apart in x,
  neighbours joined by a short arrow. One legend at top-left of the board: "→ means ×2" (48 px). No per-link "×2" labels (no room).
  Rows (left x = 140, bubble centres x = 140, 290, 440, 590, 740):
  - row 1 y = 190: 1 → 2 → 4 → 8 → 16 (colour primary #0cc281)
  - row 2 y = 310: 3 → 6 → 12 (secondary #7b61ff)
  - row 3 y = 430: 5 → 10 → 20 (secondary #7b61ff)
  - row 4 y = 550: 7 → 14 (amber)
  - row 5 y = 670: 9 → 18 (amber)
  - row 6 y = 790: 11, 13, 15, 17, 19 as loners (grey outline), no arrows.
  Board spans x 96..784, y 146..834; the right panel (x 900..1860) holds counts and equations.
  These are rows of a chart, not a geometric figure, so nothing can mislead; just keep every row equal spacing.

## Scenes
**intro** (L1, <= 8 s): the 20 numbers 1..20 in a 4x5 grid on screen from frame 0; on "over a million subsets" a pill "2^20 = 1,048,576 subsets";
on "ten tiny puzzles" the grid numbers fly into the chain board (rows above). Pill "10 puzzles".
**question**: full question card + 5 chips by ~8 s (card enters on L1). Chain board stays small/faded or hidden here.
**asked** L2: two bubbles 3, 6 with red link + red X "banned"; 10, 20 same. L3: 3 and 12 with green check, label "12 = 4 × 3".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.
**chains** (board builds): L2 row 1 bubbles appear one by one (1,2,4,8,16) with "32 > 20" ghost bubble struck out after 16.
L3 rows 2 and 3. L4 rows 4 and 5. L5 row 6 loners (grey). L6 right panel: "12 = 3 × 2 × 2", "20 = 5 × 2 × 2", "18 = 9 × 2" (odd part
highlighted). L7 highlight one link, e.g. 6 → 12, with "a number and its double: side by side". L8 dashed boxes around each of the 10
chains, counter "10 puzzles".
**count**: right panel shows each chain's list. L1 rule pill "no two neighbours". L2 bubble 11: {} , {11} -> "2". L3 {}, {7}, {14} -> "3".
L4 {}, {3}, {6}, {12}, {3, 12} -> "5" (3 and 12 bubbles lit together, 6 dark). L5-L8 list for 1-2-4-8-16 by size, in 4 rows:
size 0: {} (1); size 1: five singles (5); size 2: {1,4} {1,8} {1,16} {2,8} {2,16} {4,16} (6) — light the two bubbles on the board as each
pair is read; size 3: {1,4,16} (1). L9 "1 + 5 + 6 + 1 = 13". Write the count next to each row of the board: 13, 5, 5, 3, 3, and "2" under each loner.
**multiply**: L1 "multiply" header. L2 board counts 13, 5, 5 pop. L3 3, 3, and 2×2×2×2×2 = 2^5 = 32 under the loners.
L4 "13 × 25 = 325" (show 5 × 5 = 25 above). L5 "325 × 9 = 2925" (3 × 3 = 9). L6 "2925 × 32 = 93600", chip D green, chime at END of L6.
**fib** (chapter Solution 2): a single row of bubbles (generic chain a1..a5 or 1,2,4,8,16). L2 last bubble (16) pulses with "in or out?".
L3 16 greyed out -> brace over first four "count without it". L4 16 lit, 8 red X, brace over first three "two shorter".
L5-L6 table "length: 1 2 3 4 5 / ways: 2 3 5 8 13", each new cell built from the two before (arrows + "2+3", "3+5", "5+8").
L7 "Fibonacci!" label; 13 matches the green 13 from the list. L8 small card "long chain? use the shortcut".
**traps** (red error #ef4343 cards, one per choice):
- A (L1-L3): "6 × 4 × 4 × 3 × 3 × 32 = 27648" (chain of k gives k + 1: nothing or one number). L3 show {1, 4} and {3, 12} with green checks: "allowed, but not counted".
- B (L4-L5): "13 × 25 × 9 × 16 = 46800 = 93600 ÷ 2", "2^4 not 2^5".
- C (L6-L7): "10 × 25 × 9 × 32 = 72000"; long chain "1 + 5 + 3 + 1 = 10": only {1,4} {2,8} {4,16} counted, {1,8} {1,16} {2,16} missed (shown faded red).
- E (L8): "13 × 25 × 9 × 64 = 187200 = 2 × 93600", "2^6 not 2^5".
**variant**: card "Subsets of {1, 2, ..., 15} with no number and its double". **try2**: pause card, `<Countdown seconds={5}>`.
**var-answer**: L1-L2 small board: 1→2→4→8, 3→6→12, 5→10, 7→14, loners 9, 11, 13, 15. L3 counts 8, 5, 3, 3, 2^4 = 16 (8 from the Fibonacci table).
L4 "8 × 5 = 40", "40 × 9 = 360". L5 "360 × 16 = 5760" green, chime at END of L5. No 5760 before L5.
**recap**: three rule cards (split into chains / count each like a row: Fibonacci / multiply); `SignOff` on L4.

## Thumb (`Thumb` on `ThumbFrame`, 1280x720)
Chip "AMC 10 Practice". Hook "3 and 6? Banned!" at 96 px ("Banned!" in red). Figure: the chain board, big (rows 1-3 at least:
1→2→4→8→16, 3→6→12, 5→10→20), with the 3→6 link red and a red X. No counts, no 93600, no choice row.
