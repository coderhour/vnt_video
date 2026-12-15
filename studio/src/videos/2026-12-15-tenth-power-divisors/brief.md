# Builder brief: 2026-12-15-tenth-power-divisors

Question `amc_practice_amc10_number_theory_template:c3-016` (AMC 10, level 5): sum of all positive integers n ≤ 500 for which
the product of all positive divisors of n is a perfect 10th power. Choices A 674 · B 1008 · C 1009 · D 1105 · **E 1106**
(correct_index 4). Solutions n = 1, 16, 81, 240, 336, 432. `verify.py` asserts every number below (brute force with big-integer
products, the exponent rule, the case split, the d = 20 list, the traps, the variant). 60 narration lines, `caption_digits: true`.
Hook pattern: **trap-first** (assigned; fits: 1008 = the d = 20 numbers only, the most tempting wrong choice).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, vnt export only).
Sign-off: "Now go try the variant again without me!" (`<SignOff start={at('recap', 3, 0.1)} text="Try the variant again!" />` or similar short text).
No bank figure (number theory): all visuals are number chips, divisor pair arcs, exponent rows and a case table.

Related (not duplicates): `2026-11-16-divisor-product-n6` and `2026-12-01-divisor-product-fourth` use the same n^(d/2) pairing
but ask product = n^k (so d = 2k). This one asks "product is SOME perfect 10th power", whose new idea is the prime-exponent
rule 20 | e·d and the exceptions (1 and p⁴). Don't copy their hook or thumb.

Title: "Multiply Every Divisor: a 10th Power? | AMC 10 Number Theory" (60 chars). Thumb hook: **"Think It's 1008?"** (1008 in red).
Pairs considered: (1) "Multiply Every Divisor: a 10th Power?" / "Think It's 1008?" (chosen); (2) "Divisor Product a 10th Power: Not 1008!" /
"3 Hide Here" (62 chars, and the trap would be in both title and thumb); (3) "Why 16 and 81 Sneak In" / "10th Power?" (gives away
part of the answer); (4) "All Divisors Multiply to a 10th Power?" / "Not 1008!" (61 chars); (5) "n ≤ 500, Divisor Product a 10th Power?" /
"Spot the Sneaky 3" (61 chars, ≤ reads badly in feeds). (1) beat (4): fits in 60 with the search words intact, and the title
(the puzzle) + thumb (the trap) share no word.

## Global rules
- Never show 1106 as a result, sum or highlight before `answer` L1. It appears only in the choices row (question L3–L4, try1).
- Never show the solution list {1, 16, 81, 240, 336, 432} together before `answer` L0. 16 may be shown working from `sol1-pair` L4;
  32 and 243 failing in `sol1-five`; 16 and 81 working in `sol1-cases` L3; 240, 336 in L5; 432 in L6.
- Intro: show 1008 struck in red and three "?" cards; do NOT show 240, 336, 432, 16, 81 or 1 in the intro.
- Notation on screen: d = number of divisors of n (write "d = number of divisors" the first time, sol1-pair L2), n^{d/2} as
  `n^{d/2}` with a big exponent, `\dfrac{d}{2}` in rows, ≥ 48 px. "e" = a prime's exponent in n, "f" = exponent in the leftover m.
  "d(m)" = divisor count of m (voice says "the divisor count of m").
- Every row the voice implies goes on screen: e·d/2 multiple of 10 ⇒ e·d multiple of 20 (sol1-rule L2 shows both rows);
  f·5·d(m)/2 multiple of 10 ⇒ f·d(m) multiple of 4 (sol1-cases L2 shows both rows).
- Captions use digits (caption_digits). The voice says "two to the fourth": on screen 2⁴.

## Scenes
**intro** (2 lines, chapter "The question" at 0:00). Frame 0: the question in one compact line at the top
("n ≤ 500 · product of ALL divisors of n = a perfect 10th power · sum of all n?") and a big chip "1008".
L0: red strike sweeps across 1008, small red "✗ tempting". L1: a green rule card "d is a multiple of 20" (the "obvious rule"), and
three "?" cards slide in from outside the card (they live outside the rule). Full question card up by ~8 s (question L0–L1).

