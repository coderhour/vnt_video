# Builder brief: 2026-12-25-no-share-count-fits

Question `amc_practice_amc10_number_theory_template:c2-036` (AMC 10, level 4). Answer **16 = choice B** (A 15, B 16, C 17, D 20, E 25).
Prompt: For a positive integer \(n\), let \(\varphi(n)\) be the number of integers from \(1\) to \(n\) that have no common factor with \(n\) other than \(1\).
For how many integers \(n\) with \(1\le n\le100\) does \(\varphi(n)\) divide \(n\)?
Core trick: n / phi(n) = product of p/(p-1) over the primes of n; each odd prime puts a 2 on the bottom, the top has at most one 2, so only 1, 2^a and 2^a 3^b work.
Variant: same question for 101 to 200 → **5** (108, 128, 144, 162, 192). `verify.py` asserts every number.
Hook: "which is bigger / guess first" (31 or 90; paid off in `sol1-guess`). Sign-off: `<SignOff text="You have got this!" />` on the last line.
APP-FIRST: `"mp4": "pending"`, no mp4 render. Replace the `CHAPTERS` line in meta.json with the lines tts.py prints.
Lines are 0-based (L0 = first line of the scene). `captions` in narration.json overrides many lines: if TTS forces a reword, change that key too.
Not a duplicate: `2026-12-21-phi-of-n-is-twelve` solves phi(n) = 12 with prime-power bricks and a remainder grid. Keep the look different: struck tiles and flipping fractions here.

## Packaging
Title: "When Does φ(n) Divide n? Count Them | AMC 10 Number Theory" (58). Thumb hook: **"Who Has More?"**
Pairs considered: that one; "Euler's Phi: How Many Fit Up to 100?" + "31 or 90?"; "15 or 16? When φ(n) Divides n" + "Did You Miss One?";
"The Flip Trick for Euler's Phi" + "Upside Down?"; "Strangers of 12: The φ(n) Puzzle" + "Spot All Four".
The first beat "31 or 90?" because the title states the whole puzzle in the words people search, and the thumb asks a separate guess about two numbers on it.

## Global rules
- "Stranger of n" = shares no factor with n except 1. Strangers green `#0cc281` tiles; struck numbers fade to grey with a thin slash (still readable).
- One colour per prime everywhere: 2 purple `#7b61ff`, 3 orange, 5 blue. A slash and a fraction use the colour of their prime. Traps red `#ef4343`.
- Write `\varphi(n)`, `\dfrac` for every fraction, digits at least 48 px. "n over phi of n" = `\dfrac{n}{\varphi(n)}`, always tagged "ratio".
- Keep "keep-fractions" (1/2, 2/3, 4/5) and "flipped fractions" (2/1, 3/2, 5/4) in different scenes, except during the flip in `sol1-flip` L1.
- Never show 30 or 24, or mark a winner, before `sol1-guess` L0 / L2.
- Never show 16 as a count, or highlight B, before the END of `sol1-count` L5 (chime there). The numbers 16 in lists (k up to 16, the power of two) are fine but never boxed.
  Keep counts as separate chips 1, 6, 9; no running total (15 is choice A). Don't show the variant's 5 before `variant-sol` L2.
- Don't show "primes 2 and 3 only" before `sol1-three` L3. Stage stays above y = 860.

## Scenes
**intro** (figure from frame 0): two big number cards, 31 (centre x 560, y 420) and 90 (x 1360, y 420), same size, both neutral. Above: "Who shares no factor with more numbers?";
chip "factor bigger than 1". L1: a "?" pulses on both cards.

**question**: full prompt card and the five choices up from the scene's first frame. L1: underline the definition. L2: underline `1 \le n \le 100` and "divide n". L3: choices pulse in turn, no highlight. L4: name line.

**asked**: row of tiles 1 to 12 (tile 110 px, step 130, first centre x 245, last x 1675, y 380).
- L0: label "strangers of n". L1: 1, 5, 7, 11 turn green; `\varphi(12) = 4`. L2: `12 \div 4 = 3`, check mark; goal row: `n \div \varphi(n)` "whole number".

**try1**: pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-share**: tiles 1 to 12 in TWO rows of six (columns x 460 to 1460 step 200, y 260 and 420), so the evens and the threes make full columns.
- L0: `12 = 2 \times 2 \times 3`. L1: purple slashes on 2, 4, 6, 8, 10, 12; side sum `12 \times \tfrac12 = 6`.
- L2: orange slashes on 3 and 9 (6 and 12 are already gone); `6 \times \tfrac23 = 4`; 1, 5, 7, 11 green.
- L3: below (y 640), four chips 3, 6, 9, 12 written `3 \times 1, 3 \times 2, 3 \times 3, 3 \times 4`. Then, still on L3, 3 x 2 and 3 x 4 get purple slashes: "half are even here, too";
  `6` left, `2` of them multiples of 3: one third.
- L4: rule card "each prime p of n keeps `\dfrac{p-1}{p}` of what's left". Small note: "p divides n". L5: in `2 \times 2 \times 3` the second 2 dims; "primes in 12: 2 and 3".

**sol1-guess**: the two intro cards return.
- L0: 31: only 31 struck, `\varphi(31) = 30`. L1: `90 = 2 \times 3 \times 3 \times 5`, then `90 \times \tfrac12 \times \tfrac23 \times \tfrac45`, each fraction on its words (steps 45, 30, 24; hold the 24 back to L2).
- L2: `\varphi(90) = 24`; 30 vs 24 bars; 31 gets the "winner" tag.

