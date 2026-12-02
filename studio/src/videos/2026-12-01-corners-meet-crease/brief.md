# Build brief: 2026-12-01-corners-meet-crease

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-770` (difficulty 5, app-first: `"mp4": "pending"`).
Answer **15** (third choice, index 2). Variant (48 × 36 poster, opposite corners meet) answer **45**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin:** `2026-11-17-fold-rectangle-a-to-c` is the same problem at double size (32 × 24 → 30). This video
deliberately uses DIFFERENT routes (a 3-4-5 staircase turned a quarter turn; a diamond's area two ways), different corner
names (P, Q, R, S, M — not A/C/E/F) and a different variant. Don't borrow that video's visuals or wording.

Bank prompt (verbatim on the question card): "A rectangular sheet of paper is \(16\) inches by \(12\) inches. It is folded
once so that two opposite corners land on each other. How long is the fold line, in inches?"
Choices (in this order): 10, 12, 15, 16, 20. Narration names choices by value; chips keep their letters,
highlight them by value.

Hook pattern: **real-world setup** (one line of story, a person, then the question). No size claim, no choice ruled out,
no method named.

## Timing rule (hard)
The full question card AND the choice row are both on screen from question L1 ("Hi, I'm Vantee.", ≈ 5 s), i.e. by ~8 s.
Do not slide the choices in on L4; on L4 just pulse each chip as its value is said.

## Global rules
- Never show 15, a ✓ on the 15 chip, "3 × 5", or the crease's length before sol1-answer L3.
- **No crease drawn before the pause** (intro, question, asked, try1): only the sheet, the two corner dots and a curved
  dashed "fold" arrow from P to Q. The pre-pause sheet is drawn **OFF-scale at 820 × 400 px** (labels 16 and 12). verify.py
  checks it: a constructed crease measured against the 16 label reads ≈ 8.7 (nearest 10), against the 12 label ≈ 13.4
  (nearest 12) — neither lands nearest 15. From sol1-mirror on, switch to the TO-SCALE grid figure below (4 : 3).
- Never show 12.5 / "x = 12.5" before sol2-x L4, 150 before sol2-area L1, and never 7.5, 3.5 or "9 across" anywhere
  (never said).
- Variant: never show 45, "9 steps" or "× 5" before variant-answer L2/L3/L4 as listed; the variant and try2 cards show
  only the question (no choices), with the poster drawn OFF-scale at 800 × 380 px, no crease.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions only as `\dfrac` (none needed).
  Never chain equations (`256 + 144 = 400` and `√400 = 20` are separate rows).
- Answer reveals (sol1-answer L3, sol2-area L4, variant-answer L4): chime at the END of the line; the reveal number
  is its own line, so it may pop big on that line only.
- Traps in error red `#ef4343`; correct crease / answer in success `#21c45d`; the crease line itself in primary
  `#0cc281` (dashed until it is found), the diagonal PQ in secondary `#7b61ff`.

## Figures
**Pre-pause sheet (off-scale):** rectangle top-left (200, 300), 820 × 400 → P = (200, 700) bottom-left,
Q = (1020, 300) top-right. Label "16 in" under the bottom edge, "12 in" right of the right edge. P and Q as dots (P, Q
letters only from asked L1). Curved dashed arrow P → Q (bowing up-left).

**Main figure (to scale, 42 px per inch, light grid of 1-inch squares, thicker every 4 in):**
P = (150, 830), bottom-right B = (822, 830), Q = (822, 326), top-left = (150, 326). Labels 16 (bottom), 12 (right).
- Diagonal PQ, middle M = (486, 578).
- Diagonal staircase (4 steps, each 4 in across = 168 px, 3 in up = 126 px): corners (150,830)→(318,830)→(318,704)→
  (486,704)→(486,578)=M→(654,578)→(654,452)→(822,452)→(822,326)=Q. Each step = a small right triangle with its
  hypotenuse on PQ.
