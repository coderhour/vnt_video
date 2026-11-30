# Build brief: 2026-11-29-eight-dot-right-triangles

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-910` (difficulty 5). Answer **28** (choice D,
index 3). Variant (two rows of SEVEN dots, 1 unit apart) answer **94**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A grid has \(2\) rows of \(4\) dots, \(1\) unit apart. How many right
triangles have all three corners at these dots?"
Choices (in this order): A 16, B 24, C 26, D 28, E 32.

Hook pattern: **person + question** ("Leo draws right triangles on these dots, one at a time. When does he run out?").
No size claim, no method, rules out no choice.

Near-twin note: `2026-11-17-right-triangles-two-rows` is the same family (2 rows of 5). This video must look different:
its Solution 2 is **rectangles** (not the circle test), and the case-2 argument is **45° + 45°** (not Pythagoras).

## The dot grid (shared figure) — MUST be ON scale
The 45° + 45° = 90° argument is only true on square cells. **Horizontal and vertical dot spacing are equal in every scene,
the thumb included.** Redraw the bank SVG (its 60/60 spacing is fine, but redraw at our size).
- Main grid: unit u = 200 px. Dots at x = 660, 860, 1060, 1260; top row y = 280, bottom row y = 480. Dot radius 14,
  `#333333`. When a solution panel sits on the right, shift the grid left (x = 260, 460, 660, 860) and keep u = 200.
- Variant grid (7 per row): u = 180, x = 420 + 180k (k = 0..6, ends at 1500), rows y = 280 / 460.
- **Case 2 is always drawn with the single (corner) dot in the TOP row** (the lines say "drops straight down", "sits at
  the bottom"). The bottom-row versions are shown only as the flipped copies on sol1-case2 L9.
- Triangle fills: straight-sided (flat-and-upright) = primary `#0cc281` stroke 6 px, 15 % fill; slanted = secondary
  `#7b61ff`. Square-corner mark: a small 28 px square at the right-angle vertex.
- Never animate a triangle sliding through non-dot positions: step corner to corner (dot to dot), faint ghosts left behind.

## Global rules
- **Full question card AND the answer-choice row on screen by ~8 s**: prompt card + chips enter on question L2 (~5–6 s);
  question L4 only highlights the chips one by one as they're said.
- Before sol1-case2 L4, NO slanted triangle appears anywhere (it leaks the key idea). The intro may show Leo's pencil
  drawing ONE flat-and-upright triangle on the grid (e.g. dots (660,480)-(1060,480)-(660,280)), then a "?" — no running
  counter, no numbers. Pre-pause scenes show no count at all.
- Never show 28, a ✓ on chip D, "24 + 4", or "4 slanted" before sol1-count. "24" first appears on sol1-case1 L3; "4"
  (slanted count) on sol1-case2 L9.
- Never show the variant's 94, 84, 10 or "×6" before variant-answer. The variant and try2 cards show only the 7-dot grid
  and the question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- Answer reveals (sol1-count L2, variant-answer L5): the number is its own line; chime at the END of that line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Off-scale check: no lengths are labelled and nothing is used as a ruler, so the off-scale rule doesn't apply here; the
  grid must be ON scale (see above).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the main grid, big, center. A small pencil (or "Leo" name tag) draws one flat-and-upright triangle step by step
along dots, then a soft "?" pops next to the grid on "When does he run out?". No numbers.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): grid slides up/left to the left half (x = 260..860, y = 280/480).
- L2: prompt card on the right (verbatim prompt) AND the choice row (A 16 · B 24 · C 26 · D 28 · E 32) at y ≈ 720 enter
  together. Highlight "2 rows of 4 dots" and "1 unit apart"; on the grid, a small "1" bracket between two neighbor dots
  and one between the rows. Numbers: 2, 4, 1.
- L3: highlight "right triangles" and "all three corners at these dots".
- L4: chips pulse one at a time as said: 16, 24, 26, 28, 32 (no colour change).

### asked, 2 lines
Right panel "What we know".
- L1: a square-corner icon + "Right triangle = one 90° corner". Numbers: 90.
- L2: on the grid, three top-row dots joined by one straight red line, tag "on a line: no triangle". Numbers: none new.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + grid + chips visible, calm.

### sol1-sort (chapter "Solution 1: where is the square corner?"), 4 lines
Grid left, notes right.
- L1: a pulsing square-corner marker hops dot to dot across the grid (step, not tween). No numbers.
- L2: highlight a pair in the bottom row (teal ring) + one top dot (purple ring); note "pair in one row + single dot".
- L3: the corner marker lands on one of the paired bottom dots (x = 260, y = 480).
- L4: the flat side draws along the row to x = 660; then the upright side draws straight up to (260, 280); the
  green triangle fills. Note "flat + straight up".

### sol1-case1, 3 lines
- L1: all 8 dots glow in turn (quick), counter "8". Numbers: 8.
- L2: with the corner at (260,480): its 3 row-mates light up one at a time (460, 660, 860); for each, the upright side to
  (260,280) and the triangle flashes in green; ghost outlines stay faint. Row `8 × 3`. Numbers: 3.
- L3: row `8 × 3 = 24` (green box "flat-and-upright: 24"). Note "no triangle has 2 square corners → no repeats".
  Numbers: 8, 3, 24.

### sol1-case2, 9 lines
Single dot P on TOP row; legs go down to the bottom row. Use P = (460, 280) for the demos.
- L1: P rings purple, "?" next to it.
- L2: leg straight down to (460,480) and another to (860,480): the square-corner mark appears at the BOTTOM dot (460,480),
  tag "already counted". Then fade.
