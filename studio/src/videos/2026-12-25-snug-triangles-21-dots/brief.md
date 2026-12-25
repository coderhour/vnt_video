# Builder brief: 2026-12-25-snug-triangles-21-dots

Question `amc_practice_amc10_geometry_template:c5-070` (AMC 10, level 4).
Prompt (verbatim on the question card): "A triangular array of dots has \(6\) dots on each side, \(21\) dots in all, and neighbouring dots are \(1\) apart, as shown. How many equilateral triangles have all three corners among these dots?"
Choices A 35, B 48, C 55, D 70, E 84. **Answer 70 (D)**. Variant: 7 dots a side, 28 dots → **126**.
Core trick: every equilateral triangle, tilted or not, sits in one snug upright box; a box of side k holds exactly k of them.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below by brute force. 59 lines. Hook pattern: **trap-first** (as assigned; 48 = every triangle that follows the rows).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
Related video: `2026-10-29-dot-grid-squares` (tilted SQUARES in square boxes). Here the shape, the grid, the reason for k per box and Solution 2 are all different.

Title: "21 Dots. How Many Equilateral Triangles? | AMC 10 Geometry" (58). **Thumb hook: "Spot them all"**.
Pairs considered: (1) the chosen one; (2) "Can You Count Every Triangle on 21 Dots? | AMC 10 Counting" + "Spot them all"; (3) "It Looks Easy: Triangles on 21 Dots | AMC 10 Geometry" + "How many?"; (4) "48 or 70? Triangles on a Dot Grid | AMC 10 Geometry" + "Count again"; (5) "The Snug Box Trick for Counting Triangles | AMC 10" + "21 dots".
(1) beat (2) because it holds the search words "equilateral triangles" and "AMC 10 geometry", and starts with the picture itself.

Line refs are `scene[line]`, 0-based.

## Figure coordinates (1920×1080 px, y down)
Dot (r, i) = row r from the top (0–5), i-th from the left (0–r):
`P(r,i) = (520 + (i − r/2)·150, 130 + r·129.9)`. Corners: top (520, 130), bottom left (145, 780), bottom right (895, 780). Dot radius 11.
Row 1: (445,260) (595,260). Row 2: (370,390) (520,390) (670,390). Row 3: x = 295, 445, 595, 745 at y 520. Row 4: x = 220…820 at y 650. Row 5: x = 145…895 at y 780. All steps are 150 px, so the figure is exactly to scale. Work panel: x from 1000 to 1880.
Box of side k with top dot (r, i): corners top (r, i), bottom left (r+k, i), bottom right (r+k, i+k).
Triangle in that box after p steps (p = 0…k−1), every corner walking anticlockwise: base corner (r+k, i+p), right-side corner (r+k−p, i+k−p), left-side corner (r+p, i).

**Star example (Solutions 1 and 2):** box side 3, top (1, 1): corners (595,260), (370,650), (820,650).
- p = 0: the box itself.
- p = 1: (4,2) = (520,650), (3,3) = (745,520), (2,1) = (520,390).
- p = 2: (4,3) = (670,650), (2,2) = (670,390), (3,1) = (445,520).
- Cut-off pieces at p = 1: each piece has the box corner as its 60° corner and sides 1 and 2. Bottom left piece: box corner (370,650), base corner (520,650), left-side corner (520,390). Bottom right: (820,650), (520,650), (745,520). Top: (595,260), (745,520), (520,390).

Variant grid (7 rows): `Q(r,i) = (520 + (i − r/2)·120, 140 + r·103.9)`; corners (520,140), (160,763), (880,763).

## Global rules
- Colours: point-up triangles and Solution 1 results green `#0cc281`; box = dashed purple `#7b61ff`; tilted triangles orange (from theme.ts, not the error red); point-down blue; cut-off pieces pale yellow fill; traps `#ef4343`.
- **No tilted triangle on screen before `sol1-kinds[2]`**, including in intro, question, asked and the pause card. No box before `sol1-box[0]`.
- **70 appears only as a choice chip before `sol1-total[3]`**; never highlight D earlier. No running total in `sol1-total[1]`/`[2]`.
- **13 and 22 only from `traps[1]`.** 35 as a count only from `traps[0]`.
- **126 never before `variant-a[3]`**; the products 21, 30, 30, 24, 15, 6 only from `variant-a[2]`.
- Corners always sit on dots: hop from dot to dot, hold there, never tween a triangle through in-between positions as if it counted.
- Show one box (or one triangle) at a time with faint ghosts and a ×n counter; never all of them at once.
- Maths ≥ 48 px, `\dfrac`, stage above y ≈ 860, rows end before x ≈ 1880.

## Scenes
**intro** (≤ 8 s). Frame 0: the 21-dot array large, "How many equilateral triangles?" at right. [0] one point-up and one point-down triangle draw along the rows (side 1 or 2 only), counter "48", red strike on "trap". [1] triangles fade, a "?" pulses over the bare dots.

**question**: full prompt card and figure up from the scene's first frame, choice chips too. [0] dots light by rows, the bottom side's 6 dots get a bracket "6". [1] one gap marked "1". [2] underline "equilateral triangles" and "all three corners among these dots". [3] chips A–E light in turn. [4] nothing new.

**asked**: [0] a small separate equilateral triangle (off the grid) with three equal tick marks. [1] two point-up triangles of sides 1 and 3 appear on the grid; a round arrow beside the small off-grid triangle hints at "direction". Don't draw a tilted one on the dots.