**sol1-flip**:
- L0: `\varphi(n)` divides n ↔ `\dfrac{n}{\varphi(n)}` is a whole number. L1: with n = 12 as the example, `\dfrac{12}{12 \times \frac12 \times \frac23}`; the 12s cancel (strike BOTH), the two fractions flip upside down
  to `\dfrac21 \times \dfrac32`. This is the scene's strong motion beat.
- L2 (5 is shown on "and so on"): three cards `2 \to \dfrac21`, `3 \to \dfrac32`, `5 \to \dfrac54`; general `p \to \dfrac{p}{p-1}`. L3: `\dfrac21 \times \dfrac32 = 3`, check. In the 1 s hold after L3, a banner "Which sets of primes make a whole number?" appears and stays through the next two scenes.

**sol1-twos**: one long fraction bar, primes on top, "prime minus 1" below: `\dfrac{2 \times 3 \times 5 \times \dots}{1 \times 2 \times 4 \times \dots}`.
- L0: `\dfrac{p}{p-1}`, "odd over even"; the bottoms 2 and 4 light up with a small "has a 2" tag (4 has two of them: "at least one 2"). L1: on top only the prime 2 is lit: "at most one 2".
- L2: two odd primes on the bottom vs a single 2 on top: "2 needed, 1 there", red cross; then one odd prime with the 2: "possible". One odd prime alone: "1 needed, 0 there", cross.
- L3: three cards: "no primes", "only 2", "2 and one odd prime p".

**sol1-three**: the three cards across the top.
- L0: "no primes": ratio 1 (n = 1), check; "only 2": `\dfrac21 = 2`, check. L1: `\dfrac21 \times \dfrac{p}{p-1} = \dfrac{2p}{p-1}`.
- L2: `p - 1` and `p` as neighbour tiles, "only common factor: 1"; so `p - 1` divides 2 (p greys out of 2p). L3: `p - 1 = 2`, `p = 3`, `\dfrac{6}{2} = 3`, check on the third card, which now reads "2 and 3".

**sol1-count**: left: grid 1 to 100, ten rows of ten (cell 66 px, x 120 to 780, y 130 to 790, digits 30 px, only a map; every number the voice says also appears at 48 px on the right). Right panel x from 860.
- L0: three row headers "1", "twos", "twos and threes". L1: cell 1; `\varphi(1) = 1`; count chip 1. L2: 2, 4, 8, 16, 32, 64 purple one by one; chip 6.
- L3: `n = 6 \times k`, `6 \times 16 = 96`, `6 \times 17 = 102` too big; k = 1, 2, 3, 4, 6, 8, 9, 12, 16. L4: 6, 12, 18, 24, 36, 48, 54, 72, 96 orange one by one under their k; chip 9.
- L5: `1 + 6 + 9`, then `= 16` and choice B green on the reveal.

**sol2**:
- L0: row 1 to 12 again with arcs joining 1 and 11, 5 and 7; `1 + 11 = 12`, `5 + 7 = 12`; note "a factor of n and n − k is also a factor of k".
- L1: the middle tile 6 marked "own partner? 6 shares 6 with 12"; general `\tfrac n2` shares `\tfrac n2` with n. Then `\varphi(n)` even → n even. Side chip: "n = 1 and n = 2 work: `\varphi = 1`".
- L2: number line for the ratio from 1 to 5 (x = 300 + 330 × (ratio − 1)): a wall at 2. L3: `2 \times 3 \times 5 \times 7 = 210 > 100`.
- L4: `\dfrac21 \times \dfrac32 \times \dfrac54 = \dfrac{15}{4} < 4`; wall at 3.75. L5: whole numbers 2 and 3 light up between the walls; `2 = \dfrac21`; `3 = \dfrac21 \times \dfrac32`.
- L6: `\dfrac32` from the prime 3 alone; small line "3 with another prime: more than `\dfrac32`"; `\dfrac54 \times \dfrac76 = \dfrac{35}{24}` against `\dfrac32 = \dfrac{36}{24}`.
- L7: the family chips 1, 6, 9 and "16" check. Tip card "a limit on n → few ratios".

**traps**: one red card per choice, small green reference chip "16".
- L0 A 15: `6 + 9 = 15`, the lonely 1 blinking; `\varphi(1) = 1`. L1 C 17: `1 + 7 + 9 = 17`, the 7 = `1, 2, 4, \dots, 64`; the two 1s ringed in red.
- L2 D 20: `16 + 4 = 20`; `\varphi(3)=2,\ \varphi(9)=6,\ \varphi(27)=18,\ \varphi(81)=54`, a red cross each; "3 ÷ 2 is not whole".
- L3 E 25: `16 + 9 = 25` with the nine extras 10, 20, 30, 40, 50, 60, 80, 90, 100; `\varphi(10) = 4` (1, 3, 7, 9); "10 ÷ 4 is not whole".

**variant**: card "For how many integers \(n\) with \(101\le n\le200\) does \(\varphi(n)\) divide \(n\)?" No choices.
**try2**: pause card with the variant, `<Countdown seconds={5}>`.
**variant-sol**: L0: `64, 128, 256` with only 128 inside the 101 to 200 band. L1: `6k`: k = 18, 24, 27, 32 → 108, 144, 162, 192 (16 and 36 just outside: 96, 216). L2: `1 + 4 = 5` (chime at line end).
**recap**: L0: `\dfrac{n}{\varphi(n)}` = `\dfrac{p}{p-1}` cards multiplied. L1: the long fraction bar with the 2s lit, one on top. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Who Has More?"** (last word red). Figure: the two big number cards 31 and 90 side by side, each with a small crowd of plain grey dots
(the same number of dots on both, so nothing hints at the winner) and a "?". No 30, 24 or 16, no fractions, no choices.