**question** (5). Full question card: "What is the sum of all positive integers n ≤ 500 for which the product of all positive divisors of
n is the 10th power of an integer?" L0 highlight "n ≤ 500"; L1 highlight "product of all positive divisors" and "10th power"; L2 "sum";
L3–L4 the choices row A 674 · B 1008 · C 1009 · D 1105 · E 1106 (chips light up as read).

**asked** (3). L0 "Hi, I'm Vantee." (nothing new). L1: example chip "2¹⁰ = 1024 ✓ a 10th power". L2: two chips "add the n's ✓" vs
"add the products ✗" (Mark on "the n's").

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices visible.

**sol1-pair** (chapter "Solution 1: Follow the prime exponents", 5). Pill "Pair up the divisors".
L0: divisors of 12 as chips in a row 1 2 3 4 6 12; arcs connect 1–12, 2–6, 3–4 (outer to inner) as spoken.
L1: under each arc "= 12"; then row "1·2·3·4·6·12 = 12 · 12 · 12 = 12³ (= 1728)". L2: general row "d = number of divisors" → "d/2 pairs"
→ boxed **"product = n^{d/2}"** (keep this box pinned at top-left through sol1-five). L3: divisors of 16: 1 2 4 8 16; arcs 1–16, 2–8;
the 4 sits alone in the middle with a dashed circle ("no partner"). L4: row "1·2·4·8·16 = 1024 = 16^{5/2}" and then "= 2¹⁰" with a green ✓
on 16. If room, a small side row "16^{5/2} = (√16)⁵ = 4⁵ = 1024".

**sol1-rule** (4). L0: "n = … p^e …" with p and e coloured (p purple, e green). L1: row "exponent of p in the product = e · \dfrac{d}{2}".
L2: two rows: "e · d/2 = multiple of 10" → "e · d = multiple of 20" (boxed: **20 | e·d for every prime**, pin it top-right for sol1-five
and sol1-cases). L3: check card "16 = 2⁴: e = 4, d = 5 → 4 × 5 = 20 ✓".

**sol1-five** (6). Pill "Where does the 5 come from?" A two-branch fork: left "5 ∤ d", right "5 | d".
L0: the factor 5 of 20 highlighted; fork appears. L1: left branch: "5 | every e" → "every e ≥ 5" → chips 2⁵ = 32, 3⁵ = 243 ("2⁵·3⁵ too big"
small). L2: under them "d = 6", "5 × 6 = 30 ✗ (not a multiple of 20)"; red ✗ on 32 and 243 (optional tiny note: product = 2¹⁵, 3¹⁵).
L3: right branch: "d = (e₁+1)(e₂+1)… → some e + 1 = 5 or 10" → "e = 4" ✓ / "e = 9: 2⁹ = 512 > 500" ✗.
L4: chips "2⁴ = 16", "3⁴ = 81" green-outlined (candidates, not answers yet), "5⁴ = 625 > 500" grey ✗.
L5: separate side card "n = 1: divisors {1}, product 1 = 1¹⁰ ✓" (green ✓; the first confirmed member).

**sol1-cases** (8). Header row "n = p⁴ · m (m has no p),  d = 5 · d(m)" (L0). L1: row "p: 4 · 5 · d(m) = 20 · d(m) ✓".
L2: rows "prime q in m, exponent f: f · 5 · d(m) / 2 = multiple of 10" → "f · d(m) = multiple of 4". Then a case table (columns:
shape of m | example | f × d(m) | result), filled one row per line:
- L3: m = 1 | 16, 81 | — | ✓ ✓
- L4: m = q | 16·3 = 48 | 1 × 2 = 2 | ✗ ; m = q² | 16·9 = 144 | 2 × 3 = 6 | ✗
- L5: m = q·r | 16·15 = 240, 16·21 = 336 | 1 × 4 = 4 | ✓
- L6: m = q³ | 16·27 = 432 | 3 × 4 = 12 | ✓
- L7: footer: "p = 2: m odd, m ≤ 31 (16·31 = 496)" with the odd m ≤ 31 sorted into the shapes: 1 | 3,5,7,11,13,17,19,23,29,31 | 9,25 |
  15,21 | 27 (small chips); then "p = 3: m ≤ 6, no 3 → m = 2, 4, 5 → 162, 324, 405 ✗".

