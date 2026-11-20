# Builder brief: 2026-11-19-paths-under-diagonal

Question `amc_practice_amc8_mixed_template:c1-574`. Answer **42, choice C** (index 2).
`python3 verify.py` brute-forces all 252 paths and checks every number below (table, mirror pairing, traps, variant).
Do not change any maths or line meaning. 49 lines. Hook pattern: **surprise** ("every path that pokes above this line has a
secret twin that ends somewhere else": true, proven in sol2-flip; it says nothing about size, so no choice is eliminated).
Builds on `2026-11-12-pascal-lattice-paths` (left + below rule), but stands alone; reuse its lattice helpers (`lat.tsx`) if handy.

## Visual language (all scenes)
- **No bank figure.** Draw a maths-plane lattice (y UP, like `2026-10-29-triangle-in-square`): points (x, y), 0 ≤ x, y ≤ 5,
  unit ≈ 120 px, dots r ≈ 8, thin grid lines. Main grid on the left half, above y ≈ 860 on screen.
- **Diagonal** y = x: solid line, primary `#0cc281`, 6 px. The region above it (y > x, inside the square) lightly shaded grey with a
  small "off limits" tag; points there are dimmed. Points ON the diagonal are normal (allowed).
- **Dashed line** y = x + 1 (secondary `#7b61ff`, dashed) appears only from sol2-flip L1 on. For sol2 the canvas must also show
  row y = 6 (at least x = 0..4) so the point (4, 6) is on screen: extend the lattice up one row (faint) in sol2.
- **Paths** step dot to dot (never tween diagonally across a cell). Good path = primary green; bad path = error red `#ef4343`;
  flipped part / twin = secondary purple.
- **Table numbers**: >= 48 px inside small round badges at the lattice points; forbidden points show **0** in grey (the narration
  says "They get a zero").
- KaTeX >= 56 px, `\times`, `\dfrac` for the products-over-products, one idea per row, rows end before x ≈ 1880.
  No "!", no "C(10,5)", no "choose".
- `caption_digits` is on and `captions` overrides are in narration.json (coordinates show as "(4, 6)"); keep captions ≤ 2 lines.
- Off-scale: nothing labelled can be measured for the answer (a plain unit lattice, no lengths). The only rule: never show 42 (or
  90) before its reveal line, and no running path counter before sol1-fill L5.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 15 words)
- Grid + diagonal + shaded "off limits" half on screen from frame 0. A red path steps (0,0)→(1,0)→(1,1)→(1,2) (pokes above),
  then on to (5,5) (use the sol2-flip L1 path exactly); a purple "twin" tail peels off from (1,2) (the sol2-flip L2 points) and ends
  at (4,6), outside the square, marked with a "?" (do NOT label (4, 6) here). The lattice needs a faint row y = 6 from frame 0 so
  the twin isn't cropped. Tag "secret twin?". Shown: none.

**question**
- L1 question card on the right: "A path goes from (0, 0) to (5, 5), one unit right or up each step." Corners (0,0) and (5,5) pulse,
  axis labels 0..5 on both axes. Shown: 0, 0, 5, 5, axis ticks 0–5 (the "five by five" said).
- L2 card adds: "It never visits a point with y > x, but it may touch the line y = x." Diagonal pulses; shaded half pulses. Shown: same.
- L3 card adds "How many such paths are there?" and the choice row `(A) 14 (B) 32 (C) 42 (D) 126 (E) 252`. Shown: the choices.
- L4 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 tag "10 steps = 5 right + 5 up" (small R/U chips: R R R R R U U U U U). Shown: 10, 5, 5.
- L2 green staircase path (0,0)→(1,0)→(1,1)→(2,1)→(2,2)→…→(5,5) with ✓ "hugs the line"; then a second green path along the bottom
  (0,0)→(5,0) then up to (5,5), ✓. Shown: none.
- L3 goal card: "Count the paths that stay on or below y = x". Shown: none.

**try1** pause card, `<Countdown seconds={5}>`, grid + question + choices visible. No working.

**sol1-rule** (chapter "Solution 1: a counting table")
- L1 badge "?" at a sample point, e.g. (3,1); title "number = good paths that reach this point". Shown: none.
- L2 at (3,1): two arrows into it, from (2,1) "from the left" and from (3,0) "from below". Shown: none.
- L3 rule box: `\text{point} = \text{left} + \text{below}`. Shown: none.
- L4 every point above the diagonal gets a grey **0** badge. Shown: 0s.
- L5 bottom row fills 1, 1, 1, 1, 1, 1 (one at a time, left to right) with a green straight-right path. Shown: 1 ×6 (+ 0s).
- L6 at (2,2): its left neighbour (1,2) (a grey 0) flashes; an arrow from (2,1) up to (2,2); rule box adds
  "on the diagonal: copy the number below". Shown: 0s, bottom 1s.

