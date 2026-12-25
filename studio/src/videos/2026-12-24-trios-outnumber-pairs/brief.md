# Build brief: 2026-12-24-trios-outnumber-pairs
AMC 8-style, `amc_practice_amc8_counting_template:c1-301`. Answer **17** (choice D, index 3). Variant answer **11**.
NEAR (no real parent; the nearest-by-wording video `2026-10-30-page-digits` is a different problem). All scenes new.

Prompt: "In a club, the number of ways to choose a team of \(3\) members is exactly \(5\) times the number of ways to choose a team of \(2\) members. How many members does the club have?"
Choices A-E: 7, 15, 16, 17, 18.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based in each scene. Numbers >= 48 px, stage above y = 860.
- Shown == said: no result appears before its line. Reveal lines: big number, green check on the choice chip, chime at line END.
- Pause scenes: `<Countdown seconds={5}>` with the question card still visible. Traps red #ef4343, correct green #21c45d.
- No figure to scale before the pause (cards and text only).

- Not on screen before sol1-solve L4: 17, n = 17, 136, 680. Never draw 17 people before that; a crowd before the pause ends in "...".
- People = round avatars with name tags. Pair members green #0cc281, the added person violet #7b61ff.

## Scenes
- intro: two tiles in a row that reads "teams of 3 = 5 × teams of 2", "club size?" on "How big?".
- question: prompt card on L1, "5 times" / "team of 3" / "team of 2" light up on L3; choice row on L4.
- asked: L1 Ben + Cal = Cal + Ben (same team). L2 "trios = 5 × pairs", "members = ?".
- try1: pause card.
- sol1-small: five avatars Ann, Ben, Cal, Dee, Eli. L1 five friends. L2 "5 × 4 = 20". L3 "20 ÷ 2 = 10 pairs".
  L4 a green pair plus three violet candidates, "10 × 3 = 30". L5 the trio Ben, Cal, Dee three times, a different one violet each time.
  L6 "30 ÷ 3 = 10 trios".
- sol1-any: L1 green pair, a cloud of others tagged "n − 2 left". L2 row "trios = pairs × (n − 2) ÷ 3", built term by term. L3 row pulses.
- sol1-solve: L1 `\dfrac{n-2}{3} = 5`. L2 `n − 2 = 15`. L3 "+ 2" (no result). L4 "17 members", check on D.
- sol2: L1 `\dfrac{n(n-1)}{2}`. L2 `\dfrac{n(n-1)(n-2)}{6}`, with 3 people shown in 6 orders. L3 the quotient, BOTH shared factors cancelled in
  both counts. L4 "6 ÷ 2 = 3", then `\dfrac{n-2}{3}`. L5 "17 × 16 ÷ 2 = 136". L6 "136 × 15 ÷ 3 = 680", "5 × 136 = 680". L7 pill.
- traps: chips turn red one by one. L1 "n − 2 = 5" (the ÷ 3 missing). L2 "7 people: 21 pairs, 35 trios". L3 "n ÷ 3 = 5". L4 "(n − 1) ÷ 3 = 5".
  L5 "(n − 3) ÷ 3 = 5".
- variant: card "teams of 4 = 2 × teams of 3. How many members?"; no choices. try2: pause.
- variant-answer: L1 green trio + violet newcomer, "n − 3 left". L2 the same team of 4 shown 4 times. L3 `\dfrac{n-3}{4} = 2`, `n − 3 = 8`.
  L4 "+ 3" (no result). L5 "11 members". Optional small check under it: "165 trios, 330 teams of 4".
- recap: L1 the two counts with the shared part cancelled. L2 "grow by one, divide by the repeats". L3 `SignOff` "Count your own trios!".

## Traps
7: forgot the ÷ 3 (n − 2 = 5). 15: dropped the − 2. 16: used n − 1. 18: used n − 3 ("what you'd get if", not in the bank).

## Thumb
Hook "Guess the Headcount". Three avatars, then "= 5 ×", then two avatars (the trios are the bigger count). No 17, no equation.
