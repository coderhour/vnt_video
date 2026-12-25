# Builder brief: 2026-12-25-partners-add-to-221

Question `amc_practice_amc10_number_theory_template:c4-072` (AMC 10, level 4).
Prompt: What is the sum of all integers \(n\) with \(1\le n\le221\) such that \(n^2+1\) is divisible by \(221\)?
Choices A 21, B 68, C 221, D 442, E 663. Answer **442 = choice D** (winners 21, 47, 174, 200). Variant (1105 = 5·13·17, n from 1 to 1105) = **4420** (8 winners).
Core trick: if n works, so does 221 − n, so the sum is 221 × (number of pairs); 13 and 17 give 2 × 2 = 4 winners, 2 pairs.
59 lines. `verify.py` asserts every number below. The bank has no figure.
Hook pattern: **which is bigger / guess first**, as assigned (more or fewer than ten?). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

Nearest existing video: `2026-12-21-square-plus-one-1105` (the SMALLEST n for 1105, by climbing multiples and a sieve). This one asks for the SUM,
and the point is the partner n ↔ 221 − n and counting without finding. Not a duplicate. The seat grid here is new; keep it the star.

Title: "221 Numbers, One Test: Who Passes? | AMC 10 Number Theory" (57). Thumb hook: **"More than 10?"**
Pairs considered: this one; "Think the Sum Is 221? Nope! | AMC 10 Number Theory" + "Who's Missing?"; "Sum Every n: 221 Divides n²+1 | AMC 10 Number Theory" + "Find Them All?";
"n²+1 Divisible by 221: Add Them! | AMC 10 Number Theory" + "How Many Fit?"; "Every Winner Has a Partner | AMC 10 Number Theory" + "n and ... ?".
The winner beats "Think the Sum Is 221?" because it is a picture anyone can follow, and it doesn't rule out a choice before the video starts.

Line numbers are 0-based, as in `at(scene, i)`.

## Global rules
- Colours all video: 13 and its remainders = green `#0cc281`; 17 and its remainders = purple `#7b61ff`; a winner = gold/amber fill with dark text;
  traps = red `#ef4343`; correct = `#21c45d`. In the variant, 5 = blue.
- Text ≥ 48 px, except the plain (unlit) labels noted for the seat grid. Stage above y ≈ 860.
- "Partner" of n = 221 − n; "partner" of a remainder r = 13 − r (or 17 − r). Draw both with the same double arrow, so the idea looks the same.
- **Never before the line:**
  - 442 only as an unmarked choice until `s1-answer` L2. **21² + 1 happens to equal 442**: never show that check on screen anywhere. The script checks 47 instead.
  - No winner (21, 47, 174, 200) singled out before `s1-hunt` L4, and no count of winners (or pairs) before `s1-answer` L1.
  - 200 and 174 not before `s1-answer` L1. 21 and 68 are choices, so they appear unmarked in `question`.
  - Variant: 8 winners, 4 pairs and 4420 not before `variant-sol` L2, L4 and L5.
- Captions with symbols are overridden in `narration.json` (`captions`, key = line text). If TTS makes you reword a line, reword its key too.

## Scenes
**intro** (figure at frame 0): a gate at x ≈ 1300 with the sign `n² + 1 divisible by 221?`. From the left a line of number discs 1, 2, 3, …, 221 on y ≈ 560
(draw 1 to 6, then "…", then 221; none of these pass). L0: the line shuffles forward one step, gate stays shut. L1: two pills under the gate, "more than 10" / "fewer than 10", with a "?" each. No disc goes through.

**question**: the full prompt card from the first frame: "What is the sum of all integers n with 1 ≤ n ≤ 221 such that n² + 1 is divisible by 221?"
L0 highlights the range, then "n² + 1 is divisible by 221"; L1 highlights "sum of all". L2: choice row, each chip pulses as it is read, none stays lit. L3 name line.

**asked**: the gate again. L0: sign reads `n² + 1 = multiple of 221`. L1: tag "winners" above an empty shelf behind the gate, goal pill "sum of all winners = ?". Show no numbers on the shelf.