- Crease R = (675, 830) on the bottom edge, S = (297, 326) on the top edge (R is 12.5 in from P, S 3.5 in from the left;
  don't label these). Crease steps (3 steps, each 3 in = 126 px LEFT, 4 in = 168 px UP): R(675,830)→(549,830)→(549,662)→
  (423,662)→(423,494)→(297,494)→(297,326)=S. Crease ⟂ PQ (check: (−3,4)·(4,3) = 0); no accidental other right angles.
- Right panel for equations: x 960–1880.

**Variant poster:** pre-pause off-scale 800 × 380 (labels 48 in, 36 in). Post-pause to scale at 14 px/in = 672 × 504,
same frame position as the main figure; steps of 4 in × 3 in = 56 × 42 px (12 along the diagonal); crease steps 42 px
left, 56 px up (9 of them).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the pre-pause sheet, big, center-left; two pulsing corner dots, the curved dashed fold arrow draws itself; a small
"crease = ?" chip. Numbers: none spoken → show only the side labels 16 / 12 faintly (they're part of the figure).

### question, 4 lines
L1: sheet slides left/scales (keep it off-scale), the prompt card + choice row (10, 12, 15, 16, 20) appear together on the
right. L2: highlight "16 inches by 12 inches" (numbers 16, 12). L3: highlight "two opposite corners land on each other" and
"How long is the fold line"; the fold arrow replays. L4: pulse each chip as said: 10, 12, 15, 16, 20.

### asked, 1 line
Letters P (bottom-left) and Q (top-right) appear at the dots; a goal row "Fold: P lands on Q. Find the crease, edge to
edge." No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choices still visible, calm.

### sol1-mirror (chapter "Solution 1: the staircase"), 4 lines
Switch to the to-scale main figure (grid fades in).
- L1: P and Q glow; a faint dashed mirror line (the crease, no ends marked, no length) appears with a "mirror" tag; a
  ghost P flips across it onto Q. No numbers.
- L2: diagonal PQ draws in purple; M marked at its middle with equal-tick marks on PM and MQ; a right-angle square at M
  where the dashed crease crosses. No numbers.
- L3: the diagonal staircase draws step by step (4 steps); row "16 across, 12 up"; then "4 steps of 4 across, 3 up"
  with "4" and "3" on the first step's legs. Numbers: 16, 12, 4, 4, 3.
- L4: highlight the first step triangle; labels 3, 4, 5 on its sides (5 on the hypotenuse). Numbers: 3, 4, 5.

### sol1-turn, 4 lines
- L1: a copy of one step triangle (4 across, 3 up) lifts off and rotates 90° about its corner (strong motion beat: the
  "aha"); its labels swap to "3 across, 4 up". Numbers: 4, 3, 3, 4.
- L2: the turned step snaps onto the dashed crease at R (first crease step); row "crease: up 4 for every 3 across".
  Numbers: 4, 3.
- L3: from M, the upper half of the crease highlights up to the top edge; brace "6 up" (M to top edge) and "4.5 across".
  Numbers: 6, 4.5.
- L4: braces from M to the left and right edges labelled "8" each; tick "ends on the top and bottom edges"; R and S dots
  appear (unlabelled until sol2). Numbers: 8.

### sol1-answer, 4 lines
- L1: brace the full height "12"; the three crease steps draw from R to S, each "4 up" label. Numbers: 12, 3, 4.
- L2: "5" on each crease step's slanted side; row "3 steps × 5" (no result yet). Numbers: 3, 5.
- L3: row result "= 15 in"; the crease turns solid green; the 15 chip turns green with ✓ (strong beat). Chime at line end.
  Numbers: 15.
- L4: "When to use it" pill: "Sides make a neat staircase (like 4 across, 3 up)". Numbers: 4, 3.

### sol2-diamond (chapter "Solution 2: the diamond"), 4 lines
Main figure, crease shown (it's known now), staircase removed.
- L1: label R (bottom edge) and S (top edge). No numbers.
- L2: segments PR and RQ highlight with equal ticks; "x" label on both. No numbers.
- L3: PS and SQ highlight with double ticks; then a ghost of the sheet rotates 180° about M: P↔Q, R↔S (short motion).
- L4: all four sides PR, RQ, QS, SP get the same tick and "x"; the diamond PRQS fills pale green; tag "diamond".

### sol2-x, 4 lines
- L1: triangle R–B–Q (bottom-right) highlights: legs "16 − x" (R to B) and "12" (B to Q), long side "x" (RQ).
  Numbers: 16, 12.
- L2: row `(16 − x)² + 12² = x²`. Numbers: 16, 12.
- L3: row `256 − 32x + x² + 144 = x²`. Numbers: 256, 32, 144.
- L4: the two x² cancel (strike both, a true cancellation); row `32x = 400`; row `x = 12.5`; "12.5" on PR.
  Numbers: 32, 400, 12.5.

### sol2-area, 5 lines
- L1: diamond shaded; base PR "12.5", height arrow "12" (from the bottom edge up to S's top edge); row
  `area = 12.5 × 12 = 150`. Numbers: 12.5, 12, 150.
- L2: both diagonals PQ and RS of the diamond drawn; label PQ "20"; small note "4 steps × 5". Row
  `area = ½ × PQ × RS` → write it as `area = \dfrac{1}{2} × 20 × RS`. Numbers: 20, 4, 5.
- L3: row `10 × RS = 150` (one row). Numbers: 20, 10, 150.
- L4: row `RS = 15` in green; the 15 chip pulses ✓ again. Chime at line end. Numbers: 15.
- L5: "When to use it" pill: "No neat staircase? The diamond always works." No numbers.

### traps (chapter "Common traps"), 6 lines
Four red trap cards, each with a mini copy of the (to-scale) sheet; the voiced card full opacity, others dimmed.
- L1 (20): mini sheet, fold line along PQ in red, label "20"; P stays put (a "P stays" tag, red ✗). Numbers: 20.
- L2 (10): segment PM in red labelled "10", crossing the green crease at the right-angle mark; tag "across, not along".
  Numbers: 10.
- L3 (12): vertical red crease in the middle, label "12"; tag "left edge onto right edge". Numbers: 12.
- L4: P's flip arc lands on the bottom-right corner (red ✗), Q stays far. No numbers.
- L5 (16): horizontal red crease in the middle, label "16"; tag "top edge onto bottom". Numbers: 16.
- L6: P's flip arc lands on the top-left corner (red ✗); then the green slanted crease flashes on a final mini sheet with
  P landing on Q (✓). No numbers.

### variant (chapter "Your turn: a poster fold"), 2 lines
Off-scale poster (800 × 380, labels 48 in / 36 in), corners dotted, curved fold arrow. L1: numbers 48, 36.
L2: "crease = ?" chip. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Poster fold: the answer"), 5 lines
Switch to the to-scale poster (14 px/in).
- L1: diagonal staircase of 12 small steps; rows "48 across, 36 up" and "12 steps of 4 across, 3 up". Numbers: 48, 36, 12,
  4, 3.
- L2: crease line dashed; its staircase draws (9 steps, 4 up / 3 across each); row "36 ÷ 4 = 9 steps". Numbers: 4, 3, 36, 9.
- L3: row "9 steps × 5" (no result). Numbers: 9, 5.
- L4: "= 45 in" in green + badge (chime at line end). Numbers: 45.
- L5: the 16 × 12 sheet ghost scales up ×3 onto the poster; row `3 × 15 = 45`. Numbers: 3, 15 (45 already shown).

### recap (chapter "Recap"), 2 lines
- L1: card "The fold is a mirror line: it cuts the diagonal in half, at a square corner." with the main figure (PQ, M, the
  right-angle mark, crease). No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="See you at the next fold!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Corner Meets Corner"**. Figure: the off-scale sheet (820 × 400 proportions)
labelled 16 and 12, corner P with a curved arrow onto Q, and a dashed crease with a big "?" on it (the crease drawn
off-scale, no length). Never 15, no choice row, no staircase.

## Title + thumb-hook pairs
1. `Fold a 16×12 Sheet Corner to Corner | AMC 8 Geometry` / "How Long Is the Crease?"
2. `16×12 Paper, Opposite Corners Meet: Fold Length? | AMC 8 Geometry` / "Crease = ?"
3. **`How Long Is the Crease on a 16×12 Sheet? | AMC 8 Geometry`** / "Corner Meets Corner"  ← picked (57 chars)
4. `Ravi's Corner to Corner Fold: How Long? | AMC 8 Geometry` / "Measure the Crease?"
5. `Fold Two Corners Together: The Crease Length | AMC 8 Geometry` / "16 by 12 Paper"
Pick 3 over 1: it's the puzzle as a question with the problem's numbers and the search word "crease" in the first 40
chars; 1 reads as an instruction. Thumb shares no word with it. Query test: "AMC 8 paper folding problem", "fold rectangle
corner to corner crease length" → crease/16×12 in the title, fold/corners/paper folding in description lines 1 and 3.

## meta.json
See `videos/2026-12-01-corners-meet-crease/meta.json` (chapters are added by the builder from tts.py).
