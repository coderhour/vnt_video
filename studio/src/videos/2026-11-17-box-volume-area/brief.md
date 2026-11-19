# Build brief: 2026-11-17-box-volume-area

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-624` (difficulty 5). Answer **3, choice C**.
Variant (shortest edge 3) answer **5**. `narration.json` (52 lines) and `verify.py` are the contract: don't change maths
or meaning (reword only for TTS, and list every reworded line). `caption_digits` is on.
Line numbers are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860. No figure in the bank: draw the box yourself (Figure X below).

Bank prompt (show verbatim on the question card): "A box has whole-number edge lengths, and its shortest edge is 4. Its
volume, in cubic units, equals its surface area, in square units. How many different boxes like this are there?"
Choices (letters fixed): A 1, B 2, C 3, D 4, E 5.

Hook pattern: **real-world setup** (sugar cubes inside = paper squares wrapping it). Paid off in `sol1-check`
(4 × 5 × 20: 400 cubes, 400 squares).

## Global rules
- Never show "3 boxes" / the count 3 / the answer badge before `sol1-try` L9 (L8 lists the three boxes without a count). Never show 5 as the
  variant's count before `variant-answer` L6. The variant's box list (7, 42 …) appears only from `variant-answer` L5–L6.
- Never show 400 (or the 4 × 5 × 20 box) in intro/question/asked: the intro box has edge 4 and "?" edges only.
- Variables are italic `b`, `c` in KaTeX (`bc`, `4b + 4c`). Write products as `4bc`, `(b-4)(c-4) = 16`. No exponent "c²" anywhere
  (trap A says "c times c": write `c \times c = 8c`).
- Fractions: none needed. `c = 7.2` is NOT said, don't show it (b = 7 row ends in `3c = 28` + red "not whole").
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Keep each idea on its own row.
- Shown == said: the "numbers on screen" listed per line below are the full set for that line.

## TTS note
The letters "b c" (= b times c) are said often and on purpose. If `--check` mishears one ("busy", "see"), reword that
line to "b times c" and list it in your report.

## Colors (one meaning each, whole video)
- Edge 4 = primary green #0cc281; edge b = violet #7b61ff; edge c = blue #3c83f6 (labels, strips and factor parts reuse these:
  the "4-wide" strips green, the leftover rectangle amber #f59f0a, the 4 × 4 corner / overlap red-pink #ec4899).
- Traps red #ef4343, answer success #21c45d.

## Figure X: the box (intro, question, asked, sol1-setup, sol1-check, Thumb)
An oblique 3D box (cabinet projection: front face rectangle, depth drawn up-right at 45°, half length). Front face
width = c (long, blue), height = 4 (short, green), depth = b (violet). Suggested: front face x 700–1220, y 420–620 (c drawn 520 px,
4 drawn 200 px), depth offset (+160, −160). Labels: "4" on the vertical front edge (left), "b" on the depth edge, "c" on the bottom
front edge, each ≥ 56 px in its color. In intro/question b and c show "?" instead of letters until `asked` L1.
Optional for intro/sol1-check: a faint unit-cube lattice on the front face (only for the 4 × 5 × 20 box in sol1-check) and a
"paper" layer (light grid on the faces). Do not count cubes on screen anywhere.

## Figure R: the rectangle picture (sol2, variant-answer L4, recap L1)
Maths-style rectangle b wide (horizontal), c tall (vertical), drawn generic (no unit grid): x 260–860, y 160–820 (600 × 660, so
it looks taller than wide, matching b ≤ c). Labels "b" under the bottom edge (violet), "c" left of the left edge (blue).
- Left strip: x 260–420 (4 wide: draw 160 px), full height, green 35% fill, label "4" above its top edge, area tag `4c`.
- Bottom strip: y 660–820 (4 tall), full width, green 35% fill, label "4" right of it, area tag `4b`.
- Overlap corner: x 260–420, y 660–820, pink fill (stronger), tag `4 \times 4 = 16` "counted twice".
- Leftover: x 420–860, y 160–660, amber 35%, labels `b - 4` (under its bottom, inside) and `c - 4` (on its left side).
Equation rows on a right panel x ≈ 1000–1860.

## Scenes

**intro** (chapter "The question", ONE line, 15 words, ≤ 8 s). Frame 0: the question card is ALREADY on screen across the
top (prompt ≥ 48 px + choice chips A–E), Figure X below it with edges "4", "?", "?". On "sugar cubes" a few small cubes drop into
the open box (or a cube icon + "cubes inside" tag); on "paper squares that wrap it" a light square-grid "paper" wraps the faces
(icon + "squares outside" tag), then an "=" sign pops between the two tags. No numbers besides 4.

**question** (question card stays)
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep "whole-number edge lengths" and "shortest edge is 4"; the "4" edge of Figure X glows green.
- L3 Mark-sweep "volume … equals its surface area"; tags under the box: `volume` = `surface area`.
- L4 choice chips pulse as read (1, 2, 3, 4, 5).

**asked** (question card shrinks to a top strip)
- L1 Figure X labels become `b` (violet) and `c` (blue); chips `b \le c`, `b \ge 4`, `c \ge 4` (on screen: "4").
- L2 Figure X (letters b, c, 4) rotates a quarter turn (b and c edges swap places), tag "= same box", then chip
  "count each box once". No numbers besides 4.

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-setup** (chapter "Solution 1: try each b"; Figure X small on the left x 120–700, rows on the right x 800–1860)
- L1 row `V = 4 \times b \times c = 4bc`. Numbers: 4.
- L2 the three face pairs of Figure X flash in turn (front/back 4 × c, top/bottom b × c, sides 4 × b, in the order said: 4 by b,
  4 by c, b by c), each with a "× 2" tag; mini list `4b`, `4c`, `bc` (each "× 2").
- L3 row `SA = 2(4b + 4c + bc)`.
- L4 row `4bc = 2(4b + 4c + bc)`, then under it `2bc = 4b + 4c + bc` with a "÷ 2" arrow between.
- L5 an arrow "− bc on both sides" leads to the new row `bc = 4b + 4c` (no strike-through). Box it green: it stays
  pinned at the top-right through `sol1-try` and `sol2`.

**sol1-try** (a table builds on the left, x 140–1100: columns `b` | equation | `c`; pinned `bc = 4b + 4c` top-right)
- L1 row b = 4: `4c = 16 + 4c` → red ✗ "never equal". Numbers: 4, 16.
- L2 row b = 5: `5c = 20 + 4c` → `c = 20` green ✓. Numbers: 5, 20.
- L3 row b = 6: `6c = 24 + 4c`, `2c = 24` → `c = 12` ✓. Numbers: 6, 24, 2, 12.
- L4 row b = 7: `7c = 28 + 4c`, `3c = 28` → red ✗ "not whole". Numbers: 7, 28, 3.
- L5 row b = 8: `8c = 32 + 4c`, `4c = 32` → `c = 8` ✓. Numbers: 8, 32, 4.
- L6 right panel "When do we stop?": row `b \le c \Rightarrow 4b + 4c \le 8c`. Numbers: 8.
- L7 row `b \ge 9 \Rightarrow bc \ge 9c > 8c` red "too big"; a stop bar drawn under the b = 8 table row "b stops at 8".
- L8 the three ✓ rows light up; three small box cards (no count shown) `4 × 5 × 20`, `4 × 6 × 12`, `4 × 8 × 8`.
- L9 "That's three boxes!" reveal (the one strong motion beat): `3` boxes, Answer badge "C", chime at the END of the line.

**sol1-check** (Figure X resized as the 4 × 5 × 20 box: front face c = 20 long, height 4, depth 5)
- L1 row `4 \times 5 \times 20 = 400` + cube icon "400 cubes".
- L2 the face pairs flash with their areas `4 \times 5 = 20`, `4 \times 20 = 80`, `5 \times 20 = 100`; row
  `2 \times (20 + 80 + 100) = 400` + paper icon "400 squares"; then `400 = 400` green ✓ (ties back to the hook tags).

**sol2** (chapter "Solution 2: a rectangle picture"; Figure R; pinned `bc = 4b + 4c` top-right)
- L1 Figure R outline draws; labels b, c; tag `area = bc` inside.
- L2 left strip shades green; label "4" and tag `4c`.
- L3 bottom strip shades green; label "4" and tag `4b`.
- L4 corner turns pink; tag `4 \times 4 = 16` + "counted twice".
- L5 leftover turns amber; labels `b - 4`, `c - 4`.
- L6 right panel row: `bc = 4b + 4c` with the two strip tags pointing to `4b`, `4c`; note "corner counted twice".
- L7 the amber leftover and the pink corner pulse together; row `\text{leftover} = 16`.
- L8 row `(b - 4)(c - 4) = 16` (big, boxed). Then a small aside: `b = 4 \Rightarrow` leftover width `0` → red ✗ (show the amber
  rectangle squashing to zero width briefly, then back). Numbers: 4, 16, 0.
- L9 three factor cards appear as said: amber rectangles drawn on a small unit grid: `1 × 16`, `2 × 8`, `4 × 4` (width = smaller
  part = b − 4, height = c − 4). Tag "smaller part = b − 4". Don't draw 8 × 2 or 16 × 1.
- L10 under each card, "+ 4" arrows: `b = 5, c = 20`; `b = 6, c = 12`; `b = 8, c = 8`; badge "3 again" green ✓.
- L11 "when?" card: "product = sum like 4b + 4c → every box at once".

**traps** (chapter "Common traps"; one red card per trap, choice chip on the left)
- L1 card A (1): row `b = c`: `c \times c = 4c + 4c = 8c \Rightarrow c = 8`; only the `4 × 8 × 8` box card, the other two greyed with "missed" → `1` ✗.
  Numbers: 1, 4, 8.
- L2 card B (2): the three factor cards from sol2 L9 with the `4 × 4` card greyed "missed: both parts match" → `2` ✗. Numbers: 2, 4.
- L3 card D (4): list `b - 4 = 1, 2, 4, 8` (four chips) → `4` ✗. Numbers: 4, 1, 2, 8.
- L4 the `8` chip expands: `8 \times 2 = 16` → `b = 12, c = 6` → arrow "= the 6 × 12 box again" (box card `4 × 6 × 12` from sol1 highlighted).
  Numbers: 8, 2, 12, 6.
- L5 card E (5): heading "both orders". Number: 5.
- L6 five pair chips appear as said: `(1, 16)`, `(16, 1)`, `(2, 8)`, `(8, 2)`, `(4, 4)`; the two swapped ones `(16, 1)`, `(8, 2)` get
  a red "same box" link to their partners → `5` ✗.

**variant** (chapter "Your turn: shortest edge three")
- L1 card: "Same question: a box has whole-number edges, shortest edge **3**, volume = surface area. How many boxes?" with
  Figure X relabelled `3`, `b`, `c`. No choices.
  (Chapter "Your turn" is variant + try2 ≈ 13 s; watch tts.py's chapter warning, add hold to `variant` if it dips under 10 s.)

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Shortest edge three: the answer"; rows on the right, small figure on the left)
- L1 rows `V = 3bc`, `SA = 2(3b + 3c + bc)`.
- L2 rows `3bc = 6b + 6c + 2bc`, then `bc = 6b + 6c` (boxed). Numbers: 3, 6, 2.
- L3 row `b \le 6 \Rightarrow bc \le 6c < 6b + 6c` red ✗; then `b \ge 7` green. Numbers: 6, 7.
- L4 Figure R small (left), strips labelled `6`, corner `6 \times 6 = 36`; row `(b - 6)(c - 6) = 36`. Numbers: 6, 36.
- L5 five factor chips as said: `1 × 36`, `2 × 18`, `3 × 12`, `4 × 9`, `6 × 6`.
- L6 "+ 6" arrows under the first and last chips only: `3 × 7 × 42` under `1 × 36`, `3 × 12 × 12` under `6 × 6`, with "…"
  under the middle three (the voice names only these two boxes). Then `5` boxes reveal, chime at END of the line.

**recap** (chapter "Recap")
- L1 Figure R mini + rows `bc = 4b + 4c` → `(b - 4)(c - 4) = 16`.
- L2 three factor cards (1 × 16, 2 × 8, 4 × 4), tag "smaller part first → each box once".
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go wrap some boxes!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Volume = Surface Area?"** ("= Surface Area?" may wrap to a second line; accent the "=" in
green). Figure: Figure X big, edges `4`, `?`, `?` (green 4, violet/blue "?"), with a few unit cubes visible on top and a light
paper-grid on one face. No 3, no box list, no choices, no captions.

## meta.json text
- title: `AMC 8 Practice: Box Volume Equals Surface Area — How Many Boxes?` (63 chars)
- description line 1: `AMC 8 practice problem on a box whose volume equals its surface area, solved by testing each edge length and with a rectangle picture that turns the equation into a factor pair. (Level 5 of 5)`
- description lines 2–4:
  `A box has whole-number edges and a shortest edge of 4. It holds exactly as many unit cubes as the unit squares that cover it.`
  `Vantee sets up the equation, tries each edge in turn, shows a rectangle trick that finds every box at once, and explains every wrong choice.`
  `Then try the variant: the same question with a shortest edge of 3.`
  (then a blank line and the chapter lines from tts.py)
- pinned_comment: `A box has whole-number edges, and its shortest edge is 4. Its volume equals its surface area. How many different boxes like this are there? 1, 2, 3, 4 or 5? Comment your answer before you watch the solution!`
