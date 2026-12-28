# Build brief: 2026-12-24-nine-lights-even-lines

Question `amc_practice_amc8_counting_template:c1-095` (Level 5). Answer **16** (choice B, index 1). Variant (3 rows × 5 columns) **256**.
Parent: `2026-11-17-even-shading-grid` (shade at least one square, answer 15). Here **lights on / off, and all-off COUNTS**:
remove every "blank grid doesn't count", red cross on the blank grid, and "− 1" the parent draws.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based in each scene.
Prompt (verbatim): "A \(3\) by \(3\) panel has \(9\) lights. Each light is on or off. How many patterns have an even number of lights on in
every row and in every column? (Zero counts as even.)"
Choices: A 8, B 16, C 32, D 64, E 512. **No bank figure, nothing measured** (no scale concern).

## Global
- Parent's grid geometry, badges, purple free block, amber "forced" locks. Redraw squares as round bulbs in a dark panel frame: on =
  yellow `#f5b82e` with a soft glow, off = grey `#d5d9e0`. On/off switches in one step (no half-lit state). "Shaded/blank" → "on/off".
- Forced lock must stay readable on yellow: dashed amber ring outside the bulb + lock glyph.
- Not on screen before: the free block, locks, any `2 × 2` product or a finished good panel (except the all-off one in `asked`) before `free`; 16 or a check on B before
  count L3; 256, "8 free" before their variant-answer line. No running count. Shown == said; one equation per row.
- Reveals (count L3, variant-answer L5): strong beat, chime at line end. Traps `#ef4343`, correct `#21c45d`.

## Scenes (reuse = the parent's scene of the same id)
- **intro** (new line): dark panel from frame 0, bulbs flick on / off one by one; then the 3 rows and 3 columns get "?" badges.
  Drop the parent's "4 → 9" chip and free block (it gives the method away).
- **question**: parent layout. L2 "3 by 3", 9 bulbs. L3 row and column badges "even?", tag "0 is even". L4 chips A–E pulse.
- **asked**: L1 row strip: 0 on, 2 on → green; 1 on, 3 on → red. L2 badges on all 3 rows + 3 columns. L3 panel all off, all six badges
  "0" green, tag "counts!" (the parent has a red cross here).
- **try1**: PauseCard, 5 s, prompt + chips.
- **free**: reuse; same example. Block on, on / on, off; forced: (row 1, col 3) off, (2,3) on, (3,1) off, (3,2) on, (3,3) on.
  Final panel: 110 / 101 / 011.
- **check**: reuse. L4 arrows "block ⇄ panel".
- **count**: L1 two states per block bulb. L2 `2 × 2 × 2 × 2 =` + empty box. L3 box **16**, chip B green. No subtraction.
- **rows**: L1 tally card with slots "0, 1, 2, 3 lit rows". L2 all-off panel → slot 0: **1** (new, the parent has none). L3 the three rows
  110, 101, 011. L4 one lit row, its two columns badge "1" red → slot 1: 0. L5 two rows, same columns green / different columns red.
  L6 `3 × 3 = 9` → slot 2.
- **three-rows**: reuse. L1 `3 × 2 = 6` lights. L2 one off bulb per row and column. L3 spots 3, 2, 1. L4 `3 × 2 × 1 = 6` → slot 3.
  L5 `1 + 9 + 6 = 16`. L6 "when?" pill.
- **traps** (red cards): L1 **8** `2 × 2 × 2`, block with one bulb forgotten. L2 **32** top row + left column outlined (5 bulbs),
  `2 × 2 × 2 × 2 × 2`. L3 **64** top two rows outlined (6 bulbs), `2 × 2 × 2 × 2 × 2 × 2`. L4 a full row 111, badge "3" red. L5 **512** all nine
  outlined, `2^9`.
- **variant** / **try2**: panel 3 rows × 5 columns, all off, brackets. No block, no choices.
- **variant-answer**: L1 free block 2 × 4, `2 × 4 = 8`. L2 locks on column 5 (rows 1–2) and on the bottom row (columns 1–4). L3 corner lock, then
  the column-5 badge turns green. L4 `2^8 =` + box. L5 **256**.
- **recap**: L1 free block + locks icon. L2 last row and last column greyed on the 3 × 3 panel.
  L3 `<SignOff start={at(scene, 2, 0.1)} text="Lights out, good night!" />`.

## Thumb
Chip "AMC 8 Practice". Hook: **"On or Off?"** Figure: the dark 3 × 3 panel, three bulbs on, the rest "?" bulbs, "even?" badge on one row and one
column. No free block, no finished panel, no numbers. (Not the parent's "4 squares decide all 9?": it gives the method away.)

## As built (differences from the plan above)
- One geometry for the 3 × 3 panel in every scene (left), text from x = 830. A light nobody has decided yet is a grey "?" bulb, so "off" always means off.
- `asked` keeps the question card and the choices; the four strips (0, 2 / 1, 3 on) sit under them.
- `free` lists one row per step ("row 1: 2 on, last light: off"). `count` shows the 16 block patterns when "sixteen" is said.
- `rows` / `three-rows` share the tally card (0, 1, 2, 3 rows) and a board of the good panels (1, then 9, then 6), each group shown when its count is spoken.
- `traps`: one red card, wrong choices struck one by one; 8 and 32 and 64 show their product of twos, 512 shows 2⁹.
- `variant-answer` badges are ticks (the lights are "?", so there is no count to show).
- `three-rows` L3 reworded for the voice: "In the top row, pick which light is off: three spots. …"
