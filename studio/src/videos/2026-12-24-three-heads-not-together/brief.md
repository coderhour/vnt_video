# Brief: 2026-12-24-three-heads-not-together

Answer **1/4, choice C (index 2)**. Variant answer **7/32**. NEAR parent `2026-11-18-coin-no-two-heads` (reuse its coins: `coin.tsx`, `parts.tsx`; the counting differs).
Prompt (verbatim): "A fair coin is flipped \(6\) times. What is the probability of getting exactly \(3\) heads, with no \(3\) heads in a row?"
Choices A–E: 1/16, 3/16, 1/4, 5/16, 1/2.
Lines are 0-based within each scene. `caption_digits` on; keep all maths and meaning. Show each number when its line says it, not before.
Look: H coin green `#0cc281`, T coin gray. No geometry, nothing off-scale. Plain notebook look, not the carnival booth.

## Not on screen before
- 20: before `sol1-all` 4. 4 bad lists and 16: before `sol1-bad` 2. 1/4 as a result and the green chip C: before `sol1-bad` 4.
- Heads glued as a block, or tails with gaps: not before `sol1-bad` 0 / `sol2` 1. Variant: 10, 7 when said; 7/32 only at `variant-answer` 4.

## Scenes
- intro 0: six slots; three H coins hover above, not placed.
- question 0–3: prompt card + six slots; 2 highlight "exactly 3 heads" and "no 3 heads in a row"; 3 choice row.
- asked 0: ×2 under each slot, chip `2^6 = 64`. 1: fraction `good / 64`. 2: good example H H T H T T (check), bad T H H H T T (red ring).
  3: in the good example ring its H H, tag "fine". Give no counts.
- try1: pause card, countdown 5, prompt + choices + 64 chip.
- sol1-all 0: six empty slots, the rule grayed out. 1: H drops into slots 2, 5, 6; labels 6, 5, 4. 2: `6 × 5 × 4 = 120`. 3: the same three slots with the order numbers shuffled, `3 × 2 × 1 = 6`.
  4: `120 ÷ 6 = 20`, tag "exactly 3 heads".
- sol1-bad 0: HHH glued into one block (aha beat). 1: it steps through starts 1, 2, 3, 4: HHHTTT, THHHTT, TTHHHT, TTTHHH; a start at 5 hangs off the edge in red.
  2: `20 − 4 = 16`. 3: `16/64`, ÷16 top and bottom, no result. 4: `= 1/4`, choice C green, chime at line end.
- sol2 0: T T T. 1: four gap markers. 2: HHH over one gap crossed out; two cards "all apart", "pair + single".
  3: H in three gaps, the EMPTY gap steps through the 4 places, `4`. 4: HH steps through 4 gaps, H through the other 3, `4 × 3 = 12`. 5: `4 + 12 = 16`, check. 6: pill "bad lists hard to count".
- traps: see below. - variant 0–1, try2: five slots, same rule; no working.
- variant-answer 0: `2^5 = 32`, chips H H H T T. 1: `5 × 4 = 20`, `20 ÷ 2 = 10`. 2: HHHTT, THHHT, TTHHH, `3`. 3: `10 − 3 = 7`, fraction with an empty top over 32. 4: `7/32`, green, chime.
- recap 0: all lists box, the block pulled out of it. 1: SignOff "Go flip a coin!".

## Traps
- D 5/16 (0): 20/64, the no-three-in-a-row rule forgotten (bank note). - A 1/16 (1): 4/64, the bad lists (bank note).
- B 3/16 (2): 12/64, only the pair + single lists; the 4 all-apart lists left out: HTHTHT, HTHTTH, HTTHTH, THTHTH.
- E 1/2 (3–4): a guess, 3 is half of 6; only 20 of the 64 lists have three heads.

## Thumb
Chip "AMC 8 Practice". Hook "How Likely?" ("Likely?" red). Figure: three H coins and three T coins loose in a pile, not in a row. No 64, no block, no 1/4.
