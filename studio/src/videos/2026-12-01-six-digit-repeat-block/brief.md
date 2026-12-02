# Build brief: 2026-12-01-six-digit-repeat-block

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c1-876` (difficulty 5). Answer **9** (choice D,
index 3). Variant (n <= 100, shortest block exactly 2 digits) answer **8**. App-first: `meta.json` has `"mp4": "pending"`
(its description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Frame 1920x1080, y down, stage above y ~ 860. Maths >= 48 px; use `\overline{}` for repeating blocks (KaTeX).

Bank prompt (verbatim on the question card): "For how many positive integers \(n \le 50\) does the decimal for \(\frac{1}{n}\)
have a shortest repeating block of exactly \(6\) digits?" Choices A-E: 4, 5, 7, 9, 11.

Hook pattern: **which is bigger / guess first** (assigned; fits: 1/7 vs 1/13 block length, a tie).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Now go try the variant again without me!" />`.
Title "1/7 or 1/13: Longer Repeat? | AMC 10 Repeating Decimals"; thumb hook **"Guess First!"** (no shared words).

## Maths in one place (verify.py)
- core(n) = n with all 2s and 5s removed; block length of 1/n = block length of 1/core (2s/5s only delay the start).
- 999999 = 999 x 1001 = (27 x 37) x (7 x 11 x 13). Divisors <= 50: 1, 3, 7, 9, 11, 13, 21, 27, 33, 37, 39.
- Cross out divisors of 99 (= 9 x 11): 1, 3, 9, 11, 33. Divisors of 999 (= 27 x 37): 27, 37. Survivors: 7, 13, 21, 39.
- Families <= 50: 7 -> 7, 14, 28, 35 (4); 13 -> 13, 26 (2); 21 -> 21, 42 (2); 39 -> 39 (1; 78 too big). Total 9.
- Decimals: 1/7 = 0.(142857), 1/14 = 0.0(714285), 1/13 = 0.(076923), 1/37 = 0.(027), 1/27 = 0.(037), 1/3 = 0.(3).
- Remainder clocks: 7: 1,3,2,6,4,5,1. 13: 1,10,9,12,3,4,1. 21: 1,10,16,13,4,19,1.
- Variant: 99 = 9 x 11, divisors 1,3,9,11,33,99; cross 1,3,9; 11 -> 11,22,44,55,88; 33 -> 33,66; 99 -> 99. Total 8.

## Recurring visuals
- **Decimal tape**: a row of digit boxes (each ~64x80 px, digits 56 px). The repeating block gets a coloured bracket
  above it with a length badge ("6 digits"), then the block repeats faintly to the right. Reuse for 1/7, 1/14, 1/13, 1/3, 1/37.
