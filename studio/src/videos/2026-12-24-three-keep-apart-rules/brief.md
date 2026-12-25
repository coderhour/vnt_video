# Builder brief: 2026-12-24-three-keep-apart-rules

Question `amc_practice_amc10_counting_template:c1-104` (AMC 10, level 4). Answer **C = 1632** (brute force over all 5040 rows).
Variant: 6 people, Ann not next to Ben, Cal or Dee → **144**. `verify.py` asserts every number and example row below.
Hook pattern: surprise (three rules rule out 3408 of 5040 rows, more than half). Sign-off: `<SignOff text="See you at the next one!" />`, last recap line. 57 lines.
Related, not a duplicate: `2026-11-18-six-kids-not-next` (two separate pairs, no shared person). New here: rules that share a person (block of 3) and the triple overlap.

Packaging: title "7 in a Row, 3 Keep-Apart Rules | AMC 10 Counting"; **thumb hook "Think It's 720?"** (720 = trap A).
Pairs considered: (1) chosen; (2) "Ben Has Two Enemies in Line | AMC 10 Counting" / "Not 720!"; (3) "Three Rules, Seven People: How Many Rows? | AMC 10" / "Subtract Twice?";
(4) "Why Ben Lines Up Last | AMC 10 Counting" / "7 Gaps?"; (5) "Ann, Ben, Cal, Dee: Keep Them Apart | AMC 10" / "Glue Them?".
(1) beat (2): it states the puzzle with its own numbers, and the thumb carries the trap in different words.

## Global visual language
- People = round tokens, diameter 110, letter ≥ 56 px, name ≥ 30 px under it only in `question` / `asked`: A Ann `#7b61ff`, B Ben `#0cc281`, C Cal orange, D Dee blue; E, F, G neutral grey.
- Row of 7: y = 470, x centres 480, 640, 800, 960, 1120, 1280, 1440. Row of 6: x centres 560, 720, 880, 1040, 1200, 1360 (gap marks sit midway between, plus one at each end: 480, 640, 800, 960, 1120, 1280, 1440).
- "Next to and forbidden" = red link + ✗ between two tokens. Glued block = rounded outline around the touching tokens. A flip swaps tokens inside the outline (lift and slide, never overlapping).
- Rule strip (small, top, stays through Solution 1): `rule 1: A–B ✗`, `rule 2: B–C ✗`, `rule 3: C–D ✗`. Rules are drawn as pairs, NOT as people standing in the order A B C D.
- Blocks and pieces are schematic: draw loose pieces with wide gaps and no floor line, so nobody reads them as one finished row.
- **Never show 1632 as a result before sol1-total line 2** (only as choice C). No choice highlighted before then. The 720 in sol1-glue is `6! = 720` and then `5040 − 4320 = 720`: two different meanings, label both.
- **Never show 144 before the last variant-answer line** (leave `3 × 48` without a product until "one hundred forty-four").
- Captions end the stage at y ≈ 860. Math ≥ 48 px. Answer chimes at the END of the line.

## Scenes
**intro** (from frame 0): valid row B D A C E F G, the three rule chips above. L1: chips pulse; a 100% bar "all rows" with a red part a bit past half (0.676 to scale), text "more than half ✗". Do not print 3408 or a percentage (it gives the answer away).

**question**: full prompt on a card at once (≥ 48 px), row below. L0 highlights "Ann / Ben", L1 "Ben / Cal", "Cal / Dee", then the question. L2: Choices A 720 · B 1152 · C 1632 · D 1680 · E 2112 pop in one by one (not read aloud).

**asked**: L0 shared name line. L1: E, F, G get names Eve, Finn, Gus. L2: B glows with chips 1 and 2, C with chips 2 and 3; then row B D A C E F G with a green ✓ link under A–C.

**try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.

**sol1-all** (chapter): L1: 7 empty spots fill with 7, 6, 5, 4, 3, 2, 1 → `7! = 5040`. A running tally starts on the right: `5040`.

