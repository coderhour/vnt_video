# Builder brief: 2026-12-25-zero-one-cube-corners

Question `amc_practice_amc10_mixed_template:c1-010` (AMC 10, level 4, no bank figure).
Prompt: "Each of the \(8\) vertices of a cube is labeled \(0\) or \(1\). In how many labelings does each of the \(6\) faces have an even sum of labels?"
Choices A 2 / B 4 / C 8 / **D 16** (correct_index 3) / E 32.
Core trick: 4 free corners (3 on the bottom, 1 on top); every other label is forced (the top is a copy or a flip of the bottom), and the last two faces check themselves.
Variant: triangular prism, all 5 faces even → **4** (the flip fails there). `verify.py` brute-forces both answers and asserts every count, example and coordinate below.
58 lines; `caption_digits` + `captions` map (labels are written 0 / 1, counts of labels in words: "two 1s"). If you reword a line, change its `captions` key too.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.
Hook pattern: **which is bigger / guess first** (assigned). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Duplicate check, relatives only: `2026-12-15-cube-edges-even-red` (colors edges, even at corners, answer 32), `2026-12-01-balanced-cube-faces` (4 white + 4 black, a probability), `2026-11-29-zero-one-even-grid` (4×4 grid).

Title (54 chars): "0s and 1s on a Cube, Every Face Even | AMC 10 Counting". Thumb hook: **"More Than 20?"**
Pairs considered: (1) chosen; (2) "Copy It or Flip It: A Cube Puzzle | AMC 10 Counting" / "6 Even Faces"; (3) "Label 8 Corners, Keep 6 Faces Even | AMC 10 Counting" / "Think It's 8?"; (4) "256 Cubes, How Many Survive? | AMC 10 Counting" / "Even Faces Only"; (5) "The Cube That Finishes Itself | AMC 10 Counting" / "0 or 1?".
(1) beat (3): it says the puzzle in fewer words, and its thumb is the same guess the intro asks for. (2) gives the method away.

## Global look
Line numbers are 0-based inside each scene, as in `at(scene, i, t)`.
- **Cube** (one reusable component, props: 8 labels, each 0 / 1 / hidden / "?", highlighted face, highlighted pairs). Screen point of corner (x, y, z), x left 0 / right 1, y front 0 / back 1, z bottom 0 / top 1:
  `P = (300 + 340x + 170y, 760 − 130y − 340z)`. Bottom FL (300,760), FR (640,760), BR (810,630), BL (470,630); top FL (300,420), FR (640,420), BR (810,290), BL (470,290).
  Edges stroke 6, grey `#9aa3ad`; the three edges at hidden corner bottom BL are dashed. Edges cross at (640,630) and (470,420): plain crossings, never put a dot there.
- **Label discs** r 40 on every corner, digit 48 px: 0 = white disc, dark outline, dark digit; 1 = purple `#7b61ff` disc, white digit. The digit is always readable, so color is not the only cue. Unlabeled = small grey dot r 12.
- Face highlight = light green wash `#0cc281` at 25% over that face's quadrilateral, plus a sum tag in the right panel. One face at a time. The sum tag is green with a check for even, red `#ef4343` with a cross for odd.
- **Upright pair** = a rounded capsule outline around a top corner and the corner right below it: teal `#0891b2` "match", orange `#f59e0b` "different" (always with the word in the right panel).
- Right panel x 960–1860 for text, sums and tables. Maths ≥ 48 px. Nothing below y ≈ 860 (captions).
- Running example: bottom FL, FR, BR, BL = **1, 0, 0, 1**. Copy on top = 1, 0, 0, 1 (left face all 1s). Flip on top = 0, 1, 1, 0 (1s on the bottom left and top right edges).

## Never show X before line Y
- 16 as a result, a badge or a highlighted choice D: not before `sol1-total` line 1. The plain choices row is fine earlier.
- The words copy / flip, or a fully labeled valid cube: not before `sol1-around` line 2 (chapter pill excepted). In intro, question and asked, use the partly labeled or invalid cubes given below.
- 8 for the bottom: not before `sol1-bottom` line 3. In `sol1-side`, back corners of the top stay unlabeled.
- `sol2-four` counts (6, 6, 2) appear only on their own lines; no running total before `sol2-total`.
- Variant answer 4 as a total: not before `variant-sol` line 4 (line 0 shows "4 ways for the bottom"). No copy / flip hint in `variant` or `try2`.

