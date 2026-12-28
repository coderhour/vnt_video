# Build brief: 2026-12-28-locker-352-hidden-sum

Question `amc_practice_amc10_counting_template:c1-496` (AMC 10, level 4). Answer **D = 126** (index 3). Variant (same rule, every digit 0 to 7) answer **77**.
Parent: `2026-12-14-hidden-sum-digit` (same problem, other example and choices). `narration.json` (54 lines) and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure; nothing is to scale.

Prompt (verbatim): "How many \(3\)-digit numbers have one digit equal to the sum of the other two digits, like \(352\) or \(770\)?"
Choices: A \(96\), B \(108\), C \(114\), D \(126\), E \(144\).

## What differs from the parent
- **Same lines and visuals** (copy the scene code, minus its answer letter): sol1-first, sol1-middle, sol1-doubles L0-L5, sol2, both pauses.
- **New or changed:** intro and question (locker 352, not bus 253), asked L1, sol1-doubles L6 (choice **D**, was C), traps (A, B, C, E, was E, D, B, A),
  variant (digits up to 7, solved with digit SETS, was up to 5 by place), recap.
- **Leftovers to remove from copied code:** `SLUG`, 253, the bus `Sign` (yellow body, wheels), `CHOICES`, `QCard` text and marks, the green chip index,
  traps 117 and 135, `VCard` "0 to 5", variant numbers 50 / 40 / 550 / 505, badge "AMC 8-style · Level 5", Thumb chip and hook, `words.json`
  (regenerate). In copied `wf()` cues, the word looked up must exist in the new line.

## Not on screen too early
- 126, a tick on D, "18 counted twice", 707 as a double: not before sol1-doubles. L5 shows `144 - 18 = ?`; 126 lands on L6.
  770 IS in the prompt, so it may be on screen from the start, but never marked as counted twice before sol1-doubles L1.
- sol2: L8 shows `96 + 12 + 18 = ?`; 126 on L9.
- 77 not before variant-answer L6 (L5 shows `54 + 9 + 14 = ?`). No 54, 9 or 14 totals on the variant / try2 cards. No choices there.
- The question card AND the choice row are up by ~8 s (start of `question`, under "Hi, I'm Vantee.").

## Look
Sum digit always purple `#7b61ff`, its two partners dark. A number = three square digit tiles. Place board as the parent: columns at x = 45, 660, 1275, width 590.

## Scenes
- **intro** L0: a locker door (rounded rectangle, three vent slits on top, a handle on the right) with a dark number plate: tiles `3 5 2`, there from frame 0.
  On "five is three plus two" the middle 5 turns purple and `5 = 3 + 2` appears under the plate. "Is that rare?" -> amber "?" circle.
- **question**: L0 the plate shrinks to the top left, prompt card and choice row appear. L1 mark "3-digit numbers", then "one digit equal to the sum of the other two digits".
  L2 mark 352, then 770 in the prompt. L3 choice chips pulse as read.
- **asked**: L0 tiles `5 2 3`, only the 5 purple, label "the sum digit: any place". L1 the tiles are replaced by `7 7 0`: first 7 purple, row `7 = 7 + 0`,
  label "a digit may repeat" (mark only ONE 7; do not hint that both work). L2 slots `_ _ _`: "≠ 0" under the first, "0 OK" under the other two.
- **try1**: as parent, new card and choices.
- **sol1-first**: as parent. L0 board with heads FIRST / MIDDLE / LAST. L1 `first = middle + last`. L2 `1 -> 2 ways` with 110 and 101, `2 -> 3 ways`. L3 `9 -> 10 ways`, `2 + 3 + ... + 10 = 54`.
- **sol1-middle**: as parent. L0 `middle = first + last`. L1 `1 -> last 0 to 8`, "middle ≤ 9", 9 ways. L2 `2 -> 8 ways`, 990, `9 -> 1 way`.
  L3 `9 + 8 + ... + 1 = 45`, mirrored to LAST (the middle keeps its own 45). L4 `54 + 45 + 45 = 144`, amber "Done?".
