# Build brief: 2026-12-28-seven-teams-most-cycles

Question `amc_practice_amc10_counting_template:c1-714` (level 5). Answer **C = 14** (index 2). Variant (6 teams, most cycles) answer **8**.
Parent: `2026-11-29-seven-team-loops`. Reuse its league circle, badges, group cards and trap cards.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Each of \(7\) teams plays each other team once, with no ties. Call a set of \(3\) teams a cycle if each of the three teams beats exactly one of the other two. What is the largest possible number of cycles?"
Choices: A \(7\), B \(12\), C \(14\), D \(21\), E \(35\).

## What differs from the parent
- The parent GIVES "every team wins exactly 3" and asks for the number. Here the results are free and we want the MOST cycles. Never show "every team wins 3" as a fact of the question.
- New: `sol1-price` and `sol1-share` (why three wins each gives the fewest boss groups). `sol2` now has a job: it shows 14 can really happen.
- The word is **cycle** everywhere (labels, tags, cards), never the parent's "loop". Badge AMC 10, not AMC 8.
- Trap 12 is now a possible league that isn't the best, not one that breaks a rule. No red "not allowed" on it.
- Variant is 6 teams (parent: 9 teams, 4 wins each, 30). Its question card has no wins-per-team condition.

## Figure: the league circle
Seven badges (~90 px, white, dark ring, numbers 1-7) on a circle, center (960, 470), radius 280, clockwise from the top:
1 (960,190) · 2 (1179,295) · 3 (1233,532) · 4 (1081,722) · 5 (839,722) · 6 (687,532) · 7 (741,295).
Arrow A to B = "A beats B", head stopping at B's ring. League of sol2: team i beats the next three clockwise. Move or scale the group as one unit (0.7 at (480,470) beside a card).
Six teams (variant): same center and radius, clockwise from the top: 1 (960,190) · 2 (1202,330) · 3 (1202,610) · 4 (960,750) · 5 (718,610) · 6 (718,330).
Best league: each beats the next two clockwise, and 1 beats 4, 2 beats 5, 3 beats 6 (wins 3, 3, 3, 2, 2, 2; 8 cycles, checked).
Nothing is a length or an area, so nothing can be off scale.

## Not on screen too early
- Before the pause: no boss, no win counts per team, no "next three" rule, no full arrow set. Only badges and the one cycle 1 > 3 > 5 > 1.
- 35 (as a count) not before sol1-total L2. Prices not before sol1-price L1. 21 not before sol1-share L1. 14 not before sol1-share L6 (L5 shows `35 - 21 = ?`).
- The tick on chip C comes at sol2 L6, when the league is shown to reach 14. At sol1-share L6 show `= 14` with the tag "at most".
- Variant: 20, 15, 12 not before their lines, 8 not before variant-answer L6 (L5 shows `20 - 12 = ?`). Cards for variant and try2 show no 3s or 2s for wins.
- Two different 21s in sol1-share: label them "21 games = 21 wins" and "21 boss groups", in different colours, never merged.

