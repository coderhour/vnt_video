# Build brief: 2026-12-24-partners-of-24-reach-120

Question `amc_practice_amc8_mock_test_template:c2-173` (level 4). Answer **C = 8** (index 2): m = 5, 10, 15, 20, 30, 40, 60, 120. Variant answer **6**: n = 7, 14, 28, 35, 70, 140.
NEAR `2026-12-14-lcm-six-times-gcf` (it also counts partners of one number, prime by prime; no numbers or lines in common). New look: a wall of 16 suspect cards, then a prime-tile builder for m.
`narration.json` and `verify.py` are the contract. L0 = first line of a scene. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. No figure, nothing to scale.
Letters a, b, x, y, m, n in violet #7b61ff italic; the common factor in green #0cc281; wrong things in #ef4343.

Prompt (verbatim): "How many positive integers \(m\) have least common multiple with \(24\) equal to \(120\)?"
Choices: A 4, B 6, C 8, D 10, E 16.

## Not on screen too early
- 8 as a count, or ✓ on C: not before sol1-answer L4. Before the pause: no working m, no factor list.
- Variant count 6: not before variant-answer L4; its list only at L5.

## Scenes
- **intro**: card 24 beside a blank "?" card, target sign 120.
- **question**: prompt card and choices at L0; L1 marks m; L2 `LCM(m, 24) = 120`; L3 pulses the choices.
- **asked**: L0 definition chip. L1 m = 9: hops of 9 and hops of 24 meet at 72, ✗ (not 120).
- **try1**: pause card, question and choices visible.
- **sol1-list**: L0 `120 = m × something`. L1 pairs 1·120, 2·60, 3·40. L2 4·30, 5·24, 6·20, 8·15, 10·12. L3 faint 7, 9, 11 struck, faint 12·10 as the flip; "16 suspects"; the cards settle into increasing order.
- **sol1-test**: L0 `24 = 2 × 2 × 2 × 3`, "no 5". L1 `120 = 24 × 5`, the 5 slides to m. L2 cards 1, 2, 3, 4, 6, 8, 12, 24 struck one by one. L3 tag on them: "LCM with 24 is 24".
- **sol1-answer**: L0 the 8 left light up, no count. L1 `[24] [5]`. L2 `24 × 5 = 120`, ticks run over the eight cards. L4 "8 values", ✓ C.
- **sol2**: builder with three slots. L1 `120 = 2 × 2 × 2 × 3 × 5`. L2 slot "twos": 0, 1, 2, 3 → "4 choices". L3 slot "three": in / out → "2 choices". L4 slot "five": must → "1 choice". L5 `4 × 2 × 1 = 8`. L6 tip card.
- **traps** (red cards): L0 B 6: twos slot with one option missing. L1 the "0 twos" option lights, 15 = 3 × 5 ✓. L2 E 16: all 16 cards, 5 optional. L3 m = 3: "LCM 24" ✗. L4 A 4: only the twos slot. L5 D 10: the eight cards with a 5, two empty places.
- **variant**: card `LCM(n, 20) = 140`, "How many n?" **try2**: pause.
- **variant-answer**: L0 `140 = 2 × 2 × 5 × 7`, `20 = 2 × 2 × 5`. L1 7 slides to n. L2 slots "3 choices", "2 choices". L3 `3 × 2 × 1`, no result. L4 "6 values" green. L5 the six numbers.
- **recap**: L0 the three slots under "120". L1 the missing 5 slides in. L2 `<SignOff start={at(scene, 2, 0.6)} text="Bye for now!" />`.

## Traps in one line each
A 4 only the twos, the 3 forgotten · B 6 three choices of twos instead of four · D 10 more than the eight factors with a 5 · E 16 the 5 made optional.

## Thumb
Chip "AMC 8 Practice", hook **"24 Needs a Partner"**. Figure: card 24, a "?" card, an arrow to a sign "120". No m values, no count.

## Build notes (as built)
- intro/pause/thumb share the `Trio` figure: [24] [?] → [120]. **asked** shows m = 9 (hops of 9, then of 24) meeting at 72, ✗ not 120. **try1** adds the Trio under the choices.
- **sol1-list**: eight pair cards (1 × 120 … 10 × 12), struck 7, 9, 11, faint 12 × 10; at "sixteen suspects" the pairs give way to the wall of 16 cards (no ordering animation). **sol1-test/answer** reuse the wall; the eight survivors light up one by one, then turn green (ticks); `[24][5]` boxes → `24 × 5 = 120`; "8 values" + "✓ C" at L4.
- **sol2** three slots (twos / the 3 / the 5) with option chips; **traps** = one red card per trap (B: ghost 0 chip, E: wall of 16 + LCM(3, 24), A: twos chips + struck "the 3", D: ten boxes, eight filled); **variant-answer** slots twos / the 5 / the 7, then the six numbers.
- After review: **sol1-test** keeps `120 = 24 × 5`; **sol2** shows `24 = 2 × 2 × 2 × 3` under the slots until L5; each **traps** card stays until the next choice's number is said.
