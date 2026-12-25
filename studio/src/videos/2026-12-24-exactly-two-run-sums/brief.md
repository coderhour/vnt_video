# Build brief: 2026-12-24-exactly-two-run-sums (parent `2026-12-15-four-consecutive-ways`, TWIN, an AMC 10 video)

Question `amc_practice_amc8_number_theory_template:c1-921`. Answer **6** (choice D, index 3): 9, 18, 36, 25, 50, 49. Variant answer **8**.
Prompt (verbatim): "How many numbers from \(1\) to \(50\) can be written as the sum of two or more consecutive positive integers in exactly two ways?"
Choices A–E: 3, 4, 5, 6, 7.
**Biggest difference from the parent: a number on its own does NOT count here.** Runs = odd divisors − 1. Delete every parent badge or card
that says "4 ways" for 15, "1 way", "ways = number of odd divisors", every 16 / 32 visual, and every "AMC 10" chip (use "AMC 8").
Lines are 1-based. "run" = two or more consecutive positive integers.

## Not on screen before
- 6 as a count, ✓ on D: sol1-count L3 (6 as a block row label or a factor in 5 × 6 is fine). No running counter on the list.
- "3 runs" for 15: sol1-list L3 (intro and question never show a run list; the example 7 + 8 comes at asked L1).
- The rule "runs = odd divisors − 1": sol1-pairs L4. 9 / 25 / 49: sol1-shape L3–L4. The six numbers: sol1-count.
- Variant: no odd-part hint, no list, no 8 as a count before variant-answer (8 as a count only at L4).

## Scenes
- **intro** (parent intro, one card): big "15" with "= ? + ? + …" and a "Guess!" pill. No sums, no count.
- **question**: card + chips A 3 · B 4 · C 5 · D 6 · E 7 up by frame 240. L3 highlight "two or more" and "exactly two ways".
- **asked**: L1 example `15 = 7 + 8`, tag "run"; L2 "15" alone with ✗ "needs 2 or more numbers"; goal pill "exactly 2 runs".
- **try1**: as parent.
- **sol1-list** (parent sol1-list, 15 column only): L2 rows `7 + 8`, `4 + 5 + 6`, `1 + 2 + 3 + 4 + 5` with their words; L3 badge "3 runs", ✗ on 15.
- **sol1-stair**: parent scene unchanged (green 4, 5, 6 rows; violet flipped copy; 3 × 10 rectangle; `2 × 15 = 3 × 10`).
- **sol1-parity** (parent sol1-parity without its first line; keep the rectangle on screen): L1 `row length = 2 × first + (rows − 1)`, example `10 = 4 + (4 + 2) = 2 × 4 + 2`;
  L2 `rows + row length = even − 1`, example `3 + 10 = 13`; L3 chips "odd" / "even"; L4 `row length = rows + (2 × first − 1)`, "short side = rows".
- **sol1-pairs**: L1 table `1 × 30`, `2 × 15`, `3 × 10`, `5 × 6`, odd side green #0cc281, even side violet #7b61ff; L2 arrows to `7 + 8` (2 × 15), `4 + 5 + 6` (3 × 10),
  `1 + … + 5` (5 × 6), and the row `1 × 30` greyed "15 alone"; L3 odd sides fly out as "odd divisors of 15: 1, 3, 5, 15"; L4 rule card "runs = odd divisors − 1", `4 − 1 = 3` for 15.
- **sol1-shape**: L1 "2 runs → 3 odd divisors"; L2 `18 ÷ 2 = 9`, tag "odd part"; L3 `9 = 3 × 3`, divisors 1, 3, 9, tag "prime squared"; L4 three cards 9, 25, 49.
- **sol1-count**: three rows with ×2 arrows. L1 `9 → 18 → 36`, then 72 struck "over 50"; L2 `25 → 50`, `49`; L3 "6 numbers" green, chime at line end; L4 chip D ✓.
- **sol2-middle** (parent scene, lines 1–4 word for word): L5 `7 + 8` grows leftwards into −6 … 8 (15 numbers), middle 1 lit;
  L6 card "runs ↔ odd divisors > 1", then "p and p × p"; L7 the six numbers 9, 18, 36, 25, 50, 49 and "6".
- **traps** (red cards, chip lit): L1 A 3: rows 25 and 49 greyed. L2 B 4: 9, 25, 36, 49 kept as squares; L3 18 and 50 light up. L4 C 5: 49 missing, `7 × 7 = 49`.
  L5 E 7: 27 with divisors 1, 3, 9, 27 → "3 runs" (13 + 14, 8 + 9 + 10, 2 + 3 + … + 7 may be shown small; they are not spoken, so better left out).
- **variant** / **try2**: card "How many numbers from 1 to 45 can be written as a sum of two or more consecutive positive integers in exactly three ways?".
- **variant-answer**: L1 two cards "p × q" and "p × p × p"; L2 15, 21, 33, 35, 39 under the first, 27 = `3 × 3 × 3` under the second; L3 30 and 42 with ×2 arrows from 15 and 21,
  45 struck "6 odd divisors"; L4 "8 numbers", chime at line end.
- **recap** (parent recap): L1 rule card; L2 SignOff text "Happy adding!".

## Traps in one line each
A 3: only odd part 9 (bank) · B 4: only the perfect squares 9, 25, 36, 49 · C 5: 49 left out (bank) · E 7: 27 let in (bank; 27 has 4 odd divisors, 3 runs).

## Off-scale
No measured figure. The staircase blocks are exact counts for the example 15 and appear only after the pause.

## Thumb
Chip "AMC 8 Practice" (the parent says AMC 10). Hook **"How Many Runs?"** (last word red). Figure: the green staircase 4, 5, 6 with a big "15" above it and a faded
second staircase outline with "?". Drop the parent's "16". No 9, 18, 25, 36, 49 or 50, no count.