**answer** (2, hold 1.2). L0: the six survivors line up: 1, 16, 81, 240, 336, 432. L1: "1 + 16 + 81 + 240 + 336 + 432 = 1106",
Answer badge "E  1106", chime at END of L1, confetti.

**sol2** (chapter "Solution 2: The twenty-divisor shortcut", 8). Pill "Shortcut: 20 divisors".
L0: rows "20 | d ⇒ 10 | d/2". L1: "n^{d/2} = (n^{d/20})¹⁰ ✓ for any n" (a small row; key: no need to look at primes).
L2: "(e₁+1)(e₂+1)… = 20 = 5 × 2 × 2". L3: 2⁴·3·5 = 240 ✓, 2⁴·3·7 = 336 ✓. L4: 2⁴·3·11 = 528 ✗ (red, > 500); "5 × 4": 2⁴·3³ = 432 ✓.
L5: grey list of the rest: "2³·3⁴ = 648, 3⁴·2·5 = 810, 2⁹·3 = 1536, 2¹⁹" all > 500; "40 divisors: smallest is 1680" (or "max d up to 500 is 24").
L6: exceptions card (orange border): "d NOT a multiple of 20: 1 (d = 1), 16 (d = 5), 81 (d = 5)". L7: pill "Fast — but remember the exceptions".

**traps** (chapter "Common traps", 4). One red trap card per line with its sum:
- L0 B 1008 = 240 + 336 + 432 (missing 1, 16, 81 shown greyed).
- L1 C 1009 = 1 + 240 + 336 + 432 (missing 16, 81).
- L2 D 1105 = 16 + 81 + 240 + 336 + 432 (missing 1; small "1 = 1¹⁰ ✓").
- L3 A 674 = 1 + 16 + 81 + 240 + 336 (missing 432 = 2⁴·3³, the prime-cubed shape).

**variant** (chapter "Your turn: a variant", 2). Card: "Sum of all n ≤ 75 for which the product of all positive divisors of n is a perfect 6th power?"
**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible. No answer before variant-sol L4.

**variant-sol** (5, hold 1.2). L0: rows "e · d/2 = multiple of 6" → "e · d = multiple of 12". L1: "d = 12: 60 = 2²·3·5 ✓, 72 = 2³·3² ✓".
L2: "exceptions: 1 ✓, 8 = 2³ (d = 4, 3 × 4 = 12) ✓, 27 = 3³ ✓". L3: red card "64 = 2⁶, d = 7, 6 × 7 = 42 ✗" (product 2²¹).
L4: "1 + 8 + 27 + 60 + 72 = 168", green badge, chime at END of line. (Traps not voiced: 132 = only d = 12, 167 = no 1.)

**recap** (chapter "Recap", 4, hold 1.5). L0: big card "product of divisors = n^{d/2}". L1: "10th power ⇔ 20 | e·d for every prime".
L2: two sneaky chips "n = 1" and "p⁴ (16, 81)". L3: SignOff card (`lib/Brand.tsx`), text e.g. "Try the variant again!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 1008?" at 96 px, "1008" in red. Figure: five big divisor chips of 16, "1 × 2 × 4 × 8 × 16",
with pair arcs (1–16, 2–8, 4 alone) and under them "= ?¹⁰" in purple. No answer (no 1106), no choice row, no captions.