**try1** (pause): `<Countdown seconds={5}>`, question, figure and choices visible.

**sol1-kinds** (chapter): [0] bare grid. [1] green (3,0)-(5,0)-(5,2) "points up"; blue (2,0)-(2,1)-(3,1) "points down". [2] orange tilted star triangle p = 1, label "tilted"; a faint line along y 650 shows its side leaves the row.

**sol1-box**: [0] only the orange p = 1 triangle stays. [1] three dashed purple lines (horizontal, and the two slanted directions) start at the outside edges of the array and slide in one after the other; each stops on its corner: base on (520,650), right side on (745,520), left side on (520,390). They close into the side-3 box. [2] the three touch points pulse; pill "1 triangle → 1 box". [3] cut to the green triangle: its box lies exactly on its sides.

**sol1-inside**: box side 3 big on the grid; panel at right counts "box of side 3: 1, 2, 3".
- [0] box, side labelled 3. [1] p = 0 filled green, count 1.
- [2] three dots hop one step at the same time (small arrows, anticlockwise) to p = 1.
- [3] three pieces fill yellow with sides "1", "2" and "60°"; move copies to the panel and turn them until they lie on each other (two sides and the angle between them match).
- [4] equal ticks on the three sides of the orange triangle, count 2.
- [5] hop to p = 2, count 3; then a ghost hop to the box corners with "same as the first", count stays 3.
- [6] sketch with unequal steps (off the grid, in the panel): pieces differ, sides differ, small red cross.
- [7] "side 3 → 3 triangles", then "side k → k triangles" with tiny examples k = 1, 2.

**sol1-boxes**: rows labelled 1–6 at left. Table in the panel: columns "side k", "boxes".
- [0] a box's top dot glows. [1] dots of rows 1–5 glow, row 6 greyed ("no row below"). [2] numbers 1, 2, 3, 4, 5 beside the rows; "1 + 2 + 3 + 4 + 5 = 15". A side-1 box slides from top dot to top dot.
- [3] rows 5 and 6 grey; "1 + 2 + 3 + 4 = 10". [4] "1 + 2 + 3 = 6", "1 + 2 = 3", "1".

**sol1-total**: the table gains "triangles in each" (1, 2, 3, 4, 5) at [0] and "product": 15, 20, 18 at [1]; 12, 5 at [2]. [3] "15 + 20 + 18 + 12 + 5 = 70", chip **70 · D**, one strong beat, light confetti, chime at the END of the line.

**sol2-steps** (chapter): [0] "8 choose 4 = 70" beside "70" from Solution 1. [1] the array's side with five step marks 1–5.
- [2] the star box returns (top (1,1), side 3). Gaps, each marked as a number with a colour: below = one row, from the box's base (y 650) down to the bottom dots (y 780): **1**; left = along the base's row from (220,650) to (370,650): **1**; right: the box corner (820,650) is already on the array's edge: **0**.
- [3] along that row: left gap 1 + box 3 + right gap 0 = 4 steps, plus the gap below 1: row "1 + 1 + 0 + 3 = 5". Why: the row of dots at y 650 is 4 steps long, one less than the bottom row. Call it "the row of the box's base", no row number.
- [4] orange p = 1 triangle appears in the box; base splits at (520,650) into "1 before" (370→520) and "2 after" (520→820).

**sol2-choose**: five labelled slots: below | left | right | before | after.
- [0] 1 + 1 + 0 + 1 + 2 = 5. [1] "after ≥ 1"; ghost of "3 before, 0 after" = box. [2] one step drops into "after" and locks; "4 steps left".
- [3] 4 stars and 4 bars in a row of 8 cells. For the example: ★ | ★ | | ★ | ★ (below 1, left 1, right 0, before 1, after 1 + the locked 1). Underneath: "8 spots, choose 4".
- [4] `\dfrac{8\cdot7\cdot6\cdot5}{4\cdot3\cdot2\cdot1} = \dfrac{1680}{24} = 70`, side note "24 = orders of 4 identical dividers"; check mark. [5] two tip cards: "small picture → boxes", "huge picture → share steps".

**traps** (chapter): a card per wrong choice, struck red after its line; small grid beside them.
- [0] A: "15 + 10 + 6 + 3 + 1 = 35", "only pointing up".
- [1] B: "35 + 13 = 48"; 13 = 10 (side 1) + 3 (side 2) pointing down; "+ 22 tilted = 70".
- [2] C: "70 − 15 = 55", "side-1 boxes left out".
- [3] E: "84 − 70 = 14 too many"; the finished box table with ticks. Wording stays "too many"; no invented story.

**variant-q** (chapter): 7-row grid Q; [0] bracket "7", "28 dots"; [1] question text, "= ?".
**try2** (pause): `<Countdown seconds={5}>`, variant card visible.
**variant-a**: table with k = 1…6. [0] boxes 21, 15, 10, 6, 3, 1 (small note under 21: "1 + 2 + 3 + 4 + 5 + 6"). [1] row "× 1, 2, 3, 4, 5, 6". [2] products 21, 30, 30, 24, 15, 6. [3] "= 126", chime at END of line.

**recap** (chapter): [0] tilted triangle, box snaps around it. [1] "boxes × shapes in each box, size by size". [2] `SignOff`. Check that the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Spot them **all**" at 96 px, "all" in red. Figure: the 21 dots, big and dark, with ONE plain point-up triangle of side 2 in green ((1,0), (3,0), (3,2)). No tilted triangle, no box, no numbers, no choices.
