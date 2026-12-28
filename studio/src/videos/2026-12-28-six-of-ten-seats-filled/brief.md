# Build brief: 2026-12-28-six-of-ten-seats-filled

Question `amc_practice_amc10_mixed_template:c4-132` (AMC 10, level 4). Answer **120** (choice C, index 2). Variant (8 chairs, fill 5) answer **40**.
Parent: `2026-12-01-chairs-beside-someone` (15 chairs, choose 6). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Ten chairs stand in a row. In how many ways can \(6\) of the chairs be chosen to be filled, so that every empty chair is next to at least one filled chair?"
Choices: A \(35\), B \(45\), C \(120\), D \(161\), E \(210\).

## What differs from the parent
- 10 chairs, not 15: 4 empty chairs, not 9. The chairs are "filled", never "chosen for people": no person glyphs or people tokens, no "nobody beside it" labels.
- The hook is "follow or break the rule?". There is no 18-chair row and no "exactly 1 way" anywhere.
- Cases build UP from zero (4, 3, 2 empties to place), never "short of ten".
- Solution 2 is new (`minus`): all 210 minus 90 bad. No stars and bars, no "start full".
- All five choices, the trap stories and the variant are new.

## Not on screen too early
- 120 or a tick on C: only in the choice row until cases L13. In minus, not before L9.
- 45 as a result: not before cases L5. 60: not before cases L10. 210 as a result: not before minus L1. 90: not before minus L8.
- Which side wins ("more follow"): not before minus L9. The intro shows no counts.
- 40: not before variant-answer L4. No choices for the variant.

## Shared figures
- **Row (10)**: chair i (1..10) centre x = 285 + 150*(i-1) (285..1635), y = 330, 110 px. Filled = solid green `#0cc281`; empty = white, grey `#9aa0a6` outline;
  empty chair that breaks the rule = red `#ef4343` outline, 15% red fill, small "!". Don't number the chairs.
- **Slots (7)**: size boxes 150x120 at y = 600; ends amber `#f5a524`, "max 1", x = 260 and 1660; inside purple `#7b61ff`, "max 2", x = 493, 727, 960, 1193, 1427.
  Six small green chairs (48 px) in the seams, midway between slots.
- **Example row**: filled 2, 5, 6, 7, 9, 10 = `E F E E F F F E F F` (follows the rule), block sizes 1, 2, 0, 0, 1, 0, 0.
- **Ledger** top right (x 1560-1880, y 200-460): one line per finished case.

## Scenes
- **intro**: Row, all empty, from frame 0; tag "fill 6 of 10". L0 rule chip "every empty chair has a filled neighbor". L1 two equal cards "follow" and "break" with a "?" each.
- **question**: Row shrinks to y 150. Card at (960, 450), chips A-E at y 760. L0 marks "Ten chairs", L1 "6 of the chairs", L2 the rule. L3 chips A, B, C pulse; L4 chips D, E.
- **asked**: L0 Row back at y 330. L1 example row fills; tags "6 filled", "4 empty". L2 arrows from empty chairs 1 -> 2, 3 -> 2, 4 -> 5, 8 -> 7 and 8 -> 9, green check;
  then the bad row, filled 3, 4, 6, 7, 8, 10 = `E E F F E F F F E F`: chair 1 red with "!", red X.
- **try1**: question card, chips, countdown.
- **blocks**: example row. L0 tint the empty chairs. L1 seven brackets left to right (ends amber, inside purple; a size-0 block is a tick between two filled chairs,
  the right end block a tick after chair 10), counter `7 blocks = 2 ends + 5 inside`. L2 chairs 3 and 4 with arrows to 2 and 5, "inside: up to 2".
  L3 mini-row at y 640 `F E E E F`, middle E red "!". L4 mini-row `E E F` at the left wall of the row, outer E red "!", "end: up to 1". L5 mini-row `F F` with a tick and "0".
  L6 sizes 1 2 0 0 1 0 0 appear under the brackets and drop into the Slots, with the caps.
