# Builder brief: 2026-12-22-power-plus-one-prime

Question `amc_practice_amc10_number_theory_template:c4-145` (AMC 10, level 4, number theory, no bank figure).
"What is the smallest prime factor of 2^2025 + 1 that is greater than 3?" Choices A 5 / B 7 / **C 11** (correct_index 2) / D 19 / E 331.
Contract: `narration.json` (60 lines, `caption_digits` + `captions` map for the power expressions) + `verify.py` (runs, asserts every number below).
Variant: smallest ODD prime factor of 3^2025 + 1 → **7**.
Hook pattern: **surprise** (assigned; fits: "This number has 610 digits… yet you can find its small prime factors by hand"; 610 is asserted in verify.py).
Sign-off: "Keep that pencil moving!" (`<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`).

## Packaging
Title (59 chars): **Smallest Prime Factor of 2^2025 + 1? | AMC 10 Number Theory**. **Thumb hook: "610 Digits, No Calculator"** (no shared word with the title).
Pairs considered: (1) "2^2025 + 1: Its Smallest Prime Past 3?" / "610 Digits!" (61 chars, too long); (2) "A 610-Digit Number: Find a Prime Factor" /
"2²⁰²⁵ + 1 ÷ ?" (62 chars; hides the searchable expression); (3, chosen) "Smallest Prime Factor of 2^2025 + 1?" / "610 Digits, No Calculator";
(4) "Is 2^2025 + 1 Divisible by 7?" / "Smallest Prime?" (leans on one trap, weaker promise); (5) "Factor 2^2025 + 1 by Hand?" / "Which Prime First?".
(3) beats (4): it is the exact phrase a parent/kid searches ("smallest prime factor of 2^2025+1") and the thumb adds the surprise the title lacks.
Query test: "smallest prime factor 2^2025+1", "AMC 10 prime factor 2^n + 1", "remainder cycle powers of 2" → title + description lines 1/4.

