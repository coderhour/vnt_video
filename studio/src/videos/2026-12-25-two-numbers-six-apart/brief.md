# Builder brief: 2026-12-25-two-numbers-six-apart

Question id: `amc_practice_amc10_number_theory_template:c4-051`
Prompt: For how many primes \(p<200\) does \((p+4)(p-2)\) have exactly \(4\) positive divisors?
Choices (A) 6 (B) 7 (C) 8 (D) 9 (E) 10. Answer **C, 8**: p = 5, 7, 13, 19, 43, 103, 109, 193.
Core trick: exactly 4 divisors = two different primes multiplied OR one prime cubed. p − 2 and p + 4 are 6 apart, so p − 2, p and p + 4
are all prime, plus the cube case p = 5 (9 × 3 = 27).
Variant: (p + 2)(p − 4), primes 4 < p < 100 → **5** (7, 11, 17, 41, 71). The range starts at 4 on purpose: p = 2 gives −8, whose
positive divisors are 1, 2, 4, 8. Never widen it.

`verify.py` asserts every number below. 58 lines, about 6:10. `caption_digits: true` with a few `captions` overrides (keyed by the exact
line text: if you reword a line, update its key). Line numbers are 0-based (L0 = first line of the scene).
Hook pattern: **surprise** (as assigned). Sign-off: `SignOff text="Happy solving!"` on recap L2.
Duplicate check: `2026-12-21-dice-four-divisors` (dice probability) and `2026-11-30-four-divisors-2016` (divisor sum) use the
four-divisor shapes in different problems; no video has two factors a fixed gap apart.

## Packaging
Title: "How Many Primes Give 4 Divisors? | AMC 10 Number Theory" (55). Thumb hook: **"Who Gets a Seat?"**.
Pairs considered:
1. chosen.
2. "Which Primes Give Exactly 4 Divisors? | AMC 10 Number Theory" / "Who Gets a Seat?" (reads as "list them", not "count them").
3. "37,627 Has Only 4 Divisors. Why? | AMC 10 Number Theory" / "Big but Few" (not the question asked).
4. "143 Looks Prime. Is It? | AMC 10 Number Theory" / "Two Fakes" (a sibling already uses the "949 Looks Prime" title).
5. "(p + 4)(p − 2): 4 Divisors? | AMC 10 Number Theory" / "One Is Missing!" (symbols first is weak in a feed).
(1) beat (2) because "how many" says at once that the answer is a count.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Who Gets a Seat?" at 96 px, "Seat?" in `#ef4343`. Figure, big: "(p + 4)(p − 2)" above a row
of four seats (rounded boxes), first seat "1", the others "?". No 8, no 5, no 27, no choice row.

## Global rules
- Never show the count 8, an answer badge or "7 + 1" before sol1-list L7 (chime at the END of that line). The question card's choice row is
  the only exception. No running counter anywhere: it would pass through 6 and 7. "7 left" appears only on sol1-list L6.
- Don't show 37,627 = 191 × 197 in the intro. It may appear once as a small callback chip on sol1-list L7: "193: 197 × 191 = 37,627".
- Never show p = 5 as working (or 27) before sol1-rule L5. In sol1-list, p = 5 waits on its own chip, "5 (cube)", apart from the 14.
- Never show the variant's 5 passes, or its count, before variant-sol L4.
- Keep p, the product and the count visibly different: p on purple chips, products in dark text, counts in a badge.
- Say on screen "positive divisors" in the question and variant cards.
- Colours: works = `#0cc281`, out = `#ef4343`, p = `#7b61ff`, neutral = `#c9ced6`. Strike a failed chip AND recolour it (not colour alone).
- Stage above y ≈ 860, math ≥ 48 px, one idea per KaTeX row, rows end before x ≈ 1880.

