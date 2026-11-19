# Builder brief: 2026-11-18-reverse-difference

Question `amc_practice_amc8_number_theory_template:c1-738` (no bank figure). Answer **C = 99**. Variant (four-digit) answer **9**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). `caption_digits: true`.

Choices (letters fixed): A 9, B 11, C 99, D 101, E 9999.
Digit letters a–e (lowercase, italic KaTeX, inside coloured tiles) share the alphabet with choice letters A–E (uppercase, in choice
chips). Keep the two visually distinct; never put a digit tile or the letter d on the D trap card.
Interpretation: R of 10000 is 00001 = 1 (leading zeros drop, as in the bank's explanation). verify.py also checks the answer stays 99
if N may not end in 0, so the answer doesn't depend on that reading.

## Global rules
- Never show 99 as "the answer" (no green check / answer badge on 99, no "C" highlight) before `sol1-largest` L6. The factorisations
  `9999 = 99 × 101`, `990 = 99 × 10` appear from `sol1-factor` on; that's the working, fine. Before `sol1-factor`, never show 99 anywhere
  except inside the choice row.
- Never show 9 as the variant result before `variant-answer` L5 (the `= 9 × 111`, `= 9 × 10` rows on L2 are allowed; no badge until L5).
- Central object: a **digit-tile row**. Five rounded square tiles (~130 px, digit/letter ≥ 72 px), each tile coloured by its digit's
  ROLE so the reversal is visible: a = primary `#0cc281`, b = secondary `#7b61ff`, c = neutral grey `#9aa3ad`, d = purple-tint
  (lighter `#7b61ff` at 55%), e = green-tint (`#0cc281` at 55%). Same colour per letter in every scene, including the place-value rows.
  Reversal = tiles slide along arcs to their mirrored slots (a↔e swap over the top, b↔d swap below, c stays), never a dissolve.
- Place-value labels under tiles: `10000, 1000, 100, 10, 1` (small, ≥ 40 px, grey). Write them with no comma in KaTeX (`10000`), or
  `10{,}000` consistently; pick one and use it everywhere.
- Equation rows: KaTeX, one idea per row, right panel or centred below the tiles, longest row must end before x ≈ 1880. Use `\cdot`
  or juxtaposition for "9999 a" (`9999a`). Parentheses for "times a minus e": `9999(a-e) + 990(b-d)`.
- Stage above y ≈ 860. Maths ≥ 48 px. Red `#ef4343` only for trap cards and ✗ marks; success green `#21c45d` for the answer.
- SFX: soft chime at END of `sol1-largest` L6 and `variant-answer` L5; ticks on the two pause cards.

## intro (1 line, ≤ 8 s) — chapter "The question"
- L0 "Flip any five-digit number and subtract…": from frame 0, tiles `1 2 3 4 5` (big). On "Flip", they slide/arc into `5 4 3 2 1`
  (keep a faded copy of 12345 above). On "subtract", show `12345 - 54321` with NO result (an unsaid number would break shown == said).
  On "hides the same big factor", a purple "?" chip appears: `= ? \times \ldots`. Never show 99 or any factorisation here.

## question (4 lines) — poster fallback ~ 1 s into L3
- L0: Question card: "Take a five-digit number N. Reverse its digits to get R." Tiles: N = `a b c d e`, R = `e d c b a` (letters, the
  role colours). Mark-sweep "five-digit", "reverse".
- L1: "What is the largest whole number that divides N − R for every five-digit N?" Mark-sweep "largest", "every".
- L2: Choices row A–E: `9, 11, 99, 101, 9999`, each chip popping on its spoken letter.
- L3: "Hi, I'm Vantee." — keep the full question + choices on screen (no new visuals).

## asked (2 lines)
- L0: Goal card: "one number that divides N − R for EVERY N" — show three "N − R" chips (letters only, no numbers) feeding into one "÷ ?" box.
- L1: Tiles `1 0 0 0 0` → reversed `0 0 0 0 1`; the four leading 0 tiles fade to 30% and a chip "= 1" appears. Say/show "10000" and "00001" = "1".

## try1 (pause, hold 5) — PauseCard (`<Countdown seconds={5}>`) with the question + choices visible.

## sol1-setup — chapter "Solution 1: place value" (3 lines)
- L0: letter tiles `a b c d e` (role colours) with place-value labels `10000 1000 100 10 1` under them.
- L1: row `N = 10000a + 1000b + 100c + 10d + e` (each term in its letter's colour), terms appearing on their spoken words.
- L2: tiles mirror to `e d c b a`; row `R = 10000e + 1000d + 100c + 10b + a` directly under N's row. Put both rows in a
  5-column grid aligned by PLACE (columns = 10000, 1000, 100, 10, 1), so the next scene's subtraction is visibly place by place.

## sol1-subtract (5 lines)
- L0: `N − R` header. The two c terms (`100c` in both rows) get struck through together and fade, with a "cancels" tag. Strike both, no result row left behind.
- L1: regroup by letter: row `10000a - a = 9999a` (a-colour). Show the two a-terms travelling from their columns into this row.
- L2: row `e - 10000e = -9999e` (e-colour). Spoken: "we lose nine thousand nine hundred ninety-nine e".
- L3: rows `1000b - 10b = 990b` and `10d - 1000d = -990d`, with `1000 - 10 = 990` as a small side note.
- L4: combined result (key row, boxed, keep on screen for sol1-factor): `N - R = 9999(a - e) + 990(b - d)`.
Numbers on screen this scene: 100, 10000, 9999, 1000, 10, 990.

## sol1-factor (3 lines)
- L0: under the boxed row: `9999 = 99 \times 101` (99 in purple).
- L1: `990 = 99 \times 10`.
- L2: rewrite: `N - R = 99 \times [\,101(a-e) + 10(b-d)\,]` with a purple ring on the 99. Tag "always a multiple of 99". No answer badge yet.

## sol1-largest — chapter "Solution 1: nothing bigger" (7 lines)
- L0: title "Is 99 the LARGEST?" + two empty test slots "Test 1", "Test 2".
- L1: Test 1: tiles `10000` → `00001` ("flips to 1"); row `10000 - 1 = 9999 = 99 \times 101`.
- L2: Test 2: tiles `1 1 0 0 1` → reversed `1 0 0 1 1`; row `R = 10011`.
- L3: row `11001 - 10011 = 990 = 99 \times 10`.
- L4: "must divide 9999 and 990" → row `9999 - 10 \times 990` (the `10 \times 990` term in its own colour).
- L5: complete the row: `9999 - 9900 = 99`, purple ring on 99; tag "nothing bigger than 99 can work". Words only, no gcd notation.
- L6: Answer reveal (strong motion beat): choice row returns, C = 99 gets the green `Answer` badge. Chime at line end.

## sol2 — chapter "Solution 2: divisibility rules" (10 lines)
Two columns: left "Rule of 9" (secondary purple header), right "Rule of 11" (primary green header).
- L0: the two column headers appear.
- L1: left: `10 = 9 + 1`, `100 = 99 + 1`, `1000 = 999 + 1` (stacked). Said: ten, one hundred, one thousand, nine.
- L2: left: "number − (sum of its digits) = multiple of 9". No numeric example (shown == said).
- L3: left: tiles `a b c d e` and `e d c b a`, each with "digit sum a+b+c+d+e"; the two sums strike through together (cancel);
  check "9 divides N − R".
- L4: right: `10 = 11 - 1`, `100 = 99 + 1` (stacked), with "−1, +1 take turns" tag. Said: ten, eleven, one hundred, ninety-nine.
- L5: right: tiles `a b c d e` with signs above, appearing right to left from the ones digit: `+e −d +c −b +a`.
- L6: right: "number − alternating sum = multiple of 11".
- L7: right: R's tiles `e d c b a` with signs from its ones digit: `+a −b +c −d +e`. Highlight the first and last tiles both "+".
  Show `e - d + c - b + a = a - b + c - d + e` ("same!"), then check "11 divides N − R".
- L8: centre: `9 \times 11 = 99` with "share no factor except 1"; 99 ring.
- L9: two small chips "Test 1 ✓" "Test 2 ✓" (NO numbers, the line doesn't say them), then a chip "When? You know the rules → skip the algebra".

## traps — chapter "Common traps" (5 lines). Trap cards: red border + ✗, one per line, the value big.
- L0: card A `9`: "digit-sum rule only" — sub-note "9 divides, but not the largest" (`99 = 9 \times 11`).
- L1: card B `11`: "alternating-sum rule only".
- L2: card D `101`: `9999 = 99 \times 101` with 101 circled as "bigger factor"; then "Test 2: `990`" and `990 \div 101` ✗ "not a whole number".
- L3: card E `9999`: "only tested 10000": `10000 - 1 = 9999`; then a "11001" chip with ✗ (the line doesn't re-say 990, so don't show it here).
- L4: habit card (neutral, not red): "1. Place value → what ALWAYS divides.  2. Test examples → nothing bigger."

## variant — chapter "Your turn: four digits" (1 line)
- L0: tiles `a b c d` → `d c b a`; question card "Four-digit N, R = reverse. Largest number that always divides N − R?" No choices.

## try2 (pause, hold 5) — PauseCard (`<Countdown seconds={5}>`) with the variant card visible.

## variant-answer (6 lines)
- L0: place-value labels `1000 100 10 1` under `a b c d`; side notes "a, d: `1000 - 1 = 999`" and "b, c: `100 - 10 = 90`".
- L1: row `N - R = 999(a - d) + 90(b - c)`.
- L2: `999 = 9 \times 111`, `90 = 9 \times 10`; tag "9 always divides" (no answer badge).
- L3: Test 1: tiles `1000` → `0001` ("flips to 1"); `1000 - 1 = 999`.
- L4: Test 2: tiles `1101` → `1011`; `1101 - 1011 = 90`.
- L5: row `999 - 11 \times 90 = 999 - 990 = 9` → green answer badge **9** (chime at line end).

## recap — chapter "Recap" (2 lines)
- L0: card: "Place value → the factor every part shares" with the boxed `9999(a-e) + 990(b-d)` mini; second row
  "Test examples → nothing bigger" appears on "Then test examples".
- L1: `<SignOff start={at(scene, 1, 0.1)} text="Go flip some numbers!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Flip It. Subtract. What Divides?"** (or shorter "What Always Divides?").
- Figure: big tiles `1 2 3 4 5` with a curved flip arrow to `5 4 3 2 1`, and `12345 - 54321 = ?` underneath. Never 99, no choices.

## meta.json (videos/2026-11-18-reverse-difference/meta.json)
- title (61 chars): `Flip It, Subtract: What Always Divides? | AMC 8 Number Theory`
- description:
  ```
  Reverse any five-digit number and subtract: what is the largest number that ALWAYS divides the result?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on divisibility and reversed digits, solved with place value and divisibility rules. (Level 5 of 5)
  Vantee writes the number in place value, finds the factor every part shares, then proves nothing bigger works and explains every wrong choice.
  Then try the variant: the same question for four-digit numbers.

  <chapter lines from tts.py>
  ```
- pinned_comment: `Take a five-digit number N and reverse its digits to get R. What is the largest whole number that divides N − R for EVERY five-digit N: 9, 11, 99, 101 or 9999? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_number_theory_template:c1-738`, posts `[]`, no status.
