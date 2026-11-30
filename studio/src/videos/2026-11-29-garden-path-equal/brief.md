# Build brief: 2026-11-29-garden-path-equal

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-869` (difficulty 5). Answer **96** (choice B,
index 1). Variant (same puzzle, path 1 m wide) answer **24**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A rectangular garden has whole-number side lengths, in meters. A path \(2\)
meters wide goes all the way around the outside. The area of the path equals the area of the garden. What is the smallest
possible area of the garden, in square meters?"
Choices (in this order, lettered A–E): A 64, B 96, C 120, D 180, E 192.

Hook pattern: **real-world setup** with a person ("Mateo's path is as big as his garden. How small can the garden be?").
No size claim, no choice ruled out, no method named. Not trap-first: the tempting traps 64 / 120 are next to the answer.

## TTS notes
- The script says bare "L" and "W" often ("L by W", "four L plus four W"). If `--check` hears them oddly ("el", "elbow",
  "double you" merged into a word), reword minimally (e.g. "L by W" -> "length L by width W") and list every change.
- Never start a line with a bare letter (none does now).

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question L1–L3 at the latest; the row is complete by
  question L5).
- Never show 96, a ✓ on choice B or an "8 × 12" area before sol1-answer L4; never "(L − 4)(W − 4)" or "32" before sol2.
  The table row "width 8 → length 12" first appears in sol1-table L5 (it's said there); its AREA cell stays empty until
  sol1-answer L4. "180" and "120" first appear in sol1-answer L2.
- The pre-pause scenes (intro, question, asked, try1) show only: the garden figure labelled L, W and "2 m", the prompt,
  the choices. No strips, no corner squares, no "4L + 4W + 16".
- Never show the variant's answer 24, "4 × 6", "8" (the leftover area) or the gardens 3×10 / 4×6 before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write `4L + 4W + 16`, `L × W` (never "LW"
  glued; use `×`).
- L and W are the garden's sides: italic, secondary `#7b61ff` everywhere. The path is a warm sand/amber fill
  (`#f2c46d` at ~70 %), the garden a pale green (`#0cc281` at ~18 %, green outline). Corner squares of the path: a
  darker amber (`#e0a030`) once they are split out.
- Answer reveals (sol1-answer L4, variant-answer L5): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.

## Figure: garden + path (OFF-SCALE, checked in verify.py)
Main figure (full size, centered at (960, 470)): garden rectangle 720 × 300 px, top-left (600, 320); path ring 70 px
thick on every side (outer rectangle 860 × 440, top-left (530, 250)). Labels: "L" under the garden's bottom edge (inside
the path, centered), "W" left of the garden's left edge, and "2 m" with a small double arrow across the path's top
band. NO other lengths, no areas, no grid.
Why these proportions: read as a ruler (70 px = 2 m) the garden would be ~20.6 × 8.6 m, area ~176 → nearest choice 180
(a trap, not the answer), and its path would visibly NOT equal it; the 2.4 : 1 shape is far from 12 : 8. Do not
redraw it to 3 : 2 or to the 8 × 12 shape before the reveal. (The bank has no SVG; this is our own figure.)
Variant figure: garden 600 × 260 px, path ring 44 px, label "1 m" (implies ~81, nowhere near 24 or 30).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the main figure, big, center. A small "Mateo's garden" tag above it (optional sprout icon). On "path is as big",
the path ring pulses once and an "=" badge pops between a "path" chip and a "garden" chip under the figure.
On "How small" a "?" chip by the garden. Numbers on screen: 2 (the "2 m" label). No choices yet.

