# Builder brief: 2026-12-25-fourth-power-plus-324

Question `amc_practice_amc10_mixed_template:c1-035` (AMC 10, level 4): For how many positive integers n is n^4 + 324 a prime number?
Choices A 0, B 1, C 2, D 3, E 4. **Answer 0 (A).** Variant: for how many positive integers n is n^4 + 4 prime? → **1** (only n = 1, output 5).
Core trick: n^4 + 324 = (n^2 + 18)^2 − (6n)^2 = (n^2 + 18 − 6n)(n^2 + 18 + 6n), and the smaller factor is (n − 3)^2 + 9 ≥ 9.
`verify.py` asserts every number below. Contract: `narration.json` (59 lines, 17 scenes, 7 chapters); line refs are 0-based (L0 = first line). APP-FIRST: meta has `"mp4": "pending"`; do NOT render an mp4.
In `videos/<slug>/meta.json` replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook pattern: **real-world setup** (as assigned). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.
Nearest existing videos: `2026-12-22-prime-machine-n-fifth` (n^5 + n^4 + 1, other factoring, a number machine) and `2026-12-01-twenty-fraction-dare` (n^4 + 4 in a telescoping product). Different questions; keep the look different: no machine, and the area cut below is this video's own picture.

Title + thumb pairs: (1) CHOSEN "949 Looks Prime. Is It? | AMC 10 Number Theory" / **"Crack n⁴ + 324!"**;
(2) "n⁴ + 324: How Many Primes? | AMC 10 Number Theory" / "Trust 949?"; (3) "Leo Needs a Prime for His Code | AMC 10" / "Does 949 Work?";
(4) "Will n⁴ + 324 Ever Be Prime? | AMC 10 Factoring" / "Think It's 1?"; (5) "Cut a Square, Catch a Prime | AMC 10 Algebra" / "Slice It!".
(1) beats (2): 949 is a small number a viewer can test at once, and the prime machine video already has a "How Many Primes" title. Its thumb adds the expression without sharing a title word.

## Global rules
- Before sol1-check L4: never say or show that no output is prime, no green on choice A. The neutral choice row may show 0. Other zeros (0 in the sol2 row 4, 1, 0, 1, 4) are fine later.
- 949 stays "prime?" (no ✗, no factors) until digits-five L1.
- The two factor expressions don't appear before sol1-area L2.
- Never write the variant's answer, "1 × 5" or n = 1 for the variant before var-answer L3.
- The area figure is labelled with n, never with its drawing sizes (118, 60, 58, 178).
- Colors: smaller factor / shorter side = purple #7b61ff; bigger factor / longer side = orange #f59e0b with dark text; cut-out square (6n)^2 = red #ef4343 hatch; answers green #21c45d; traps red.
- Write the factors in the voice's order, `n^2 + 18 − 6n`, except where a line rewrites it.
- KaTeX ≥ 48 px; stage above y ≈ 860, captions own the bottom; longest row ends before x ≈ 1880. Double the backslashes in JS strings.

## Core figure: the area cut (left, x 120–860)
Drawn to scale for n = 10 at 4 px per unit: big square side 118 → 472 px, cut-out side 60 → 240 px, strip 58 → 232 px, final rectangle 178 × 58 → 712 × 232 px.
- Big square: corners (140, 260), (612, 260), (612, 732), (140, 732). Side label `n^2 + 18` on top and left.
- Cut-out square, bottom-right corner: (372, 492) to (612, 732). Label `6n` on its two sides.
- What's left is an L. Slice along y = 492: top strip T = (140, 260)–(612, 492), 472 × 232; lower piece P = (140, 492)–(372, 732), 232 wide × 240 tall.
- Turn P by 90° (now 240 wide × 232 tall) and slide it to the right end of T: (612, 260)–(852, 492). No overlap: move P down/right first through empty space, turn it there, then up into place.
- Final rectangle (140, 260)–(852, 492): longer side 472 + 240 = `n^2 + 18 + 6n` (top), shorter side 232 = `n^2 + 18 − 6n` (left).
- P is nearly square (232 × 240) by chance: mark its two sides `n^2 + 18 − 6n` (width) and `6n` (height) so the turn makes sense. These labels appear with L2, not before.
- The cut-out always fits: n^2 + 18 − 6n is at least 9 (shown in sol1-check).

## Scenes
**intro** (≤ 8 s, from frame 0). A code-lock card "Leo's secret code" with a slot "needs a prime". L1: `5^4 + 324 = 949` drops toward the slot, "prime?" in grey. No verdict.

**question** The full card is up at L0 (by ~8–9 s): "For how many positive integers n is n^4 + 324 a prime number?" L0 highlight `n^4 + 324`; L1 highlight "how many" and "prime number"; L2 choices A–E enter, neutral; L3 no change (name line).

**asked** L0 `n = 1, 2, 3, …` with an arrow running off the right side. L1 "prime = exactly two factors: 1 and itself", goal pill "count the prime outputs".

**try1** PauseCard, `<Countdown seconds={5}>`, question and choices visible.

**digits-even** (chapter "First look: last digits") Ten tiles, the last digit of n: 1 2 3 4 5 6 7 8 9 0, in one row (120 px tiles). Expression `n^4 + 324` above.
L0 tiles appear. L1 tiles 2, 4, 6, 8, 0 highlight; `even + 324 = even`. L2 "> 2 and even: not prime"; those five tiles get crossed out.