- **cases**: Slots plus three case pills at y 120 ("both ends filled", "one end empty", "both ends empty"); sum rows centred at (800, 240) and (800, 340). No Row here.
  - L0 the pills. L1 case 1: ends 0 and 0, "4 empty chairs in 5 blocks".
  - L2 example inside 2 0 2 0 0, `\binom{5}{2} = 10`. L3 example 1 2 0 1 0, no count yet. L4 the 2 steps through the five inside slots (5), then two of the other four light up
    (`\binom{4}{2} = 6`), `5 \times 6 = 30`. L5 example 1 1 0 1 1 with the empty slot stepping (5), `10 + 30 + 5 = 45`; ledger "Case 1: 45".
  - L6 case 2: left end 1, then right end 1, badge "x 2". L7 "3 empty chairs inside"; a 3 on one slot, red X. L8 example 1 0 1 1 0, `\binom{5}{3} = 10`.
    L9 example 0 2 0 0 1, `5 \times 4 = 20`, `10 + 20 = 30`. L10 `30 \times 2 = 60`; ledger "Case 2: 60".
  - L11 case 3: both ends 1, "2 empty chairs inside". L12 example 0 0 2 0 0 (5), example 0 1 0 0 1 (10), `5 + 10 = 15`; ledger "Case 3: 15".
    L13 `45 + 60 + 15 = ?`, then at the end of the line `= 120`, chip C green, chime.
- **minus**: Row at y 330, a sum line at y 760 that grows.
  - L0 "all ways - bad ways". L1 any 4 chairs light as empty, `\binom{10}{4} = 210`.
  - L2 chairs 1 and 2 empty, chair 1 red "!". L3 the other eight chairs bracketed "8 left", `\binom{8}{2} = 28` (example empties 5 and 8). L4 mirror at chairs 9 and 10, `28 + 28 = 56`.
  - L5 the one double row, filled 3 to 8 = `E E F F F F F F E E`, chairs 1 and 10 red, `56 - 1 = 55`.
  - L6 the five inside slots light, one marked "3 or more". L7 example row filled 1, 5, 6, 7, 9, 10 = `F E E E F F F E F F`, chair 3 red "!"; the fourth empty chair steps through the
    seven slots, its own block included (that block then holds 4); `5 \times 7 = 35`.
  - L8 small sum `3 + 2 = 5` empty chairs, "we have 4"; then `55 + 35 = 90`. L9 `210 - 90 = 120`; the intro cards return as "follow 120", "break 90"; soft chime.
  - L10 tip card "few ways to break the rule? count all, take away the bad".
- **traps**: a card per wrong choice, C stays green. L0 card A with the legal mini-row `F E E F`, green check. L1 card B `45` with "+ 60 + 15" missing.
  L2 card D, end block 2, with mini-row `E E F`, outer E red "!". L3 card E `\binom{10}{6} = 210`, "rule skipped".
- **variant**: eight chairs, centre x = 435 + 150*(i-1) (435..1485), y = 330, 110 px, all empty. Card "8 chairs, fill 5, every empty chair next to a filled chair. How many ways?" **try2**: same card, countdown.
- **variant-answer**: L0 `\binom{8}{3} = 56`, "3 empty". L1 chairs 1 and 2 empty, chair 1 red, the third empty steps through chairs 3 to 8 (6).
  L2 mirror, `6 + 6 = 12`; `2 + 2 = 4` empty chairs, "we have 3". L3 example filled 1, 2, 6, 7, 8 = `F F E E E F F F`, middle red "!"; the trio steps through the four inside blocks (4).
  L4 `12 + 4 = 16`, `56 - 16 = ?`, then at the end `= 40`, chime.
- **recap**: L0 Slots with caps "max 1 | max 2 (five times) | max 1". L1 two tiles `45 + 60 + 15` and `210 - 90`. L2 `<SignOff start={at(recap, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 35: no two empty chairs side by side, `C(7,4)` · B 45: case 1 only · D 161: end blocks may hold 2 as well · E 210: every choice of 6 chairs, no rule.

## Thumb
Chip "AMC 10 Practice", hook **"Any Lonely Seats?"** ("Seats?" red; no word shared with the title). Figure: Row with the bad row from `asked` (filled 3, 4, 6, 7, 8, 10), drawn plain:
no red chair, no "!", no brackets. Never 120, 210 or a choice row.

## As built (differences)
- Cues come from `words.json` (`wf`); asked: the bad row is a second row at y 650 (not a reset of the first). minus: Row y 330, working equation y 440-470, Slots at y 620 without caps (L6-L8), growing sum line at y 690; "8 left" bracket above the row.
- variant-answer: the trio steps through four purple boxes at y 520; the answer disc sits at (1740, 560).
- traps cards: A shows `F E E F` legal, B "only case 1", D `E E F` outer red, E `\binom{10}{6}=210`; C stays a green pill.
- After review: question card + chips come in at intro L1 (follow?/break? are pills between them). cases 1 and 2 stack their three sums (y 225 / 340 / 425).
  minus L7 and variant-answer L3: the row moves with the size boxes. minus Slots y 600. Thumb: one straight row of ten.
