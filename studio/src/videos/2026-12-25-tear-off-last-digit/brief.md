# Builder brief: 2026-12-25-tear-off-last-digit

Question `amc_practice_amc10_number_theory_template:c1-738` (AMC 10, level 4). Answer **1022 (choice C)**. Variant answer **225**.

Prompt: For how many integers \(N\) from \(10\) to \(9999\) is \(N\) divisible by the number formed by deleting its units digit? (Deleting the units digit of \(365\) gives \(36\).)

Choices: A 990, B 1008, C 1022, D 1030, E 1080. Core trick: N = 10M + d, so M divides N exactly when M divides d; a stub M of 10 or more forces d = 0, small stubs are a short list.
Hook pattern: **real-world setup** (as assigned; a tear-off ticket game). Contract: `narration.json` + `verify.py`. Line numbers are 0-based (L0 = first line).

## Global figures
Colours: stub (M) green #0cc281; last digit (d) purple #7b61ff; win = success green + check; lose = red #ef4343 + cross. Never colour alone.
"Stub" = the part of the ticket that is left (voice names it in sol1-split L1; no "stub" label on screen before that, write "what's left").

- **Ticket** (the one shared component): rounded rectangle 560 x 240, a dashed vertical tear line at x = 380 from its left edge. Stub part (left, 380 wide) holds M, tear-off part (right, 180 wide) holds d, digits 130 px, all on one baseline so the number reads as one number (365) before tearing.
  M is right-aligned to the tear line minus 20, d left-aligned to the tear line plus 20. Tearing = the right part moves 70 px right and rotates 8 degrees; the digits never change. Small ticket version: 200 x 90, tear line at 130, digits 48 px.
- **List9** (sol1-small, reused small in traps): 9 rows for stubs 1-9, row pitch 72, first row centre y = 200, last y = 776. Stub label at x = 130 (56 px). Ten digit cells 0-9 at x = 250 + 78k (k = 0..9, last x = 952), 66 px squares, digits 48 px. Winner count "10", "5", ... at x = 1070.
  Winning cells: 1: 0-9 | 2: 0 2 4 6 8 | 3: 0 3 6 9 | 4: 0 4 8 | 5: 0 5 | 6: 0 6 | 7: 0 7 | 8: 0 8 | 9: 0 9. Losing cells stay pale grey.
- **DivTable** (sol2-rest): 9 columns for digits 1-9, x = 180 + 195(k-1) (last x = 1740). Digit heads at y = 200 (64 px, purple); its divisors stacked below from y = 300, pitch 80 (48 px, green), so the longest column ends at y = 540; count at y = 660.
  1: 1 | 2: 1 2 | 3: 1 3 | 4: 1 2 4 | 5: 1 5 | 6: 1 2 3 6 | 7: 1 7 | 8: 1 2 4 8 | 9: 1 3 9. Counts 1 2 2 3 2 4 2 4 3.
- Right panel x 1180-1860 for maths where List9 is on screen (KaTeX >= 48 px). Stage above y = 860.

## Never show X before Y
- 1022 as the answer / choice C highlighted: not before sol1-small L6 (before that it is a plain chip in the choice row).
- 990 as a count: not before sol1-big L5 (L4 shows only `999 - 9`). 32: not before sol1-small L5. 999 as a winner count: not before sol2-zero L2. 23: not before sol2-rest L5. 225: not before variant-ans L3.
- "The last digit must be 0": not before sol1-big L2. "Stub divides the last digit": not before sol1-split L3.
- In intro / question / asked the only tickets are 365 and 48. No list and no other winners. No running counter of winners before the solutions.

