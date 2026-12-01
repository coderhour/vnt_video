# Builder brief: 2026-11-30-twos-in-three-to-n

Question `amc_practice_amc10_number_theory_template:c4-113` (AMC 10, level 5). Answer **C, 2¹⁸** (= 262,144).
Variant: smallest n with 2¹⁰ | 7ⁿ − 1 → **n = 2⁷ = 128**. `verify.py` asserts all of it (brute force + every number spoken).
59 lines, hook = "which is bigger / guess first". Sign-off line "You have got this!" → `<SignOff text="You have got this!">`.
No geometry: the visuals are a **twos-counting table** (solution 1) and a **chain of factor "links"** (solution 2).
Show every factor of 2 as a small green chip/dot labelled "2" (a "twos counter"), so "count the twos" is literally counting chips.
Colours: twos chips primary `#0cc281`; odd leftovers grey; traps `#ef4343`; answer `#21c45d`; links outlined in secondary `#7b61ff`.

## intro (lines 0–1, ≤ 8 s, chapter "The question")
- Frame 0: big Tex `3^n - 1` centre-left, `\div\; 2^{20}` right; under it a row of 20 empty chip slots labelled "need 20 twos".
- Line 1 "Is n about twenty, or way bigger?": two guess pills, "n ≈ 20" and "way bigger?", pulse; no answer.

## question (Hi line + 3 lines)
- Question card: "What is the smallest positive integer n for which 3ⁿ − 1 is divisible by 2²⁰?" (Tex) by ~8 s.
- Line 3: Choices row (A) 2¹⁶ (B) 2¹⁷ (C) 2¹⁸ (D) 2¹⁹ (E) 2²⁰, ≥ 48 px, `\dfrac` not needed.

## asked (2 lines)
- Line 0: `2^{20} = 2 \times 2 \times \cdots \times 2` with "20 twos" brace. Line 1: highlight (Mark) "at least 20 factors of 2" and "smallest".

## try1: pause card, `hold 5`, `<Countdown seconds={5}>`, question + choices visible.

## sol1-table (chapter "Solution 1: spot the pattern")
Table columns: **n | 3ⁿ − 1 | factored | twos** (chips). Fill one row per line:
- L1 n=1: 2 | 2 | 1 chip. L2 n=2: 8 | 2×2×2 | 3 chips. L3 n=3: 26 | 2×13 | 1 chip. L4 n=4: 80 | 16×5 (= 2⁴×5) | 4 chips.
- L5 "Every odd n…": tint the n=1 and n=3 rows grey with tag "odd → one 2"; tag "n must be even".

## sol1-double
- L0–1: add row n=8: 6560 | 32×205 (= 2⁵×205) | 5 chips.
- L2: highlight the rows n=2, 4, 8 (only these) and their chip counts 3, 4, 5; arrows "×2" between n values and "+1" between chip counts.
- L3: big "+1 two per doubling" badge.
- L4: side note `n = 20 = 4 \times 5` → `3^{20}-1` has **4** twos (verified) — red "not even close" next to the 20 empty slots from the intro, 4 filled.

## sol1-odd
- L0–2: row n=6 (= 2×3): 728 | 8×91 | 3 chips, drawn next to the n=2 row (3 chips) with an "=" between the chip groups; the factor 3 in "2×3" greyed ("odd factor adds nothing").
- L3: rule card `n = 2^k \;\Rightarrow\; k + 2` twos `(k \ge 1)`.
- L4: `k + 2 = 20 \Rightarrow k = 18`; caption says "n needs eighteen 2s of its own".

## sol1-reveal (1 line, hold 1.2) — the strong motion beat
- Answer badge **C: 2¹⁸** (`Answer`, chime at line END), choice C lights green. Optionally the small readout "= 262,144" after the word.

## sol2-split (chapter "Solution 2: the doubling chain")
- L1: `a^2 - 1 = (a-1)(a+1)`.
- L2: `3^{2n} - 1 = (3^n - 1)(3^n + 1)` — the left factor in one colour, the right in purple.
- L3: grow the chain for 3⁸ − 1 by repeatedly splitting the LEFT factor (show the in-between rows):
  `3^8-1 = (3^4-1)(3^4+1)` → `(3^2-1)(3^2+1)(3^4+1)` → `(3-1)(3+1)(3^2+1)(3^4+1)`. Four boxed links.

