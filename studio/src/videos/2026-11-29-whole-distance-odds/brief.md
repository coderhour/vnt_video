# Build brief: 2026-11-29-whole-distance-odds

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-488` (difficulty 5). Answer **9/25** (third
choice, index 2, "C"). Variant (4 by 4 array, 16 dots) answer **2/5**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin: `2026-10-30-dots-five-apart` (same 5×5 grid, pairs exactly 5 apart, 3-4-5 slants, dot-by-dot). Reuse its
grid/slant drawing ideas if handy, but this video is a probability question; don't copy its wording.

Bank prompt (verbatim on the question card): "The \(25\) dots shown form a square array, with neighboring dots \(1\) unit
apart. Two different dots are picked at random. What is the probability that the distance between them is a whole number?"
Choices (in this order, lettered A–E): \(\frac{1}{3}\), \(\frac{26}{75}\), \(\frac{9}{25}\), \(\frac{2}{5}\), \(\frac{1}{2}\).
Render fractions with `\dfrac`.

Hook pattern: **real question, odds-first** ("Twenty-five dots, two picked at random. What are the odds they land a whole
number apart?"). No size claim, no method named, no choice ruled out.

## Figure
The bank SVG is a plain 5×5 dot grid, evenly spaced. Redraw it (don't embed the SVG): dots r = 14, spacing 120 px.
Main position (left half): columns x = 220, 340, 460, 580, 700; rows y = 200, 320, 440, 560, 680. Dot colour `#333333`.
The grid must stay evenly spaced (its spacing is the problem's data). Nothing else is labelled before the pause: no
lengths, no "1 unit" ruler beyond one small bracket between two neighbours, no slant segments, no right triangles.
Off-scale check: not applicable (no length/sum/area is drawn that could be measured toward a fraction; verify.py docstring).
Right panel for equation rows: x 900–1860, rows ≥ 56 px KaTeX, one idea per row.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s**: the card + choice row come in on question L1
  ("Hi, I'm Vantee."), not when the choices are read on L5. On L5 just pulse each chip as it is said.
- Never show 9/25, 108, "108/300", a ✓ on choice C, or "8 slanted" before sol1-answer L3 (the chime line). "8 slanted
  pairs" first appears on sol1-slants L8; "108" on sol1-answer L1; "9/25" only on sol1-answer L3.
- Before the pause (intro, question, asked, try1): no slanted segments, no triangles, no 3-4-5, no "300", no "Pythagoras".
- Never show the variant's answer 2/5 (as the variant result), 48, or "no slants" before variant-answer. The variant and
  try2 cards show only the 4×4 grid and the question (no choice row: the main choice row contains 2/5 too, so hide it
  from the variant chapter on).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- No decimals anywhere. √2 is written as "√2".
- Answer reveals (sol1-answer L3, variant-answer L5): chime at the END of the line; each is its own short line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`. Straight pairs teal `#0cc281`, slanted
  whole pairs purple `#7b61ff`.

## TTS notes
- "root two" is spoken that way; caption shows √2. "three-four-fives" in the sign-off: if TTS reads it oddly, use
  "three, four, five triangles" and list it.
- "Choice" letters are never spoken. Fractions are spoken "one over three" etc.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 5×5 grid, big, center (spacing 140, centred at x 960, y 440). On "two picked at random", two dots light up
(e.g. (col 1,row 2) and (col 4,row 0), 0-indexed) with a faint dashed connector and a "?" over its middle (a dashed
connector is fine here: it's just "the distance", no length shown). Numbers: 25, 2.

### question, 5 lines
Grid slides to the main position (left half). Prompt card on the right with the choice row (A–E, `\dfrac`) under it, both in
on L1.
- L2: highlight "25 dots" / "square array"; the grid gets a soft row-by-row pulse. Numbers: 25, 5, 5.
- L3: a small bracket between two neighbouring dots in the top row labelled "1". Highlight "two different dots". Numbers: 1, 2.
- L4: highlight "whole number" in the prompt.
- L5: chips pulse in order: 1/3, 26/75, 9/25, 2/5, 1/2.

### asked, 1 line
Row "P = good pairs ÷ all pairs" and a pill "whole: 1, 2, 3, …". Numbers: 1, 2, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`; prompt card + choices + grid still visible, calm.

### sol1-all (chapter "Solution 1: sort the pairs"), 3 lines
Grid stays left; right panel rows.
- L1: one dot rings ("25 choices"), then a second ring on another dot ("24"). Numbers: 25, 24.
- L2: row `25 × 24 = 600`; then the two dots swap order with a small "same pair" ↔ tag. Numbers: 25, 24, 600.
- L3: row `600 ÷ 2 = 300 pairs` (keep it visible, small, top-right, for the rest of Solution 1). Numbers: 600, 2, 300.

### sol1-rows, 3 lines
- L1: top row highlighted teal; teal arcs show gaps 1, 2, 3, 4 from its first dot. Numbers: 2, 1, 4 (show the labels 1–4
  under the gaps; "from one to four" covers 2, 3).
- L2: row `5 × 4 ÷ 2 = 10` for the top row, then the other rows highlight one by one with a ×5 counter: `5 × 10 = 50`.
  Numbers: 5, 4, 2, 10, 50.
- L3: columns highlight the same way: `+ 50`, then `50 + 50 = 100 straight pairs` (teal). Numbers: 50, 100.

### sol1-slants, 8 lines (the aha)
- L1: one slanted pair (purple) with its right-triangle legs drawn along grid lines (across = dashed horizontal, down =
  dashed vertical). Use a 2 across, 1 down example here (no numbers labelled yet).
- L2: two labels "across: 1–4", "down: 1–4"; row of squares `1, 4, 9, 16`. Numbers: 1, 2, 3, 4, 9, 16.
- L3: row `distance² = across² + down²`, then the tag "must be a perfect square". No numbers.
- L4: row `1 + 1 = 2` with a red ✗ ("not a square"); then row `9 + 16 = 25` in green ✓ (motion beat). Numbers: 1, 2, 9, 16, 25.
- L5: on the grid: the triangle 3 across, 4 down from the top-left dot (legs labelled 3 and 4, hypotenuse labelled 5),
  then a ghost of 4 across, 3 down. Numbers: 3, 4, 5.
- L6: a purple dashed box 3 wide × 4 tall at the top-left (corners on dots); it slides ONE dot step right (ghost left
  behind), "×2" across; no vertical slide possible, tag "×1 down". Step dot to dot, no smooth tween. Numbers: 3, 4, 2, 1.
- L7: in each of the two boxes, draw both diagonals (purple), one at a time: counter "2 boxes × 2 = 4 pairs".
  Numbers: 2, 4.
- L8: the box turns sideways (4 wide × 3 tall), two spots, both diagonals → "+4"; row `4 + 4 = 8 slanted pairs`.
  Numbers: 4, 3, 8.

### sol1-answer, 3 lines
- L1: row `100 + 8 = 108 good pairs`, then `108 / 300` as `\dfrac{108}{300}`. Numbers: 100, 8, 108, 300.
- L2: the fraction gets `÷12` arrows on top and bottom. Numbers: 12.
- L3 (own line): `= \dfrac{9}{25}`, big, green; choice C turns green with ✓ (strong motion beat, chime at line end). Numbers: 9/25.

### sol2 (chapter "Solution 2: dot by dot"), 6 lines
Grid big in the left half; each dot will carry a small count badge.
- L1: stand on the centre dot: its 4 row and 4 column partners light teal. Numbers: 4, 4.
- L2: every dot gets an "8" badge (wave across the grid); row `25 × 8 = 200`. Numbers: 8, 25, 200.
- L3: top-left corner: its two slanted partners (3-4 and 4-3) light purple, badge "+2"; all 4 corners get "+2". Then the 8
  dots beside the corners (edge dots next to each corner) get "+1", each with its one purple partner flashed briefly.
  Numbers: 2, 8, 1.
- L4: row `4 × 2 + 8 × 1 = 16`, then `200 + 16 = 216`. Numbers: 4, 2, 8, 1, 16, 200, 216.
- L5: row `\dfrac{216}{600} = \dfrac{9}{25}` with a small "ordered: 25 × 24 = 600" note (the 25 × 24 was said in Solution 1;
  it's fine to show it small). Numbers: 216, 600, 9/25.
- L6: "When to use it" pill: "when pairs are easier to see from a single dot". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter + value (A 1/3, B 26/75, D 2/5, E 1/2); voiced card full opacity.
- L1–L2 (A, 1/3): `\dfrac{100}{300} = \dfrac{1}{3}` with the teal straight pairs; L2: the 8 purple 3-4-5 slants flash in
  with tag "whole too!". Numbers L1: 1/3, 100, 300. L2: 3, 4, 5.
- L3–L4 (B, 26/75): `\dfrac{104}{300} = \dfrac{26}{75}`; L4: one box with only one diagonal drawn, the second appears in
  green ("forgot me"); row `4 instead of 8`. Numbers L3: 26/75, 104, 300, 1. L4: 2, 4, 8.
- L5–L6 (D, 2/5): `\dfrac{120}{300} = \dfrac{2}{5}`; L6: the two long corner-to-corner diagonals drawn red, `2 × 10 = 20`,
  then a bracket between two diagonal neighbours labelled `√2` with "not whole". Numbers L5: 2/5, 120, 300, 2.
  L6: 2, 10, 20, √2.
- L7–L8 (E, 1/2): two equal boxes "whole | not whole" labelled "50–50?"; L8: the boxes resize to 108 vs 192 (bar of 300),
  with a tick at 150 labelled "half". Show `\dfrac{1}{2}` struck. Numbers L7: 1/2, 50–50 (said "fifty-fifty").
  L8: 2, 300, 150, 108. (The 192 bar label is unsaid: leave the "not whole" part unlabelled.)

### variant (chapter "Your turn: a four by four array"), 2 lines
New 4×4 grid (spacing 140, centred at x 600, y 460), question card on the right. No choice row.
- L1: grid draws in; small "1" bracket between neighbours. Numbers: 16, 4, 4, 1.
- L2: highlight "whole number". Numbers: 2.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Four by four: the answer"), 5 lines
- L1: row `16 × 15 ÷ 2 = 120 pairs`. Numbers: 16, 15, 2, 120.
- L2: rows highlighted teal: `4 × 3 ÷ 2 = 6`, `4 × 6 = 24`, columns `+ 24`. Numbers: 4, 3, 2, 6, 24.
- L3: label "gaps ≤ 3"; squares `1, 4, 9`; a quick check grid of sums with no ✓, then pill "no slants". Show only the
  rows `1 + 1`, `1 + 4`, `1 + 9`, `4 + 4`, `4 + 9`, `9 + 9` WITHOUT their totals (unsaid numbers), each with a red ✗.
  Numbers: 3, 1, 4, 9.
- L4: row `24 + 24 = 48`, `\dfrac{48}{120}`. Numbers: 48, 120.
- L5 (own line): `= \dfrac{2}{5}`, green badge, chime at line end. Numbers: 2/5.

### recap (chapter "Recap"), 3 lines
- L1: card: "Straight pairs: always whole. Slants: need a whole-number right triangle, like 3-4-5" with a tiny 3-4-5
  triangle. Numbers: 3, 4, 5.
- L2: card "Count both kinds ÷ all pairs". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Go hunting for 3-4-5s!" />`.
  Exact sign-off line: "Next time you see a dot grid, go hunting for three-four-fives!"

## Title / thumb pairs (picked: 2)
1. `25 Dots, Two Picks: a Whole Number Apart? | AMC 8 Probability` (61, too long) / "What Are the Odds?"
2. **`25 Dots, 2 Picks: a Whole Number Apart? | AMC 8 Probability`** (59) / **"What Are the Odds?"**
3. `Two Random Dots, a Whole Number Apart? | AMC 8 Probability` (58) / "Guess the Odds"
4. `Pick 2 of 25 Dots: Whole-Number Distance? | AMC 8 Probability` (61) / "Lucky Pair?"
5. `Is the Gap Between 2 Dots Whole? | AMC 8 Probability` (52) / "Odds on 25 Dots"
Pick 2 over 3: "25 Dots" is a number from the problem and reads as a concrete puzzle; it fits in 60.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"What Are the Odds?"**. Figure: the 5×5 grid big, two dots ringed (one teal, one
purple) with a dashed connector and a "?" — no triangle, no 3-4-5, no fraction, no choice row.

## meta.json
Written at `videos/2026-11-29-whole-distance-odds/meta.json` (builder adds chapters to the description, before the
"Sound effects" line if used).