## Scenes
- **intro** (frame 0 = the Ticket "365" whole, centred, dashed line visible). L0: the 5 tears off. L1: "36 divides 365?" beside the ticket, with a question mark only (NO check or cross: the voice hasn't tested it). Whole scene <= 8 s.
- **question**: full prompt card from the first frame of the scene (right or top), small Ticket beside it. L0 Mark sweep "from 10 to 9999". L1 the ticket tears, `365 → 36`, sweep "deleting its units digit". L2 sweep "N divisible by the number formed". L3 chips A, B, C as read. L4 chips D, E. L5 name line, no new visual.
- **asked**: L0 Ticket 365 torn, `365 = 10×36 + 5`, cross "5 left over". L1 Ticket 48 torn: `4 × 12 = 48`, check "winner". L2 goal pill "Count ALL the winners from 10 to 9999".
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-split**: L0 Ticket 365, whole; brackets "tens" under 36 and "last digit" under 5. L1 `365 = 36 tens + 5`, then label "stub" on 36. L2 a bar made of ten equal green blocks, each "36" (block 100 x 80, x from 460 to 1460), brace "10 × 36 = 360", check "36 divides 360". L3 a purple block "5" at the end of the bar; the green bar fades back, the row `N = 10 × stub + last digit` with the last term glowing; box "WIN = the stub divides the last digit".
  L4 example ticket 360: `0 = 0 × 36`, check.
- **sol1-big**: L0 number strip "100 ... 9999" and small tickets 100, 365, 9999 with stubs 10, 36, 999 green; pill "stub ≥ 10". L1 pill "last digit ≤ 9" appears against it. L2 stub block 36 wide beside a digit bar 5 wide (true scale: 10 px per unit): the stub does not fit; then digits 1-9 crossed, 0 checked.
  L3 tickets 100, 110, 120, ..., 360, ..., 9990 slide past, one per stub (10, 11, 12, ..., 36, ..., 999). L4 strip of stubs 1-999 with 1-9 struck out: `999 - 9`. L5 `= 990`, "990 big winners".
- **sol1-small**: List9. L0 the empty grid and labels appear ("ticket = stub, then digit"; e.g. row 4, cell 8 is ticket 48). L1 row 1 fills, count 10. L2 row 2, count 5. L3 row 3, count 4; row 4, count 3. L4 rows 5-9 one by one, count 2 each. L5 right panel `10+5+4+3+2+2+2+2+2 = 32` on two lines (it must fit x 1180-1860).
  L6 `990 + 32 = 1022`, choice C green, chime at END (**the aha beat**).
- **sol2-zero**: L0 ten bins labelled 0-9 (last digit). L1 bin 0 opens: tickets 10, 20, 30, ..., 9990 with stubs 1, 2, 3, ..., 999, check on each. L2 `999` on bin 0.
- **sol2-rest**: L0 formula pill "stub = a divisor of the last digit"; bins 1-9 become the DivTable heads. L1 column 6 enlarged: `1, 2, 3, 6`. L2 four small tickets 16, 26, 36, 66, each with the check `6 = 1×6`, `6 = 2×3`, `6 = 3×2`, `6 = 6×1`. L3 DivTable heads pulse 1-9. L4 columns 1-5 fill on their words. L5 columns 6-9 fill, then `1+2+2+3+2+4+2+4+3 = 23`.
  L6 `999 + 23 = 1022`, chime at END; small note "same tickets: 990 + 9 = 999 end in 0, 32 - 9 = 23 don't". L7 two cards "1: size rules out most cases" / "2: list the divisors".
- **traps** (red cards, working on each): L0 A: `990 + 0`, "small tickets skipped". L1 B: `990 + 18 = 1008`; small tickets 10, 20, ..., 90 and 11, 22, ..., 99 (two rows of 9), 40 and 44 lit. L2 "9 + 9 = 18", then 12, 24, 48 join with checks. L3 D: `990 + 40 = 1030`, List9 small with "32, not 40". L4 E: `990 + 90 = 1080`, "all 90 two-digit tickets". L5 ticket 23: `2 × 11 = 22`, 1 left over, cross; also "2 does not divide 3".
- **variant**: question card "For how many integers N from 10 to 2026 is N divisible by the number formed by deleting its units digit?" with a whole Ticket showing "N". No example tickets.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-ans**: L0 tickets 10, 20, ..., 2020; the last one torn, stub 202 (a grey note "2021 to 2026: stub 202 is too big for digits 1 to 6"). L1 stubs 1-202, `202`. L2 DivTable small, `23`, note "all of them are under 100". L3 `202 + 23 = 225`, chime at END.
- **recap**: L0 Ticket 365 with "10 stubs: always OK" on the green bar and an arrow from stub to last digit "must divide". L1 pill "stub ≥ 10 → last digit 0" with ticket 360. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Just 990?"** (990 in red; choice A, the trap). Figure: the big Ticket "365" with the 5 part torn off, tilted 8 degrees, 36 green and 5 purple, jagged tear edge. No check or cross, no 1022.

## Title / thumb pairs considered
1. **"Delete a Digit: Does It Still Divide? | AMC 10 Number Theory" + "Just 990?"** (chosen)
2. "Tear Off the Last Digit and Win | AMC 10 Number Theory" + "365 → 36?"
3. "Chop 365 to 36: Does It Divide? | AMC 10 Number Theory" + "Lucky Ticket?"
4. "Which Numbers Survive a Chop? | AMC 10 Number Theory" + "Think It's 990?"
5. "The Lucky Ticket Problem | AMC 10 Number Theory" + "Tear Here!"
#1 beats #2: "delete a digit" and "divide" are the words people search for, and the thumb names the trap in other words.
