# Build brief: 2026-12-24-tripling-sum-by-eight

AMC 8-style, Level 4. Question `amc_practice_amc8_mixed_template:c1-338`. Answer **0** (choice A, index 0). Variant (1 + 5 + … + 5²⁰, divided by 8) **5**.
Bank prompt (verbatim): "What is the remainder when \\(1 + 3 + 3^2 + 3^3 + \\cdots + 3^{99}\\) is divided by \\(8\\)?"
Choices A–E: 0, 1, 2, 4, 6. No bank figure.
Parent (TWIN): `2026-10-30-powers-of-two-remainder` (1 + 2 + … + 2⁹⁹ divided by 7). Its cycle has 3 steps, ours has 2. Every number, label and the answer letter change.
Not true here, don't carry over: "each power halves", "power ninety-nine leaves one" alone at the end, "four and six can never happen". Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the first pause: no remainder of any term, no pair, no `3⁴ⁿ` grouping, no "nothing left" joke.
- Before sol1-pairs L5: no 0 as the result (L3 shows `200 = 25 × 8`, L4 `remainder = ?`), chip A plain, no ✓.
- Before variant-answer L6: no 5 as the result (L5 shows `4 + 1 = ?`). The variant card has no choices.

## Shared visual
Term tiles with the power on top (`3^0 = 1`, `3^1 = 3`, `3^2 = 9`, …, `3^{99}`), remainder dots under each tile: 1 dot green #0cc281, 3 dots violet #7b61ff.
Eights = an 8-dot tray that flies off when full.

## Scenes
- intro L1: 1, 3, 9, 27, 81, 243 tiles growing off the right edge, "+" between them, then "⋯".
- question (parent `question`) L2: `1 + 3 + 9 + 27 + ⋯`. L3: `3^{99}` lands at the end. L4: `÷ 8, remainder ?`. L5: chips A–E light one by one.
- asked (parent `asked`) L1: a tray of 8 dots plus loose dots, no numbers from the question. L2: tile `3^0 = 1` alone. L3: tiles `3^1 … 3^{99}`, `1 + 99 = 100`.
  L4: the long total as "⋯" digits, blurred.
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1-cycle (parent `cycle`) L2: 1, 3 with dots. L3: `9 = 8 + 1`, `27 = 24 + 3`. L4: a two-step loop 1 → 3 → 1. L5: arrow "×3". L6: `3 × 1 = 3`, `3 × 3 = 9 = 8 + 1`.
- sol1-pairs (parent `groups`) L1: giant tiles swap for their dots. L2: 50 pair cards, `1 + 3 = 4`. L3: `50 × 4 = 200 = 25 × 8`. L4: `remainder = ?`.
  L5: `0`, chip A green (one strong beat).
- sol2 (new) L1: brackets of four tiles. L2: `1 + 3 + 9 + 27 = 40 = 5 × 8`. L3: `3 × 3 × 3 × 3 = 81`, arrows 1 → 81, 3 → 243, 9 → 729, 27 → 2187, each "×81".
  L4: `81 × 40`. L5: group cards "40 × …". L6: `100 ÷ 4 = 25` groups. L7: "When to use it" tag.
- traps, one red card each: L1 D `1 + 3 = 4`, 49 more pairs greyed. L2 C `50 = 6 × 8 + 2`. L3 B `3^{100}` leaves 1.
  L4 E running-total strip `1, 4, 5, 0, 1, 4, 5, 0, …`, no 6.
- variant L1–2: `1 + 5 + 5^2 + ⋯ + 5^{20}`, `÷ 8`. try2: PauseCard, countdown 5.
- variant-answer L1: `25 = 24 + 1`. L2: loop 1 → 5 → 1, `1 + 5 = 6`. L3: `1 + 20 = 21 = 2 × 10 + 1`. L4: `10 × 6 = 60 = 7 × 8 + 4`, last tile `5^{20}` leaves 1.
  L5: `4 + 1 = ?`. L6: `5`, green badge.
- recap L1: the 1 → 3 loop with "× 50". L2: a lone tile pulses. L3: `<SignOff text="See you next time!" />`.

## Traps (one line each; the bank has no notes)
B 1: remainder of 3¹⁰⁰ alone. C 2: 50 pairs divided by 8. D 4: a single pair. E 6: never a running-total remainder.

## Thumb
Chip "AMC 8 Practice". Hook "Triple Trouble!". Figure: tiles 1, 3, 9, 27 … growing beside a tray "÷ 8 → ?". Never 0, a 1-3 loop, or `40`.
