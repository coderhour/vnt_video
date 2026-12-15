# Build brief: 2026-12-15-add-or-double-dots

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c1-992` (difficulty 5). Answer **86** (choice C,
index 2). Variant (same start, adding moves, but TRIPLING instead of doubling, grid 1 to 10) answer **71**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (by wording): `2026-10-30-circles-through-grid-points` (+ `-zh`): same "grid of dots" look only, different problem.
Keep visuals different: no 3×3 grid, no circles, no "not 76" style trap banner.

Bank prompt (verbatim on the question card): "A point starts at \((1,1)\). A move sends \((x,y)\) to \((x+y,\,y)\),
\((x,\,x+y)\), \((2x,\,y)\) or \((x,\,2y)\). Counting the start, how many points \((a,b)\) with \(a\) and \(b\) integers
from \(1\) to \(10\) can the point reach?"
Choices (in this order, lettered A–E): 63, 82, 86, 91, 100.

Hook pattern: **number prompt** ("Jot down how many grid dots it reaches!"), name Ignatius. No size claim, no method named,
no choice ruled out.

## Timing rule
The full question card AND the answer-choice row must be on screen by ~8 s: bring the whole card (prompt + the choice
row) in at question L1 ("Hi, I'm Vantee."); L2–L7 only highlight parts of it. Every spoken result stays on screen ≥ 2 s.

## Global rules (no leaks)
- Before sol1-keep L2: no "GCF", no "gcd", no "power of two", no red ✗ anywhere, no dot coloured as reachable/blocked.
  The pre-pause grid shows all 100 dots in one neutral grey; only the start dot (1,1) is green.
- Never show 86, a ✓ on choice C, 19, 3+1, or a running total before sol1-count L9. Within sol1-count, numbers appear
  only on the line that says them (31 on L3; 62, 63 on L4; 9, 19 on L6; L7 lists the four dots, no "3" / "1" count chips
  until L8 says "plus three plus one").
- Never show the variant answer 71, "power of three", 7 or (9,9) before variant-answer. The variant / try2 cards show
  only the variant question (no choices).
- No chained equations: `1+2+2+4+2+6+4+6+4 = 31`, then on a NEW row `31 × 2 = 62`, then `62 + 1 = 63`. For 19 the
  line says "nine times two, plus one: nineteen": rows `1+2+2+4 = 9` and `9 × 2 + 1 = 19` (no 18 on screen).
- Fractions (none expected): `\dfrac`, never `\tfrac`. Math ≥ 48 px, KaTeX rows ≥ 56 px.
- Colours: reachable dots by GCF: GCF 1 primary `#0cc281`, GCF 2 secondary `#7b61ff`, GCF 4 amber `#f5a524`,
  GCF 8 dark `#333333` ring-filled; blocked dots error red `#ef4343` with a small ✗. Correct answer success `#21c45d`.
- Trap cards use error red. Answer reveals (sol1-count L9, variant-answer L4): chime at the END of the line.
- Bare letters: the narration says "x, y" — keep coordinates on screen as `(x, y)` in KaTeX, italic.

## Shared figure: the 10×10 dot grid
Math coordinates (a, b), a = 1..10 to the right, b = 1..10 UP. Screen position of dot (a, b):
`X = 180 + (a-1)*64`, `Y = 800 - (b-1)*64` (so (1,1) at (180, 800), (10,10) at (756, 224)). Dot radius 9 px (grey
`#c9ccd1`), coloured dots radius 13 px. Axis numbers 1–10 (40 px, grey) below the bottom row (y ≈ 850) and left of the
first column (x ≈ 130). Right panel (x 880–1860) holds equations / lists. Keep this grid in every solution scene
(same place) so dots light up cumulatively; for the variant use a fresh grey copy.
Move chips (used in intro/question): four small pills near the grid's top-right: `(x+y, y)`, `(x, x+y)` in primary green
(labelled "add"), `(2x, y)`, `(x, 2y)` in secondary violet (labelled "double").

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the grid (all grey), green start dot at (1,1) pulsing, the four move chips. On "Jot down" a pill "Your number?"
pops beside the grid with a blinking cursor. Numbers on screen: axis numbers only. No choices yet.

### question, 7 lines
L1: full prompt card + choice row (A 63, B 82, C 86, D 91, E 100) slide in on the right (grid shrinks to ~0.7 left).
L2: highlight "starts at (1,1)" + pulse the start dot. L3: highlight the two adding moves + their chips.
L4: highlight the two doubling moves + chips. L5: highlight "from 1 to 10" + flash the axes. L6–L7: choice chips glow as read.

### asked, 2 lines
L1: grid back to full size; a "100 dots" label (100 = 10 × 10 shown as `10 × 10 = 100`). Question mark over the grid.
L2: a small number line chip "numbers only grow ↑", a dot outside the grid (a = 11) fades with a grey arrow off the edge.

### try1 (pause), hold 5
Countdown ring `seconds={5}`, question card + choices visible, grid grey.

