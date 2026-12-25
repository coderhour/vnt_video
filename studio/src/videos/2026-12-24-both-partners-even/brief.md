# Build brief: 2026-12-24-both-partners-even

Question `amc_practice_amc8_number_theory_template:c1-187` (level 4). Answer **C = 12** (index 2). Variant (same for 400) answer **9**.
NEAR `2026-12-14-beads-square-shares` (d and N/d, but a perfect-square test there): keep the look apart, no bead jar and no dials.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals.

Prompt (verbatim): "How many positive divisors \(d\) of \(360\) make both \(d\) and \(\frac{360}{d}\) even?" (render with `\dfrac`)
Choices: A 6, B 8, C 12, D 18, E 24.

## Look
Partner cards: two cards joined by a "×", left labelled d, right "partner". Even = green edge, odd = red edge. Sol 2: prime tiles (2 green, 3 violet, 5 amber) dropped in two baskets, "d" and "partner".

## Not on screen too early
- 12 as a count, ✓ on C: not before sol1-in L6 (L5 shows `6 × 2`, no result). 12 inside the pair (12, 30) is a divisor: no highlight on it alone.
- No list of pairs and no prime factorization before the pause (only 4 × 90 and 8 × 45). No count of good pairs before sol1-in L4.
- Variant count 9 not before variant-answer L4. Nothing to scale (no figure).

## Scenes
- **intro**: 360 splits into two blank cards, "even?" on each.
- **question**: prompt card at L0; L1 marks "divisors d of 360"; L2 marks d, `\dfrac{360}{d}` and "even"; L3 pulses the choices.
- **asked**: L0 `d × partner = 360`. L1 cards 4 and 90, both green ✓. L2 cards 8 green and 45 red ✗.
- **try1**: pause card, question and choices visible.
- **sol1-out**: left column "has an odd number". L1 (1, 360) (3, 120) (5, 72). L2 (8, 45) (9, 40) (15, 24); the odd card of each red, column fades to grey.
- **sol1-in**: right column "both even". L0 (2, 180) (4, 90) (6, 60). L1 (10, 36) (12, 30) (18, 20). L2 `19 × 19 = 361`, "too big". L3 7 and 16 struck, "not divisors". L4 "6 pairs"; the (4, 90) pair flips to (90, 4). L5 `6 × 2`. L6 `= 12` big green. L7 ✓ on C.
- **sol2**: L0 tiles 2 2 2 3 3 5. L1 two baskets. L2 one 2 locked in each basket, the third 2 hops between them, "2 choices". L3 3s hop: 0, 1, 2 in d, "3 choices". L4 the 5 hops, "2 choices". L5 `2 × 3 × 2 = 12`. L6 "big number → share the primes".
- **traps** (red cards): L0 A 6 pairs, a flip arrow missing. L1 D 18: three 2s in d, none in partner, e.g. (8, 45). L2 E 24: all divisors, no check. L3 B 8: "zero 3s" option crossed out. L4 `2 × 2 × 2 = 8`, cards 4 and 10 marked "lost".
- **variant**: same prompt with 400. **try2**: pause.
- **variant-answer**: L0 `400 = 4 × 100`, tiles 2 2 2 2 5 5. L1 one 2 locked in each basket, "3 choices". L2 "3 choices". L3 `3 × 3`. L4 `= 9` green. L5 cards 20 and 20 merge into one.
- **recap**: L0 baskets. L1 locked 2s, then the rest hop. L2 `<SignOff start={at(scene, 2, 0.5)} text="Happy sharing!" />`.

## Traps in one line each
A 6 counts pairs · B 8 forgets zero 3s · D 18 lets d take all three 2s · E 24 checks nothing.

## Thumb
Chip "AMC 8 Practice", hook **"Fair Share?"** (was "Both Even?", which repeats the title). Figure: 360 splitting into two blank cards with "?" on each. No pairs, no count.
