# Build brief: 2026-12-28-fifteen-dot-triangles

Question `amc_practice_amc10_mixed_template:c1-939` (AMC 10, level 4). Answer **B = 412** (index 1). Variant (3 rows of 6 dots) answer **738**.
Parent: `2026-12-24-twelve-dot-triangles` (3 rows of 4, answer 200), itself a copy of `2026-12-14-garden-stake-triangles`. Reuse its Composition.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "The figure shows 15 points in 3 rows of 5. How many triangles have all three vertices among these points?"
Choices: A \(410\), B \(412\), C \(414\), D \(420\), E \(425\).

## What differs from the parent
- The main grid is now 3 x 5, the parent's VARIANT grid. Its variant-answer visuals (455, 10, 30, 5, 6, 2, 43, 412) move into solution 1.
- The variant grid is 3 x 6 and needs a new six-column helper.
- A step of 2 across now FITS (2 wide slants). The off-the-grid example is a step of 3 across.
- New lines: intro, asked L2, sol1-all L2-L3, sol1-rows L0-L1, sol1-slant L3-L5, sol2 L6-L7. All five trap stories have new numbers; C and A are new stories.
- Leftovers to hunt in the copied code: 12 dots, 220, 20, 200, 208, 204, 196, 144, 64, 56, "4 columns", the "1" unit brackets
  (this prompt gives no unit), chip "AMC 8", "3 rows of 5" on the variant card.

## Figure (checked)
Bank figure: 5 columns x 3 rows, equal spacing both ways. Dots as (col,row), row 0 on top. "Slants right" = goes down to the right.
- Main grid, big: spacing 150, centre (960, 450): x = 660, 810, 960, 1110, 1260; y = 300, 450, 600. Question scene: same spacing, centre (480, 450),
  x = 180 to 780. Solutions: spacing 100, centre (420, 450), x = 220 to 620, y = 350, 450, 550; equations at x >= 800.
- Variant grid: spacing 150, centre (960, 600), x = 585, 735, 885, 1035, 1185, 1335; y = 450, 600, 750. In variant-answer: spacing 100,
  centre (420, 450), x = 170 to 670.
- Narrow slants (1 across, 1 down): right (0,0)-(1,1)-(2,2), (1,0)-(2,1)-(3,2), (2,0)-(3,1)-(4,2); left (2,0)-(1,1)-(0,2), (3,0)-(2,1)-(1,2), (4,0)-(3,1)-(2,2).
- Wide slants (2 across, 1 down): right (0,0)-(2,1)-(4,2); left (4,0)-(2,1)-(0,2).
- Variant narrow: right from (0..3, 0), left from (2..5, 0). Wide: right from (0,0) and (1,0), left from (4,0) and (5,0).
- Example triangle, never flat: (0,0), (4,0), (1,2).

## Not on screen too early
- Before the pause the only flat group shown is asked L1's, in the top row. No column, no slant, no "wide step" hint.
- 455 not before sol1-all L3. Slants not before sol1-slant L0; wide slants not before L3. 43 not before sol1-total L0.
- 412 as the answer (or a tick on B) not before sol1-total L2; L1 shows `455 - 43 = ?`. The plain chip 412 is fine.
- On the 3 x 6 grid: no flat line, 816, 78 or 738 before variant-answer says it; L8 shows `816 - 78 = ?`.

## Scenes
- **intro** L0: 3 x 5 grid from frame 0. On "triangles" the example triangle draws in green; tag "more than 400" as said.
- **question**: L0 grid moves left, prompt card on the right. L1 highlights "15 points in 3 rows of 5" (the voice adds "equally spaced", as the figure shows).
  L2 highlights "all three vertices among these points", tag "vertices = corners". L3 the five chips as read.
- **asked**: L0 dots (0,0), (2,1), (1,2) join into a green triangle. L1 (0,0), (1,0), (2,0) get a red line, tag "not a triangle".
  L2 the green triangle leaves a ghost and appears one column to the right: (1,0), (3,1), (2,2), tag "2 triangles".
- **try1**: prompt card, chips, grid, countdown.
- **sol1-all**: L0 pill "All groups - flat groups". L1 slots `15 x 14 x 13`. L2 one triangle's dots relabelled 1-2-3, chip `3 x 2 x 1 = 6 orders`.
  L3 `\dfrac{15 x 14 x 13}{6} = 455`; "455 groups" stays pinned.