### sol1-keep (chapter "Solution 1: what never changes"), 6 lines
L1: animate the path dot to dot (no tweening between non-grid points): (1,1) → (2,1) → (2,3) → (4,3), each step labelled
with its move; those dots turn green-outlined (not the GCF fill colours yet).
L2: (3,3) gets a "?" ring. Title chip "GCF" appears on the right panel.
L3: row "GCF(x, y) = GCF(x+y, y)" (adding keeps it). No numeric example (shown == said).
L4: row "double one number → GCF stays or doubles" with ×1 / ×2 badges.
L5: row "GCF = 1, 2, 4, 8, …" (the said numbers), word "power of two".
L6: (3,3) and (5,10) turn red ✗ with chips "GCF 3", "GCF 5".

### sol1-reach, 5 lines
L1: dot (3,7) gets a ring. L2: step the dot DOWN the grid dot by dot: (3,7) → (3,4) → (3,1) → (2,1) → (1,1), each
pair written on the right as it is said. L3: reverse arrows flip to green "add" arrows (same chain upward); row
"any GCF 1 pair → (1,1)". L4: (2,3) → double x → (4,3) → double y → (4,6) (step via (4,3), both on grid). L5: chips "×2"
again → "GCF 4, 8".

### sol1-count, 9 lines
Right panel: a table "bigger number → partners" built as said (2:1, 3:2, 4:2, 5:4, 6:2 on L2; 7:6, 8:4, 9:6, 10:4 on L3,
then sum row `= 31`). While each group is read, its GCF 1 dots on the grid fill green (for n: dots (k, n) with k<n, GCF 1
— draw only one side on L2–L3). L4: mirror the green dots across the diagonal (flip animation) + (1,1); rows `31 × 2 = 62`,
`62 + 1 = 63`, a "63" chip in green.
L5: the 19 GCF 2 dots fill violet (they are (2a, 2b), a, b ≤ 5, GCF(a, b) = 1). L6: row `9 × 2 + 1 = 19`, "19" chip violet.
L7: (4,4), (4,8), (8,4) fill amber; (8,8) fills dark. L8: sum row `63 + 19 + 3 + 1` (no result). L9: `= 86` + choice C
chip glows success green with ✓; hold ≥ 2 s.

### sol2 (chapter "Solution 2: count the blocked dots"), 4 lines
Fresh grey grid (or fade the coloured dots to grey). L1: chips "3", "5", "7". L2: the 9 dots with both coordinates in
{3, 6, 9} turn red (`3 × 3 = 9`), then the 4 dots with both in {5, 10} (`2 × 2 = 4`). L3: (7,7) red (`1`); a "15 > 10"
chip; row `9 + 4 + 1 = 14`. L4: row `100 − 14 = 86`, 86 in success green.

### traps (chapter "Common traps"), 5 lines
Red trap cards, one per line, the grid small on the left.
L1: "A · 63 = GCF 1 only"; (2,2) lights violet "reachable!". L2: "B · 82 = 63 + 19"; (8,8) lights "double again".
L3: "D · 91 = 100 − 9"; the nine multiples-of-3 dots red. L4: (5,5) and (7,7) red too. L5: "E · 100 = every dot"; (3,3) ✗.

### variant (chapter "Your turn: a variant"), 2 lines
Fresh grey grid, chips `(x+y, y)`, `(x, x+y)`, `(3x, y)`, `(x, 3y)` (triple chips violet). L2: question text card.

### try2 (pause), hold 5
Countdown `seconds={5}`, variant card only.

### variant-answer, 4 lines
L1: row "GCF = 1, 3, 9". L2: green dots fill (63 chip); the 7 GCF 3 dots (3,3), (3,6), (6,3), (3,9), (9,3), (6,9), (9,6)
fill violet with "7" chip. L3: (9,9) fills amber; row `63 + 7 + 1` (no result). L4: `= 71` success green, hold ≥ 2 s.

### recap (chapter "Recap"), 2 lines
L1: card "Moves repeat? Find what they can't change (here: the GCF)." with the full 86-dot coloured grid small.
L2: `<SignOff text="Check the GCF first. See you soon!" />` — spoken line: "Next time a puzzle lets you add and double,
check the GCF first. See you soon!"

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): **"Where Can It Land?"**. Figure: the grey 10×10 grid big, green start dot at
(1,1) with the four move chips. No coloured reached/blocked dots, no 86, no choice row.

## Title + thumb pairs
1. "Add or Double From (1,1): How Many Dots? | AMC 10 Counting" + "Where Can It Land?" ← picked
2. "x+y or 2x: How Many Grid Points? | AMC 10 Counting" + "Start at (1,1)"
3. "Ignatius's Point Adds and Doubles | AMC 10 Number Theory" + "Count the Landings"
4. "Only Add and Double: Reachable Points | AMC 10 GCD" + "Which Dots Count?"
5. "From (1,1) to a 10×10 Grid | AMC 10 Counting" + "Jot a Number!"
Picked 1: the move pair "Add or Double" plus the start point is concrete and readable in 40 chars; #2 opens with
algebra symbols that read badly at feed size.
