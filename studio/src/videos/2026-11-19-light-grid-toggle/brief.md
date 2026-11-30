# Builder brief: 2026-11-19-light-grid-toggle

Question `amc_practice_amc8_number_theory_template:c1-875` (no bank figure). Answer **7, choice D** (index 3).
Choices: (A) 1 (B) 4 (C) 6 (D) 7 (E) 16.
`python3 verify.py` brute-forces all 65,536 press plans and checks every number below. Do not change any maths or line meaning.
49 lines. Hook pattern: **surprise** ("Yet ANY pattern is possible": true, verify.py checks all 65,536 patterns are reachable;
it names no number, no method, and rules out no choice).
Not to be confused with `2026-11-07-lights-rows-columns` (3×3 counting video): different look is fine, but don't reuse its packaging.

## Visual language (all scenes)
- **Grid** = 4 × 4 lights, center stage, square cells ~150 px (grid ~600 px wide), so it fits left of a right-hand panel.
  Rows numbered 1–4 top to bottom, columns 1–4 left to right (small grey labels, only if needed). "Top-left" = row 1, column 1.
- **Light** = a round bulb in each cell. OFF = light grey `#e3e6ea` with a thin grey outline. ON = warm yellow `#ffd23f` with a soft glow.
  Switching = a quick 6-frame flip (scale pulse), never a slow fade through in-between colors.
- **Press mark** = a primary green `#0cc281` ring around the bulb plus a small "press" dot (finger tap). Pressed cells keep the ring.
- **A press's reach** = its row and its column briefly tinted pale purple `#7b61ff` at 15%, then the lights in it flip.
- **Hit badge** = a small number chip (≥ 48 px digits) in the cell's corner. Odd count = yellow chip "odd → on"; even count = grey chip "even → off".
- KaTeX ≥ 56 px, one idea per row on a right panel ending before x ≈ 1880. Stage above y ≈ 860 (captions own the bottom).
- `caption_digits` is on; captions are ≤ 2 lines.
- **Off-scale**: N/A (no measurable figure). **Before the reveal (sol2 L10) never show the numeral 7 as a press count or answer** except where
  the voice says it (sol1-cross L3, L4, L9; sol2 L5). In the question / asked / pause scenes: no hit badges, no counters, and never show the
  top-row + left-column cross as press marks. The asked-scene demo press lights 7 bulbs: do NOT label or count them.
- Never animate the variant's answer (10) or its overlap pair before variant-answer.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 15 words)
- Frame 0: the 4 × 4 grid, all off. During the line, three quick demo states snap in one after another (each a different scattered
  pattern of lit bulbs, e.g. a diagonal, a checkerboard corner, an X), then a final state with ONLY the top-left lit, tag "ANY pattern?!".
  No press marks, no numbers. Shown: none (16 lights visible, not labelled).

**question** (no hook repeat)
- L1 full question card on the right (dimmed, each sentence brightens as read): "A 4 × 4 grid of lights starts all off." Grid back to all off. Shown: 4 × 4.
- L2 "Pressing a light switches it and every other light in its row and its column (on ↔ off)." Shown: none.
- L3 "Fewest presses so that only the top-left light is on?" + choices row (A) 1 (B) 4 (C) 6 (D) 7 (E) 16. Top-left bulb gets a dashed yellow
  target ring. Shown: the 5 choices.
- L4 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 demo press on row 2, column 3: press mark, its row and column tint purple, those bulbs flip ON. No count, no label. Shown: none.
- L2 grid resets to off (the demo is just an example); top-left target ring, the other 15 bulbs get a faint "off" tick; goal card
  "top-left ON · the other 15 OFF · fewest presses". Shown: 15.

**try1** pause card, `<Countdown seconds={5}>`, question card + choices visible. No working, no badges.

**sol1-rules** (chapter "Solution 1: count the hits")
- L1 one bulb close-up; a tally mark is added each time it flips off → on → off → on. Tag "hits = times switched". Shown: none (tally marks, no digits).
- L2 two-column card: "even hits → OFF" (grey bulb) | "odd hits → ON" (yellow bulb); then two mini grids side by side, the same two presses in
  opposite orders, same final grid, "=" between, tag "order doesn't matter". Shown: none.
- L3 mini grid: press the same light twice; each touched bulb gets "+2"; final grid = all off, tag "twice = not at all". Shown: 2.

**sol1-cross**
- L1 press marks appear one at a time (step cell to cell): row 1 columns 1–4, then column 1 rows 2–4. Then the marked shape gets a label "cross"
  (keep this word on screen whenever the shape returns). Do NOT count the marks on screen yet. Shown: none.
- L2 tag "hits = presses in its row or its column". Shown: none.
- L3 top-left: its row highlights (4 marks glow), then its column (4 marks glow); its own mark glows in both; right panel builds
  `4 + 4 - 1 = 7` ("own press counted twice" under the −1). Shown: 4, 4, 1, 7.
- L4 top-left badge "7 · odd → ON", bulb lights. Shown: 7.
- L5 a top-row light, row 1 column 3: its row (4 marks) glows; its column glows but holds only its own mark, already counted. Shown: 4, 1.
- L6 badge "4 · even → OFF" on row 1 column 3, then badges "4" pop on all of row 1 columns 2–4 and column 1 rows 2–4; all stay off. Shown: 4.
- L7 an inside light, row 3 column 4: one mark in its row (row 3 column 1, left edge) and one in its column (row 1 column 4, top edge), linked by
  two thin lines. Shown: 1, 1 (as "1 in its row", "1 in its column").
