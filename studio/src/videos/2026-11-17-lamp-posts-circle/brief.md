# Build brief: 2026-11-17-lamp-posts-circle

AMC 8-style practice explainer (skill `.claude/skills/math-explainer/SKILL.md`, steps 4–8).
Question: `amc_practice_amc8_mixed_template:c1-772` (`python3 .claude/skills/math-explainer/scripts/pick_question.py --show amc_practice_amc8_mixed_template:c1-772`).
Answer: **D, 25**. US spelling on screen: "center", "color" (this brief says "centre" in places; never copy that onto the screen). Choices: A 15, B 18, C 24, D 25, E 30. `narration.json` (57 lines) and `verify.py` are the contract: do not change
maths or meaning (reword only when TTS mishears, and list every reworded line). Line numbers below are 1-based within each scene.
Reference builds: `2026-11-16-square-in-semicircle` (geometry figure left + KaTeX rows right), `2026-10-29-triangle-in-square`.
Hook pattern: real-world setup. The bank has NO figure: draw Figure P below from scratch.

Likely TTS reword spots: letter pairs "A M", "A B", "O B", "A D" (if blurred, "segment A M" is an OK reword); "d squared";
"thirty-six d"; "three fifths"; "twelve and a half". The key teaching surprise: the centre is OUTSIDE the triangle (7 m below the base).