## Scenes
- **intro**: frame 0 = the cube, big, corners flickering between 0 and 1 one corner at a time (seeded, never a valid full labeling). L0 the six faces flash in turn with an "even?" tag. L1 two big cards on the right: "20" and "number of ways = ?", with a "bigger?" between them. No answer.
- **question**: cube left, full question text on a card right from L0 (up by ~8 s). L0 the 8 corners pulse. L1 the 6 faces wash in turn. L2–L3 choices row A–E. L4 name line, calm.
- **asked**: L0 "vertex = corner"; front face washed, its labels 1, 1, 0, 1 (FL, FR, top FR, top FL), "1 + 1 + 0 + 1 = 3" with a red cross. The other four corners unlabeled. L1 three small faces with zero, two and four 1s: sums "0, 2, 4", all green, "0 is even". L2 two small cubes, all 0s except a single 1 at a different corner (FL bottom, then FR bottom): "different labelings". Small caption "these two break the rule; they only show 'different'".
- **try1**: question and cube (unlabeled) stay visible, `<Countdown seconds={5}>`.
- **sol1-bottom**: L0 "2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 256", one factor per corner; all corners empty. L1 bottom FL, FR, BR glow as "free", "2 × 2 × 2". L2 labels 1, 0, 0 land on "one, zero and zero"; sum tag "1: odd"; then BL turns to 1 with a "forced" tag and the sum becomes "2: even". L3 "3 free, 1 forced → 2 × 2 × 2 = 8 ways".
- **sol1-side**: L0 top FL shows "?" with a "free" tag; the pair capsule FL appears. L1 top FL = 1, teal "match"; small row "0 + 0 = 0, 1 + 1 = 2: even". L2 front face washed; pair FR capsule; top FR becomes 0 = match; "2 + 0 = 2". L3 reset the two top labels: top FL = 0, orange "different", "0 + 1 = 1: odd"; then top FR = 1, "0 + 1 = 1: odd", front total "1 + 1 = 2: even".
- **sol1-around**: L0 continue from the "different" state: right face washed, pair BR gets top 1; then back face washed, pair BL gets top 0. A small second cube (scale 0.6, right panel) does the same with "match": tops 1, 0, 0, 1. L1 arrow walks top FL → FR → BR → BL, tags "free, forced, forced, forced". L2 the two finished cubes side by side, "copy" and "flip" (the aha beat); show the bottom row 1 0 0 1 with top rows 1 0 0 1 and 0 1 1 0.
- **sol1-check**: L0 checklist of the six faces: bottom, front, right, back ticked; left and top "not used yet". L1 left face: copy "2 + 2 = 4", flip "1 + 1 = 2"; tick left. L2 copy top "2 = same as bottom". L3 flip top "4 − 2 = 2", with the 1s turning to 0s and back; tick top.
- **sol1-total**: L0 "8 × 2". L1 "8 × 2 = 16", badge D: 16, chime at line end.
- **sol2-sort**: table on the right: "number of 1s: 0, 2, 4, 6, 8" with a count column. L0 only the title "sort by the number of 1s". L1 bottom washed then top washed, "even + even = even", then the 0, 2, 4, 6, 8 rows appear. L2 cube all 0s → "1"; cube all 1s → "1".
- **sol2-two**: L0 two 1s, everything else 0, in three quick steps: bottom FL + bottom FR, bottom FL + top FR, bottom FL + top BR. The **right** face holds only the second one each time, so wash the right face every time. L1 "sum 1: odd", row 2 → 0. L2 six 1s with zeros at bottom FL and bottom FR; right face "0 + 1 + 1 + 1 = 3: odd", row 6 → 0.
- **sol2-four**: L0 1s on the left face (the copy example); small strip of 6 mini cubes, one per face, "6". L1 1s at bottom FL and bottom BL, that edge drawn thick; other corners "?". L2 wash bottom then left (the two faces on that edge); bottom FR, BR and top FL, BL become 0. L3 top FR and top BR become 1, the opposite edge thick; strip of 6 mini cubes, one per opposite edge pair, "6". L4 checkerboard 1s at bottom FL, bottom BR, top FR, top BL; then the swapped one; "2". L5 the three case cubes in a row with face sums (bottom, front, right, back, left, top): full face "2, 2, 0, 2, 4, 2", opposite edges "2, 2, 2, 2, 2, 2", checkerboard "2, 2, 2, 2, 2, 2".
- **sol2-total**: L0 "1 + 1 + 6 + 6 + 2 = 16", chime at line end. L1 two pills: "Speed: copy or flip", "See the patterns: count the 1s".
- **traps** (red cards, one per line): A "all 0s, all 1s: 2". B L1 "256 ÷ 2 ÷ 2 ÷ 2 ÷ 2 ÷ 2 ÷ 2 = 4"; L2 the last two "÷ 2" are struck out with tags "left" and "top", leaving "256 ÷ 2 ÷ 2 ÷ 2 ÷ 2 = 16" (write it as a new row; no "= 4" next to the struck row). C "bottom only: 8", then "× 2 for the top". E "8 × 2 × 2 = 32", second top corner tagged "forced, not free".
- **variant / try2**: prism, unlabeled, question text on the card. Coordinates: bottom L (300,760), R (700,760), B (560,630); top = same x, y − 340. Edges L–B and B–R of the bottom and the upright at B are dashed. L1 the five faces wash in turn. try2 = `<Countdown seconds={5}>`, text and prism still visible.
- **variant-sol**: L0 bottom L, R free, B forced; four small triangles (L, R, B): 0 0 0, 1 1 0, 1 0 1, 0 1 1, "4 ways". L1 bottom 1 1 0, two prisms: top 1 1 0 "copy" and 0 0 1 "flip"; the side faces wash in turn. L2 copy top "2: even", tick. L3 flip top "3 − 2 = 1: odd", red cross. L4 "4 × 1 = 4", chime at line end.
- **recap**: L0 card "each rule forces one label → then check the unused rules". L1 cube with left and top ticked "free", prism with the flip's top crossed out. L2 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "More Than 20?" at 96 px, "20?" in red `#ef4343`. Figure: the cube, big, on the right, bottom labels 1, 0, 0, 1 and four "?" discs on top; front face with a light green wash. No 16, no choices, no "copy / flip".