### question, 5 lines
Figure scales to ~0.6 and moves to the left half (center ≈ (520, 380)); the full prompt card appears on the right on L1
("Hi, I'm Vantee.") so the whole question is on screen by ~5–8 s, and the A–E choice row slides in under the card by
the end of L2 (pre-placed, values visible, so it's there by ~8 s).
- L2: highlight "rectangular garden" and "whole-number side lengths". Numbers: 8 (in "AMC 8"), nothing else new.
- L3: highlight "2 meters wide … all the way around the outside". Numbers: 2.
- L4: highlight "area of the path equals the area of the garden" and "smallest possible area".
- L5: choices pulse one by one as said: 64, 96, 120, 180, 192.

### asked, 2 lines
"What we know" panel on the right; figure stays left.
- L1: row "Garden: L × W, whole numbers" and row "Path: a 2 m ring". L, W labels glow. Numbers: 2.
- L2: row "Goal: path area = garden area → smallest L × W". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-path (chapter "Solution 1: strips and corners"), 4 lines
Figure back to big (scale ~0.85, top half, center (960, 360)). The path splits apart (small gap, pieces slide ~20 px
outward) into 4 strips + 4 corner squares.
- L1: the top and bottom strips light up (amber), each labelled `L × 2`. Numbers: 2.
- L2: the left and right strips light up, each `W × 2`; then the four corner squares turn dark amber, each `2 × 2`.
  Numbers: 2 (no new numbers).
- L3: row `path = 2·(2L) + 2·(2W) + 4·4 = 4L + 4W + 16` building left to right (pieces fly into their terms).
  Numbers: 2, 4, 16.
- L4: row `L × W = 4L + 4W + 16` (the garden fill flies into the left side). Numbers: 4, 16.

### sol1-table, 6 lines
Keep `L × W = 4L + 4W + 16` at top (y ≈ 150). A table below: columns "width W" | "equation" | "length L" | "area".
Rows appear one per line. The area column stays EMPTY throughout this scene.
- L1: small card "W ≤ 4: two long strips 4L ≥ L × W → path too big" (red tag "fails"). Numbers: 4.
- L2: row `5 | 5L = 4L + 36 | 36 | ` (36 = 4·5 + 16 may show as a small grey note). Numbers: 5, 4, 36.
- L3: row `6 | 6L = 4L + 40 → 2L = 40 | 20 |`. Numbers: 6, 4, 40, 2, 20.
- L4: row `7 | 3L = 44 | ✗ |` (red ✗, "44 ÷ 3 not whole"). Numbers: 7, 3, 44.
- L5: row `8 | 4L = 48 | 12 |` with a green spark on 12 (garden found, NOT the reveal: no area). Numbers: 8, 4, 48, 12.
- L6: three greyed rows `9, 10, 11 | ✗`; then a note "W ≥ 12: 12 × 8, 20 × 6, 36 × 5 … the same gardens turned
  sideways" (show only "12" and the word "sideways"; do NOT write 12 × 8 etc. since they aren't said). Numbers: 9, 10, 11, 12.

### sol1-answer, 4 lines
Three small garden rectangles side by side (drawn with roughly right proportions here is OK, AFTER the reveal only;
before L4 keep them as plain cards labelled with sides, not scaled drawings).
- L1: cards `5 × 36`, `6 × 20`, `8 × 12`. Numbers: 5, 36, 6, 20, 8, 12.
- L2: under the first two cards `= 180`, `= 120`; fill those table area cells. Numbers: 180, 120.
- L3: the `8 × 12` card grows/glows, "smallest?" tag; area cell still empty. No new numbers.
- L4: `= 96` on the card and in the table; choice row returns at the bottom, B (96) turns green with ✓. Chime at line end.
  Numbers: 96.

### sol2 (chapter "Solution 2: fold the path inside"), 7 lines
Big garden rectangle (same 720 × 300 shape, no path) center; labels L, W.
- L1: inside the garden, shade an L-shaped band 4 m wide (draw ~110 px) along the bottom length and left width,
  purple tint. Label "4". Numbers: 4.
- L2: row `band = 4L + 4W − 16`; the band's bottom-left 4×4 corner flashes twice ("counted twice"). Numbers: 4, 16.
- L3: rows `path = 4L + 4W + 16` (amber) under `band = 4L + 4W − 16`, then `garden = path = band + 32` with "16 + 16"
  brace. Numbers: 4, 16, 32.
- L4: the unshaded top-right rectangle lights up green: labels `L − 4` and `W − 4`, area `32`; row
  `(L − 4) × (W − 4) = 32` (the "aha" motion beat). Numbers: 4, 32.
- L5: three factor-pair chips `1 × 32`, `2 × 16`, `4 × 8`; then each pair gets `+4` on both numbers. Numbers: 1, 32, 2, 16, 4, 8.
- L6: chips turn into `5 × 36`, `6 × 20`, `8 × 12` (same three gardens; ✓ tags). Numbers: 5, 36, 6, 20, 8, 12.
- L7: "When to use it" pill: "A ring or band wraps a rectangle → fold it inside, list factor pairs". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, the others dimmed.
- L1–L2 (A, 64): path figure with the four corner squares struck out (faded, red dashed). Row `4L + 4W = L × W` (red,
  "no corners"); L2: tiny 8 × 8 square with `4·8 + 4·8 = 64 = 8 × 8`, then the corners pop back in green "corners are
  path too!" and strike the 64 card. Numbers L1: 64, 4. L2: 4, 8, 64.
- L3 (C, 120): the table rows 5 and 6 shown, row 8 hidden behind a "stopped here" bar; `6 × 20 = 120`. Numbers: 120, 6, 20.
- L4 (D, 180): `5 × 36 = 180` with tag "first found ≠ smallest". Numbers: 180, 5, 36.
- L5 (E, 192): outer rectangle of the 8 × 12 garden with path: `12 × 16 = 192`, tag "garden + path". Numbers: 192, 12, 16.
- L6: row `192 − 96 = 96` → "path = garden ✓" (green). Numbers: 192, 96. (96 is already revealed here.)

### variant (chapter "Your turn: a one-meter path"), 2 lines
Variant figure (garden 600 × 260, path 44 px, label "1 m"), center. L1: "1 m" label pops. L2: "path area = garden area,
smallest area?" card. Numbers: 1. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One-meter path: the answer"), 5 lines
- L1: row `path = 2L + 2W + 4` (corner squares 1 × 1 flash). Numbers: 2, 4.
- L2: inside band 2 wide: `band = 2L + 2W − 4`, leftover `(L − 2) × (W − 2) = 8`. Numbers: 2, 8.
- L3: chips `1 × 8`, `2 × 4` → `+2` → `3 × 10`, `4 × 6`. Numbers: 1, 8, 2, 4, 3, 10, 6.
- L4: `3 × 10 = 30`; the `4 × 6` chip glows with "closer pair", no area yet. Numbers: 3, 10, 30, 4, 6.
- L5: `4 × 6 = 24` and a green "24 m²" badge. Chime at line end. Numbers: 24.