**sol1-fill** (the reveal; rows fill one badge at a time on the spoken words; previous rows stay)
- L1 row y = 1: (1,1) = 1 (copy arrow from (1,0)), (2,1) = 2 with mini sum `1 + 1 = 2`, then 3, 4, 5. Shown: 1, 1, 1, 2, 3, 4, 5.
- L2 row y = 2: (2,2) = 2 (copy), (3,2) = 5 `2 + 3 = 5`, (4,2) = 9 `5 + 4 = 9`, (5,2) = 14 `9 + 5 = 14`.
  Shown: 2, 2, 3, 5, 5, 4, 9, 9, 5, 14.
- L3 row y = 3: (3,3) = 5 (copy), (4,3) = 14 `5 + 9 = 14`, (5,3) = 28 `14 + 14 = 28`. Shown: 5, 5, 9, 14, 14, 14, 28.
- L4 row y = 4: (4,4) = 14 (copy), (5,4) shows a "?" badge with mini sum `14 + 28 = ?`. Shown: 14, 14, 28. Never 42 yet.
- L5 (5,4) resolves to 42 (`14 + 28 = 42`), then (5,5) copies it (arrow up); corner badge grows, choice C chip turns success
  green, `Answer` + chime at the END of the line. Shown: 14, 28, 42, 42, C.
- Keep the full filled table available: traps reuse it.

**sol2-all** (chapter "Solution 2: the mirror trick")
- L1 table fades; two boxes: "all paths" − "bad paths" = "good paths". Shown: none.
- L2 the 10 step chips R/U again, 5 of them flip to U with a highlight "pick 5 of 10 to be up". Shown: 5, 10.
- L3 row `\dfrac{10 \times 9 \times 8 \times 7 \times 6}{5 \times 4 \times 3 \times 2 \times 1} = 252`; 252 drops into the "all paths" box.
  Shown: 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 252.

**sol2-flip**
- L1 grid back (with row y = 6 added faintly). A red bad path, e.g. R U U R R U R U R U:
  (0,0)→(1,0)→(1,1)→(1,2)→(2,2)→(3,2)→(3,3)→(4,3)→(4,4)→(5,4)→(5,5). Its first bad step (1,1)→(1,2) flashes; dashed line y = x + 1
  draws in through (0,1), (1,2), (2,3), (3,4), (4,5); (1,2) gets a ring "first touch". Shown: none.
- L2 the part after (1,2) mirrors in the dashed line, step by step (each R turns into U and each U into R, a little chip
  "R→U, U→R"). The flipped part (purple): (1,2)→(1,3)→(1,4)→(2,4)→(2,5)→(3,5)→(3,6)→(4,6). Shown: none.
- L3 the corner (5,5) reflects in the dashed line: a dotted segment perpendicular to the dashed line from (5,5) to (4,6)
  (same style as variant-answer L2), tag "mirror image"; arrows "1 left" and "1 up" from (5,5). Shown: 1, 1.
- L4 label the purple end "(4, 6)"; tag "twin". Shown: 4, 6.
- L5 a fresh purple path to (4,6): R U U U R U R U R U = (0,0)→(1,0)→(1,1)→(1,2)→(1,3)→(2,3)→(2,4)→(3,4)→(3,5)→(4,5)→(4,6);
  labels "starts below the dashed line" at (0,0) and "ends above it" at (4,6). Shown: 4, 6.
- L6 that path's first touch of the dashed line, at (1,2), rings; its rest flips back and turns into a red path ending at (5,5);
  a two-way arrow "bad path ↔ path to (4, 6)" with "pair up!". Shown: 4, 6, 5, 5.
- Check the drawn example paths: verify.py's `flip_after_first_touch` gives exactly these points.

**sol2-count**
- L1 step chips: 4 of 10 highlighted "right" for the trip to (4, 6). Shown: 4, 6, 4, 10.
- L2 row `\dfrac{10 \times 9 \times 8 \times 7}{4 \times 3 \times 2 \times 1} = 210`; 210 drops into the "bad paths" box.
  Shown: 10, 9, 8, 7, 4, 3, 2, 1, 210.
- L3 row `252 - 210 = 42`, "Same answer!" check. Shown: 252, 210, 42.
- L4 compare chips: "Solution 1: counting table" vs "Solution 2: all − bad (mirror)"; tag "huge grid? use the mirror". No numbers.

