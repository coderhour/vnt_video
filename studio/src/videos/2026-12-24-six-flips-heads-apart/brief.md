# Brief: 2026-12-24-six-flips-heads-apart

Answer **21/64, choice C (index 2)**. Variant answer **3/4** (24/32). Parent `2026-11-18-coin-no-two-heads`.
Prompt (verbatim): "A fair coin is flipped 6 times. What is the probability that heads never comes up twice in a row?"
Choices A–E: 13/64, 5/16, 21/64, 11/32, 3/8.
Scene components come from `2026-11-18-coin-no-two-heads` (`Composition.tsx`, `parts.tsx`, `coin.tsx`; SEVEN flips there).
Lines are 0-based within each scene. No geometry, so nothing needs drawing off-scale. Carnival look of the parent.

## Not on screen before
- 21, 21/64, 13 (choice numerators) as counts: before `sol1-build` (13 on line 0, 21 on line 2, 21/64 and the green chip C on line 4).
- 13, 24, 24/32, 3/4 in the variant: before `variant-answer` lines 3–5. No 34 or 128 anywhere except in a trap that says them.

## Scenes
- intro 0: NEW. Six coins flip in one by one on the carnival booth banner; no ring, no verdict. "?" on "apart".
- question 0–2: card + choice row from the first frame. Same lines as the parent except "six times" (6 slots).
- asked 0: SIX slots, ×2 under each; chip `2^6 = 64 lists` replaces the 128 chip and stays until `variant`.
  1: same; example good list H T T H T H (check), bad list T H H T T H (red ring).
- try1: pause card, countdown 5, prompt + choices + 64 chip.
- sol1-small 0–2: same scene; line 0 says six flips. Chain boxes 1, 2, 3 flips = 2, 3, 5; strike HH, then HHH, HHT, THH.
- sol1-ends 0–4: unchanged. "ends in T": HTT, THT, TTT; "ends in H": HTH, TTH; rule card 3 + 2 = 5.
- sol1-build 0: 3 + 5 = 8, 5 + 8 = 13. 1: `6 flips` box opens with 8 + 13, NO sum yet. 2: 21 fills in, gold glow.
  3: 64 chip pulses, fraction with an empty top over 64. 4: `21/64`, choice C green, chime at line end. The chain STOPS at 6 flips.
- sol2 0–1: unchanged (tally table heads | lists; three tails, 4 gaps, no numbers).
  2: tally 0 | 1 (six tails), then five tails, 6 numbered gaps, one head hops through, 1 | 6.
  3: four tails, 5 gaps, `5 × 4 ÷ 2 = 10`, tag "order doesn't matter", 2 | 10.
  4: three tails, 4 gaps, three heads; the EMPTY gap hops through the 4 places, 3 | 4.
  5: two tails, 3 gaps, four heads, one left over; tally rows 4, 5, 6 | 0 grayed.
  6: `1 + 6 + 10 + 4 = 21`, check. 7: compare chip, unchanged.
- traps: see below; the last line is the parent's habit card.
- variant 0–1, try2: unchanged (five slots, "never 3 heads in a row"; no working shown).
- variant-answer 0–3: unchanged (endings T, TH, THH; chain 2, 4, 7, 13, 24). 4: `2^5 = 32`, then `24/32`. 5: `= 3/4`, green, chime.
  The parent's "check the bad lists" panel is DROPPED.
- recap 0–2: same; the small chain under line 1 stops at 21. Sign-off "Grab a coin and test it!".

## Traps
- A 13/64 (lines 0–1): five-flip count 13 over the six-flip total 64, one step early. Ring the `5 flips` box red.
- B 5/16 (lines 2–3): 20/64, the all-tails list T T T T T T missed. Show it slipping off the pile, then back with a check.
- D 11/32 (lines 4–6): 22/64, lists with AT MOST two heads: `1 + 6 + 15 = 22`, `6 × 5 ÷ 2 = 15`.
  Line 6: HHTTTT (two heads, bad) beside HTHTHT (three heads, good).
- E 3/8 (lines 7–8): stopped at three flips and took the 3 struck lists HHH, HHT, THH of 8.
The bank's only choice note is A.

## Thumb
Chip "AMC 8 Practice". Hook "Heads Never Touch?" ("Touch?" red); figure: six coins, H T H and three "?". No 21, 64 or chain.