## Scenes
- **intro**: L0 seven badges from frame 0; rock, paper, scissors in a triangle with arrows as spoken; on "How many" draw 1 > 3 > 5 > 1 in green.
- **question**: L0 circle to the left at 0.7; full card and choice chips on the right by ~8 s. L1 marks "7 teams", "once", "no ties". L2 marks the cycle definition. L3 marks "largest possible". L4 chips pulse as read.
- **asked**: L0 cycle 1 > 3 > 5 > 1 pulses, "1 win" by each badge. L1 one game arrow (say 2 and 6) flips back and forth, step by step, tag "we choose".
- **try1**: PauseCard with card and chips.
- **sol1-total**: as the parent. L0 "Groups of 3 teams". L1 slots 7, 6, 5, `7 x 6 x 5 = 210`. L2 group {1,2,3} with its 6 orders, `210 / 6 = 35`; pin "35 groups".
- **sol1-boss**: three unnumbered coloured badges. L0 three game lines, "3 games, 3 wins". L1 two cases: `1 + 1 + 1` cycle, `2 + 1 + 0` not a cycle. L2 amber crown on the 2-win team. L3 second crown falls off: those two played each other. L4 card "not a cycle = exactly 1 boss", then "fewest boss groups = most cycles".
- **sol1-price**: one team in the middle; the teams it beat arrive one at a time; each new boss group is a line joining two beaten teams. L0 two beaten teams joined by one line, crown on the team. L1 reset: one beaten team, no line, price tag 0. L2 second beaten team, 1 new line, tag 1; third, 2 new lines, tag 2. L3 fourth, 3 new lines, tag 3. Keep the tag row `0, 1, 2, 3`.
- **sol1-share**: L0 seven badges, "6 games each", "2 teams per game". L1 `7 x 6 / 2 = 21 games = 21 wins`. L2 grid of 7 columns: a row of seven tokens priced 0, then a row priced 1, then a row priced 2; a fourth-row token priced 3 is greyed out next to a cheaper 2. L3 one column `0 + 1 + 2 = 3`. L4 `7 x 3 = 21 boss groups`, tag "the fewest". L5 `35 - 21 = ?`. L6 `= 14`, tag "at most".
- **sol2**: L0 "3 wins each?" over seven empty badges. L1 badges take their places, clockwise. L2 team 1's arrows to 2, 3, 4 bright, the other teams' arrows one team at a time in light grey, then "3 wins" by every badge. L3 walk 1 > 3 > 5 > 1, jumps labelled 2, 2, 3; other arrows dimmed. L4 `3 + 3 + 3 = 9` as the most, then `2 + 2 + 3 = 7` once around. L5 two mini circles: 1, 3, 3 (1 > 2 > 5 > 1) and 2, 2, 3 (1 > 3 > 5 > 1). L6 step each shape through its 7 spots, `7 + 7 = 14`, tick on C. L7 two pills: "this league: 14 happens", "boss count: never more than 14".
- **traps**: one red card at a time. L0 card E. L1 card D. L2-L3 card A, the 1, 3, 3 shape joins at L3 with `+ 7` in green. L4-L6 card B: L4 wins `4, 4, 3, 3, 3, 2, 2`; L5 boss groups `6, 6, 3, 3, 3, 1, 1`, `= 23`, `35 - 23 = 12`; L6 a win slides from each 4 to a 2, giving seven 3s and 14.
- **variant**: six badges, no arrows. L1 marks "largest possible"; tag "wins can't all be equal". **try2**: PauseCard over it.
- **variant-answer**: L0 `6 x 5 x 4 / 6 = 20`. L1 `6 x 5 / 2 = 15`. L2 token grid with 6 columns: row of 0s, row of 1s, `6 x 1 = 6`. L3 three tokens priced 2 in the third row, `3 x 2 = 6`. L4 wins `3, 3, 3, 2, 2, 2` with the best league drawn small, `6 + 6 = 12`. L5 `20 - 12 = ?`. L6 `= 8`, chime. L7 the best league grows and its 8 cycles light up one by one: 1 2 5 · 1 3 5 · 1 3 6 · 1 4 5 · 1 4 6 · 2 3 6 · 2 4 6 · 2 5 6, tag "this league: 8 happens".
- **recap**: L0 card "count all the groups, take away the rule-breakers". L1 card "one boss each; share the wins evenly, fewest boss groups". L2 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 7: only the 2, 2, 3 shape · B 12: wins 4, 4, 3, 3, 3, 2, 2, boss groups 23 · D 21: the groups with a boss, not the cycles · E 35: every group of three.

## Thumb
Chip "AMC 10 Practice", hook **"Who Beats Whom?"** ("Whom?" red). Figure: the seven badges with the one cycle 1 > 3 > 5 > 1 in green. No 14, no other arrows, no crown.

## As built (Composition.tsx)
- Scenes follow the plan above. Deviations: sol1-price puts the boss team at the left with the four beaten teams on an arc (new pair lines amber), price chips 0-3 on the right.
  sol1-share keeps the 7-column price grid on screen for L2-L6 with the equations on the right (`0+1+2=3`, `7x3=21`, `35-21=?`, `=14`).
  sol2: the "3 wins" chips sit in L2; the 7+7=14 row carries the choice row, tick on C at "fourteen". Traps L6 slides a win from each 4 to a 2 (all 3s, `35 - 21 = 14`).
  variant-answer: 6-column grid; small unnumbered league at L4; big league + 8 cycle chips light one by one at L7 (`CYC6` is asserted to be the checked list).
- After the review: the question card and choices enter in the intro (after "make", up by frame 240). sol2 L7 shows the full league beside the two pills.
  variant-answer pins "20 groups" and "15 wins" side by side at the top right. Trap B explains 6 as `0 + 1 + 2 + 3`.
