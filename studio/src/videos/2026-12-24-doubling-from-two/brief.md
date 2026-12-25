# Build brief: 2026-12-24-doubling-from-two

AMC 8-style, Level 4. Question `amc_practice_amc8_number_theory_template:c1-501`. Answer **2** (choice C, index 2). Variant (2¹ + … + 2⁴², divided by 15) **6**.
Bank prompt (verbatim): "What is the remainder when \\(2^1 + 2^2 + 2^3 + \\cdots + 2^{100}\\) is divided by \\(7\\)?"
Choices A–E: 0, 1, 2, 4, 6. No bank figure.
Parent (TWIN): `2026-10-30-powers-of-two-remainder` (2⁰ + … + 2⁹⁹, answer 1). Ours starts at 2¹, so the cycle reads 2, 4, 1, the last term is 2¹⁰⁰ and the answer letter is C.
Not true here, don't carry over: the "power zero" lines and labels, "add one more one", "four and six can never happen". Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the first pause: no remainder of any term of the sum, no groups of three.
- Before groups L6: no 2 as the result, chip C plain, no ✓. groups L4 shows the lone tile landing on the first step of the loop; L5 `remainder = ?`.
- Before variant-answer L5: no 6 as the result (L4 shows `2 + 4 = ?`). The variant card has no choices.

## Scenes
- intro L1: tiles 2, 4, 8, 16, 32 growing off the right edge, "⋯".
- question (parent `question`) L2: `2 + 4 + 8 + 16 + ⋯`, powers `2^1, 2^2, 2^3, 2^4` small above. L3: `2^{100}` lands at the end. L4: `÷ 7, remainder ?`. L5: chips A–E light one by one.
- asked (parent `asked`) L1: a tray of 7 dots. L2: power labels 1 … 100 highlighted, "100 terms". L3: blurred long total.
- try1: PauseCard, countdown 5, prompt and choices visible.
- cycle (parent `cycle`, first tile 2 instead of 1) L2: 2, 4 with dots. L3: `8 = 7 + 1`. L4: `16 = 14 + 2`. L5: loop 2 → 4 → 1 → 2. L6: arrow "×2".
  L7: `2 × 4 = 8 = 7 + 1`. L8: `2 + 4 + 1 = 7`, tray full, flies off.
- groups (parent `groups`) L1: brackets of three tiles. L2: `33 × 3 = 99`, all trays fly off. L3: tile `2^{100}` alone. L4: it lands on the first step of the loop, beside `2^1`.
  L5: `remainder = ?`. L6: `2`, chip C green (one strong beat).
- doubling (parent `doubling`, snowball starts 2 + 2) L1: an extra orange 2 joins. L2: 4, 8, 16. L3: snowball rolls. L4: `2^{101}`, then `sum = 2^{101} − 2`.
  L5: `× 8 acts like × 1`. L6: `2^{99} = 8^{33}` leaves 1. L7: `1 × 2 × 2 = 4`, `4 − 2 = 2`. L8: "When to use it" tag.
- traps, one red card each: L1 A tile `2^{100}` crossed out. L2 D `2^{101}` leaves 4, "− 2" missing. L3 B `1 + 2 + 4 + ⋯ + 2^{99}` leaves 1. L4 E `2 + 4 = 6`, only one tile is really left.
- variant L1–2: `2 + 4 + 8 + ⋯ + 2^{42}`, `÷ 15`. try2: PauseCard, countdown 5.
- variant-answer L1: `2, 4, 8`, `16 = 15 + 1`, loop 2 → 4 → 8 → 1. L2: `2 + 4 + 8 + 1 = 15`. L3: `42 = 10 × 4 + 2`. L4: tiles `2^{41}`, `2^{42}` get 2 and 4, `2 + 4 = ?`. L5: `6`, green badge.
- recap L1: the three-step loop, groups fly off, one tile stays. L2: `<SignOff text="See you next time!" />`.

## Traps (one line each)
A 0: last power dropped (bank note). B 1: the sum started at 1 (2⁰ to 2⁹⁹). D 4: 2¹⁰¹ without taking away 2. E 6: two leftover terms, 2 + 4.

## Thumb
Chip "AMC 8 Practice". Hook "Doubling Mania!". Figure: tiles 8, 16, 32, 64 growing beside a tray "÷ 7 → ?". Never a lone 2, the loop 2-4-1, or `2^{101}`.