## Recurring widget: four seats
Four equal rounded boxes, 240 × 170, gap 40, centred: x = 420, 700, 980, 1260 (left edges), y = 380. Values ≥ 64 px. Sorted order, always:
`1 | p − 2 | p + 4 | (p − 2)(p + 4)`. The last value is wide: widen that box to 400 and shift the row left by 80 if it falls below 48 px.
A fifth, uninvited divisor stands above the row as a red dashed box with "no seat". Same widget in intro, asked, sol1-seats, sol1-rule, the thumb.

## Recurring widget: gap line
Three points p − 2, p, p + 4 on a horizontal line, x = 560, 760, 1160 at one y (100 px per unit, so spacing 2 : 4 is true to scale).
Brackets "2", "4" and a long bracket "6 apart". For the variant: p − 4, p, p + 2 at x = 560, 960, 1160 (spacing 4 : 2).

## Scenes
**intro** (L0): from frame 0, big "37,627" on the left with four seats under it, and "6" on the right with four small seats. As the words land:
"4 divisors" under each, then "=" between. 6's seats fill with 1, 2, 3, 6. The seats of 37,627 stay "?".

**question** (L0 name line): the full card is up from the scene start: "For how many primes p < 200 does (p + 4)(p − 2) have exactly 4 positive
divisors?" plus the choice row. L1: underline "primes p < 200", then (p + 4)(p − 2). L2: underline "exactly 4 positive divisors" and "how many primes".

**asked**: L0: `6 → 1, 2, 3, 6`. L1: chip p = 7, `(7 + 4)(7 − 2) = 11 × 5 = 55`. L2: seats fill with 1, 5, 11, 55, then a green check on the chip p = 7.
Small goal note: "count the primes p that work".

**try1**: PauseCard, question still visible, `Countdown seconds={5}`.

**sol1-seats** ("Solution 1: four seats"):
- L0: four empty seats. L1: `1` and `(p − 2)(p + 4)` sit in the first and last seats. L2: `p − 2` and `p + 4` sit in the middle; tag "all full".
- L3: note "all four must be different"; chips p = 2 and p = 3 slide in.
- L4: `(2 + 4)(2 − 2) = 6 × 0 = 0`; small row "0 ÷ 1 = 0, 0 ÷ 2 = 0, 0 ÷ 3 = 0, …" → "every one divides 0"; chip 2 struck.
- L5: `(3 + 4)(3 − 2) = 7 × 1 = 7`; seats: 1 and 7 only, tag "p − 2 = 1 is not a new number"; chip 3 struck.

**sol1-rule**:
- L0: "p ≥ 5", full seats, a red "no 5th seat" sign.
- L1: p = 17: `(17 + 4)(17 − 2) = 21 × 15 = 315`; seats 1, 15, 21, 315; 15 = 3 × 5; the 3 stands above as the fifth divisor, "no seat".
- L2: "p − 2 is prime" with a green check.
- L3: p + 4's seat pulses; "a divisor between 1 and p + 4?" and an arrow from the p − 2 seat, "already seated".
- L4: gap line with the "6 apart" bracket; `(p + 4) − (p − 2) = 6`; "if p − 2 divides p + 4, it divides 6".
- L5: "divisors of 6: 1, 2, 3, 6"; strike 2 and 6 (even), then 1 (p − 2 is prime); 3 stays. `p − 2 = 3 → p = 5`, then `9 × 3 = 27`.
- L6: seats 1, 3, 9, 27 fill; chip p = 5 goes green. Then "p > 5: p + 4 is prime".

**sol1-list**:
- L0: gap line, "p − 2, p, p + 4 all prime"; then "two different primes multiplied → exactly 4 divisors".
- L1: 14 chips in 2 rows of 7, each 200 × 170, showing p large (≥ 64 px) and `p − 2` small above it (≥ 48 px is best; drop it if it does not fit):
  row 1: 7, 13, 19, 31, 43, 61, 73; row 2: 103, 109, 139, 151, 181, 193, 199. Tag "p and p − 2 both prime". The chip "5 (cube)" waits at the side.
