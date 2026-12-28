# Build brief: 2026-12-28-six-zeros-six-ones

Question `amc_practice_amc10_counting_template:c2-024` (AMC 10, level 4). Answer **D = 208** (index 3). Variant (five 0s, five 1s, same rule) answer **84**.
Parent: `2026-11-29-zoe-red-blue-tiles` (4 red + 4 blue tiles, answer 34, variant 5 red + 3 blue = 16).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A string of \(12\) digits has six \(0\)s and six \(1\)s, and no three digits in a row are equal. How many such strings are there?"
Choices: A \(104\), B \(126\), C \(145\), D \(208\), E \(924\).

## What differs from the parent
- Digits 0 and 1 instead of colored tiles, 12 long instead of 8. No Zoe, no red/blue words, no tiles swapping places.
- Block table is `3 -> 1, 4 -> 6, 5 -> 5, 6 -> 1` (parent: 2 -> 1, 3 -> 3, 4 -> 1). There is no 2-block cut.
- Off-by-one cases: three with the 1s ahead (41), then a swap doubles them (82). The parent listed all four and said "no doubling": don't copy that tag.
- Solution 2 has four zero cases (4, 5, 3, 6 blocks, in that order). Traps 104 and 145 are new stories; the parent's zigzag and "rows that break the rule" stories are not used.

## Look
A digit = 80x80 rounded tile with the digit on it (at least 52 px), 10 px gap. 0 = purple `#7b61ff`, 1 = amber `#f59e0b`; keep green and red for ticks and traps.
12 tiles in a row = 12·80 + 11·10 = 1070 px, x from 425 to 1495. Blocks: 40 px gap between blocks, a bracket under each, its size (1 or 2) as a label.
Never write "0 blocks" or "1 blocks" for the digits: write "0s: 3 blocks", "1s: 4 blocks", so a digit never looks like a count.

## Not on screen too early
- Before sol1-cuts: no brackets, blocks, "1 or 2" or run lengths.
- 126 as a result not before sol1-equal L4. 82 not before sol1-unequal L4. 208 or a tick on D not before sol1-unequal L6 (L5 shows `126 + 82 = ?`).
- Variant: no choices; 52 not before variant-answer L3, 32 not before L4, 84 not before L6 (L5 shows `52 + 32 = ?`).

## Scenes
- **intro**: from frame 0 six 0-tiles and six 1-tiles in two loose groups, an empty row of 12 dashed slots below. On "three alike" `0 0 0` flashes in the slots with a red cross, then clears.
- **question**: L0 question card (y 140 to 330) and choice row (y 760) come in together. L1 marks "12 digits", "six 0s and six 1s", "no three digits in a row are equal". L2 marks "How many". L3 choices pulse as read.
- **asked**: L0 pair `0 0` with a green tick, then `0 0 0` with a red cross. L1 two stubs `0 1 …` and `1 0 …`, both ticked, tag "can start with 0 or 1".
- **try1**: pause card, question and choices visible.
- **sol1-cuts**: L0 good string `00 1 0 11 00 1 0 11`, brackets appear under its 8 blocks. L1 sizes 2 1 1 2 2 1 1 2, then "0s, 1s, 0s, 1s" under the row; small "3" crossed.
  L2 header "six 0s -> blocks of 1 or 2". L3 `2+2+2`, badge "3 blocks: 1 way". L4 legend "double = 2, single = 1", then all six orders:
  `2 2 1 1`, `2 1 2 1`, `2 1 1 2`, `1 2 2 1`, `1 2 1 2`, `1 1 2 2`, badge "4 blocks: 6 ways". L5 `2 1 1 1 1` with the 2 stepping through the five spots (jump, no tween), badge "5 blocks: 5 ways".
  L6 `1 1 1 1 1 1`, badge "6 blocks: 1 way"; then an amber copy of the table for the 1s. Keep both tables small at the side for the next two scenes.
- **sol1-equal**: L0 rule card "block counts: equal, or 1 apart". L1 sample `00 11 00 11 00 11`, row `3 & 3: 1 x 1 = 1`. L2 rows `4 & 4: 6 x 6 = 36`, `5 & 5: 5 x 5 = 25`, `6 & 6: 1`. L3 `1 + 36 + 25 + 1 = 63`.
  L4 sample flips to `11 00 11 00 11 00`, tag "0 first or 1 first", `63 x 2 = 126`.
- **sol1-unequal**: L0 sample `11 00 1 00 11 00 1` (1s: 4 blocks, 0s: 3), both ends glow. L1 `0s 3, 1s 4: 1 x 6 = 6`. L2 `0s 4, 1s 5: 6 x 5 = 30`. L3 `0s 5, 1s 6: 5 x 1 = 5`, then `6 + 30 + 5 = 41`.
  L4 the sample's digits swap to `00 11 0 11 00 11 0`, `41 + 41 = 82`. L5 `126 + 82 = ?`. L6 `= 208`, D green.
