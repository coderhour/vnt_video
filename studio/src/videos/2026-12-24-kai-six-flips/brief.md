# Brief: 2026-12-24-kai-six-flips

Answer **21/64, choice D (index 3)**. Variant answer **3/4** (24/32). Parent `2026-12-24-six-flips-heads-apart`.
Prompt (verbatim): "Kai flips a fair coin 6 times. What is the probability that he never gets heads on two flips in a row?"
Choices A–E: 13/64, 17/64, 5/16, 21/64, 17/32.
Scene components come from `2026-11-18-coin-no-two-heads` (`Composition.tsx`, `parts.tsx`, `coin.tsx`; SEVEN flips there).
Lines are 0-based within each scene. No geometry, so nothing needs drawing off-scale. Sibling of the carnival video: use a plain notebook look with a "Kai" name tag instead of the booth.

## Not on screen before
- 21, 21/64, 13 (choice numerators) as counts: before `sol1-build` (13 on line 0, 21 on line 2, 21/64 and the green chip D on line 4).
- 13, 24, 24/32, 3/4 in the variant: before `variant-answer` lines 3–5. No 34 or 128 anywhere except in a trap that says them.

## Scenes
- intro 0: NEW. Name tag "Kai", six empty slots; coins drop into the first three (H, T, H), the rest stay "?".
- question 0–2: card + choice row from the first frame. 0 NEW (Kai, 6 slots). 1 NEW: mark "never gets heads on two flips in a row". 2 same.
- asked 0: SIX slots, ×2 under each; chip `2^6 = 64 lists` replaces the 128 chip and stays until `variant`.
  1: same; example good list H T T H T H (check), bad list T H H T T H (red ring).
- try1: pause card, countdown 5, prompt + choices + 64 chip.
- sol1-small 0–2: same scene; line 0 says six flips. Chain boxes 1, 2, 3 flips = 2, 3, 5; strike HH, then HHH, HHT, THH.
- sol1-ends 0–4: unchanged. "ends in T": HTT, THT, TTT; "ends in H": HTH, TTH; rule card 3 + 2 = 5.
- sol1-build 0: 3 + 5 = 8, 5 + 8 = 13. 1: `6 flips` box opens with 8 + 13, NO sum yet. 2: 21 fills in, gold glow.
  3: 64 chip pulses, fraction with an empty top over 64. 4: `21/64`, choice D green, chime at line end. The chain STOPS at 6 flips.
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
- B 17/64 (lines 2–3): 34/128, the answer for SEVEN flips (13 + 21 = 34 good lists of 128). Dashed red `7 flips` box.
- C 5/16 (lines 4–5): 20/64, the all-tails list missed (bank note). Show T T T T T T slipping off the pile, then back with a check.
- E 17/32 (lines 6–7): 34/64, seven-flip count over the six-flip total. Line 6 is the parent series' own line; `34 / 2^6`.
The bank's only choice note is C.

## Thumb
Chip "AMC 8 Practice". Hook "Two in a Row?" ("Row?" red); figure: "Kai" tag over six coins, H T and four "?". No 21, 64 or chain.
