# Build brief: 2026-12-24-product-420-nothing-shared
AMC 8-style, `amc_practice_amc8_mock_test_template:c3-172` (level 4). Answer **8** (choice D, index 3). Variant (product 600): **4**.
Parent: `2026-12-21-gcf-times-lcm` (NEAR): borrow its factor-pair list and prime packets. No GCF × LCM step, no Rosa, no 720; it KEEPS the shared pairs, here we keep the others.
Prompt (verbatim): "How many pairs of positive integers \((a, b)\) with \(a<b\) have \(a \cdot b = 420\) and no common factor greater than \(1\)?"
Choices A–E: 3, 4, 6, 8, 12.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No bank figure, nothing drawn to scale. Reveal lines: chime at line end. **try1 / try2**: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Not on screen before
- Any pair other than 20 · 21 (✓) and 2 · 210 (✗): `sol1-list`. The count 12: `sol1-list` L5. The primes of 420: `sol1-cross` L1.
- **8 as a result, ✓ on D: `sol1-answer` L2** (L1 shows `12 − 4 = ?`). Packets and 16: `sol2`.
- Variant: `8 · 3 · 25`, the four pairs and 4 only in `variant-answer`; the pairs only on L5.

## Scenes
- **intro**: two blank cards `? × ?` with `= 420`.
- **question**: L1 card, L2 `a · b = 420`, L3 `a < b` and "no common factor > 1" pulse, L4 choice row pulses as read.
- **asked**: L1 `20 · 21` ✓. L2 `2 · 210` with the 2 in both circled red ✗. L3 `(20, 21)` kept, `(21, 20)` greyed: "same pair".
- **sol1-list**: two columns of six pairs, stepping in as read: L2 1·420, 2·210, 3·140, 4·105. L3 5·84, 6·70, 7·60, 10·42. L4 12·35, 14·30, 15·28, 20·21. L5 "next factor: 21", counter 12.
- **sol1-cross**: L1 `420 = 2 · 2 · 3 · 5 · 7`. L2 3, 5, 7 tagged "only one", the two 2s glow. L3 strike 2·210, 6·70, 10·42, 14·30.
- **sol1-answer**: L1 `12 − 4 = ?`. L2 `8` green, ✓ on D.
- **sol2**: L2 the two 2s wrapped into packet `4`. L3 packets 4, 3, 5, 7. L4 two boxes a / b, packets hop, `2 · 2 · 2 · 2 = 16`. L5 (20, 21) and (21, 20) side by side. L6 `16 ÷ 2 = 8`. L7 pill.
- **traps** (red cards): L1 E all 12 pairs unstruck. L2 B only the four struck pairs. L3 C four packets, six ways to pick two: {4,3} {4,5} {4,7} {3,5} {3,7} {5,7}. L4 `3 · 140`: one packet against three; `1 · 420`: none against four.
  L5 {4,5} and {3,7} joined: both give 20 · 21. L6 A `6 ÷ 2 = 3`: 12·35, 15·28, 20·21. L7 the other five flash: 1·420, 3·140, 4·105, 5·84, 7·60.
- **variant**: card "two positive whole numbers multiply to 600, no common factor greater than 1".
- **variant-answer**: L1 `600 = 8 · 3 · 25`. L2 `2 · 2 · 2` and `5 · 5` wrapped. L3 `2 · 2 · 2 = 8`, `8 ÷ 2 = ?`. L4 `4` green. L5 1·600, 3·200, 8·75, 24·25.
- **recap**: L1 packets sliding whole to one side. L2 "×2 per packet, then ÷ 2". L3 `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the sorting!" />`.

## Traps, one line each
A 3 = only two-against-two splits · B 4 = the crossed-out pairs · C 6 = two packets picked from four, double counted · E 12 = every factor pair.

## Thumb
Chip "AMC 8 Practice", hook **"How Many Pairs?"** (last word red). Card 420 with two branches down to two blank cards `? × ?`. No packets, no primes, no pair list, no counts.

## As built
- Choice chips and the question card are on screen from frame 0 of `question`, `asked`, `try1`; `sol1-answer` shows the chips too (✓ on D at "Eight").
- `sol1-cross` L3: four pair cards `2·210, 6·70, 10·42, 14·30` appear at "cross out" and are struck as named. `sol2` L4: a/b boxes with the four packets hopping in; L5 (20, 21) and (21, 20), "same two numbers"; L6 `16 ÷ 2 = 8` after "smaller number first".
- `traps`: cards E, B, C, A in that order; C shows the six sets {4,3}…{5,7}, the {4,5}/{3,7} join and the `1·420` / `3·140` packet counts; A shows `6 ÷ 2 = 3` with 12·35, 15·28, 20·21, then the other five pairs in amber.
- Voice line reworded: "Twelve in all, minus the four crossed out, leaves" ("pairs" was heard as "pears").
- Review: labels "pairs listed" / "crossed out" under `12 − 4`; note in `sol1-list` that 1 · 420 counts; see `review.md`.