- **sol2**: board of 0-blocks `00 0 00 0` with five gap slots, each slot 170 px wide, 20 px between pieces. x ranges: end slot 205-375, `00` 395-565, slot 585-755, `0` 775-855, slot 875-1045, `00` 1065-1235,
  slot 1255-1425, `0` 1445-1525, end slot 1545-1715. End slots dashed, inside slots solid.
  L0 board. L1 inside tag "exactly 1 block", end tag "1 block or empty". L2 header "0s in 4 blocks"; `00 11 0 11 00 11 0`, `1s in 3 blocks: 1`.
  L3 left end `11 00 1 0 11 00 1 0`, then right end `00 11 0 1 00 11 0 1`, `1s in 4: 6 x 2 = 12`; then `1 00 11 0 1 00 1 0 1`, `1s in 5: 5`. L4 `1 + 12 + 5 = 18`, `6 x 18 = 108`.
  From L5 the board shrinks; one card per case. L5 "0s in 5 blocks" (4 inside gaps): `1s in 4: 6`, `1s in 5: 5 x 2 = 10`, `1s in 6: 1`. L6 `6 + 10 + 1 = 17`, `5 x 17 = 85`.
  L7 "0s in 3 blocks" (2 inside gaps, one cut): `1s in 3: 2`, `1s in 4: 6`, `2 + 6 = 8`. L8 "0s in 6 blocks" (5 inside gaps, one cut): `1s in 5: 5`, `1s in 6: 2`, `5 + 2 = 7`.
  L9 `108 + 85 + 8 + 7 = 208`. L10 pill "Fix one digit, slot the other around it".
- **traps**: L0 card E. L1 card B. L2 card C. L3-L4 card A. Voiced card full opacity, the others dimmed.
- **variant**: five 0-tiles, five 1-tiles, 10 empty slots, "no three in a row". **try2**: pause card over it.
- **variant-answer**: L0 `1 2 2`, `2 1 2`, `2 2 1`, "3 blocks: 3 ways". L1 `2 1 1 1` with the 2 stepping through four spots, "4 blocks: 4 ways"; `1 1 1 1 1`, "5 blocks: 1 way". L2 `3 x 3 = 9`, `4 x 4 = 16`, `1`.
  L3 `9 + 16 + 1 = 26`, `26 x 2 = 52`. L4 `3 x 4 = 12`, `4 x 1 = 4`, `(12 + 4) x 2 = 32`. L5 `52 + 32 = ?`. L6 `= 84`.
- **recap**: L0 the good string from sol1-cuts with its brackets. L1 two rows: "equal counts -> either digit starts", "1 apart -> more blocks on both ends". L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 104: only strings starting with 0 (208 is 104 + 104) · B 126: only equal block counts, misses 82 · C 145: `63 + 82`, the 63 not doubled · E 924: choose 6 of 12 spots, rule ignored.

## Thumb
Chip "AMC 10 Practice", hook **"Just Zeros and Ones"** ("Ones" red). Figure: a row `0 0 1 ? ? ?` of big tiles plus a red-crossed `0 0 0`. No brackets, no 208, no choices.
Title: `12 Digits, No 3 Alike in a Row: How Many? | AMC 10 Counting`. It leads with the puzzle's own numbers; no key word is shared with the hook.

## As built (differences from the plan above)
- Tile = 56-80 px digit tile (min 56 so the digit stays 48 px). `WaysTable` (blocks 3 4 5 6 / ways 1 6 5 1) sits top-left from sol1-equal on; sol1-cuts shows the four cuts as four columns (3/4/5/6 blocks, all six orders listed for 4, the five spots listed for 5), then a big 0s/1s table.
- sol1-equal / sol1-unequal: the sample row stays on screen and flips/swaps; the sum row is replaced by `63 x 2 = 126` / `41 + 41 = 82`, then a full-screen `126 + 82 = [208]` with the choices.
- sol2: the board shows the ones dropping in (3 inside gaps, then left end / right end, then all five gaps) with per-case rows below; L5-L8 are one page per case (mini board + rows) with a "totals so far" column (108, 85, 8, 7); L9 adds them, L10 shows "Fix one digit, slot the other into the gaps".
- variant-answer: the same table at top-left (3 4 5 / 3 4 1), cut rows for 3, 4, 5 blocks, then two columns (equal counts / counts differ by 1).
- Review pass: `asked` L1 uses two rows of 12 slots; sol1-unequal keeps an "equal counts → 126" chip; the sol2 totals header is "0s in…".