### recap (chapter "Recap"), 3 lines
- L1: card "Ring around a rectangle → strips + corners". No numbers.
- L2: card "Fold it inside → factor the leftover rectangle → test every factor pair". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy gardening!" />`. (Full spoken line: "Next time you walk a garden
  path, picture the strips and corners. Happy gardening!")

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Small?"**. Figure: the main garden + amber path ring (off-scale shape as
above), labels "2 m" and "path = garden" with an "=" badge between the ring and the green garden. Never 96, no choice row,
no factor pairs.

## Title + thumb pairs (picked #1)
1. `A 2 m Path as Big as Its Garden? | AMC 8 Geometry` (49) / thumb "How Small?"
2. `Path Area = Garden Area: Smallest Garden? | AMC 8 Geometry` (58) / "Ring = Inside?"
3. `Mateo's 2 m Garden Path: How Small? | AMC 8 Geometry` (52) / "Same Area?"
4. `2 m Path, Equal Areas: Tiniest Garden? | AMC 8 Geometry` (55) / "Path = Garden?"
5. `The Path Covers as Much as the Garden | AMC 8 Geometry` (54) / "How Small Can It Be?"
#1 beats #2: it states the surprising setup in plain words with a number first, and leaves "how small" to the thumb with
no repeated words. Query test: "AMC 8 garden path area problem", "path around garden same area" → path, garden, area,
AMC 8 are all in the title / description lines 1–3.

## meta.json
Already written at `videos/2026-11-29-garden-path-equal/meta.json` (title, description without chapters, pinned_comment,
question_id, `"mp4": "pending"`). Add the chapter lines from tts.py to the description.