**try1**: calm pause card, question + choices visible, `<Countdown seconds={5}>`.

**s1-partner** (chapter): number line 0..221, x = 160..1760 (7.24 px per unit), y ≈ 260, middle tick at 110.5 as a dashed fold line (no label).
Equations below.
- L0: a disc "n" at an unlabelled spot, about 60 (x ≈ 594). L1: its mirror disc "221 − n" at 161 (x ≈ 1326), arc between them; then `(221 − n)² = 221² − 2·221·n + n²`.
- L2: braces under the first two parts, "multiples of 221", they fade to grey; `n²` glows. Then the row `(221 − n)² + 1 and n² + 1: same remainder`.
- L3: both discs turn gold; `n + (221 − n) = 221` on the arc. L4: disc 221 at the right end, `221² + 1 = 221·221 + 1`, "remainder 1", struck red.
  Then label the ends of the winners' range "1 … 220" so the partner is in range too.
- Use the letter n only. 60 and 161 are not winners, so never print them.

**s1-split**: L0: `221 = 13 × 17` (green, purple), "different primes". L1: two locks on the gate, a green "÷ 13" and a purple "÷ 17", both must open.
- L2: `n = 13q + r`. L3: `n² = 169q² + 26qr + r²`; `169q²` = `13·13q²` and `26qr` = `13·2qr` fade to grey with "multiples of 13"; `r²` glows. Pill "only r matters".

**s1-table**: two-row table, `r` over `r² + 1`, columns r = 0..8, 150 px wide, x from 330 to 1680, y ≈ 260 (r) and 380 (values).
- L0: header; columns 0 to 6 only. At the side `r ↔ 13 − r`. L1: values fill in time with the words: 1, 2, 5, 10, 17, 26, 37.
- L2: `26 = 2 × 13` lights green; below, "÷ 13 leaves **5** or **8**" (8 arrives by the partner arrow, `13 − 5`).
- L3: columns 7 and 8 slide in with 50 and 65 (tag `r ↔ 17 − r`, "test 0 to 8 for 17"). The green 26 dims.
- L4: 17 lights purple; "÷ 17 leaves **4** or **13**" (`17 − 4`). 65 = 5·13 is also a multiple of 13 (that is r = 8 again): if the green 5 / 8 row is still up, that agrees; don't mark it.
- Keep both result pills on screen into the next scene.

**s1-hunt**: result pills at the top. Number line of s1-partner small at the top right, with the lower half (up to 110) shaded.
- L0: the shading, `smaller number of each pair ≤ 110`. L1: empty list frame, tag "÷ 17 leaves 4 or 13".
- L2: the 13 numbers drop in as two rows. Row 1: 4, 13, 21, 30, 38, 47, 55. Row 2: 64, 72, 81, 89, 98, 106. Slots 220 px wide, x from 190; y ≈ 330 and 560. All the same colour.
- L3: under each, its remainder ÷ 13, green, 48 px: 4, 0, 8, 4, 12, 8, 3 / 12, 7, 3, 11, 7, 2. Reveal them left to right across the line, no highlight yet.
- L4: every number without a 5 or 8 below fades; 21 and 47 turn gold (both have 8). No 5 shows up in this list: that is right, the 5s are the partners.

**s1-answer**: gold discs 21 and 47 left, empty partner slots right.
- L0: `47² + 1 = 2209 + 1 = 2210 = 10 × 221` with a check. L1: slots fill: 21 ↔ **200**, 47 ↔ **174**; then the intro's pill "fewer than 10" gets a check, "4 winners".
- L2: `21 + 200 = 221`, `47 + 174 = 221`, then `2 × 221 = 442`; choice D goes green, Answer chime at line END. The strong motion beat.