**sol1-glue**: L0: row E [A B] F C G D (breaks only rule 1), outline around A B. L1: pieces [AB] C D E F G numbered 1–6, `6! = 720`. L2: block flips AB → BA, `2 × 720 = 1440`.
L3: three lines rule 1, 2, 3, each `− 1440` into the tally. L4: `5040 − 4320 = 720`; beside it the row E A B C F D G (breaks rules 1 and 2) with two red "−1" tags.

**sol1-pairs**: three-line table: rules 1+2, 1+3, 2+3, counts empty.
- L0: rows of the table appear; tally says "+ overlaps". L1: row E [A B C] F D G, B pulses, links to A and C. L2: ABC and CBA side by side, "2 ways, not 4".
- L3: pieces [ABC] D E F G, `5! = 120`, `2 × 120 = 240` into line 1+2. L4: row E [B C D] F A G, C pulses, 240 into line 2+3.
- L5: row E [A B] F [C D] G, two outlines. L6: pieces [AB] [CD] E F G, `5! = 120`, both blocks flip. L7: `120 × 2 × 2 = 480` into line 1+3.

**sol1-triple**: a counter card for one row E [A B C D] F G. L0: `+1`. L1: `−3` (one per rule), `+3` (one per pair of rules), running total 1, target 0. L2: `−1` → 0; blocks ABCD and DCBA. L3: pieces [ABCD] E F G, `4! = 24`, `2 × 24 = 48`.

**sol1-total**: L0 `5040 − 4320` with small note `3 × 1440`. L1 `+ 960` (note `240 + 240 + 480`) `− 48`. L2 `= 1632`, choice C lights, Answer + chime.

**sol2-six** (chapter): L0: B steps aside to (240, 700), "last!". L1: row of six, one chip `C–D ✗`. L2: `6! = 720`, glued [CD]: `2 × 5! = 240`. L3: `720 − 240 = 480`.

**sol2-gaps**: L0: row E A F C G D, 7 gap marks numbered 1–7. L1: the two gaps beside A turn red (2nd, 3rd), then the two beside C (4th, 5th); green left: 1st, 6th, 7th, "3 gaps". Ben may drop into the 6th → E A F C G B D ✓ (B beside D is fine).
L2: row E A C F D G: red 2nd, 3rd (shared, pulse), 4th; green 1st, 5th, 6th, 7th, "4 gaps".

**sol2-count**: L0: [AC] glued, `2 × 5! = 240`. L1: blocks ACD and DCA, `2 × 4! = 48`, tag "breaks C–D". L2: `240 − 48 = 192` "4 gaps"; `480 − 192 = 288` "3 gaps". L3: `288 × 3 = 864` and `192 × 4 = 768` land first, then `864 + 768 = 1632` ✓ + chime at the end. L4: chip "one person in two rules? Save them for last".

**traps** (chapter), one card at a time, red header:
- L0 A: `5040 − 4320 = 720`. L1 D: `5040 − 4320 + 960 = 1680`, a greyed missing `− 48`.
- L2 E: `5040 − 4320 + 480 + 480 + 480 − 48 = 2112`. L3: ABC / CBA ✓, and BAC, "A–C touch, B–C don't" ✗.
- L4 B: `5040 − 4320 + 240 + 240 − 48 = 1152`, a greyed missing `+ 480`.

**variant** (chapter): tokens A–F, rules A–B ✗, A–C ✗, A–D ✗ drawn as a star with A in the centre (rules picture, not a row). Text of the question in full.
**try2**: pause card, `<Countdown seconds={5}>`, the variant still visible.
**variant-answer**: L0: `6! = 720`, `2 × 5! = 2 × 120 = 240`. L1: `720 − 3 × 240 = 0`, big surprised 0. L2: row E [B A C] F D, A pulses; pieces [BAC] D E F, `2 × 4! = 48`. L3: A with two side slots filled by B and C, D has no side left; `− 0`.
L4: pairs list (B, C), (B, D), (C, D); `0 + 3 × 48 − 0`, then `= 144` + chime at the end.

**recap** (chapter): L0: `all − each rule + overlaps − triple`. A small A B C block with B glowing in the middle. L1: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's 720?" at 96 px, "720" in red. Figure, big: tokens A, B, C, D spaced apart with three red ✗ links A–B, B–C, C–D, and three small grey tokens below. No choices, no answer, no captions.
