# Build brief: 2026-12-28-26931-up-then-down

Question `amc_practice_amc10_counting_template:c1-495` (AMC 10, level 4). Answer **D = 2646** (index 3). Variant (four-digit valleys) answer **1260**.
Parent (TWIN): `2026-11-30-peak-numbers` (same problem, example 13860, other choices). Copy its Composition.tsx and reuse its digit mountain, split board,
digit strips, case cards and equation rows; change only what is listed here.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many \(5\)-digit numbers have five different digits that strictly increase up to the largest digit and then strictly decrease, with the largest digit in the second, third or fourth place, like \(26931\)?"
Choices: A \(1764\), B \(2016\), C \(2520\), D \(2646\), E \(3528\).

## What differs from the parent (check for leftovers)
- Example is **26931**, no zero in it. 13860 appears ONLY in traps L2. The term "peak number" is not in the prompt: don't write it anywhere.
- Choices B and C are new; 3528 moved from D to **E**; 2646 moved from C to **D** (ticks and "Choice D" chips). 2268, 4410, 504 are gone.
- Split-board set is {1, 2, 3, 6} with summit 9 (parent: 1, 3, 5, 6 with 8). Zero set is {0, 1, 2, 6} with summit 9.
- sol2 has 9 lines (parent 10): the last two are merged. The mirror line now says the summit stays.
- traps: six lines, all changed. Variant, its answer and chapters are new (valleys, 1260; parent: four-digit peaks, 1008).
- Sign-off "Keep exploring!".

## Core figures
- **Digit mountain**: 110x110 tiles, x centres 180, 340, 500, 660, 820, y centre = 770 - 52 x digit, so a higher digit is always higher.
  26931: 2 (180, 666), 6 (340, 458), 9 (500, 302), 3 (660, 614), 1 (820, 718). Trail behind the tiles, ground line y 840.
  Summit 9 is higher than the parent's 8: its tile top is y 247, flag pole (500, 247) to (500, 187), so put the flat "26931" label at (500, 110), 72 px.
- **Valley** (variant): 8316 at x 260, 420, 580, 740: 8 (260, 354), 3 (420, 614), 1 (580, 718), 6 (740, 458). No flag; the lowest tile 1 is primary green. Label "8316" at (500, 200).
- **Split board**: as the parent: summit (500, 300), LEFT tray (90-440, 470-640) "goes up", RIGHT tray (560-910, 470-640) "goes down", chips start at y 760.
  LEFT violet, RIGHT and summit green, traps `#ef4343`, correct `#21c45d`. Chips step from slot to slot and sort inside a tray.

## Not on screen too early
- intro, question, asked, try1: no trays, no 14, 16, 126, 7 or 882.
- 2646 only in the choice row until sol1-with-zero L5; then no tick or box again until sol2 L7.
- 1764 (sol1-zero L5) is tagged "Case 1", 3528 (sol2 L2) "everything, even bad ones": never boxed or ticked.
- variant and try2: no 6, 210 or 1260 as counts, and no "zero is safe" hint. 1260 not before variant-answer L3.

## Scenes
- **intro**: L0 mountain silhouette with trail and flag from frame 0; a hiker dot climbs, then goes down.
- **question**: L0 silhouette becomes the 26931 mountain. L1 question card up on the right, pulse "five different digits". L2 up arrows on 2-6-9, then down arrows on 9-3-1.
  L3 highlight band on places 2, 3, 4 (x 340, 500, 660). L4 pulse the 26931 label, then "?". L5-L7 pulse choices as read (A B, C D, E).
- **asked**: L0 flag pulses, band on the middle three places. L1 tag "count all of them".
- **try1**: countdown, card and mountain stay.
- **sol1-key**: L0 set pill `\{1,2,3,6,9\}`. L1 rows "top: 9", "left: {2, 6}" violet, "right: {3, 1}" green. L2 `2 < 6`. L3 `3 > 1`. L4 "set + who goes left -> one number"; a ghost "62" crossed on the left.
- **sol1-split**: L0 summit 9 glows, "always the largest". L1 L/R toggles on 1, 2, 3, 6; `2 \times 2 \times 2 \times 2 = 16`. L2 two bad mini mountains crossed: all left 12369, all right 96321. L3 `16 - 2 = 14` (step result).
- **sol1-zero**: L0 chip 3 swaps for a red 0. L1 0 and 1 drop LEFT, 2 and 6 RIGHT: `0 1 9 6 2`, leading 0 red, crossed. L2 case cards, Case 1 active; strip 1-9, five light up, `\dbinom{9}{5}`.
  L3 the four others marked "left out". L4 `\dfrac{9\cdot8\cdot7\cdot6}{4\cdot3\cdot2\cdot1} = 126`. L5 `126 \times 14 = 1764`, tag "Case 1".