**s2-seats** (chapter): the **seat grid**, used in the rest of the video. 17 columns × 13 rows, cells 48 px, left edge x = 200, top y = 150
(ends at x = 1016, y = 774). Column c centre x = 224 + 48c, row r centre y = 174 + 48r, row 0 at the TOP. Row label (÷ 13) left in green, column label (÷ 17) on top in purple.
Labels 0..12 and 0..16 at 26 px are only scale marks; any label the voice says pops to ≥ 48 px. Right panel x 1100..1860 for text.
- L0: the four winner discs of solution 1 turn into "?" discs; pill "How many?". L1: row labels, `row = remainder ÷ 13`. L2: column labels, `column = remainder ÷ 17`.
  L1–L2 example without voice: disc 1 sits at (row 1, col 1), 2 at (2, 2), 3 at (3, 3). 
- L3: `13 × 17 = 221 seats`; the count sweeps over the rows. L4: two discs "a" and "b" hover on one empty seat, for example (row 2, col 6); `b − a = multiple of 13 and of 17`.
- L5: `gap ≥ 221`, against `largest gap: 221 − 1 = 220`; one disc bounces off, red X on the shared seat.
- L6: seats fill along the diagonal walk: each next number goes one down, one right, and wraps to the other side (13 lands at row 0, col 13; 17 at row 4, col 0). Tint seats, no numbers in them (they'd be too small). End full, "one number per seat". Don't mark any winner.

**s2-cross**: same grid, all seats pale.
- L0: rows 5 and 8 light green (y = 414, 558), then columns 4 and 13 light purple (x = 416, 848), with their labels popping. L1: the four crossings turn gold and count 1, 2, 3, 4; right panel `2 × 2 = 4 winners`.
- L2: `n = 221 − n → 2n = 221` with "221 is odd ✗"; then two arcs join partners through the grid: (row 8, col 4) ↔ (row 5, col 13), which is 21 ↔ 200, and (row 8, col 13) ↔ (row 5, col 4), which is 47 ↔ 174.
  Partners sit on DIAGONALLY opposite crossings, never in the same row or column. Use two colours for the arcs, they cross. "2 pairs".
- L3: `2 × 221 = 442`, "same answer". L4: tip card "Only need the sum? Count the pairs."

**traps** (chapter): red cards, one per choice; the four winners as two pairs stay at the top.
- L0 A 21: "smallest winner only", the other three discs greyed. L1 B 68: `21 + 47 = 68`, partners 200 and 174 as dashed ghosts.
- L2 C 221: `21 + 200 = 221`, the other pair ghosted. L3 E 663: `3 × 221 = 663`, "3 pairs = 6 winners", beside "only 4".

**variant** (chapter): card "What is the sum of all integers n with 1 ≤ n ≤ 1105 such that n² + 1 is divisible by 1105?" L0 also shows `1105 = 5 × 13 × 17`. L1 highlights "sum" and "n² + 1". No hint about pairs.

**try2**: pause card, variant visible, `<Countdown seconds={5}>`.

**variant-sol**:
- L0: mini table for 5: r = 0, 1, 2 over 1, 2, 5; the 5 lights blue. L1: "÷ 5 leaves 2 or 3", `5 − 2 = 3`.
- L2: three columns of chips: 5: {2, 3}, 13: {5, 8}, 17: {4, 13}; `2 × 2 × 2 = 8`. L3: five small copies of the seat grid in a stack, tagged "÷ 5 leaves 0, 1, 2, 3, 4"; two of them (2 and 3) show their four crossings lit; `5 × 221 = 1105 seats`.
- L4: 8 discs link into 4 pairs, `n + (1105 − n) = 1105`. Leave the discs without numbers (the point: we never found them). L5: `4 × 1105 = 4420`, Answer chime at line END.

**recap** (chapter): L0 two pairs, `221 + 221`, "count the pairs, then multiply". L1 the green and purple bands crossing at four seats, `2 × 2`. L2 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook at 96 px on two lines: "More" / "than 10?" ("10?" in red). Figure, big, on the right: the closed gate with the sign `n² + 1 ÷ 221`
at 56 px or more and three number discs waiting (1, 2, 3). No winner discs, no seat grid with lit crossings (it gives the count away), no choices.

## Packaging
`videos/2026-12-25-partners-add-to-221/meta.json` is written, `"mp4": "pending"`. Replace the line `CHAPTERS` in the description with the lines from `tts.py`.
