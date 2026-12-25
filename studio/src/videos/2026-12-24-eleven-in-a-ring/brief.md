# Build brief: 2026-12-24-eleven-in-a-ring

AMC 8-style, question `amc_practice_amc8_number_theory_template:c1-876` (level 4). Answer **10** (choice D, index 3). Variant (1 to 9, most EVEN sums): **7**.
Prompt (verbatim): "The numbers 1 to 11 are placed around a circle. Each two neighbors are added, giving 11 sums. What is the largest possible number of odd sums?"
Choices: A 5, B 6, C 9, D 10, E 11.
No parent (new scenes; the hinted `2026-11-18-grid-1-to-9-lines` is unrelated). Lines are 1-based inside a scene.

## Figure: the ring
- Eleven round number tiles on a circle, centre (560, 460), R 310, tiles 96 px. The sum of two neighbors sits on the arc between them in a small pill.
- Odd numbers orange `#f59e0b`, even numbers violet `#7b61ff`, only FROM sol1 L1. An odd sum = green pill, an even sum = grey pill.
- Before the pause: all tiles one colour and all showing "?" (an unfilled ring), no sums. Never the plain order 1–11 around the ring before sol1-build L1: it is the answer.

## Not on screen early
- 10 as a count (and a green chip D): first on sol1-build L5. sol1-build L4 shows `11 − 1 =` with no result.
- The variant's filled ring, "2 switches" and 7: only in variant-answer.

## Scenes
- **intro**: a ring of eleven "?" tiles; the numbers 1–11 float in a loose pile beside it (unordered). Chip "odd sums?".
- **question** (5): prompt card and chips A–E by L2. L3 pulses the eleven gaps between tiles. L4 underlines "largest". L5 pulses the chips.
- **asked** (3): L1 two tiles swap places. L2 a row of three tiles 3, 4, 8 with sum pills `3 + 4 = 7` odd, `4 + 8 = 12` even. L3 goal pill "as many odd sums as possible".
- **try1**: pause card, countdown 5.
- **sol1** (7): L1 three rows "odd + even = odd", "odd + odd = even", "even + even = even". L2 a switch icon on odd–even borders.
  L3 a walker starts on an orange tile. L4 a strip with a switch counter: 0 odd, 1 even, 2 odd, 3 even. L5 the walker closes the lap onto the start tile.
  L6 "number of switches = even". L7 "11 is odd" → "at least 1 even sum".
- **sol1-build** (5): L1 the ring fills 1, 2, …, 11 in order. L2 pills 1 + 2 = 3, 2 + 3 = 5, then the others turn green without values. L3 `11 + 1 = 12` grey.
  L4 `11 − 1 =`. L5 `10`, ✓ chip D.
- **sol2** (6): L1 one violet tile inside a green sum. L2 tiles 2, 4, 6, 8, 10 light, "5 evens". L3 two pills beside one violet tile. L4 `5 × 2 = 10`, "at most".
  L5 the plain ring again, no two violet tiles touch. L6 "when to use it" pill.
- **traps** (5), one card per choice: L1–L2 E 11: alternating ring whose last and first tiles are both odd, "doesn't close". L3 A 5: one pill per violet tile, the second pill missing.
  L4 B 6: "possible, but not the largest". L5 C 9: "9 switches: odd ✗".
- **variant** (2), **try2**: ring of nine "?" tiles, card "1 to 9 in a circle. Most EVEN sums?".
- **variant-answer** (6): L1 "same type → even sum". L2 all-one-colour ring crossed out. L3 "fewest switches: 2". L4 the ring fills 1, 3, 5, 7, 9, 2, 4, 6, 8.
  L5 the borders 9–2 and 8–1 flash, `9 − 2 =`. L6 `7`, chime.
- **recap** (3): L1 ring with the switch counter "always even". L2 "count switches, close the lap". L3 `<SignOff text="Happy hunting!" />`.

## Thumb
Hook **"Who Sits Where?"**. Figure: a ring of tiles in a mixed order (1, 3, 4, 5, 6, 8, 7, 9, 2, 11, 10) with "+" between neighbors, one colour. No sums, no count, never the order 1–11.
