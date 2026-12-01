# Brief: 2026-12-01-flipped-digits-gcd  (amc_practice_amc10_mock_test_template:c3-032)

Answer: C, 108. g(b) = gcd(b − 1, 10): b ends in 1 → 10, ends in 6 → 5, other odd → 2, other even → 1; 27 per block of 10, 4 blocks.
Variant: 123_b and 321_b, b = 4..15 → g(b) = gcd(b − 1, 6), 15 per block of six, total 30.
60 lines. Hook: "which is bigger / guess first" ("Guess first: how big can their GCD ever get?"; payoff s1-table L2: 10 is the max).
Sign-off: "You have got this!". verify.py runs and asserts every number below.

Title: "1234 and 4321 in Base b: Add 40 GCDs | AMC 10 Number Theory" (59 chars).
Thumb hook: "Same Digits, Flipped!" (no word shared with the title). Pairs considered:
1. "1234 and 4321 in Base b: Add 40 GCDs | AMC 10 Number Theory" / "Same Digits, Flipped!"  <- chosen
2. "Flip 1234 to 4321: How Big Can the GCD Get? | AMC 10 GCD" / "40 Bases, One Sum"
3. "Same Digits, Flipped: GCD in 40 Bases | AMC 10 Number Theory" / "Sum = ?"
4. "GCD of 1234 and 4321 in Every Base | AMC 10 Number Theory" / "Flip It. Shared Factor?"
5. "1234 and 4321 in Base b: Sum of 40 GCDs | ..." (62 chars, too long)
Why 1 beat 2: it names the exact numbers a searcher types ("1234 4321 base b gcd") and keeps "Number Theory" within 60 chars; 2 drops the topic words.