- **sol1-rows**: L0 top row lights, two dots grey out, red line through the other three. L1 `\dfrac{5 x 4}{2} = 10`, chip "leave out A then B = B then A".
  L2 `3 x 10 = 30`, all rows flash. L3 columns light one at a time, counter to 5.
- **sol1-slant**: L0 the line (0,0)-(1,1)-(2,2), a ring on its dot in each row. L1 two equal step arrows, the middle dot halfway.
  L2 slide ONE narrow line through its 6 spots, ghosts stay, `3 + 3 = 6`. L3 narrow ghosts dim; arrows "2 across, 1 down" twice from (0,0) to (2,1) to (4,2).
  L4 both wide lines, `1 + 1 = 2`. L5 step of 3 from (0,0) to (3,1); the next lands off the grid (dashed red ring), tag "needs 7 columns, we have 5".
- **sol1-total**: L0 `30 + 5 + 6 + 2 = 43`, labels rows / columns / narrow / wide. L1 `455 - 43 = ?`. L2 `= 412`, chip B green, chime.
- **sol2**: L0 three tinted row bands. L1 cards "3 in one row: flat" and "2 + 1: always a triangle". L2 the row line through two dots, third dot off it.
  L3 "3 rows", `\dfrac{5 x 4}{2} = 10`, "10 dots in the other 2 rows"; keep the picked pair lit. L4 `3 x 10 x 10 = 300`. L5 `5 x 5 x 5 = 125`.
  L6 `125 - 5 - 8 = 112`, with `6 + 2 = 8` beside it. L7 `112 + 300 = 412`. L8 chip "Few rows? Sort by rows."
- **traps**: L0 card E. L1 card D. L2 card C, the two wide lines pulse unstruck. L3 card A. L4 one wide arrow leaves each corner dot, count 4.
  L5 the arrows pair up into two lines, `2, not 4`.
- **variant**: 3 x 6 grid, card "3 rows of 6 dots, equally spaced. How many triangles have all three corners at these dots?" No choices. **try2**: same, countdown.
- **variant-answer**: L0 `\dfrac{18 x 17 x 16}{6} = 816`. L1 `\dfrac{6 x 5 x 4}{6} = 20`. L2 `3 x 20 = 60`. L3 `6`. L4 `4 + 4 = 8`. L5 `2 + 2 = 4`.
  L6 a step of 3 falls off the grid, tag "needs 7 columns, we have 6". L7 `60 + 6 + 8 + 4 = 78`. L8 `816 - 78 = ?`. L9 `= 738`, chime.
- **recap**: L0 card "all groups of three - groups on one line". L1 icons row, column, slant with "step size?". L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 410: `455 - 30 - 5 - 6 - 4`, a wide slant for each of the 4 corner dots (our story, not the bank's: keep "what you'd get if") ·
C 414: `455 - 30 - 5 - 6`, wide slants missed · D 420: `455 - 30 - 5`, all slants missed · E 425: `455 - 30`, rows only (bank note).

## Thumb
Chip "AMC 10 Practice", hook **"More Than 400?"** ("400?" red; true, and every choice is above 400). Figure: the plain 3 x 5 grid, big, with two overlapping
triangles, green (0,0)-(4,1)-(1,2) and violet (4,0)-(0,1)-(3,2). No flat line, no other numbers.

## As built
Scenes follow the plan above. Differences: question / asked grids are centred on x = 440 (not 480), clear of the prompt card.
sol1-rows holds one left-out pair (the last two dots, labelled A, B, swapped on "matter"); the columns stay lit. sol1-slant keeps a tally (`narrow: 3 right + 3 left = 6`,
`wide: 1 right + 1 left = 2`) to its end. sol1-total colours each term like its label. Trap equations start with the choice (`425 = 455 - 30`), as the voice does; grid centre (450, 500), spacing 105.
traps L4 shows four half-arrows from the corner dots into the centre, L5 joins them into two full wide lines. variant-answer pins "816 groups"; L4 / L5 slide one line through 8 and 4 spots.
Thumb: "More Than / 400?" (wraps to 3 lines), two overlapping triangles on the plain 3 x 5 grid.