- L2: "+4" appears; chip 31 shows 35 and is struck. L3: 61 → 65, 151 → 155, 181 → 185 struck on their words.
- L4: 73 → 77 = 7 × 11 and 199 → 203 = 7 × 29 struck. L5: 139 → 143 = 11 × 13 struck, "looks prime!" tag.
- L6: the seven left turn green, showing p + 4: 7 → 11, 13 → 17, 19 → 23, 43 → 47, 103 → 107, 109 → 113, 193 → 197. "7 left". Chip 5 joins them.
- L7: `7 + 1 = 8`, Answer badge "C) 8", chime at the end. This is the scene's strong beat.

**sol2-shapes** ("Solution 2: shapes and last digits"):
- L0: `12 = 2^2 × 3^1 → (2 + 1)(1 + 1) = 6` as a small example of the rule.
- L1: `4 = 2 × 2 = (1 + 1)(1 + 1)` and `4 = 3 + 1`. L2: two shape cards: `a × b` ("two different primes", 6 = 2 × 3) and `a^3` ("one prime cubed", 27 = 3^3).
  Use a and b here, never p, because p already has a meaning.
- L3: gap line, "shared prime divides 6: 2 or 3"; strike 2 (both factors are odd). L4: `3 × 3 × …` → card a^3 lights, `27 = 3 × 9`, p = 5.
- L5: "no shared prime, p ≥ 5 → p − 2 and p + 4 both prime"; card a × b lights.

**sol2-sieve**:
- L0: number strip 8 … 200 hint, rows "p not a multiple of 3" and "p − 2 not a multiple of 3" (both are primes above 3).
- L1: last-digit row 1, 3, 7, 9. `…1 + 4 = …5`; strike 1. L2: `…7 − 2 = …5`; strike 7; a side chip keeps "7 → 5 is prime".
- L3: 3 and 9 stay green. Row: remainders of p by 3: 0 struck (p itself), 2 struck (p − 2), 1 stays.
- L4: two rows of 7 chips: 13, 43, 73, 103, 133, 163, 193 and 19, 49, 79, 109, 139, 169, 199; "+30" hops between columns.
- L5: strike with the reason under each chip: 49 = 7 × 7; 73: 77 = 7 × 11; 79: 77 = 7 × 11; 133 = 7 × 19; 163: 161 = 7 × 23; 199: 203 = 7 × 29;
  139: 143 = 11 × 13; 169 = 13 × 13. Label once: "one of p − 2, p, p + 4 breaks". Left in green: 13, 43, 103, 193, 19, 109. "6 left".
- L6: chips 5 and 7 join; `6 + 2 = 8`, a small check (no second big reveal). L7: two cards: "Seats: see why" and "Last digits: long lists".

**traps** (one card per line, choice tag + sum; earlier cards dim):
- L0: B) 7: chip 5 missing, `27 = 3^3 → 1, 3, 9, 27`. L1: A) 6: 13, 19, 43, 103, 109, 193 shown, chips 5 and 7 missing.
- L2: D) 9: `8 + 1`, chip 3 struck, `7 × 1 = 7 → 1, 7`. L3: E) 10: `8 + 2`, `143 = 11 × 13`, `203 = 7 × 29`, chips 139 and 199 struck.

**variant**: card "For how many primes p with 4 < p < 100 does (p + 2)(p − 4) have exactly 4 positive divisors?" up from L0; no choices.
**try2**: PauseCard, variant still visible, four empty seats, `Countdown seconds={5}`.

**variant-sol**: L0: `(5 + 2)(5 − 4) = 7 × 1 = 7`, chip 5 struck. L1: gap line for the variant, "6 apart"; `(7 + 2)(7 − 4) = 9 × 3 = 27`, chip 7 green.
L2: "p − 4, p, p + 2 all prime". L3: chips p with p − 4 prime: 11, 17, 23, 41, 47, 71, 83; 23 → 25, 47 → 49, 83 → 85 struck.
L4: 11 (7, 13), 17 (13, 19), 41 (37, 43), 71 (67, 73) green, then chip 7 joins; badge "5 primes", chime at the end.

**recap**: L0: the two shape cards a × b and a^3, each "4 divisors". L1: the a^3 card pulses, 27. L2: SignOff.