- **sol1-with-zero**: L0 Case 2 active, four of 1-9 light up plus a separate 0 chip. L1 `\dbinom{9}{4} = 126`. L2 0 locks in RIGHT; toggles on 1, 2, 6; `2 \times 2 \times 2 = 8`.
  L3 the one bad split: 1, 2, 6 all RIGHT, LEFT empty, crossed. L4 `8 - 1 = 7`, `126 \times 7 = 882`, tag "Case 2". L5 `1764 + 882 = 2646` boxed, tick on D.
- **sol2**: L0 tag "0 = normal digit (for now)". L1 strip 0-9, five light up, `\dbinom{10}{5} = 252`. L2 `252 \times 14 = 3528`. L3 "bad = 0 on the LEFT", "sets with 0: 126".
  L4 mirror line through the summit; LEFT {0, 2} RIGHT {6, 1} (`02961`, bad) switches at once to LEFT {1, 6} RIGHT {2, 0} (`16920`, good); summit 9 doesn't move.
  L5 14 dots, 7 red paired with 7 green. L6 `14 \div 2 = 7`, `126 \times 7 = 882`. L7 `3528 - 882 = 2646` boxed, tick on D. L8 card "One item breaks the rule? Count all, remove the bad."
- **traps**: one red card per choice, matching mountain on the left.
  L0 card E `252 \times 14 = 3528`. L1 mountain 0 1 9 6 2, leading 0 red, crossed.
  L2 card A `126 \times 14 = 1764`; mountain 13860 with the 0 tile glowing green.
  L3 card C `126 \times 14 + 126 \times 6 = 2520`, the 6 red, "should be 7" beside it. L4 mountain 1 2 6 9 0, 0 tile green, tag "right side: 0".
  L5 card B `126 \times 16 = 2016`, notes "no zero sets" and "empty sides left in".
- **variant**: L0 the mountain flips into the 8316 valley, down arrows 8-3-1, up arrow 1-6; card "FOUR different digits: down to the smallest, then up". L1 band on places 2 and 3 (x 420, 580), then "How many?".
- **try2**: countdown, valley and card stay.
- **variant-answer**: L0 board upside down: bottom tile 1 at (500, 700), LEFT tray "goes down" (90-440, 400-570), RIGHT tray "goes up" (560-910, 400-570), chips 8, 3, 6 start at y 260.
  L1 `2^3 = 8`, `8 - 2 = 6`. L2 valley 7 3 0 4 (7 (260, 406), 3 (420, 614), 0 (580, 770), 4 (740, 562)), 0 tile green, tag "0 is always the bottom".
  L3 `\dbinom{10}{4} = 210`, then `210 \times 6 = 1260` boxed.
- **recap**: L0 card "Shape forces the order: choose the SET, then each SIDE", small 26931 mountain. L1 a leading 0 pulses red. L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 1764: only sets with no zero · B 2016: no zero and all 16 splits (126 x 16) · C 2520: 6 splits per zero set, also dropping zero alone on the right (12690) · E 3528: zero allowed on the left (01962).

## Title and Thumb
Title "26931 Goes Up, Then Down: How Many Do? | AMC 10 Counting": the problem's own number and shape beat the runner-up "How Many Numbers Climb Like 26931?", which loses the way down.
Thumb: chip "AMC 10 Practice", hook **"Spot Every Peak"** ("Peak" red). Figure: the 26931 mountain, big, with trail and flag. No zero tile, no trays, no counts.

## As built
Composition follows the plan with these differences: sol2 has no 26931 mountain (a 01962 mountain shows the bad case instead); trap cards are C two-row (`1764 + 126 x 6 = 2520`, "should be 7") and B titled "no 0 sets, empty sides"; the summit label sits at y 150 (clear of the chapter pill); `Board` got a `flip` prop (valley board), `Mtn` a `valley` prop; equations grow word by word (`Eqs`, keyed to `words.json`); all text is >= 48 px (question card 48 px, so the choices sit at y 690). 13860 and 12690 appear only in the traps.

After review: question card and choices stay up from the first question frame to the pause (choices y 610); trays are x 60-460 and 540-940, chip row y 780; sol2 opens on the board; every trap has a mountain (12369 for B); the recap shows a crossed 01962, and the sol1-key ghost "62" is a cross on the swapped tiles.