Thumb design (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; hook "610 Digits, No Calculator" at 96 px ("610" purple #7b61ff,
not red: it's a fact, not a trap; may wrap to 2 lines: "610 Digits," / "No Calculator"). Figure: huge KaTeX $2^{2025}+1$ (≥ 180 px) on the left,
behind it a faint stream of digits (the real first digits are fine, any digits fine, low opacity ~0.15) suggesting a long number;
on the right a crossed-out calculator icon (red #ef4343 strike). NO prime tiles, NO 11, no choices, no answer.

## Global rules
- **11 must not be highlighted green / named as the answer before `sol1-eleven` line 2**; the answer badge (Answer, chime at the END of the line)
  lands on `sol1-eleven` line 5, choice C highlighted then. Before that, 11 only appears plainly in the choices row (question line 2).
- 19 and 331 are never marked "wrong" as non-factors: in traps-big they get a green "✓ divides" tag AND an amber "not the smallest" tag.
- Remainders: show them as small chips under the power ("2¹ → 2", …). The voice says "leaves remainder"; label rows "remainder on ÷ 5".
- No decimals, no mod notation (≡) on screen: write "leaves 3" / "remainder 3". "acts like −1" is shown as a chip "≈ −1 (on ÷ 33)", with the
  word "acts like", never "=".
- Stage above y ≈ 860; KaTeX ≥ 48 px; `\dfrac` not needed (no fractions).

## Shared visual: the remainder-cycle strip
A horizontal row of boxes, one per power: top label KaTeX $2^1, 2^2, \dots$ (48 px), box content = remainder (64 px, bold).
Box 110×110, gap 20, start x = 200. A second row directly under it (y + 140) for "+1" remainders. Cycle blocks get a light purple
bracket underneath with a "repeat ↻" arrow pointing back to box 1. Zeros in the "+1" row: green fill #21c45d with white 0; non-zero: white.
A "lands here" marker = a purple downward pin labelled "2025".

## Scenes (line indices 0-based)
- **intro** (0–1): frame 0: big $2^{2025}+1$ centre (≥ 140 px). Line 0: a ribbon of digits unrolls behind/under it with a counter "610 digits"
  (counter may tick up 0 → 610; 610 is not a choice), plus a calculator icon that shakes then gets a red strike on "No calculator". Line 1: four
  blank tile slots "?" slide in under it (no numbers yet).
- **question** (0–3): full question card by ~8 s: "What is the smallest prime factor of $2^{2025}+1$ that is greater than 3?" Line 0 highlights
  $2^{2025}+1$, line 1 highlights "smallest prime factor … greater than 3". Line 2: choices row A 5 · B 7 · C 11 · D 19 · E 331 (all neutral).
  Line 3 = shared name line.
- **asked** (0–1): line 0: chip "3 divides it ✓ (skipped)" greyed; the number 3 crossed into a "skip" pile. Line 1: the choices re-order into a
  number line of primes 5 → 7 → 11 → … with a "test in order" arrow; 5 gets a cursor. Keep 19, 331 faint at the right end.
- **try1**: pause card, `<Countdown seconds={5}>`, question card visible.
- **sol1-five** (0–5): line 0: big $2^{2025}+1$ shrinks to a corner; tag "only the remainder matters". Line 1: strip on ÷ 5:
  $2^1..2^8$ → 2, 4, 3, 1, 2, 4, 3, 1 (boxes appear one per spoken number; boxes 5–8 appear on "repeat" as ghosts). Bracket "cycle of 4".
  Show the doubling step tiny above arrows: 2→4 (×2), 4→8 leaves 3, 3→6 leaves 1, 1→2. Line 2: second row "+1": 3, 0, 4, 2 (0 green).
  Line 3: highlight spot 2 of each block (powers 2, 6) with labels "2, 6, 10, …". Line 4: KaTeX row $2025 = 4 \times 506 + 1$, purple pin "2025"
  on spot 1. Line 5: spot-1 "+1" box shows 3, red; 5 on the prime line gets a red ✗ "remainder 3".
- **sol1-seven** (0–2): new strip on ÷ 7. Line 0: $2^1, 2^2, 2^3$ → 2, 4, 8 with 8 morphing to 1 ("8 = 7 + 1"); bracket "cycle of 3", ghosts repeat.
  Line 1: "+1" row 3, 5, 2; a big "no 0 anywhere" sweep (Mark) along the row. Line 2: 7 on the prime line gets red ✗ "never".
- **sol1-eleven** (0–5): strip on ÷ 11. Line 0: 2, 4, 8, then "16 → 5" (16 = 11 + 5 shown small). Line 1: "×2 → 10" box under $2^5$.
  Line 2: "+1" under $2^5$: $10 + 1 = 11$ → 0, green. Line 3: the strip continues to 10 boxes: 2, 4, 8, 5, 10, 9, 7, 3, 6, 1 (fast, one per
  ~0.25 s), bracket "cycle of 10". Line 4: KaTeX $2025 = 10 \times 202 + 5$; purple pin "2025" on step 5 (same box as $2^5$). Line 5: green
  check on 11 on the prime line; Answer badge "11" with chime at END of line; choice C highlighted green. Hold 1.5 s.
- **sol2** (0–5): line 0: $2025 = 5 \times 405$. Line 1: $2^{2025} = 32^{405}$, with a small row of "32 × 32 × 32 × … " and a brace "405 of them".
  Line 2: a number line 0 … 33 near the top: 32 one tick left of 33, arrow "−1". Line 3: chip "32 acts like −1 (on ÷ 33)". Line 4: $32^2 = 1024 = 33 \times 31 + 1$.
  Line 5: side by side: "$32^2$ leaves 1" and "$(-1)\times(-1) = 1$", green ✓ linking them.
- **sol2-flip** (0–6): line 0: a flipping card row: $32^1 → -1$, $32^2 → 1$, $32^3 → -1$, $32^4 → 1$ (sign flips red/green as each appears).
  Line 1: "405 is odd" → card for $32^{405}$ shows −1. Line 2: $-1 + 1 = 0$ → "33 divides $2^{2025}+1$" ✓. Line 3: $33 = 3 \times 11$, 11 circled green.
  Line 4: mini recap chips "5 ✗ (Sol. 1)", "7 ✗ (Sol. 1)", "11 ✓". Line 5: template card: "exponent = small × odd" with $2025 = 5 \times 405$
  under it. Line 6: "$2^{\text{small}} + 1$ divides" with $2^5 + 1 = 33$ under it. Hold 1 s.
- **traps** (0–4): trap cards (red #ef4343 border, one per choice). Line 0: card A "5": $2^2 + 1 = 5$. Line 1: under it the ÷ 5 "+1" row again
  (3, 0, 4, 2) with spot 2 labelled "exponents 2, 6, 10, …" and "2025 is odd" ✗. Line 2: card B "7": shows $2^{2025} - 1$ with MINUS in red.
  Line 3: $2^3 = 8 = 7 + 1$; $2025 = 3 \times 675$ → "$2^{2025} - 1$ is a multiple of 7" ✓ (small, for the minus version). Line 4:
  "$2^{2025} + 1$ leaves 2" → red ✗ on choice B. (2025 = 3 × 675 → $2^{2025}$ leaves 1 on ÷ 7, +1 → 2.)
- **traps-big** (0–5): line 0: card D "19": $2025 = 9 \times 225$ (225 odd). Line 1: $2^9 + 1 = 513 = 27 \times 19$; tag "✓ divides" green.
  Line 2: amber tag "not the smallest: 11 < 19". Line 3: card E "331": $2^{15} + 1$ ($2025 = 15 \times 135$ may be shown small). Line 4:
  $32769 = 9 \times 11 \times 331$ with 11 and 331 each boxed. Line 5: 331 tagged "largest", 11 tagged "smallest > 3" green; amber "not the smallest" on E.
- **variant** (0–1): variant card: "Smallest ODD prime factor of $3^{2025} + 1$?" Line 1: chip "$3^{2025}+1$ is even" (odd + 1).
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–5): line 0: "3 ✗: $3^n + 1$ leaves 1". Line 1: strip on ÷ 5 for powers of 3: 3, 4, 2, 1; "+1" row 4, 0, 3, 2 (0 green at spot 2).
  Line 2: pin "2025" on spot 1 ($2025 = 4 \times 506 + 1$) → leaves 4 → "5 ✗". Line 3: $3^3 = 27 = 28 - 1$ → chip "27 acts like −1 (on ÷ 28)".
  Line 4: $2025 = 3 \times 675$, "675 odd". Line 5: $28 = 4 \times 7$ → Answer badge "7" (chime at END of line). Hold 1.5 s.
- **recap** (0–2): line 0: summary card 1 with a mini cycle strip icon "follow the remainder cycle". Line 1: card 2: "one less than a divisor
  → acts like −1; odd power → still −1" with $32 = 33 - 1$ as the example. Line 2: SignOff "Keep that pencil moving!".

## Trap-card sums (all asserted in verify.py)
5: 2² + 1 = 5; 2025 = 4·506 + 1 → 2^2025 leaves 2 on ÷ 5, +1 → 3. 7: 2³ = 8 = 7 + 1; 2025 = 3·675 → 2^2025 leaves 1, +1 → 2; 2^2025 − 1 divisible by 7.
19: 2025 = 9·225; 2⁹ + 1 = 513 = 27·19 (19 divides). 331: 2025 = 15·135; 2¹⁵ + 1 = 32769 = 9·11·331. Answer: 2⁵ + 1 = 33 = 3·11; 2025 = 10·202 + 5.