- **sol1-doubles**: as parent. L0 770 in FIRST, `7 = 7 + 0`. L1 770 in MIDDLE, "counted AGAIN". L2 707 in FIRST and LAST. L3 card "Counted twice when one digit is 0 and the other two match".
  L4 lists 110 … 990 (9) and 101 … 909 (9), "18 counted twice". L5 "never counted 3 times", `144 - 18 = ?`. L6 `126`, chip D green, chime.
- **sol2**: as parent, three bins "different digits / a digit with itself / with zero". L0 `small + small = big ≤ 9`. L1 (1,2)…(1,8), 7 pairs. L2 (2,3)…(2,7), `7 + 5 + 3 + 1 = 16`.
  L3 six orders, `16 x 6 = 96`. L4 set 2, 2, 4. L5 digits 1 to 4, three slot diagrams, `4 x 3 = 12`. L6 set 0, 7, 7. L7 077 struck, 770 and 707 kept, `9 x 2 = 18`.
  L8 `96 + 12 + 18 = ?`. L9 `126`, chime. L10 pill "numbers repeat when you count by place? count each set once".
- **traps**: four red cards in a 2x2 grid, the parent's slots (60,135), (970,135), (60,490), (970,490). The voiced card is bright, the others dim.
  L0 card A: `96`, bin "different digits" only, the other two bins crossed. L1 card B: `96 + 12 = 108`, set 0, 7, 7 crossed out.
  L2 card B stays bright: chip 770 with "from the question" and "0 OK". L3 card C: `96 + 18 = 114`, set 2, 2, 4 crossed out. L4 card E: `144`, chip 770 twice, "x2".
- **variant**: card "Same rule, every digit 0 to 7. How many three-digit numbers have one digit equal to the sum of the other two?" L0 marks "every digit 0 to 7", L1 the question.
- **try2**: pause over the variant card.
- **variant-answer**: sol2's three bins again. L0 `small + small = big ≤ 7`. L1 (1,2)…(1,6) "5 pairs", (2,3)…(2,5) "3 pairs". L2 (3,4), `5 + 3 + 1 = 9`, then `9 x 6 = 54`.
  L3 bin 2: 1, 2, 3 (sets 1,1,2 / 2,2,4 / 3,3,6), `3 x 3 = 9`. L4 bin 3: 0 with 1 … 7, `7 x 2 = 14`. L5 `54 + 9 + 14 = ?`. L6 `77` green badge, chime.
- **recap**: L0 slots ■□□ □■□ □□■ with "- counted twice". L1 the three bin icons with "each set once, then its orders". L2 the 352 locker plate, then `<SignOff start={at(scene, 2, 0.6)} text="Happy solving!" />`.

## Traps in one line each (all checked in verify.py; all from the bank's notes except E)
A 96: only three different nonzero digits · B 108: no sets with a zero (`96 + 12`) · C 114: no sets like 2, 2, 4 (`96 + 18`) · E 144: 54 + 45 + 45 with the 18 doubles left in.

## Thumb
Chip "AMC 10 Practice", hook **"What's the Secret?"** ("Secret?" red). Figure: the locker with plate `3 5 2`, the 5 purple. No `5 = 3 + 2`, no 126, no choices, no 770 / 707.
Title: "352 Hides a Sum. How Many Numbers Do? | AMC 10 Counting" (55 characters; the problem's own number leads).

## As built
Locker = `Locker` component (door, three vent slits, handle, dark plate). Traps: A shows the three bins (two crossed), B swaps to chip 770 + "0 OK" on L2, C and E as briefed.
variant-answer: bin 1 rows read "(1,2) … (1,6) → 5 pairs" (same rows in sol2, all four: 7, 5, 3, 1); the board fades before the 77 badge. Recap L2 sign-off cued on "happy" (the hidden-sum equation needs the time before it).