- **Core machine** (Solution 1): number n on the left, "÷2 / ÷5" strip, core on the right in a purple (#7b61ff) disc.
- **Divisor board**: 11 chips (1,3,7,9,11,13,21,27,33,37,39) in one row or 2 rows, centre stage x 200-1720, y ~ 420-600,
  chip >= 56 px text. Crossing out = red (#ef4343) strike + fade to 35%; survivors glow green (#0cc281).
- Choices row is shown only on the question card and the trap cards; never let any animation pass through 9 before
  sol1-back line 5.

## Scenes
**intro** (chapter "The question"). From frame 0: two big fractions side by side, 1/7 (left, x ~ 560) vs 1/13 (right,
x ~ 1360), y ~ 380, 120 px, with "?" between, and under each a decimal tape with grey "?" boxes. Line 1: a "Guess first!"
pill pops. Line 2: tapes fill in, 0.142857... and 0.076923..., brackets over each 6-digit block, both badges "6 digits",
a "TIE" stamp (one strong beat). Keep the intro <= 8 s.

**question**: full prompt card + choices row A-E (4, 5, 7, 9, 11) by ~8 s. Line 1 = name line (no other visual change).
Lines 2-3 highlight "n ≤ 50" and "shortest ... exactly 6 digits"; lines 4-5 light the choices in turn.

**asked**: line 1 tape for 1/3 = 0.333..., line 2: first a 2-wide bracket over "33" (grey, crossed) then a 1-wide green
bracket over "3" labelled "shortest block: 1 digit". Line 3: goal row "n = 1 ... 50, shortest block of 1/n = 6 digits".

**try1** (pause): `<Countdown seconds={5}>` with the question card visible.

**sol1-strip** (chapter "Solution 1: the nines test"):
- L1-2: tape 1/7 = 0.(142857), bracket "6 digits", green check "n = 7 ✓".
- L3: 1/14 = (1/7) ÷ 2 shown as a row `\dfrac{1}{14} = \dfrac{1}{7} \div 2`.
- L4: tape 0.0(714285): the leading 0 boxed grey with label "delay", then a 6-wide bracket over 714285, "still 6 digits".
- L5: caption-level rule card "2s and 5s: delay only".
- L6: core machine with examples 14 -> 7, 28 -> 7, 35 -> 7 (one at a time), label "core".

**sol1-nines**:
- L1: `0.\overline{abcdef} = \dfrac{abcdef}{999999}` (letters as the 6-digit block placeholder; say nothing about letters).
- L2: `\dfrac{1}{\text{core}} = \dfrac{\text{block}}{999999}`.
- L3: `\text{core} \times \text{block} = 999999` -> "core divides 999999" in green.
- L4: `999999 = 999 \times 1001`. L5: 999 splits into `27 \times 37` (tree branch). L6: 1001 splits into `7 \times 11 \times 13`.
  End state: factor tree, root 999999 at top centre, leaves 27, 37, 7, 11, 13 in a row (y ~ 620).

**sol1-list**:
- L1-2: divisor board chips appear left to right on the words (one, three, seven, ...).
- L3: "shorter block must fit evenly into 6" with a small strip: 6 boxes divided as 1+1+1+1+1+1, 2+2+2, 3+3 (three mini bars).
- L4: three labels under the strip: "1 digit -> 9", "2 digits -> 99", "3 digits -> 999".
- L5: `99 = 9 \times 11`; strike 1, 3, 9, 11, 33 in red one by one.
- L6: `999 = 27 \times 37`; strike 27, 37.
- L7: survivors 7, 13, 21, 39 slide together and glow green.

**sol1-back**: four columns, one per core (headers 7, 13, 21, 39 in purple discs, x ~ 360, 760, 1160, 1560):
- L1: label "x2, x4, x5 ... up to 50".
- L2: under 7: 7, 14, 28, 35 drop in; "4" count badge. (Show 56 and 70 faint and struck: "> 50".)
- L3: under 13: 13, 26 ("2"; 52 struck faint); under 21: 21, 42 ("2"; 84 struck).
- L4: under 39: 39 ("1"); 78 struck in red with "> 50".
- L5: sum row `4 + 2 + 2 + 1 = 9`, answer badge "9 — choice D" (Answer, chime at END of the line).

**sol2** (chapter "Solution 2: the remainder clock"):
- A circular "clock" with remainders 1-6 for 7 placed around a ring (like a clock face, radius ~ 220, centre x ~ 560, y ~ 450);
  on the right the long division digits building under the line: 0.142857.
- L3: arrows 1 -> 3 -> 2 -> 6 on the words (10/7 rem 3, 30/7 rem 2, 20/7 rem 6), each step also writes the digit 1, 4, 2.
- L4: 6 -> 4 -> 5 -> 1 (digits 8, 5, 7). L5: the loop closes back at 1, counter "6 steps" = "block 6".
- L6: a compact chain row `13: 1 → 10 → 9 → 12 → 3 → 4 → 1` with "6 steps".
- L7: row `21: 1 → 10 → 16 → 13 → 4 → 19 → 1`, "6 steps".
- L8: two tags: "remainder clock: check one core", "nines test: find them all".

**traps** (chapter "Common traps"), one red trap card per choice; each card shows its list and the sum:
- L1-2 C = 7: list 7, 14, 21, 28, 35, 42, 49 -> count 7; 49 struck ("block of 42 digits"); then a green "missing: 13, 26, 39" tag.
- L3 A = 4: cores 7, 13, 21, 39 -> 4, tag "forgot the 2s and 5s".
- L4 B = 5: odd only 7, 13, 21, 35, 39 -> 5, tag "forgot even n: 14, 26, 28, 42".
- L5-6 E = 11: the 9 answers + 27 + 37 -> 9 + 2 = 11; tapes 1/37 = 0.(027) and 1/27 = 0.(037), brackets "3 digits".

**variant** (chapter "Your turn: a two-digit block"): card "n ≤ 100, shortest block exactly 2 digits?". **try2** pause card
(`hold: 5`, `<Countdown seconds={5}>`), card stays visible.

**variant-answer**: L1 `99 = 9 \times 11`; L2 six chips 1, 3, 9, 11, 33, 99; L3 strike 1, 3, 9 ("block 1 digit");
L4 column 11: 11, 22, 44, 88, 55 (in that spoken order); L5 columns 33: 33, 66 and 99: 99; L6 `5 + 2 + 1 = 8` green badge.

**recap** (chapter "Recap"): L1 "Strip the 2s and 5s"; L2 "block length = fewest 9s the core divides" with
`7 \mid 999999`, `7 \nmid 9, 99, 999` as a small example; L3 SignOff.

## Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook **"Guess First!"** at 96 px. Figure: big `\dfrac{1}{7}` vs `\dfrac{1}{13}` with a large "vs", and under each a
decimal tape of grey "?" boxes with an empty bracket and "?" badge. No block lengths, no answer, no choices.
