# Builder brief: 2026-11-19-squares-in-a-row

Question `amc_practice_amc8_geometry_template:c1-221` (no bank figure; draw the squares yourself). Answer **D = 66**.
Variant (seven squares, sides 1–7) answer **88**. `narration.json` (49 lines) + `verify.py` are the contract: don't change
maths or meaning; list any reworded line. Line numbers are 0-indexed within each scene (L0 = first line).
Hook pattern: **guess-first** (intro L0 asks the viewer to guess which ORDER is best; no number, nothing rules out a choice).
`caption_digits: true` is set, so captions show digits. No `captions` overrides needed.

Choices (letters fixed): A `54`, B `60`, C `64`, D `66`, E `84`.
Prompt on screen: "Squares with sides 1, 2, 3, 4, 5 and 6 are placed in a row in some order, with their bottoms on one line
and each touching the next. What is the largest possible perimeter of the whole shape?"

## Global rules
- **Never show 66, "D" as a result, or the best order 6, 1, 5, 2, 4, 3 before `sol1-best` L3** (the order appears on L3,
  the 66 only on L5). Never show 88 or the order 7, 1, 6, 2, 5, 3, 4 before `variant-answer` L2 / L4 (88 only on L4).
  Never show 54 / 60 / 64 as results before their trap lines (choices row excepted). 84 first appears as a result on `sol1-hide` L1 (choices row excepted).
