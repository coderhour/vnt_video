# Build brief: 2026-12-24-lamps-meet-at-thirty
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-385` (level 4). Answer **12** (choice C, index 2). Variant (meet at 12 s): **6**.
Parent: `2026-11-17-lights-blink-42` (NEAR): its lamp timeline can be reused; no blink counts, no red/blue difference, no a + b.
Prompt (verbatim): "Two lamps blink every \(a\) and \(b\) seconds, where \(a\) and \(b\) are whole numbers with \(2 \le a < b\). Both blink at time \(0\) and next blink together at \(30\) seconds. How many pairs \((a, b)\) are possible?"
Choices A–E: 6, 9, 12, 13, 18.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No bank figure. Variables a, b italic purple `#7b61ff`; choices are capital chips. Reveal lines: chime at line end. try1 / try2: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Not on screen before
- Any working pair, the divisor list, `2 · 3 · 5`: `sol1-divisors`. Before the pause only the failing pair 2, 5 (meets at 10) is shown.
- **12 as a result, ✓ on C: `sol1-rest` L6** (L5 shows `6 + 6 = ?`). 27, 26, 13: `sol2`.
- Lamp timelines before the pause: blink dots only at 0 and 30, nothing in between (dots in between would show a real pair).
- Variant: divisors of 12, pairs and 6 only in `variant-answer`; **6 as the count only on L6** (6 as a divisor from L1 is fine).

## Scenes
- **intro**: two lamps flash together, a clock strip runs 0 → 30, both flash again.
- **question**: L1 card. L2 lamps labelled "every a s", "every b s". L3 `2 ≤ a < b`. L4 timeline with both dots at 0 and at 30. L5 chips pulse as read.
- **asked**: L1 timeline with 2 and 5: dots 2, 4, 6, 8, 10 and 5, 10; red "10: too early". L2 `(2, 5)` kept, `(5, 2)` greyed: "same pair".
- **sol1-divisors**: L1 `30 ÷ a`, `30 ÷ b`: "no remainder". L2 seven divisor tiles 2, 3, 5, 6, 10, 15, 30. L3 `30 = 2 · 3 · 5`; three slots, one per prime, stay on screen to the end of sol1-rest. L4 slots pulse. L5 tiles 2 and 5 fill two slots, slot 3 stays empty and red, "meet at 10".
- **sol1-thirty**: L1 tile 30 fills all three slots. L2 six pairs (2,30) (3,30) (5,30) (6,30) (10,30) (15,30), counter 6.
- **sol1-rest**: L2 (2,15), (3,10). L3 (5,6), (6,10), (6,15). L4 (10,15), second counter 6. Each pair fills the three slots as it is read. L5 `6 + 6 = ?`. L6 `12` green, ✓ on C.
- **sol2**: Venn diagram, circles a and b. L1 primes 2, 3, 5 waiting outside. L2 the three regions glow: a only, both, b only; `3 · 3 · 3 = 27`. L3 all three in the overlap = (30, 30), struck, `27 − 1 = 26`. L4 `26 ÷ 2 = 13`. L5 (1, 30) struck. L6 `13 − 1 = 12`. L7 pill "many primes, no repeats".
- **traps** (red cards): L1 A the six pairs with 30. L2–L3 B `6 + 3 = 9`: (2,15), (3,10), (5,6), each `= 30`. L4 `6 · 10 = 60` but timeline: 6s and 10s meet at 30, shared 2 circled. L5 D (30, 30) struck. L6 E `21 − 9 = 12`; nine early pairs greyed: 2·3, 2·5, 3·5, 2·6, 2·10, 3·6, 3·15, 5·10, 5·15.
- **variant**: card "2 ≤ a < b, both blink at 0, next together at 12 seconds. How many pairs?"
- **variant-answer**: L1 tiles 2, 3, 4, 6, 12. L2 (2,12), (3,12), (4,12), (6,12), counter 4. L3 `12 = 2 · 2 · 3`, the twos joined. L4 (3,4), (4,6), counter 2. L5 `4 + 2 = ?`. L6 `6` green.
- **recap**: L1 slots 2, 3, 5 filling from two tiles, 6 and 10. L2 `<SignOff start={at(scene, 1, 0.1)} text="Keep shining!" />`.

## Traps, one line each
A 6 = only pairs with 30 · B 9 = those 6 plus the 3 pairs with product 30 · D 13 = adds (30, 30) · E 18 = just too many: 21 pairs of divisors, 9 meet early.

## Thumb
Chip "AMC 8 Practice", hook **"When Do They Sync?"** (last word red). Two lamps, one timeline, dots at 0 and 30 only. No pairs, no divisors, no count.

## As built (where it differs from the plan above)
- Helpers from `2026-12-24-three-lights-blink-pairs` (its review.md was read), not the parent. Lamp a blue, lamp b amber; numbers that play a / b keep those colours; the letters a, b in text are violet.
- sol1-rest: from L5 the choice row replaces the divisor tiles and the sum replaces the slots; both pair lists stay up.
- sol2 L4: Venn shows (2, 15), then (15, 2) after "orders"; (1, 30) on its words. sol2 L1: words.json bunches "three, and five" (91-95); fixed offsets 72 / 86 / 99 for 2, 3, 5, read off the waveform.
- traps: the choice row stays on top, the current wrong choice is red. Trap D's picture and chip start on the word "D", so trap B's circled 2 stays up 2 s.
- sol1-divisors L3-L5: the lamps stay on the right (a, b, dots at 0 and 30) and turn into 2 s and 5 s. Holds 1.1 s in sol1-divisors and traps, so "meet at 10" (on "ten") and "= 12" (on "early") stay up 2 s.
- sol1-thirty L1: "b brings all three primes" until the first pair. variant-answer L1: wide timeline until "b is twelve".
- recap L1: 6 and 10 on the timeline, `30 / 6 = 5`, `30 / 10 = 3`, then the slots fill.
- Captions: non-breaking spaces keep number lists on one line.
