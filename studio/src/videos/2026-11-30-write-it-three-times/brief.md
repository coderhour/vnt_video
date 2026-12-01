# Builder brief: 2026-11-30-write-it-three-times

Question `amc_practice_amc10_number_theory_template:c4-144`. Answer **7** (choice E), n = 1, 3, 13, 21, 37, 39, 91.
Variant (write n twice): **2**, n = 1, 143. `verify.py` asserts everything below. 57 lines.
Hook pattern: which is bigger / guess first. Sign-off: `<SignOff text="Keep exploring!" />` on the last recap line.

No geometry figure: this is a number-theory video. The recurring visual is a **digit-tile strip**: each copy of n is a
coloured block of tiles (copy 1 primary #0cc281, copy 2 secondary #7b61ff, copy 3 a third tint), so "written three times" is
seen as three blocks side by side. Math ≥ 48 px everywhere; numbers on screen use commas (10,101; 1,001,001; 333,667).

## intro (lines 1–2), figure from frame 0
- Two digit strips, stacked: `13|13|13` = 131313 with a tag "÷ 13² ?", and `47|47|47` = 474747 with "÷ 47² ?".
- Line 2: both tags pulse with a "?" (do NOT show yes/no; resolved in sol1-key lines 3–4).

## question (lines 3–7)
- Question card (KaTeX): "n < 1000, write n three times in a row (47 → 474747). For how many n is it divisible by n²?"
  Line 5: 47 → strip 47|47|47 animates (three copies slide in). Line 7: choices chips A 3, B 4, C 5, D 6, E 7.

## asked (lines 8–9)
- Line 8: three length rows: "1 digit: 1–9", "2 digits: 10–99", "3 digits: 100–999". Line 9: highlight "multiple of n²" (Mark).

## try1: pause card, `<Countdown seconds={5}>`, question visible.

## sol1-split (chapter "Solution 1: pull out n")
- Line 2: place-value stack: 470000 + 4700 + 47 (=47×10,000 + 47×100 + 47), each row aligned under the 474747 strip, the
  matching copy tile coloured the same.
- Line 3: the three rows fold into `47 × 10,101` (10,101 in a highlighted box = "the multiplier").
- Line 4: replace 47 by n: `n × 10,101` (two-digit row).
- Line 5: one-digit row: `n × 111`, example 555 = 5 × 111.
- Line 6: three-digit row: `n × 1,001,001`.
- End state: a 3-row table (digits | multiplier): 1 → 111, 2 → 10,101, 3 → 1,001,001. Keep it; later scenes fill a "works" column.

## sol1-key
- Line 1: `n × M` vs needed `n × n` (M = multiplier box).
- Line 2: cancel one n on both sides (strike the matching n's) → "n must divide M". Make this the boxed rule.
- Line 3: hook payoff: 10,101 ÷ 47 = 214 remainder 43 → red ✗ on the 474747 strip.
- Line 4: 10,101 = 13 × 777, so 131313 = 13 × 13 × 777 → green ✓ on 131313 (show 131313 = 13² × 777).

## sol1-count
- Line 1: 111 = 3 × 37 (factor tree).
- Line 2: one-digit divisors 1, 3 → green chips; 37 greyed with note "2 digits".
- Lines 3–4: factor tree of 10,101: 10,101 → 3 × 3,367 (show digit sum 1+0+1+0+1 = 3), 3,367 → 7 × 481, 481 → 13 × 37.
  Result row: 10,101 = 3 × 7 × 13 × 37.
- Lines 5–6: build divisors as chips, appearing on the words: 13, 37, 3×7 = 21, 3×13 = 39, 7×13 = 91 (green);
  3×37 = 111 shown then crossed red "too big". (7×37 = 259 is not spoken; don't show it.) Counter "5".
  Single-digit 3 and 7 are not two-digit divisors; don't list them here.

## sol1-three
- Line 1: 1,001,001, digit sum 1+1+1 = 3.
- Line 2: 1,001,001 = 3 × 333,667, tag "prime".
- Line 3: divisors row 1, 3, 333,667, 1,001,001; none in 100–999 → "0".
- Line 4: table "works" column: 2 + 5 + 0 (chips: 1, 3 | 13, 21, 37, 39, 91 | none).
- Line 5: answer reveal "7" (choice E) with Answer + chime at the END of the line. Don't show 7 as a total before line 5
  (the "2 + 5 + 0 =" stays open on line 4).

## sol2 (chapter "Solution 2: the nines trick")
- Line 2: 99 × 10,101 = 999,999 (six 9 tiles light up one by one).
- Line 3: 999,999 = 999 × 1001.
- Lines 4–5: 999 = 27 × 37; 1001 = 7 × 11 × 13.
- Line 6: fraction 999,999 / 99 = (27 × 37 × 7 × 11 × 13)/(9 × 11): cancel the 11 (strike both), 27/9 → 3. Result 3 × 7 × 13 × 37
  (same row as sol1, flash it).
- Line 7: 111 = 999/9 = (27 × 37)/9 = 3 × 37.
- Line 8: small card "pick it when 999 = 27 × 37 and 1001 = 7 × 11 × 13 are memorised".

## traps (chapter "Common traps"), red trap cards, each with its sum/list
- B card (lines 1–2): "multiplier always 111" → divisors 1, 3, 37, 111 = 4. Then 47 × 111 = 5,217 ≠ 474,747 (red ≠).
- A card (lines 3–4): primes only 3, 13, 37 = 3; then add 1, 21, 39, 91 in green.
- C card (line 5): 13, 21, 37, 39, 91 = 5; missing 1 and 3 slide in green.
- D card (line 6): 3, 13, 21, 37, 39, 91 = 6; missing n = 1: 111 = 111 × 1² (green).

## variant (chapter "Your turn: write it twice")
- Line 1: strip 47|47 = 4747. Line 2: question card "n < 1000, n written twice, divisible by n²? How many n?"
- try2: pause card, `<Countdown seconds={5}>`.

## variant-answer (chapter "Write it twice: the answer")
- Line 1: table digits | multiplier: 1 → 11, 2 → 101, 3 → 1001.
- Line 2: 11 prime → n = 1. Line 3: 101 prime → none.
- Line 4: 1001 = 7 × 11 × 13; 11 × 13 = 143 green.
- Line 5: 7 × 11 = 77, 7 × 13 = 91 greyed "2 digits" (1001 itself is 4 digits; may grey it silently, not spoken... keep it off).
- Line 6: reveal "2" (n = 1 and n = 143), chime at line end. Optional check row: 143143 = 143² × 7 (true; verify.py).

## recap (chapter "Recap")
- Line 1: n|n|n = n × M (M = 111, 10,101, 1,001,001). Line 2: boxed rule "n² divides it ⇔ n divides M, with n the right length".
- Line 3: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Does 13² Fit?"** (no word shared with the title "Write n Three Times: Divisible by n²?").
- Figure: big digit strip 13|13|13 (three coloured blocks) = 131313 with a "÷ 13²" tag and a "?" (no ✓, no 777, no 7).
