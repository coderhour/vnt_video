# Builder brief: 2026-12-25-lamp-rows-and-columns

Question `amc_practice_amc10_mock_test_template:c1-987` (AMC 10, level 4).
> A 4×4 grid of lamps starts all off. A move switches every lamp in one row, or every lamp in one column. How many different on-off patterns can appear, counting the starting one?

Choices A 32 · B 64 · C 128 · D 256 · E 65536. Answer **128 (C)**. Variant: 3 rows × 4 columns → **64**.
Core trick: 8 press-or-skip buttons = 2⁸ plans, but a plan and its opposite make the same pattern, so halve.
Not duplicates: `2026-11-19-light-grid-toggle` (fewest presses, one press = row AND column), `2026-11-07-lights-rows-columns` (full rows/columns
lit), `2026-12-25-coin-row-out-of-reach` (coins in a row, every plan differs there).
`verify.py` finds the patterns by BFS over real moves and asserts both solutions, the variant and every picture named below.
58 narration lines, `caption_digits: true`. App-first (`"mp4": "pending"`): no full render.

Hook pattern: **guess first** (assigned). 200 is only a yardstick: 32, 64 and 128 all stay possible under it.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Title: "4×4 Lamp Grid, Flip a Row or Column | AMC 10 Counting" (53 chars). **Thumb hook: "Think It's 256?"**
Pairs considered: (1) chosen; (2) "8 Buttons, 16 Lamps, How Many Patterns? | AMC 10 Counting" / "Not 256!"; (3) "Why Pressing All 8 Buttons Does Nothing
| AMC 10" / "Nothing Happens?"; (4) "Two Plans, One Picture | AMC 10 Counting" / "Counted Twice?"; (5) "Can You Light Just One Lamp? | AMC 10 Counting" /
"One Lamp Only?". Chosen beats (2): it holds the search words of the real question (grid, row, column), and the thumb still names the trap.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py.

## Global look
Line numbers are 0-based, as in `at(scene, i, t)`.
- One reusable **LampGrid** (props: R, C, pressed buttons, highlights, button marks). Lamp (r, c), 1-based: centre x = 330 + 130(c−1), y = 300 + 130(r−1), radius 46.
  4×4 covers x 330–720, y 300–690. Row buttons: 72 px rounded squares centred (170, row y), arrow "→" . Column buttons centred (column x, 170), arrow "↓".
  Labels "row 1" / "col 1" at 48 px only where a line names that button; otherwise the arrows suffice. Chapter pill sits at the top left (60, 44): keep column buttons below y 130.
- Lamps: ON = yellow `#ffd23f` with soft glow and short rays; OFF = slate `#4a5568`, thin outline, no rays (shape cue as well as colour).
- Button states: undecided = white with grey border; **press** = purple `#7b61ff` filled; **skip** = grey with a dash. A button pressed twice shows "×2" and then turns to skip.
- When a button is pressed, sweep a light bar along its row / column and flip each lamp as the bar passes. Lamps always show the true picture once the bar has gone.
- **Plan strip** (right panel): 8 slots, 4 rows then 4 columns with a small gap, labels "rows" / "columns" over the two groups; slot = same press/skip look. Slot 76 px,
  pitch 92, from x 1050; column group shifted 40 px right (ends about x 1810). Two strips stack as plan A (y 300) and plan B (y 450).
- Right panel x 1000–1880. Everything above y ≈ 860. Maths ≥ 48 px. In the maths, `2^8` etc. via KaTeX.

## Never show X before Y
- `256` only as choice D before sol1-plans line 3. `128` only as choice C, and no "÷ 2" at all, before sol1-two line 5; `= 128` and badge C only at sol1-two line 6.
- Don't show two equal pictures side by side before sol1-pairs line 6. The word "opposite" not before that line in Solution 1.
- In the traps, no ✗ on a choice before its line. Variant: no 7, 2⁷ or 64 before variant-sol; try2 shows only the question and the dark 3×4 grid.
- A single lit lamp is never a normal grid state: it appears only on the trap card, tagged "?" and then ✗.