- **No running perimeter counter** while tracing an outline (it would sweep through choice values). Numbers pop in on their lines.
- **Before the pause (intro, question, asked, try1):** the six squares in the jumbled order **3, 1, 5, 6, 4, 2**, drawn
  TRUE to scale (the side labels are the data; the squares' sizes must match them). Its perimeter is 58 (verify.py), which
  is nearest choice 60, not 66, so measuring the picture can't give the answer. Never write 58 anywhere.
  Each square labelled with its side (48 px+) inside it (the 1-square: label just above it).
- Stage above y ≈ 860 (captions below). Labels ≥ 48 px. Equation rows on a right panel, one idea per row, ending before x ≈ 1880.

## Figure system
- Maths coords, y up, unit = one side unit. A row of squares with sides `a1..an`: square k occupies
  x from `S_k = a1+…+a(k-1)` to `S_k + ak`, y from 0 to ak. Total width 21 (seven squares: 28).
- Suggested scale for six squares: 50 px per unit → 1050 × 300 px. Baseline (y = 0) at screen y ≈ 760, left end at screen
  x ≈ 90 (screen x = 90 + 50·x, screen y = 760 − 50·y). Right panel x ≈ 1190–1880 for rows. For the full-width moments
  (sol2 walk) you may centre the row instead.
- Square fill: soft tints (e.g. primary `#0cc281` at 18 %), outline ink. The **outline of the whole shape** = thick primary
  stroke. **Hidden join pieces** = red `#ef4343` thick segments. **Walls** (sol2) = secondary `#7b61ff`.
- Orders and their join positions (x of the join, shorter side = length of the hidden piece from y = 0 up):
  - Question figure **3,1,5,6,4,2**: starts 0,3,4,9,15,19; joins x=3 (1), 4 (1), 9 (5), 15 (4), 19 (2).
  - Best **6,1,5,2,4,3**: starts 0,6,7,12,14,18; joins x=6 (1), 7 (1), 12 (2), 14 (2), 18 (3).
    Walls (x: from → to): x=0: 0→6 (up 6), x=6: 6→1 (down 5), x=7: 1→5 (up 4), x=12: 5→2 (down 3), x=14: 2→4 (up 2),
    x=18: 4→3 (down 1), x=21: 3→0 (down 3). Walls sum 24.
  - Small to big **1,2,3,4,5,6**: starts 0,1,3,6,10,15; joins x=1 (1), 3 (2), 6 (3), 10 (4), 15 (5).
  - Trap C **6,1,5,3,4,2**: starts 0,6,7,12,15,19; joins x=6 (1), 7 (1), 12 (3), 15 (3), 19 (2).
  - Variant figure **3,6,1,5,7,2,4** (before the pause; true to scale; its perimeter 84 is never shown). 40 px/unit → 1120 × 280.
  - Variant best **7,1,6,2,5,3,4**: starts 0,7,8,14,16,21,24; joins x=7 (1), 8 (1), 14 (2), 16 (2), 21 (3), 24 (3).
- When squares move to a new order, animate them sliding as whole squares (lift, slide, drop), never resizing.

## Scenes
**intro** (chapter "The question"): one line, 11 words. Question figure (3,1,5,6,4,2) on screen from frame 0.
Hook text: "Which order gives the longest outline? Guess!" (no number). Optional "?" chips swapping two squares softly,
but end on the question order; never show the best order.

**question**: full prompt card + choices row (A 54, B 60, C 64, D 66, E 84) next to / above the figure, all up by ~8 s.
L0 side labels 1…6 pulse in turn. L1 the baseline flashes; the touching sides between neighbours flash. L2 choices row highlight.

**asked**: L0 name line (no visual change). L1 trace the whole outline of the question figure once with the primary stroke
(a moving dot around it; no number). Note "we pick the order" with two small swap arrows; goal chip "longest outline".

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question + figure still visible.

**sol1-hide** (chapter "Solution 1: what the joins hide"):
- L0 the six squares spread apart with gaps; row `1 + 2 + 3 + 4 + 5 + 6 = 21`.
- L1 every square's outline glows; row `4 × 21 = 84`.
- L2 inset: just the 5-square and the 2-square, sliding together until they touch (2 on the right of 5).
- L3 the touching piece (length 2, from the bottom up) turns red on both squares; label "2"; row `2 + 2 = 4` ("join costs 4").
- L4 rule card: "each join costs 2 × the shorter side". Back to a row of six with 5 join marks numbered 1–5; "5 joins".
- L5 row: `perimeter = 84 − 2 × (5 shorter sides)`; "want them small" with a down arrow.

**sol1-best**:
- L0 the 6-square with a note "never the shorter side"; any square shown with its ≤ 2 neighbour slots (left and right).
- L1 the 1-square between two bigger squares: two red pieces of length 1, note "1 is shorter at 2 joins, at most";
  then "same for 2, 3, …".
- L2 row: `1 + 1 + 2 + 2 + 3 = 9` (label "smallest possible").
- L3 the squares slide into **6, 1, 5, 2, 4, 3**; the five join pieces turn red with labels 1, 1, 2, 2, 3 (x = 6, 7, 12, 14, 18);
  check mark "Yes!".
- L4 row: `84 − 2 × 9 = 84 − 18`.
- L5 row: `= 66`; answer badge "66 → D", highlight choice D; chime at the END of the line. Strong motion beat: the outline of
  the best row draws itself in primary green.

**sol2** (chapter "Solution 2: walk the skyline"):
- L0 best row centred; a walker dot starts at the bottom-left corner.
- L1 bottom edge highlights, label `21`; then the six tops highlight one by one, label `6 + 1 + 5 + 2 + 4 + 3 = 21`.
- L2–L3 the walls highlight in violet in order with their labels as said: `6↑ 5↓ 4↑ 3↓` (L2), `2↑ 1↓ 3↓` (L3), then
  row `6 + 5 + 4 + 3 + 2 + 1 + 3 = 24` at the end of L3. (Positions in the figure system above.)
- L4 row: `21 + 21 + 24 = 66` ✓; then "taller walls?" with a question mark.
- L5 list the 8 heights along the walk: `0, 6, 1, 5, 2, 4, 3, 0`; each wall as a bracket between neighbours; each height
  value appears in two brackets (the ground 0 at both ends). Text: "each wall = taller end − shorter end".
- L6 row (green): taller ends ≤ `6 + 6 + 5 + 5 + 4 + 4 + 3 = 33`.
- L7 row (red): shorter ends ≥ `0 + 0 + 1 + 1 + 2 + 2 + 3 = 9`.
- L8 row: `walls ≤ 33 − 9 = 24` and a check "our row: 24".
- L9 tip card: "Row of steps? bottom + tops + walls".

**traps** (chapter "Common traps"): one red trap card per choice, the sums on the card, figure beside it.
- L0 E: six squares apart, `4 × 21 = 84` (red, struck: strike the 84 too); note "joins hide sides".
- L1–L3 A: squares slide into 1,2,3,4,5,6 (staircase); red join pieces 1, 2, 3, 4, 5; rows `1 + 2 + 3 + 4 + 5 = 15`,
  `84 − 2 × 15 = 54` (red, struck through including 54). L3 note "each small square: one bigger neighbour → bigger sides hide".
- L4–L6 C: squares slide into 6,1,5,3,4,2; the 2 at the right end circled "end: 1 neighbour"; red pieces 1, 1, 3, 3, 2;
  rows `1 + 1 + 3 + 3 + 2 = 10`, `84 − 2 × 10 = 64` (red, struck incl. 64).
- L7–L8 B: best row back; the left wall (x = 0, height 6) greyed out / dashed "skipped"; rows `24 − 6 = 18`,
  `21 + 21 = 42`, `42 + 18 = 60` (red, struck incl. 60).

**variant** (chapter "Your turn: seven squares"): variant figure 3,6,1,5,7,2,4, true to scale, labels 1–7, NO outline
highlight, no joins marked. Text: "Squares with sides 1 to 7 in a row, bottoms on one line, each touching the next.
Largest possible perimeter?"
**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant figure visible.

**variant-answer** (chapter "Seven squares: the answer"):
- L0 rows `1 + 2 + … + 7 = 28`, `4 × 28 = 112`.
- L1 "7 squares → 6 joins"; "7 never shorter; each side shorter ≤ 2 times"; row `1 + 1 + 2 + 2 + 3 + 3` (no total yet).
- L2 `= 12`; squares slide into 7,1,6,2,5,3,4 with red pieces 1, 1, 2, 2, 3, 3.
- L3 row `112 − 2 × 12 = 112 − 24`.
- L4 `= 88`; answer badge 88, chime at line end; outline draws itself.

**recap** (chapter "Recap"):
- L0 card: "each join hides 2 × its shorter side".
- L1 card: "small squares go between bigger ones (shorter side twice each)", with the best row 6,1,5,2,4,3 as a small icon.
- L2 `<SignOff start={at(scene, 2, 0.1)} text="Build the longest skyline!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): "Which Order Wins?". Figure: the question order 3, 1, 5, 6, 4, 2, big, labelled,
true to scale, with a curved swap arrow between two squares. Never the best order, no perimeter number, no choices.

## meta.json (step 7)
- title: `Six Squares, One Row: Which Order Wins? | AMC 8 Geometry` (56 chars)
- description:
```
Six squares with sides 1 to 6 stand in a row. Which order gives the whole shape its longest perimeter?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on the perimeter of squares placed in a row, solved by counting what each join hides and by walking the skyline. (Level 5 of 5)
See why some orders give a longer outline than others, and prove that no order beats the best one.
Then try a row of seven squares yourself.

<chapter lines from tts.py>
```
- pinned_comment: `Squares with sides 1, 2, 3, 4, 5 and 6 are placed in a row, bottoms on one line, each touching the next. What is the largest possible perimeter? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_geometry_template:c1-221`, posts `[]`.