## sol2-links
- L0: under link (3−1) write "= 2" + 1 chip; under (3+1) "= 4" + 2 chips.
- L1: (3²+1) "= 10 = 2×5" + 1 chip; (3⁴+1) "= 82 = 2×41" + 1 chip. Total check (small): 2 × 4 × 10 × 82 = 6560 = the n=8 row, 1+2+1+1 = 5 twos (matches table).
- L2–5 (the why): side panel `(\text{odd})^2 = (2m+1)^2 = 4m^2 + 4m + 1` → "multiple of 4, plus 1"; L4: `+1` → "multiple of 4, plus 2"; L5: "exactly one 2" tick.

## sol2-count (hold 0.6)
- L0–1: generic chain `(3-1)(3+1)(3^2+1)(3^4+1)\cdots(3^{2^{k-1}}+1)` with a brace "k links ending in +1" over all the (…+1) links.
- L2: chips under each: 1 | 2 | 1 | 1 | … | 1, brace "k − 1 links, one 2 each". L3: `1 + 2 + (k-1) = k + 2`; `k + 2 = 20 \Rightarrow k = 18` → "2¹⁸ again!" (green).
- L4: `3^n - 1 = x^3 - 1`, `x = 3^{n/3}`. L5: `x^3 - 1 = (x-1)(x^2 + x + 1)`; under x²+x+1 show "odd + odd + odd = odd", 0 chips.
- L6: "power-of-2 exponent → split into a chain" tip card.

## traps (chapter "Common traps") — trap cards, one per choice, the twos count on each
- A 2¹⁶: `16 + 2 = 18` twos — red "2 short". B 2¹⁷: `17 + 2 = 19` twos — red "1 short".
- D 2¹⁹ (L2): the wrong count `1 + 1 + (k-1) = k+1 = 20 → k = 19` with the "3+1 = 4 → 1 two" chip crossed out red (it's 2 twos); L3: real count `19 + 2 = 21` ≥ 20 ✓ "works, not smallest".
- E 2²⁰ (L4): wrong idea "twos in n = 20"; L5: `2^{20} = 4 \times 2^{18}` "works, 4× too big".

## variant (chapter "Your turn: a variant"), try2 pause (`hold 5`, `<Countdown seconds={5}>`)
- Card: "Smallest n with 7ⁿ − 1 divisible by 2¹⁰?"

## variant-answer (chapter "The variant: the answer")
- L0: links (7−1) "= 6 = 2×3" 1 chip, (7+1) "= 8" 3 chips. L1: (7²+1) "= 50 = 2×25" 1 chip.
- L2: `1 + 3 + (k-1) = k + 3`. L3: `k + 3 = 10 \Rightarrow k = 7`, `n = 2^7 = 128` green.

## recap (chapter "Recap", hold 3)
- L0: the chain picture small + "split, then count the 2s link by link". L1: "n even: doubling n → exactly +1 two".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, chip "AMC 10 Practice")
- Hook (96 px): **"Think It's 20?"** with "20" in red. Shares no key word with the title "3ⁿ − 1 Divisible by 2²⁰: Smallest n?".
- Figure: big Tex `3^n - 1` over `2^{20}` (as "÷ 2²⁰"), plus a row of green "2" chips with the first few filled and many empty slots.
  No 2¹⁸, no 18, no choice row.

## Title pairs considered (chosen first)
1. "3ⁿ − 1 Divisible by 2²⁰: Smallest n? | AMC 10 Number Theory" / thumb "Think It's 20?" — CHOSEN: the exact searchable problem words + a trap thumb with no shared key words.
2. "Twenty 2s Inside 3ⁿ − 1: Smallest n? | AMC 10 Number Theory" / "Way Bigger?" — runner-up; fewer search words (no "divisible").
3. "Is n = 20 Enough? 3ⁿ − 1 and 2²⁰ | AMC 10 Number Theory" / "Guess First!" — hook and thumb weaker.
4. "Why n = 20 Fails Here | AMC 10 Number Theory" / "3ⁿ − 1 ÷ 2²⁰" — vague title.
5. "Powers of 2 Inside 3ⁿ − 1 | AMC 10 Number Theory" / "Bigger Than 20?" — no puzzle in the title.