**digits-odd** Same row stays.
L0 tiles 1, 3, 7, 9 highlight, "n^4 ends in 1". L1 four small rows `1^4 = 1`, `3^4 = 81`, `7^4 = 2401`, `9^4 = 6561`, last digit 1 colored; pill "only the last digit matters". L2 `…1 + 324 = …5`, the 5 pulses. L3 "ends in 5 → 5 divides it"; "> 5"; cross out 1, 3, 7, 9.

**digits-five** Only tile 5 is left.
L0 `5^4 = 625`, `625 + 324 = 949`. L1 `949 ÷ 13 = 73`, then `949 = 13 × 73` and a red "not prime". L2 `15, 25, 35, …` with "?" each and an arrow to the right; pill "one idea for every n".

**sol1-square** (chapter "Solution 1: build a square") One row per line, right-aligned at the "=" sign.
L0 `n^4 = (n^2)^2`. L1 `324 = 18^2`. L2 `(n^2 + 18)^2`. L3 a 2 × 2 box with sides n^2 and 18: cells n^4, 18n^2, 18n^2, 324 (the two 18n^2 cells pulse), then `= n^4 + 36n^2 + 324`. L4 `n^4 + 324 = (n^2 + 18)^2 − 36n^2`. L5 `36n^2 = (6n)^2`, so `n^4 + 324 = (n^2 + 18)^2 − (6n)^2`.

**sol1-area** The core figure; the last row of the previous scene stays on top.
L0 big square draws, then the red corner square is cut out and fades to an outline. L1 slice line, P turns and slides over (the one strong motion beat). L2 side labels: `n^2 + 18 − 6n` purple, `n^2 + 18 + 6n` orange; right panel `n^4 + 324 = (n^2 + 18 − 6n)(n^2 + 18 + 6n)`. L3 panel: `n = 5: n^2 + 18 = 43, 6n = 30`, `43 − 30 = 13`, `43 + 30 = 73`, small `949 = 13 × 73 ✓`.

**sol1-check** Rectangle small at the left; panel at the right.
L0 `output = shorter × longer`; caution card "1 × prime = still prime". L1 `n^2 − 6n + 18 = (n − 3)^2 + 9`. L2 `(n − 3)^2 + 9 = n^2 − 6n + 9 + 9`, the two 9s merge into 18. L3 `(n − 3)^2 ≥ 0`, so `shorter side ≥ 9`, `longer side > shorter side`. L4 "both factors > 1" → "never prime", choice A green, Answer badge, chime at line END.

**sol2-table** (chapter "Solution 2: spot the pattern") Table: columns `n`, `n^4 + 324`, small factor (purple), big factor (orange). Rows fill on the voice:
1 | 325 | 13 | 25 (L1); 2 | 340 | 10 | 34 and 3 | 405 | 9 | 45 (L2); 4 | 580 | 10 | 58 and 5 | 949 | 13 | 73 (L3). L0 = headers only.

**sol2-spot** Table stays; two more columns.
L0 "small − 9": 4, 1, 0, 1, 4, each then shown as 2², 1², 0², 1², 2². L1 "big − 9": 16, 25, 36, 49, 64, shown as 4², 5², 6², 7², 8². L2 `(n − 3)^2 + 9` under the purple column, `(n + 3)^2 + 9` under the orange one. L3 `(n − 3)^2 + 9 = n^2 − 6n + 18` and `(n + 3)^2 + 9 = n^2 + 6n + 18`, next to a small rectangle with those sides. L4 tip card: "No square in sight? Try a small table."

**traps** (chapter "Common traps") Choice row at the top, A green from the start; each other choice turns red on its line.
L0 card `n = 5 → 949`, "= 13 × 73". L1 card `n = 25 → 390,949`, "prime?". L2 `390,949 = 493 × 793`. L3 cards `n = 35 → 1,500,949` and `n = 55 → 9,150,949`, "prime?"; D and E turn red. L4 "smallest prime factor 1033" under the 35 card, "2713" under the 55 card.
Running count on the cards: 1, 2, 3, 4 "trusted". Word it as "what you'd get if". (15 and 45 are skipped because they are multiples of 3, so the output is too: small side note "15, 45: ÷ 3".)

**variant** (chapter "Your turn: a variant") Card "For how many positive integers n is n^4 + 4 a prime number?", all of it at L0.
**try2** PauseCard, seconds = 5, variant card visible.

**var-answer** L0 `4 = 2^2`, `(n^2 + 2)^2 = n^4 + 4n^2 + 4`. L1 `n^4 + 4 = (n^2 + 2)^2 − (2n)^2`. L2 `(n^2 + 2 − 2n)(n^2 + 2 + 2n)`, purple / orange. L3 `n^2 − 2n + 2 = (n − 1)^2 + 1`, then `n = 1: 0 + 1 = 1`. L4 `1^4 + 4 = 1 × 5 = 5`, "prime ✓". L5 `n ≥ 2`: both factors > 1, "not prime"; answer "1" green, chime at line END.

**recap** L0 `(\text{big square}) − (\text{square})` over the small area cut, arrow to the rectangle. L1 two mini rows: `n^4 + 324`: smaller ≥ 9, zero primes; `n^4 + 4`: smaller = 1 at n = 1, one prime. L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook "Crack n⁴ + 324!" at 96 px, "324" in red. Figure: the big square with the red corner square cut out and the slice line, piece P lifted slightly, big. No side labels, no factor expressions, no 949 (it's in the title), no choices, never the answer. Check at scale 0.25.
