# Build brief: 2026-12-28-ten-flips-tails-holds-on

Question `amc_practice_amc10_counting_template:c1-749` (AMC 10, level 4). Answer **C = 63/256** (index 2; 252 of 1,024). Variant (6 flips, heads ahead by at most 1)
answer **35/64**. Parent: `2026-12-14-tails-never-lead` (6 flips, heads and tails swapped).
`narration.json` (56 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A fair coin is flipped \(10\) times. What is the probability that after every flip, the number of heads so far is at most the number of tails so far?"
Choices: A \(\dfrac{21}{512}\), B \(\dfrac{1}{11}\), C \(\dfrac{63}{256}\), D \(\dfrac{1}{2}\), E \(\dfrac{319}{512}\).

## What differs from the parent
- **Heads and tails trade places**: the lead is `tails - heads`, tails go UP, heads go DOWN, the red band under the floor says "heads ahead". Nobody has a name here.
- 10 flips, so the ladder has 11 columns and 11 rows (new layout below) and a new scene `sol1-ladder2`. Flip 1-6 counts are the same as the parent's.
- Solution 2 is new: the swap (reflection), not the parent's table of first bad flips. Traps are new; the "must finish tied" trap divides by ALL 1,024 orders here.
- Variant is new. Remove every 64 (except the variant), 20, 44, 5/16, 11/32, 3/8, 1/4, 5/32, "Leah/Lia", the parent's contest tag, "Level 5".

## Not on screen too early
- Before the pause: no counts, no ladder, no 1,024, no running lead under the intro coins.
- Flip-10 counts not before sol1-ladder2 L3 (42, 90), L4 (75, 35), L5 (9, 1). 252 not before sol1-answer L0. 63/256 (outside the choice row) and a tick on C not before sol1-answer L2;
  L1 shows `\dfrac{252}{1024} =` with an empty slot.
- Never sum the flip-7 column in Solution 1. 35 as the variant's total and the slot `\dfrac{35}{64}` not before variant-answer L2 / L3. (The 35 at flip 10, lead 6 is a different count: fine.)

## Shared visuals
- Colors: tails violet `#7b61ff` (up arrows), heads green `#0cc281` (down arrows), as the parent's coins. Traps `#ef4343`, correct `#21c45d`.
- **Coin row**: 10 coins, Ø 110, gap 24, centers x = 357 + 134·i (i = 0..9), so 302 to 1618.
- **Ladder**: columns x = 300 + 135·n (n = 0..10, so 300 to 1650); rows y = 780 - 60·L (L = 0..10, so 780 down to 180). Spots only where L <= n and L, n have the same parity.
  White circles Ø 76, counts 48 px. Same-column spots are 120 px apart and diagonal ones 148 px, so nothing overlaps. Column headers "1" to "10" at y = 100 with the word "flip" at x = 300;
  row numbers at x = 200 with the title "lead". Floor line y = 822 from x = 262 to 1690, thin red band y 825-858 "heads ahead" (its label sits right of x = 1700).
  **Sum readout**: a fixed panel in the empty upper left, x 270-800, y 190-420 (the nearest spot, n = 4 / L = 4, is at (840, 540); n = 5 / L = 5 is at (975, 480)).
  It shows the sum being said, e.g. `42 + 48 = 90`; one equation at a time.

## Scenes
- **intro**: from frame 0 the coin row `T T H H H T T T H T` (6 tails, 4 heads). Tally "tails 6, heads 4" as said. "Was heads ever in front?" pill. Do not answer it (it was, after flip 5: 3 heads, 2 tails).
- **question**: card and all five choices together from L0 (visible by frame 240). L1 marks "10 times". L2 marks "after every flip" and "at most". L3 pulses A, B, C; L4 pulses D, E.
- **asked**: L0 scoreboard "heads | tails" ticking for T, H: 0-1, 1-1. L1 "tie: OK" (green), "heads ahead: never" (red) with a third coin H making 2-1, glowing red.
- **try1**: pause card.
- **sol1-setup**: L0 `2^{10} = 1024` "orders, all equally likely". L1 `lead = tails - heads`, coin T "+1" up, coin H "-1" down. L2 the empty ladder, floor and red band last.
  L3 spot (flip 3, lead 1) with its two arrows: from just below (tails, up) and just above (heads, down).
- **sol1-ladder**: as parent's, colors swapped. L0 from the start a heads arrow hits the floor (red cross), the tails arrow fills (1,1) = 1; then (2,0) = 1, (2,2) = 1.
  L1 from (2,0) the heads arrow is crossed. L2 `1 + 1 = 2`, (3,3) = 1. L3 (4,0) = 2, `2 + 1 = 3`, 1. L4 `2 + 3 = 5`, `3 + 1 = 4`, 1. L5 (6,0) = 5, `5 + 4 = 9`. L6 `4 + 1 = 5`, 1.
- **sol1-ladder2**: each count fills as it is said, bottom to top, with its two arrows flashing. L0 flip 7: 14, 14, 6, 1. L1 flip 8: 14, 28, 20, 7, 1. L2 flip 9: 42, 48, 27, 8, 1.
  L3 flip 10: 42, `42 + 48 = 90`. L4 `48 + 27 = 75`, `27 + 8 = 35`. L5 `8 + 1 = 9`, 1.
- **sol1-answer**: L0 box the flip-10 column, `42 + 90 + 75 + 35 + 9 + 1 = 252` "good orders". L1 `\dfrac{252}{1024} =` empty slot. L2 the slot fills `\dfrac{63}{256}`, C green with a tick (the one big beat).
- **sol2**: left two cards, "1st kind: heads finishes ahead" and "2nd kind: heads leads, but doesn't finish ahead"; right the working area.
  L0 card 1, "6 or more heads". L1 rows "6 heads: 210", "7 heads: 120". L2 "8: 45", "9: 10", "10: 1", then `210 + 120 + 45 + 10 + 1 = 386` on card 1. L3 card 2 (no count yet).
  L4 coin row `T H H T T T H T H T` with a cut after the 3rd coin ("heads leads by 1 here"); the seven coins after it flip over to `H H H T H T H`. The first three stay.
  L5 bracket on the seven later coins: before "5 tails, 2 heads", after "5 heads, 2 tails". L6 the new row `T H H H H H T H T H` (7 heads, 3 tails) slides to card 1, then a double arrow
  between the cards. L7 386 on card 2. L8 `1024 - 386 - 386 = 252`, tag "same answer". L9 "When to use it: many flips, a long ladder".
- **traps**: one red card per choice; the voiced one bright. L0 D: coin T "flip 1 OK", then `T H H`, third coin red. L1 E: a final scoreboard only, earlier flips under a cloth.
  L2 `638` orders with 5 heads or fewer, `386` of them marked "heads led earlier". L3 A: "must finish 5 to 5?". L4 the ladder's (10,0) spot = 42, `\dfrac{42}{1024} = \dfrac{21}{512}`;
  a green row of ten T coins "tails in front: also good". L5 B: 11 equal boxes labelled 0 to 10, one kept. L6 the boxes turn into unequal bars: 5 heads = 252, 0 heads = 1.
  Strike the wrong idea, never a true equation.
- **variant**: card "A fair coin is flipped 6 times. What is the probability that after every flip, heads is ahead by at most 1?" L0 marks "6 times" and "at most 1"; chips "ahead by 1: OK",
  "ahead by 2: never". L1 the question mark. No ladder, no hint. **try2**: pause card over it.
- **variant-answer**: L0 a small score "tails +1 head start", token at lead 1 above the floor. L1 the full ladder, spot (1,1) glows, a bracket "6 more flips" from flip 1 to flip 7, the flip-7 column boxed.
  L2 `14 + 14 + 6 + 1 = 35`, `2^6 = 64`, `\dfrac{35}{64}` still an empty slot. L3 the slot fills (chime).
- **recap**: L0 ladder icon and floor, "never drop below the floor". L1 "last column ÷ all orders". L2 "long ladder? swap after the first slip", then `<SignOff text="Happy solving!" />` on the words "Happy solving".

## Traps in one line each
A 21/512: only 5-5 finishes, 42 of 1,024 · B 1/11: one of 11 head counts taken as equally likely · D 1/2: only flip 1 checked, 512 of 1,024 · E 319/512: only the final score checked, 638 of 1,024.

## TTS
"Lead" is the noun /liːd/. If a line comes out as "led", reword only that line.

## Title and Thumb
Title: `Heads Never Leads in 10 Flips? | AMC 10 Probability`.
Chip "AMC 10 Practice", hook **"Can Tails Survive?"** ("Survive?" red; no word shared with the title). Figure: the first coins `T T H H` big, then a coin showing "?", under a scoreboard
"tails | heads" with "?" on both sides. No ladder, no counts, no 63/256.

## As built
- Ladder geometry moved up so the red band (y 787-845, label centred in it) clears the captions: rows y = 744 - 54*L, floor y = 784, headers y 104-160 (flip / 1..10, "lead" title at left), readout at x 290, y 205.
- sol2: cards left (x 60-860: 1st kind y 150-450 with a strip for the swapped row, 2nd kind y 500-780), working area right (x 900-1880). The swapped row slides into card 1 in L6.
- traps: one red card per choice (D, E, A, B), bars for the head-count chart. variant-answer: ladder up to flip 7 only, token at lead 1.
- After review: the original order slides into card 2 (sol2 L6); variant token on the flip 1 spot, band "heads ahead by 2"; sol1-answer fades the ladder out and shows a 63/256 badge.
