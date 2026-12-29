# Build brief: 2026-12-24-plus-shape-grows (AMC 8-style, Level 4, app only)
Question `amc_practice_amc8_geometry_template:c1-224`. **Answer 52 = choice C (index 2).** Variant (start with a 2 × 1 rectangle, 10 minutes): **86**.
No parent (nearest by wording, `2026-12-14-fold-a-onto-m`, is unrelated): all scenes are new. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Start with one \(1\) by \(1\) square. Each minute, every empty unit square that shares a side with the shape is filled in,
as shown. What is the perimeter of the shape after \(6\) minutes?"
Choices: A 24, B 48, C 52, D 56, E 85.

## Figure
Grid cells (x, y), y up, start cell (0,0). After t minutes the shape is every cell with |x| + |y| ≤ t. Perimeters 4, 12, 20, 28, 36, 44, 52;
squares 1, 5, 13, 25, 41, 61, 85. Draw from that rule, never by hand. True scale (it is made of unit squares, nothing can be measured off it).
Cells grey #d9d9d9, outline dark; new tips green #0cc281; notch squares violet #7b61ff; the border (perimeter) a thick dark line.
**Before the reveal show the shape only up to minute 2** (as in the bank figure). Labels "start", "1 minute", "2 minutes".

## Must not be on screen early
- Before sol1-answer L3: 52, 13 rows, 20 / 28 / 36 / 44, the minute-6 shape. Before sol1-tips L4–L5: any "+8" or "4, 12". 5 and 13 (squares) are fine from asked L1.
- Before variant-answer L4: 86. Variant and try2 show the start shape only (two squares), "10 minutes".

## Scenes (line = 1-based)
- **intro** L1: the single square big in the centre; on "sprouting" it grows to the plus, then the 13-square diamond, then loops back. No numbers.
- **question** L1: prompt card + choice row right, the three bank shapes left (start / 1 minute / 2 minutes). L2 side "1" on the start square. L3 the
  empty neighbours blink, then fill. L4 highlight "perimeter" and "6 minutes". L5 each choice glows as it is read.
- **asked** L1 counters "5 squares", "13 squares" under shapes 2 and 3. L2 a dot runs once around the outline of the third shape.
- **try1** pause 5 s, card + choices visible.
- **sol1-tips** L2 start square, its 4 sides light up one by one, row `4`. L3 four green squares arrive. L4 zoom on the top one: covered edge turns red and fades,
  3 new edges green; tag `+3 − 1 = +2`. L5 rows `4 × 2 = 8`, `4 + 8 = 12`.
- **sol1-notches** L1 minute-2 shape: 4 green tips, tag `+8`. L2 the 4 violet squares drop into the notches. L3 zoom on one: 2 red edges fade, 2 green
  edges appear, tag `+2 − 2 = 0`. L4 the new squares meet only at corner dots (blink the dots). L5 the shape is a diamond again; table row "tips +8 · notches +0", "every minute".
- **sol1-answer** L1 row `4 + 8 + 8 + 8 + 8 + 8 + 8`. L2 `6 × 8 = 48`, then `48 + 4`. L3 the minute-6 shape (13 wide) pops in, `= 52`, choice C green, chime at line end.
- **sol2** minute-6 shape left. L2 sweep one row strip at a time, its two end edges flash. L3 same with columns. L4 small replay: +1 row on top, +1 at the
  bottom per minute. L5 `1 + 12 = 13 rows`, `13 columns`. L6 `13 + 13 = 26`, `26 × 2 = 52`. L7 pill: "When to use it: every row and column is one solid strip".
- **traps** one red card per line, chip of its choice: L1 (B) `6 × 8`, the start square's 4 edges flash "forgot these". L2 (D) `8 + 6 × 8`, with `4` shown as the
  real start. L3 (E) all 85 cells fill in, "area = 85". L4 (A) only the outer ring of the minute-6 shape (24 cells) lit.
- **variant** two squares side by side, "same rule", "10 minutes", "Perimeter = ?". **try2** pause 5 s.
- **variant-answer** L1 1 row, 2 columns. L2 the shape grows; `1 + 20 = 21 rows`, `2 + 20 = 22 columns`. L3 `21 + 22 = 43`, `43 × 2`. L4 `= 86`, chime at line end.
  L5 tag `4 strips × 2 = +8` a minute, then `6 + 10 × 8 = 86`. Cells after t minutes: every cell within t side-steps of (0,0) or (1,0).
- **recap** L1 card: `+8` arrows between the minute shapes "same growth each time". L2 SignOff with the last line's text.

## Traps in one line each
A 24: squares added in minute 6 (4 × 6). B 48: 6 × 8, start left out (bank note). D 56: started from 8. E 85: the area.

## Thumb
Chip "AMC 8 Practice", hook **"It Keeps GROWING"** (GROWING in red). Figure: square → plus → 13-square diamond with arrows, "6 min = ?" in purple. No numbers 4, 12, 20, no 52.

## As built (Composition.tsx)
All scenes are new (`Grid` draws the shape from the rule |x| + |y| ≤ t; `Band` = row / column strips). Differences from the plan above:
- **question / asked / try1**: the three bank shapes sit left (start → 1 minute → 2 minutes, arrows), the card right (asked: counters "5 squares", "13 squares", a dot runs round the 2-minute outline); the pause card is on top, choices and the small figure under it.
- **sol1-tips L4 / sol1-notches L3**: the zoom is a separate panel on the right (a ring marks the square on the main figure); the `+3 − 1 = +2` and `+2 − 2 = 0` tags stay 2 s after their line, `4 + 8 = 12` and the `+8 / +0` rows carry into the next scene's first second.
- **sol2**: the row / column sweeps and the two frozen strips (row 2, column −2) use bands; L4 colours the start row blue, the rows added on top green and at the bottom violet.
- **traps**: one red card per line (chip "B · 48 ✗" …); D shows `7 × 8` and `8 + 6 × 8` with the wrong 8 in red; A lights the 24 squares of the last ring amber.
- **variant-answer**: L1 a big start shape with row / column bands; from L2 the shape grows to 10 minutes (u = 26) and the rows read `1 + 2 × 10 = 21`, `2 + 2 × 10 = 22`, `21 + 22 = 43`, `43 × 2 = 86` (86 only after "Eighty-six units!").
- Thumb: "It Keeps GROWING", square → plus → 13-square diamond, "6 min = ?".
- **After review**: trap cards D and E stay 10 / 14 frames into the next line (`B` in `Traps`), D also shows the start square with 4 green sides; sol2 lights both end edges at once; the notch zoom has grey old squares; sign-off text is "One color for each minute. Happy coloring!".