## Scenes
- **intro**: LampGrid centred on the frame from frame 0 (shift x so the lamps are centred at 960), all off, 8 buttons drawn. Line 0: press row 2, then column 3:
  final picture `..#. / ##.# / ..#. / ..#.` (# = on; the crossing lamp (2,3) is off again). Line 1: big pill "200: more or fewer?" beside the grid, "Guess now!".
- **question**: grid slides to its home and resets to all off. Full question text on the right by the start of line 0. Line 1: row 3 pulses (row outline only), then column 2 outline.
  Line 2: underline "different" and "counting the starting one". Lines 3–4: `Choices` A 32 · B 64 · C 128 · D 256 · E 65536 as each is named. Line 5: name line, nothing new.
- **asked**: line 0: one enlarged lamp off → on → off. Line 1: press row 1 (label), press column 1 (label): picture `.### / #... / #... / #...`; corner lamp (1,1) ringed with badge "2 flips → off".
  Line 2: goal card "How many different pictures?" with three small thumbnails: all off, row 1 lit, the picture from line 1.
- **try1**: pause card, question + choices visible, `<Countdown seconds={5}>`.
- **sol1-plans** (reset to all off): line 0: two mini grids, "row 1, then col 1" and "col 1, then row 1", ending in the same picture; badge "odd flips = on". Line 1: row 2 pressed twice, lamps on then off;
  card "press or skip". Line 2: plan strip appears, slots flicker once between press and skip, "2 choices" under each slot (or `2×2×…×2` below). Line 3: `2^8 = 256 plans`. Line 4: "plans" and "patterns"
  as two columns, arrows from two plan strips towards one "?" picture.
- **sol1-pairs**: line 0: rows 1–4 pressed, all 16 on. Line 1: columns 1–4 pressed one at a time, all off at the end. Line 2: card "all 8 pressed = nothing changes" (all 8 buttons purple, grid dark).
  Line 3: reset; strip A = press row 1 only; grid shows row 1 lit. Line 4: all 8 buttons pulse once together; the picture ends the same (sweep all at once, no intermediate pictures held).
  Line 5: strip: row 1 slot gets "×2" → skip; the other seven turn purple. This becomes strip B. Line 6: strips A and B stacked, slot by slot "opposite" ticks, both arrows to the ONE grid with row 1 lit.
- **sol1-two**: line 0: lamp (2,3) ringed; thin lines to the row 2 and column 3 buttons only; card "lamp = its row + its column". Line 1: strips A and B with row 1 slot linked by a green "=" (state shown as "?",
  so it stands for both-press and both-skip). Line 2: top row outlined on the grid; green "=" spreads to the four column slots (first sentence), then to rows 2–4 (second sentence). Line 3: "same plan" stamp; then clear, row 1
  link becomes orange "≠". Line 4: "≠" spreads to columns, then rows 2–4; stamp "opposite plan". Line 5: `256 plans`, `2 plans → 1 pattern`, `256 ÷ 2`. Line 6: `= 128`, Answer badge **C 128**, chime at END of the line.
- **sol2** (reset): line 0: rows 2–4 dimmed to 30%, top row bright. Line 1: columns 1 and 3 pressed: full picture is `#.#.` in every row (undimmed enough to be true); panel `2×2×2×2 = 16`.
  Line 2: row 2 undims; bracket pairs the lamps of rows 1 and 2 column by column; press column 2 and then column 2 again so both lamps of the pair flip together, back to `#.#.`. Line 3: four "match" ticks between the rows.
  Line 4: row 2 button pressed: row 2 becomes `.#.#`, all four ticks turn to "≠" at once. Line 5: two chips: "copy `#.#.`" and "opposite `.#.#`", `× 2`. Line 6: rows 3 and 4 undim; press the row 4 button → picture
  `#.#. / .#.# / #.#. / .#.#`; `× 2` beside rows 3 and 4. Line 7: `16 × 2 × 2 × 2 = 128`, chime. Line 8: card "When to pick it: one row controls the others".
- **traps** (red cards, one choice at a time; small grid on the left):
  D line 0: `2^8 = 256 plans`, two strips → one picture, "counted twice".
  E line 1: `2^{16} = 65536`, 16 tiny buttons, one on each lamp. Line 2: lone lamp (1,1) on, "?" tag; row 2 outlined, all off. Line 3: top row `#...`; chips copy `#...` ✗ and opposite `.###` ✗ against row 2 `....`; grid ✗.
  A line 4: `16 + 16 = 32` (rows: `2^4 = 16`, columns: `2^4 = 16`). Line 5: strike the plus; `16 × 16 = 256`, then `256 ÷ 2 = 128`.
  B line 6: `256 ÷ 2 ÷ 2 = 64`. Line 7: one picture (row 1 lit) with exactly two strips; second `÷ 2` struck in red, `256 ÷ 2 = 128`.
- **variant**: LampGrid R = 3, C = 4 (same spacing, y 300–560), all off, question card "3 rows, 4 columns". Line 1: outline one row, then one column.
- **try2**: pause card, variant question visible with "counting the starting pattern", `<Countdown seconds={5}>`.
- **variant-sol**: line 0: `3 + 4 = 7 buttons`, `2^7 = 128 plans`. Line 1: two 7-slot strips (row 1 pressed only / its opposite), `128 ÷ 2 = 64`, green Answer badge 64 (value only), chime at the end.
  Line 2: top row bright, `2×2×2×2 = 16`. Line 3: press columns 1, 2 and row 1 → `..## / ##.. / ##..`; chips copy / opposite for rows 2 and 3; `16 × 2 × 2 = 64` ✓.
- **recap**: line 0: strip card `press or skip → 2^8 plans`. Line 1: two opposite strips → one picture, `÷ 2`. Line 2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Think It's 256?"** at 96 px, "256?" in red `#ef4343`. Figure: the big 4×4 grid with row 2 and column 3 pressed (picture from the intro), those two buttons purple, lamps glowing.
No 128, no choice row, no plan strips. Check at 0.25 scale.