- L8 badge "2 · even → OFF" pops on all 9 inside cells; final grid: only the top-left lit. Shown: 2.
- L9 right panel: `4 + 4 - 1 = 7 \text{ presses}` (corner counted twice, so −1); then "Fewer?" in purple. Shown: 4, 4, 1, 7.
  (No answer chip yet; choice D not highlighted.)

**sol2** (chapter "Solution 2: only one plan")
- L1 title "Count every plan"; the 16 cells each get a tiny "pressed / not" toggle chip; tag "twice = not at all". Shown: none.
- L2 row `2 \text{ choices} \times 16 \text{ lights}`, then `2^{16} = 65{,}536 \text{ plans}`. Shown: 2, 16, 65,536.
- L3 each bulb gets "on / off"; row `65{,}536 \text{ patterns}` under the plans row, the two rows aligned. Shown: 65,536.
- L4 a new grid: the cross for row 3 column 2 (press marks on all of row 3 and column 2, label "cross"; not counted aloud here). Shown: none.
- L5 hit badges on that grid: row 3 column 2 = "7" (lit); the other 3 cells of row 3 and of column 2 = "4"; the other 9 cells = "2". Only that light lit.
  Shown: 7, 4, 2.
- L6 two crosses (e.g. for row 2 column 2 and row 4 column 3) fade in together; their target bulbs both end lit. Tag "every pattern has a plan". Shown: none.
- L7 two columns of dots (plans | patterns), each with 65,536 on top, arrows one-to-one, no pattern dot left without an arrow. Shown: 65,536.
- L8 two plan dots point at the SAME pattern dot (red), and one other pattern dot is left with no arrow (red "?"); then it snaps back to one-to-one,
  tag "exactly ONE plan each". Shown: none.
- L9 the sol1 cross returns ("the only plan"); a longer list like "press A, B, A, C…" with the repeated pair struck off (strike both presses).
  Shown: none.
- L10 answer chip "7" + choice D turns success green; chime at the END of the line. Shown: 7, D.
- L11 compare chips (no numbers): "find a plan that works" vs "prove nothing shorter works", the second one highlighted. Shown: none.

**traps** (chapter "Common traps"; one red trap card per choice; mini 4 × 4 grids show the result. Strike whole rows, result included.)
- L1 card **A: 1**: press only the top-left; its row and column light up; counter "7 lights on" with ✗. Shown: 1, 7.
- L2 card **B: 4**: press all of row 1; badges "4" on row 1, top-left off too (✗ on the target ring). Shown: 4.
- L3 rows 2–4 light up, badge "1" in each; row `3 \times 4 = 12 \text{ on}` ✗. Shown: 1, 3, 4, 12.
- L4 card **C: 6**: the cross with the top-left mark missing (dashed empty ring). Shown: 6.
- L5 top-left badge "6 · even → OFF" ✗; the 6 pressed cells light up. Shown: 6.
- L6 card **E: 16**: press marks on all 16 cells. Shown: 16.
- L7 one cell (row 4, column 4): its row and column glow; badge builds `4 + 4 - 1` ("own press counted twice"). Shown: 4, 4, 1.
- L8 badge `= 7`; every badge becomes "7 · odd"; all 16 lit ✗. Shown: 7, 16.
- L9 habit card: "Count each light's hits. Only odd or even matters." Shown: none.

**variant** (chapter "Your turn: two corners")
- L1 card: "Same grid, all off. Fewest presses so ONLY the top-left and bottom-right are on?" Grid with dashed target rings on row 1 column 1 and
  row 4 column 4. Shown: 4 × 4 grid only. Never 10, 14 or the overlap cells.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible. No working, no answer.

**variant-answer** (chapter "Two corners: the answer")
- L1 cross 1 (row 1 + column 1) press marks in green, then cross 2 (row 4 + column 4) in purple. Shown: none.
- L2 row `7 + 7 = 14`; the two shared cells (row 1 column 4, row 4 column 1) pulse with both colors. Shown: 7, 7, 14.
- L3 the shared cells' marks are struck off (both marks in each, "pressed twice = not pressed"); row `14 - 2 \times 2 = 14 - 4`. Shown: 14, 2, 2, 4.
  Do not write the result yet.
- L4 row completes `= 10`, answer chip "10" in success green, final 10 press marks on the grid with both corner bulbs lit; chime at the END of the line.
  Shown: 10.

**recap** (chapter "Recap")
- L1 card: "Only odd or even matters: pressing twice = not pressing". Shown: none.
- L2 card adds: "4 × 4 grid: press a light's whole row + column → only that light switches · one plan per pattern". Shown: 4 × 4.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`. ("four corners" is a challenge, not answered; the SignOff covers the stage.)

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Light Just ONE?"**
- Figure big: the 4 × 4 grid with only the top-left bulb lit (glowing yellow) and the other 15 off. No press marks, no tints, no numbers,
  never 7, no choice row, no captions.

## meta.json (step 7)
- **title**: `Each Press Flips a Row and Column. Light Just One? | AMC 8 Logic` (64 chars)
- **description**:
  ```
  A 4×4 grid of lights starts all off, and each press switches a light's whole row and column. What's the fewest presses that leave only the top-left light on?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on a light-switching grid puzzle, solved by counting each light's hits with odd and even, then proving nothing shorter works by counting plans. (Level 5 of 5)
  Vantee builds a plan that works, shows why no shorter one can, explains every wrong choice, and gives you a two-corner twist to try yourself.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A 4×4 grid of lights is all off. Pressing a light switches it and every light in its row and column. What's the fewest presses so that ONLY the top-left light is on? Comment your answer before you watch the solution!`
- `created`: `2026-11-19`, `question_id`: `amc_practice_amc8_number_theory_template:c1-875`, `posts`: [].