**traps** (chapter "Common traps"; one red trap card per choice; filled table from sol1 visible on the left)
- L1 card **A 14**: the (4,4) badge rings red, tag "stopped one point too soon"; arrow to the real corner (5,5). Shown: 14, 4, 4.
- L2 card **B 32**: the diagonal badges are overlaid with a ghost "guess" row: 1, 2, 4, 8, 16, 32 (×2 arrows between).
  Shown: 32, 1, 2, 4, 8, 16, 32.
- L3 the real diagonal badges glow green: 1, 1, 2, 5, 14, 42; the guess row is struck through COMPLETELY (all six numbers),
  the mismatch at (1,1) (2 vs 1) rings red. Shown: 1, 1, 2, 5, 14, 42 (+ the struck guess).
- L4 card **D 126**: row `252 \div 2 = 126`; the grid mirrors in the DIAGONAL (not the dashed line), a green good path turns
  into a purple path on or above the line; tag "42 stay on or above". Shown: 126, 252, 2, 42.
- L5 row `252 - 42 - 42 = 168` with label "cross the line"; one example crossing path drawn, U U R R R R U R U U:
  (0,0)→(0,1)→(0,2)→(1,2)→(2,2)→(3,2)→(4,2)→(4,3)→(5,3)→(5,4)→(5,5) (both above and below the line), then the whole `252 \div 2 = 126` row is struck (result included). Shown: 252, 42, 42, 168, 126.
- L6 card **E 252**: the shaded "off limits" half un-shades, tag "ignored the line"; row "all paths = 252". Shown: 252.
- L7 habit card: "Wall on the grid? Blocked points get 0. Keep adding." Shown: 0.

**variant** (chapter "Your turn: a wider grid")
- L1 new lattice 0 ≤ x ≤ 6, 0 ≤ y ≤ 4 (unit ≈ 110 px), diagonal y = x from (0,0) to (4,4), shaded region above it inside the
  rectangle; start (0,0) and end (6,4) pulse, end labelled "(6, 4)". Text: "Same rule: never above y = x. How many paths?".
  Shown: 6, 4. Never 90, no table numbers, no dashed line, no 210.

**try2** pause card, `<Countdown seconds={5}>`, variant grid visible. No working.

**variant-answer** (chapter "A wider grid: the answer")
- L1 boxes "all − bad = good"; chip "pick 4 of 10 steps to go up = 210 (same as before)" (no product row; it isn't spoken).
  Shown: 4, 10, 210.
- L2 the canvas grows to y = 7 (faint); dashed line y = x + 1 draws; (6,4) mirrors in it with a dotted arrow to (3,7), labelled
  "(3, 7)". Shown: 6, 4, 3, 7.
- L3 row `\dfrac{10 \times 9 \times 8}{3 \times 2 \times 1} = 120` → "bad paths". Shown: 3, 7, 10, 9, 8, 2, 1, 120.
- L4 row `210 - 120 = 90`, 90 success green, chime at the END of the line. Shown: 210, 120, 90.

**recap** (chapter "Recap")
- L1 card: mini table corner with rule `\text{left} + \text{below}`, grey 0s above the line: "Blocked points get 0". Shown: 0.
- L2 card adds: mini picture of a red path, dashed line, purple flipped tail: "Diagonal wall: flip at the first touch, count the twins".
  No numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Race the table vs the mirror!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Stay below the line!"** (alternative: "How many stay below?").
- Figure big: the 5 × 5 lattice, green diagonal, shaded off-limits half, one green staircase path and one red path poking above
  with a purple twin tail. No table numbers, never 42, no choice row, no captions, no (4, 6) label.

## meta.json (step 7)
- **title**: `Paths Under the Diagonal: Each Bad One Has a Twin | AMC 8 Counting` (66 chars)
- **description**:
  ```
  A path walks right and up across a 5 by 5 grid, and it may never go above the diagonal. How many paths are there?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting grid paths that stay below a diagonal, solved with a counting table and a mirror (reflection) trick. (Level 5 of 5)
  Vantee counts it two ways, explains every wrong choice, and gives you a wider grid to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Moving one unit right or one unit up at a time, a path goes from (0,0) to (5,5). It never passes through a point with y > x, but it may touch the line y = x. How many such paths are there? Comment your answer before you watch the solution!`
- `created`: 2026-11-19, `question_id`: `amc_practice_amc8_mixed_template:c1-574`, `posts`: [].

## TTS watch-outs
- Coordinates "four, six" / "three, seven" / "six, four" may merge into "forty-six" etc. If `--check` flags one, reword to
  "the point four, six, four across and six up" or similar and report it.
- "Rights become ups, ups become rights" may blur; if flagged: "Each right step turns into an up step, and each up into a right."
- Long products ("ten times nine times eight times seven times six, over five times four…") may drop a factor; if flagged,
  split into two lines (top / bottom) and report it.
