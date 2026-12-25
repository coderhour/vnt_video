# Build brief: 2026-12-24-repeat-12-mod-11

Question `amc_practice_amc8_number_theory_template:c1-085` (level 4). Answer **B = 4** (index 1). Variant answer **9**.
Parent (TWIN): `2026-11-18-repeat-1234-mod-11` (1234 x 25, answer 6). Copy its Composition.tsx; blocks are now two digits, `12` x 15. Its Solution 3 is dropped. Many lines are its lines word for word.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No figure in the bank: number tiles and equation rows only, nothing to scale.

Prompt (verbatim): "The \(30\)-digit number \(121212\ldots12\) is made by writing \(12\) fifteen times. What is the remainder when it is divided by \(11\)?"
Choices: A 1, B 4, C 5, D 7, E 10.

## Not on screen too early
- "leaves 1", x 100, plus/minus signs: nothing before sol1. 4 or a tick on B: not before sol1-count L2 (L1 shows `15 - 11 = ?`). 9: not before variant-answer L4 (L3 shows `42 - 33 = ?`).

## The strip
Parent `Strip` with `digits="12"` (narrower tiles): 6 tiles, "...", 2 tiles; the last 2 is marked "ones digit" where the signs start.

## Scenes
- **intro**: the strip marches in tile by tile, counter "30 digits". No keyboard, no 11.
- **question**: L0 prompt card, brace "15 times". L1 "30 digits". L2 marks "remainder ... 11". L3 choices as said. L4 nothing new.
- **asked**: L0 brace, `15 x 2 = 30 digits`. L1 parent.
- **try1**: parent.
- **sol1-one**: L0 parent. L1 `12 = 11 + 1`, chip "leaves 1".
- **sol1-slide** (parent, new numbers): L0 the first tile slides **2** places, `x 100`. L1 `100 = 99 + 1`, `99 = 9 x 11`. L2 slid tile = pile of 11s + a plain tile. L3 `1 + 1 = 2`.
  L4 `1212 = 11 x 110 + 2`. L5 every tile gets a "1" chip.
- **sol1-count**: L0 `15 x 1 = 15`. L1 `15 - 11 = ?`. L2 `= 4`, B chip green, confetti.
- **sol2** (parent): L0-L2 unchanged (signs + - + - from the right). L3 `2 - 1 = 1`. L4 every tile starts on +, each "1". L5 `15 - 11 = 4`, tick. L6 parent.
- **traps** (parent TrapCards): L0 A 1: one tile lit, 14 greyed. L1 D 7: signs from the left, `1 - 2 = -1`. L2 `15 x (-1) = -15`, `-15 + 22 = 7`. L3 E 10: one tile, `-1 + 11 = 10`.
  L4 arrow "start here, +" at the ones digit. L5 C 5: a ghost 16th tile, `16 - 11 = 5`. L6 `30 / 2 = 15`, the ghost tile is crossed out.
- **variant**: strip `47`, card "A 28-digit number is made by writing 47 over and over. What is the remainder when it is divided by 11?" **try2**: parent.
- **variant-answer**: L0 `28 / 2 = 14`. L1 `7 - 4 = 3`. L2 `47 = 4 x 11 + 3`. L3 `14 x 3 = 42`, `3 x 11 = 33`, `42 - 33 = ?`. L4 `= 9`.
- **recap**: L0, L1 parent (three chips "one block", "slide", "count"). L2 `<SignOff start={at(scene, 2, 0.5)} text="See you at the next puzzle!" />`.

## Traps in one line each
A 1: one block only · C 5: sixteen blocks · D 7: signs from the left on all blocks (-15 + 22) · E 10: signs from the left on one block (-1 + 11).

## Thumb
Chip "AMC 8 Practice", hook **"Now Divide It!"** ("Divide It!" red; the parent's hook is "Too Long to Divide?"); figure: `12 12 12 12 ...` running off the right edge over `/ 11`. No chips, no signs, no answer.