## Colours (one per quantity, whole video, figure AND KaTeX)
- **triangle / posts**: ink outline 4 px; posts = small lamp-post icons (dark grey pole + warm yellow lamp #f5b50a glow) at A, B, C, with a dot exactly at the corner.
- **circular path**: thick light-grey/sand ring (#d9cbb0, 14 px, dark-mode token), thin ink centre line; it is the "path".
- **symmetry line (perpendicular bisector of BC)**: violet `C.violet` #7b61ff, dashed.
- **height AM = 18**: amber #f59f0a.
- **half base MB = 24**: primary green `C.primary` #0cc281.
- **d (OM) = 7**: violet solid (the centre slides on the violet line).
- **radius / O and its distances OA, OB = 25**: success green #21c45d only at the reveal; before that ink.
- **Solution 2 big triangle ABD / diameter AD = 50**: blue #2f80ed.
- Traps red `C.error` #ef4343; correct answer success green #21c45d.

## Figure P: posts, triangle, circle (maths coords, y up, metres; 1 m = 14 px)
Maths: B(−24, 0), C(24, 0), M(0, 0) = middle of BC, A(0, 18), centre O(0, −7), radius 25, D(0, −32) = far end of the diameter from A.
Screen: sx = 480 + 14·x, sy = 342 − 14·y. Stage left (x 100–860, y 60–820); right panel x 920–1880 for the question card / KaTeX rows
(KaTeX ≥ 56 px, rows from y 200, ~110 px apart; the longest row must end before x 1880).
- A (480, 90), B (144, 342), C (816, 342), M (480, 342), O (480, 440), D (480, 790).
- Circle: centre (480, 440), r 350 px (spans x 130–830, y 90–790; passes exactly through A, B, C, D).
- Side labels (48 px): "30" at about (290, 195) (outside, up-left of AB's middle (312, 216)), "30" at (670, 195), "48" at (480, 385) just
  BELOW the base middle — move it to (650, 380) once M / the violet line are drawn so labels never overlap.
- Vertex letters (48 px): A above (480, 50), B left (100, 342), C right (860, 342), M at (505, 375) (right of the line, below the base),
  O at (510, 455), D at (510, 812) — D sits just above the caption zone; if it collides, put "D" to the left at (440, 780).
- Check (the figure doesn't mislead): AB ⟂ BD really is a right angle (verify.py); the triangle is obtuse at A (30² + 30² < 48²).
- **Do NOT draw O or any centre dot before sol1-solve L1** (the hook is "where is the centre?"). The circle itself is part of the
  question and is drawn from frame 0.

## Scenes (per line; "shows" = the numbers that must be on screen while it's said)

- **intro** L1 (frame 0: Figure P drawn: ring path, triangle, three posts, labels 30 / 30 / 48, no letters): the three lamps light up one
  after another on "three lamp posts"; the ring pulses on "one round path"; a big soft "?" fades in near the middle of the circle on
  "a center hiding" (NOT at O's real spot: put it at the triangle's middle ~ (480, 260)).
- **question** L1–L2: question card on the right panel (the bank prompt as plain text, 44–48 px: "Three lamp posts stand at the corners
  of a triangle with sides 30, 30 and 48 meters. A circular path passes through all three posts. What is the radius of the circle, in
  meters?"). Choices row comes up WITH the card on L1 (KaTeX chips ≥ 48 px): A `15`, B `18`, C `24`, D `25`, E `30`. Full question + choices
  on screen by ~8 s. L1 shows 30, 30, 48 (labels pulse). L2 the ring pulses. L3 name line: nothing new. Fade the "?" out.
- **asked** L1 three faint grey dashed spokes from the "?" (the guessed middle, NOT O) to A, B, C with an "=" tag on each (equal lengths
  wanted). L2 chips "radius = ?" and "sides 30, 30, 48" (shows 30, 48).
- **try1** pause card `<Countdown seconds={5}>`, figure + choices still visible.

### Solution 1 (scenes sol1-line, sol1-height, sol1-where, sol1-solve)
- **sol1-line** L1 letters A, B, C appear on the posts. L2 B and C pulse together; a small "same distance from B and C?" tag.
  L3 tick marks show M splits BC into two equal halves; the violet dashed line through M at a right angle (right-angle box at M) draws from
  the top of the stage (480, 60) down to (480, 820). Two small dots step along it (stop at screen y 150 and 600, never at 440), each with two equal grey segments to B and C (equal tick marks).
  L4 the line is shown passing through A (A pulses); tag "center is on this line" (violet). No centre dot yet.
- **sol1-height** L1 "M" label; MB highlighted green with "24"; row `48 \div 2 = 24` (green). L2 triangle AMB shaded light; right-angle box at M;
  AB highlighted with "30". L3 rows `30^2 = 900`, `24^2 = 576`. L4 row `900 - 576 = 324 = 18 \times 18`; AM highlighted amber with "18".
  Keep chips `AM = 18`, `MB = 24` at the top of the panel for the rest of Solution 1.
- **sol1-where** L1 a trial dot at M (grey); grey segments M→A tagged "18" (amber) and M→B tagged "24" (green); a red "≠" between the tags.
  L2 the trial dot moves UP the violet line in steps (maths y = 6, then 12: screen (480, 258), (480, 174)); its grey segment to A shrinks
  and to B grows; NO length numbers (a live tag would pass through 25); a red "B farther" ✗ at each stop. Then it returns to M.
  L3 the dot moves DOWN in steps (maths y = −3, −5: screen (480, 384), (480, 412)); both segments grow and a small red "gap" bar between
  them shrinks; NO numbers. Tag "they meet BELOW the base!" (violet). Never stop at y = −7 (that's the answer spot).
- **sol1-solve** L1 O appears at (480, 440) as a violet dot labelled "O"; OM marked violet "d"; OA = amber 18 + violet d (two-coloured
  segment), tag `OA = 18 + d`. L2 right triangle O-M-B shaded, right-angle box at M, legs "d" and "24", OB drawn ink; tag `OB` as slanted side.
  L3 row `(18 + d)^2 = d^2 + 24^2` (keep `24^2` here; it becomes 576 on L5). L4 an area square beside the row (small, in the panel or under the rows): side split 18 | d, pieces
  labelled `18^2 = 324`, `18d`, `18d`, `d^2`; row `(18+d)^2 = d^2 + 2 \times 18d + 324`.
  L5 `d^2` struck on BOTH sides of the L4/L3 equation (strike every `d^2` term, so the row stays true), and `24^2` becomes `576`:
  row `36d + 324 = 576` (shows 576 = 24 squared; 36 = 2 × 18 from L4). L6 row `36d = 576 - 324 = 252`.
  L7 row `d = \dfrac{252}{36} = 7`; the violet OM tag becomes "7"; "7 m below the base" tag. L8 row `r = 18 + 7 = 25` (success green),
  OA turns green with "25"; `<Answer>` "D · 25" with the chime at the END of the line; choice D chip turns green; the circle ring briefly
  glows green with O at its centre. L9 OB turns green; triangle O-M-B tagged "7, 24, 25"; row `7^2 + 24^2 = 49 + 576 = 625 = 25^2`.

### Solution 2: the long diameter (scene sol2) — clear the Solution 1 rows, keep Figure P with O, M, labels
- L1 the violet symmetry line pulses; the blue line draws ON it from A, down through M and O, to the bottom of the circle
  (D lies on the ray from A through M: that's why the two triangles share the angle at A). L2 "D" appears at (480, 790); AD blue, tag "AD = diameter = 2r".
- L3 segment B→D draws (blue); triangle ABD outlined blue (A-B-D). L4 right-angle box at B (blue), tag "90°".
- L5 small triangle AMB shaded amber-ish, big triangle ABD outlined blue; the angle at A gets an arc mark shared by both.
- L6 row `\dfrac{AM}{AB} = \dfrac{18}{30} = \dfrac{3}{5}` (shows 18, 30, 3/5). L7 row `\dfrac{AB}{AD} = \dfrac{3}{5}` then `30 = \dfrac{3}{5}\,AD`.
- L8 rows `\tfrac{1}{5}\,AD = 10` (use `\dfrac`), `AD = 5 \times 10 = 50`, then `r = 50 \div 2 = 25` (green); AD tag "50". (No new answer badge; a small green check.)
- L9 tag "know the height? one ratio".

### Common traps (scene traps) — each line a red trap card on the right; Figure P stays
- L1 a chord-vs-diameter demo: a grey chord of the circle rotating to become the diameter AD (blue), tag "longest line across = diameter".
- L2 BC highlighted with "48"; rows `\text{diameter} \ge 48`, `r \ge 24` (keep `r \ge 24` as a chip for L3–L4).
- L3 card `A: 15 = 30 \div 2`; a small red circle drawn with AB as its diameter (centre AB's middle (312, 216), r 15 m = 210 px) — it misses C;
  tag "15 < 24". NOTE: this circle reaches screen y ≈ 6 and the L5 one too (top at y 6): clip both to the stage (y ≥ 60) or draw
  only the arcs below y 60 — they must not cover the chapter pill. L4 card `B: 18 = AM`; amber AM pulses; tag "18 < 24". L5 card `C: 24`; red circle centred at M (480, 342), r 24 m = 336 px:
  passes B and C but misses A (A is 18 away: tag "MA = 18"). L6 card `E: 30 = AB`; AB pulses red; tag "AB joins two posts". (Do NOT draw a
  r = 30 circle at a post; it isn't needed.) L7 habit card: "Before solving: radius ≥ half the longest side" with 15 and 18 chips struck red.

### Your turn (variant, try2, variant-answer) — Figure V
New triangle 20, 20, 24: maths B(−12, 0), C(12, 0), M(0, 0), A(0, 16), centre O(0, 3.5), radius 12.5, D(0, −9).
Scale 1 m = 28 px: sx = 480 + 28·x, sy = 538 − 28·y → A (480, 90), B (144, 538), C (816, 538), M (480, 538), O (480, 440), D (480, 790);
circle centre (480, 440), r 350 px (same screen circle as Figure P; that's fine). Labels "20", "20", "24".
- **variant** L1 Figure V appears (ring, triangle, posts, labels 20 / 20 / 24 only; NO centre, no height, no numbers beyond 20, 20, 24).
  Card: "Triangle 20, 20, 24 m. Radius of the circle through all three posts?" L2 ring pulses.
- **try2** pause card `<Countdown seconds={5}>`, Figure V visible. Nothing that hints at the answer or at where the centre is.
- **variant-answer** L1 MB green "12"; rows `24 \div 2 = 12`, `20^2 = 400`, `12^2 = 144`. L2 row `400 - 144 = 256 = 16 \times 16`; AM amber "16".
  L3 blue AD (on the symmetry line) + BD with the right angle at B; row `\dfrac{AM}{AB} = \dfrac{16}{20} = \dfrac{4}{5}`.
  L4 rows `20 = \dfrac{4}{5}\,AD`, `\dfrac{1}{5}\,AD = 5`, `AD = 25`; AD tag "25".
  L5 row `r = 25 \div 2 = 12.5` (green); answer badge `12.5` with the chime at the END of the line.
  L6 O appears at (480, 440), OA tagged "12.5". L7 row `16 - 12.5 = 3.5`; OM tagged "3.5" (violet), O is now INSIDE the triangle (pulse).
  In Figure V / the variant panel, never show 25 before L4, 12.5 before L5, or 3.5 before L7, and nothing of the solution before the
  pause ends. (25 as the ORIGINAL answer is fine elsewhere; clear the Solution 1/2 chips before the variant.)

### Recap
- L1 Figure P with O and equal green spokes OA, OB, OC (tag "equally far"). L2 the violet perpendicular line through the middle of BC with its
  right-angle box; also a faint second one through the middle of AB (centre (312, 216), at right angles to AB) that passes through O
  — it really does (O is equally far from A and B). L3 O slides down the violet line from M to its spot, with a "outside!" tag.
  L4 `<SignOff start={at(scene, 3, 0.1)} text="Picture the circle!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook (96 px) **"Where's the Center?"**; Figure P big: ring path, triangle, three lit lamp posts, side labels 30 / 30 / 48,
and a big red/violet "?" inside the triangle. No O dot at its true spot, no 25, no 7, no choices, no captions.

## meta.json text
- **title** (64 chars): `AMC 8 Practice: Circle Through Three Points — Where's the Center?`
- **description**:
  ```
  AMC 8 practice problem on the circle through the three corners of a triangle (circumradius), solved with the Pythagorean theorem and similar triangles (Level 5 of 5).
  Three lamp posts stand at the corners of a 30-30-48 triangle, and a round path passes through all three. How big is the circle?
  Find the center on the line of symmetry, then check it with a quick diameter trick. Plus the common traps and a taller-triangle challenge.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Three lamp posts stand at the corners of a triangle with sides 30, 30 and 48 meters. A circular path passes through all three posts. What is the radius of the circle? Comment your answer before you watch the solution!`
- `"created": "2026-11-17"`, `"question_id": "amc_practice_amc8_mixed_template:c1-772"`, `"posts": []`.
