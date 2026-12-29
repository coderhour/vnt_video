# 2026-12-24-nine-flips-three-apart (amc_practice_amc8_counting_template:c1-916)
**Answer:** 35/512, choice B (index 1). **Variant** (8 flips, exactly 4 heads, none adjacent): 5/256.

**Prompt (verbatim):** A fair coin is flipped \(9\) times. What is the probability of getting exactly \(3\) heads, with no two heads next to each other?
**Choices:** A 5/128, B 35/512, C 7/64, D 1/8, E 21/128 (stacked fractions, \dfrac)

**Parent:** 2026-11-18-coin-no-two-heads (NEAR: seven flips, any number of heads). Borrow its H / T coin tiles, its gap slots and its trap cards; everything else is new.
H coin = green #0cc281, T coin = grey, gap slot = violet #7b61ff dashed ring, touching heads = red #ef4343 bar.

## Not on screen before
- 35: sol1-count:3 ("210 ÷ 6 = ?" on :2). 35/512, or choice B lit: sol1-count:4.
- The gap slots: sol1-gaps:1. The number 7 on them: sol1-gaps:2. 84, 20 and 56 only in traps.
- Variant: 5/256 not before variant-answer:4; the five gaps not before variant-answer:1.

## Scenes (line numbers start at 0)
- intro:0 nine face-down coins in a row, three H coins floating above with "?". No tails shown, no gaps.
- question:0 name line; :1 prompt card, nine coins; :2 mark "exactly 3 heads" and "no two heads next to each other"; :3 choices row.
- asked:0 slots 2 × 2 × ... (nine), 2^9 = 512; :1 H T T H T H T T T with a tick, then H H T T T H T T T with a red bar on flips 1-2.
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-gaps:0 six T coins in a spaced row; :1 slots appear between the tails and at both ends; :2 the five inner slots counted, then "+ 2 ends", 5 + 2 = 7;
  :3 two H coins try one slot, red bar, one bounces out.
- sol1-count:0 three slots fill, 7 × 6 × 5 = 210; :1 the same three slots in six orders, 3 × 2 × 1 = 6; :2 210 ÷ 6 = ?; :3 reveal 35 lists (strong beat);
  :4 35/512, badge B; :5 35 = 5 × 7 beside 512 = 2^9.
- sol2 (row of flips 1 to 9; table middle | before | after | lists):0 the empty table; :1 middle on 3, first head on 1, 5 to 9 outlined; :2 1 × 5 = 5;
  :3 row "4 | 2 | 4 | 8" (1, 2 before; 6 to 9 after); :4 rows "5 | 3 | 3 | 9", "6 | 4 | 2 | 8", "7 | 5 | 1 | 5"; :5 middle on 2, no room before; on 8, no room after;
  :6 5 + 8 + 9 + 8 + 5 = 35, tick; :7 tip card.
- traps:0 card E, 21/128; :1 84/512 = 21/128, a list with two touching heads; :2 card A, 6 gaps, 20/512 = 5/128; :3 card C, 8 gaps, 56/512 = 7/64;
  :4 six tails with 5 + 2 = 7; :5 card D, 1/2 × 1/2 × 1/2 = 1/8; :6 nine coins, three heads hopping to other spots.
- variant:0 eight face-down coins; :1 four H coins with "?". No choices. try2:0 pause card, 5 s.
- variant-answer:0 2^8 = 256; :1 four T coins, slots, 3 + 2 = 5; :2 four slots fill, the empty one hops through all five places; :3 the five lists stacked, "?/256";
  :4 reveal 5/256.
- recap:0 tails, then heads into their own gaps; :1 SignOff "Until next time!".

## Traps
- A 5/128: six gaps instead of seven, 20/512 (bank note).
- C 7/64: eight gaps, 56/512 (bank note).
- D 1/8: three flips only, all heads.
- E 21/128: any three of nine flips, 84/512 (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Can They Keep Apart?" (last word red), nine coins: three H with "?" between them, the rest face down. No tails-with-gaps row, no 35.

## As built (Composition.tsx)
- Own primitives (no parent files): H = green coin, T = grey, face down = blank; 6 tails + 7 violet dashed gap slots (`TSTEP` 200); red bar = two touching heads.
- sol1-gaps:3 the second head stacks on the first with a red bar and bounces out. sol1-count: slot row with numbers 1-7 at the top, the 7×6×5 / 3×2×1 rows, six colour-dot orders,
  a 35-dot grid on the reveal; from :4 the slot row is gone (35/512, choices row with B lit, badge B, then 35 = 5 × 7 and 512 = 2^9).
- sol2: a flips row 1-9 (green = head, violet ring = middle, dashed = where the other heads can be, red = no room) over a table middle | before | after | lists (rows 2 and 8 in red), right panel 1×5=5 / 2×4=8 / the sum.
- traps: one red chip per choice (struck when the idea is dismissed); E/D use coin rows, A/C a six-tail row with 6/8 gap tags; the 20 and 56 lists stay up into the next line.
- variant-answer: 2^8 = 256 stays top-left; four tails, five slots, one empty gap hopping through all five; the five lists stacked with "?/256", then 5/256.
- Thumb: three H with "?" between them over one row of nine face-down coins (no grid: heads above one another would look like neighbours); hook "Can They Keep Apart?".