## Core visual (used in most scenes)
Two rows of digit tiles (rounded squares ~120 px, Nunito 72 px):
- Row A (green #0cc281 outline): 1 2 3 4 with a subscript "b" after it, centred at y ≈ 260, x ≈ 380–860.
- Row B (purple #7b61ff outline): 4 3 2 1 with subscript "b", y ≈ 420.
Intro: animate Row A's tiles flipping (each tile slides along an arc) into Row B order, so the "flip" reads.
Above each tile a small grey place label: b³, b², b, 1 (≥ 48 px, from scene asked on).
Right panel (x 1000–1880): equations/tables. Stage above y ≈ 860. No GCD value readout before its line.

## Scenes
- intro (chapter The question): frame 0: Row A, then the flip into Row B (L1). L2: a big "gcd = ?" tag between the rows, and a
  small "base b" chip. Do NOT show any number for the gcd.
- question: question card on the right by ~8 s: "For each base b ≥ 5, g(b) = gcd(1234_b, 4321_b). Find g(5) + g(6) + ⋯ + g(44)."
  (KaTeX: \gcd(1234_b,\,4321_b) and \sum_{b=5}^{44} g(b) as a second form). L4–L5: choice row A 60, B 92, C 108, D 144, E 148
  (no highlight). L6 "Hi, I'm Vantee." no visual change.
- asked: L1 place labels b³, b², b, 1 pop over the tiles (each ×b arrow from right to left: "×b").
  L2: under Row A, A = b³ + 2b² + 3b + 4 (each term coloured under its tile). L3: under Row B, B = 4b³ + 3b² + 2b + 1.
  Keep A and B rows on screen (small, top-left) for the rest of Solution 1.
- try1: PauseCard, Countdown seconds={5}, question card + A/B rows visible.
- s1-shrink (chapter "Solution 1: shrink to twenty"): right-panel rows, one per line:
  L1 "g | A and g | B  ⇒  g | 4A − B". L2 "4A = 4b³ + 8b² + 12b + 16". L3 subtraction layout: 4A over B, minus sign, the 4b³ terms
  struck with \cancel (both of them), result "5b² + 10b + 15". L4 "= 5(b² + 2b + 3)" with the bracket boxed (yellow box = "the bracket").
  L5 "A = b(b² + 2b + 3) + 4" (same yellow box on the bracket). L6 "5A = b · 5(b² + 2b + 3) + 20".
  L7: highlight "b · 5(b² + 2b + 3)" as a multiple of 4A − B (arrow back to L4 row), then "g | 20" big, Mark sweep.
  L8: chip row of divisors 1, 2, 4, 5, 10, 20 (all neutral).
- s1-two: L1 chips 2 and 4 get a spotlight. L2: show B = 4b³ + 3b² + 2b + 1 with "even" under the first three terms (b even) and
  "odd" under +1 → "B odd" → grey-out chips 2, 4, 10, 20 for even b (label "b even: g odd"). L3: A terms labelled odd / even /
  odd / even (b odd) → "A even"; B: even / odd / even / odd → "B even"; label "b odd: 2 | g".
  L4: small table header "b mod 4 → A mod 4" with note "plug in the remainder". L5 rows: b → 1: A(1) = 10; b → 3: A(3) = 58.
  L6: both "remainder 2" (10 = 8 + 2, 58 = 56 + 2) → strike chips 4 and 20 with red ✗.
- s1-five: table with 5 columns r = 0,1,2,3,4 and A(r) = 4, 10, 26, 58, 112 (fill one column per spoken number on L2).
  L3: column r = 1 glows green (10 is a multiple of 5), others grey; below: "B(1) = 4 + 3 + 2 + 1 = 10" ✓. Caption-side note:
  "5 | g ⇔ b leaves remainder 1 on ÷5 ⇔ b = 6, 11, 16, 21, …".
- s1-table: a 4 × 10 grid of bases 5..44 (rows 5–14, 15–24, 25–34, 35–44), each cell shows b small.
  L1: cells ending in 1 or 6 get a ×5 marker; odd cells get a ×2 marker. L2: cells ending in 1 turn into "10" (green, biggest);
  cells ending in 6 → "5". L3: other odd → "2", other even → "1" (fill row by row, not all at once).
  L4: first row bracketed: "10 + 5 + 4×2 + 4×1 = 27". L5: "4 × 27 = 108". L6: answer reveal (strong motion beat), C 108,
  chime at the END of the line.
- s2-digits (chapter "Solution 2: the digit-sum trick"): L1–L2: base-ten example "1234 → 1+2+3+4 = 10", then "1234 = 9 × 137 + 1" and "10 = 9 × 1 + 1": use
  1234: 1234 mod 9 = 1 and 10 mod 9 = 1 (show "both leave remainder 1"). L3: "10 = 9 + 1 ⇒ 10, 100, 1000 are each 1 more than a
  multiple of 9", then "base b: b = (b − 1) + 1". L4: tiles 1 2 3 4 and 4 3 2 1 collapse into "1+2+3+4 = 10" (both rows → same 10).
- s2-rule: L1: two rows "b − 1 even ⇒ 2 | A, 2 | B", "5 | b − 1 ⇒ 5 | A, 5 | B". L2: "gcd(b − 1, 10) divides g(b)".
  L3: "+ Solution 1 (no 4, 5 only when b ends in 1 or 6) ⇒ g(b) = gcd(b − 1, 10)" boxed. L4: check chips "b = 11: gcd(10, 10) = 10",
  "b = 6: gcd(5, 10) = 5". L5: small tip card "base b digits + divisibility → digit sum; pair with a ceiling".
- traps (chapter Common traps): trap cards (red #ef4343 border), each with its sum:
  L1–L2 card A 60: "odd → 2, even → 1: 20 × (2 + 1) = 60".
  L3–L4 card B 92: "bases ending in 6 → 1, not 5: 108 − 4·4 = 108 − 16 = 92".
  L5–L6 card D 144: "even bases doubled: per block 5 + 1+1+1+1 = 9 extra, 4 × 9 = 36; 108 + 36 = 144".
  L7–L8 card E 148: "ending in 1 → 20, not 10: 4 × 10 = 40; 108 + 40 = 148"; then a small "A(1), A(3) ≡ 2 (mod 4)" note with ✗ on 4.
- variant (chapter "Your turn"): tiles 1 2 3 (green) and 3 2 1 (purple) with subscript b; card "g(4) + g(5) + ⋯ + g(15) = ?".
- try2: PauseCard, Countdown seconds={5}.
- variant-sol: L1: "A = b² + 2b + 3, B = 3b² + 2b + 1", "3A − B = 4b + 8 = 4(b + 2)", "4A = b · 4(b + 2) + 12 ⇒ g | 12".
  L2: "digit sum 1+2+3 = 6" and "g(b) = gcd(b − 1, 6)". L3: row of 12 cells b = 4..15 with values 3 2 1 6 1 2 | 3 2 1 6 1 2,
  bracket each half "= 15", total "30" (green).
- recap (chapter Recap): two takeaway cards: "Shrink the GCD to a small ceiling (here 20), test each prime with remainders" and
  "Digit sum in base b → the factors that always appear". L3: <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Same Digits, Flipped!" at 96 px. Figure: big tile rows 1 2 3 4 (green) over 4 3 2 1 (purple), each
with subscript b, curved flip arrows between them, and "gcd = ?" in a red-outlined bubble. No answer, no choices, no 10/108.

## Notes for the builder
- "ends in one or six" means b written normally (base ten): show the list 6, 11, 16, 21, … on screen when it's said.
- Captions use digits (caption_digits: true). "one, two, three, four in base b" is the digit string 1234_b: show it as tiles/1234_b, never "1,234".