- L3: both legs to the same side: (660,480) and (860,480): a thin wedge at P, red tag "too narrow".
- L4: legs to (260,480) and (660,480) start drawing: one left, one right (purple). (First slanted triangle, allowed now.)
- L5: shade the unit square (260..460 × 280..480) faintly; its diagonal from P to (260,480) highlights; angle arc
  at P against the vertical dashed line, label "45°". Numbers: 45.
- L6: mirror on the right side, second "45°" arc; then `45° + 45° = 90°` and the square-corner mark at P; purple
  triangle fills. Numbers: 45, 90.
- L7: swap the right leg to two steps over (860,480): the corner opens visibly, red tag "> 90°, too wide". Numbers: 90.
- L8: back to the good triangle; note "one step left + one step right". No new numbers.
- L9: the two middle top dots (460, 660) each show their slanted triangle, then the flipped pair with corners at the
  middle bottom dots, triangles pointing up. Counter "2 + 2 = 4". End dots (260, 860) get a small grey "no left/right
  neighbor" dash. Numbers: 2, 4.

### sol1-count, 2 lines
- L1: row `24 + 4` (green 24 box + purple 4 box). Numbers: 24, 4.
- L2: `= 28`, chip D turns green with ✓ (strong motion beat), chime at line end. Numbers: 28.

### sol2 (chapter "Solution 2: rectangles"), 6 lines
- L1: the grid, empty; one rectangle outline (columns 1 and 3) draws in teal.
- L2: drop one corner of that rectangle: the other three make a green right triangle. Cycle the 4 drops quickly.
- L3: rectangles by column pair, stepping: first column with each of the next three (3 outlines), then 2, then 1, ghosts
  left faint. Row `3 + 2 + 1 = 6 rectangles`. Numbers: 4, 3, 2, 1, 6.
- L4: row `6 × 4 = 24`, green tick next to "same as before". Numbers: 6, 4, 24.
- L5: the 4 purple slanted triangles reappear (no rectangle fits them); row `24 + 4 = 28`. Numbers: 4, 28.
- L6: "When to use it" pill: "Bigger grids: count rectangles fast". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1–L2 (B 24): row `24` with the green triangles only; L2: the 4 purple slanted ones flash in with tag "missed: no side
  along the grid". Numbers L1: 24. L2: 4.
- L3 (C 26): row `24 + 2 = 26` with only the top-row pair shown; then the bottom-row pair flips in ("+2 more").
  Numbers: 26, 24, 2.
- L4–L5 (E 32): row `24 + 8 = 32` with a slanted triangle sketched at every dot; L5: at an end dot (260,280) the left leg
  has no dot to land on (dashed red leg off the grid, tag "no outer neighbor"), strike the `24 + 8 = 32` row. Numbers L4:
  32, 8, 24.
- L6–L7 (A 16): L6: the 4 slanted triangles + a tiny-triangle icon. L7: the 3 unit squares, each splitting into its 4
  tiny right triangles (step through, ghosts), row `3 × 4 = 12`, then `12 + 4 = 16` (the 4 = the slanted ones, show them
  in purple, NOT as tiny ones); then a long thin green triangle (e.g. (260,480)-(860,480)-(260,280)) pops in, tag "counts
  too!", strike the `16`. Numbers L6: 16. L7: 3, 4, 12, 16.

### variant (chapter "Your turn: a longer grid"), 1 line
The 7-dot grid (square cells, u = 180). "How many right triangles?" card. Numbers: 7 (as "SEVEN" label "7 per row"), 1.

### try2 (pause, hold 5)
PauseCard over the variant grid. Countdown 5.

### variant-answer (chapter "The longer grid: the answer"), 5 lines
- L1: rows `14 dots × 6 row-mates`, `14 × 6 = 84`. One example green triangle. Numbers: 14, 6, 84.
- L2: a slanted triangle at the 2nd top dot; then purple rings step along the 2nd–6th dots of the top row. Numbers: 2, 6
  (as "2nd–6th").
- L3: row `5 × 2 = 10` (5 per row, 2 rows). Numbers: 5, 2, 10.
- L4: row `84 + 10`. Numbers: 84, 10.
- L5: `= 94` green badge, chime at line end. Numbers: 94.

### recap (chapter "Recap"), 3 lines
- L1: card "Pick the square corner first, then count the sides that can leave it." (square-corner icon). No numbers.
- L2: two mini icons: green "flat + upright: fast", purple "slanted: separate look". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Test every corner!" />`.

## Titles (5 title + thumb-hook pairs)
1. `How Many Right Triangles in a 2×4 Grid? | AMC 8 Geometry` (56) — thumb "Find Them All?"
2. `Two Rows of 4 Dots: How Many Right Triangles? | AMC 8 Geometry` (62, too long) — thumb "Spot Every Corner?"
3. `Leo's 8 Dots: When Does He Run Out? | AMC 8 Geometry` (52) — thumb "Right Triangles?"
4. `Right Triangles on 8 Dots: Count Them All | AMC 8 Geometry` (58) — thumb "Any Missing?" (leaks: implies hidden ones)
5. `8 Dots, Every Right Triangle: How Many? | AMC 8 Geometry` (56) — thumb "Count the Corners"
Pick **1**: the search words "right triangles" + "grid" a parent types are in the hook; #3 is cute but hides "right
triangle" from search.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Find Them All?"**. Figure: the 2×4 dot grid big, ON scale (square cells), with ONE
green flat-and-upright triangle drawn and a square-corner mark. No slanted triangle, no 28, no choice row.

## meta.json
Written to `videos/2026-11-29-eight-dot-right-triangles/meta.json` (title pair 1). Builder appends the chapter lines from
`tts.py` and "Sound effects: Freesound (CC0)." to the description.
