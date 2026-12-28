# Build brief: 2026-12-28-2024-as-three-factors

Question `amc_practice_amc10_number_theory_template:c4-068` (AMC 10, level 4). Answer **C = 16** (index 2). Variant (2025) answer **18**.
Parent: `2026-11-30-million-three-factors` (1,000,000, answer 139). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many ways can \(2024\) be written as a product \(a\cdot b\cdot c\) of positive integers with \(a\le b\le c\)?"
Choices: A \(14\), B \(15\), C \(16\), D \(18\), E \(90\).

## What differs from the parent
- Primes are 2, 2, 2, 11, 23 (five tokens, three colours), not six 2s and six 5s. Ordered count 90 = 10 × 3 × 3.
- 90 ÷ 6 = 15 IS whole, so the parent's "not whole!" stamp must go: here the clean 15 is the trap (choice B).
- No all-equal product, so no 1-order case and no "+5" top-up. Two two-equal products only (1·1·2024 and 2·2·506).
- The repeated factor is called **x**, the other one **y** (never a, a, c: the prompt fixes a ≤ b ≤ c).
- New scene `check` (full list of 16). Choices and trap stories are in a different order. The variant is 2025, not 10,000.

## Core visuals
- **Factor slots**: three rounded boxes "□ × □ × □ = 2024" (x-centres 560, 960, 1360, y ~ 300, 260 wide).
- **Prime tokens**: 64 px+ circles, digits >= 40 px: three "2" (#0cc281), one "11" (#7b61ff), one "23" (amber). A slot's value = product of its tokens; empty = 1.
- **Share-out staircase**: dot rows 4, 3, 2, 1 labelled "0 twos: 4", "1 two: 3", "2 twos: 2", "3 twos: 1".
- **Type cards**: "all different: 6 orders", "two equal: 3 orders", "all equal: 1 order".

## Not on screen too early
- 90 and 15 are allowed from the intro (hook). The split 14 / 2 not before sol1-equal and sol1-distinct. 16, or a tick on C, not before sol1-distinct L3
  (L2 shows `14 + 2 = ?`). In `asked` no counter of products.
- Variant: 90 not before variant-answer L2, 18 products not before L6 (L5's 18 is labelled "extra copies"). Do not show the variant's factor list before L6.

## Scenes
- **intro** (figure from frame 0): slots "□ × □ × □ = 2024". L0 counter "90 ordered ways". L1 "90 ÷ 6 = 15" with a red "trap?" stamp; do not strike the true equation.
- **question**: full card (KaTeX prompt) up from the scene's first frame. L3 mark-sweep on a ≤ b ≤ c. L4 choices A, B, C; L5 adds D, E (one row).
- **asked**: L0 slots with "smallest → largest". L1 2 × 4 × 253, with shuffled copies (4·2·253, 253·2·4) collapsing into one, tag "counts once". L2 1 × 1 × 2024, tag "allowed".
- **try1**: pause card, question visible.
- **sol1-primes**: L1 `2024 = 2 × 2 × 2 × 11 × 23`, five tokens appear. L2 tokens hover over the slots; an empty slot reads 1.
- **sol1-twos**: only the 2-tokens. L1 slot 1 empty, step the splits 3|0, 2|1, 1|2, 0|3 between slots 2 and 3 (no tween), row "0 twos: 4". L2 the other rows, then `4 + 3 + 2 + 1 = 10`.
- **sol1-ordered**: L0 token 11 steps through the three slots ("× 3"), then token 23 ("× 3"). L1 `10 × 3 × 3 = 90 ordered`.
- **sol1-why6**: L0 the 6 orders of 2, 4, 253 (2×3 grid). L1 `90 ÷ 6` with a red "only if every product has 6 orders". L2 the three type-card headers, counts "?".
- **sol1-equal**: L0 "all equal" card: 0 (12³ and 13³ stay off screen, unvoiced). L1 `x · x · y`, two x slots filling with matching tokens. L2 tokens 11 and 23 greyed for x ("only one").
  L3 x with no 2 → `x = 1`; one 2 in each x → `x = 2`. L4 `1 × 1 × 2024`, `2 × 2 × 506`. L5 `x x y`, `x y x`, `y x x`, "3 orders each".
- **sol1-distinct**: rows. L0 `2 × 3 = 6`, `90 − 6 = 84`. L1 `84 ÷ 6 = 14` (all different). L2 `14 + 2 = ?`. L3 Answer **16**, choice C green.
- **sol2**: copy bars. L0 bars of height 6 and 3. L2 two-equal bars topped up 3 → 6 with ghost copies, `2 × 3 = 6 extra`. L3 `90 + 6 = 96`, `96 ÷ 6 = 16`. L4 pill "Pick it when the special cases are few".
- **check**: four columns headed by the smallest factor; list them on L1 as each is named, counts 8, 5, 2, 1 under the columns:
  - 1: 1·2024, 2·1012, 4·506, 8·253, 11·184, 22·92, 23·88, 44·46
  - 2: 2·506, 4·253, 11·92, 22·46, 23·44
  - 4: 11·46, 22·23
  - 8: 11·23
  Rows 48 px, 62 px apart from y ~ 250 (8 rows end near y 690), column centres x 380, 800, 1200, 1560. L2 `8 + 5 + 2 + 1 = 16` at y ~ 800.
  Amber tag on 1·1·2024 and 2·2·506 (the two with a repeat). Why nothing else: a smallest factor of 11 leaves 184 = 8 × 23, and 8 is smaller than 11; no number for this on screen.
- **traps**: red card per wrong choice, green tick stays on C.
  - L0 B 15: `90 ÷ 6`, "not every product has 6 orders". L1 A 14: "only all-different products". L2 D 18: "x x y counted twice". L3 `14 + 2 × 2 = 14 + 4 = 18` and `2 · 2 · 506` = one product. L4 E 90: "every order counted".
- **variant**: card "In how many ways can 2025 be written as a product of three positive integers? (Order doesn't matter; equal factors and 1s are allowed.)"
- **try2**: pause card, variant card visible.
- **variant-answer**: L0 `2025 = 3⁴ × 5²` with tokens 3 3 3 3 5 5. L1 `5 + 4 + 3 + 2 + 1 = 15`. L2 `3 + 2 + 1 = 6`, `15 × 6 = 90 ordered`. L3 grid of x, 3 rows × 2 columns: 1, 5 / 3, 15 / 9, 45, label `3 × 2 = 6`.
  L4 "all equal: 0". L5 `6 × 3 = 18 extra copies`. L6 `90 + 18 = 108`, `108 ÷ 6 = 18`, badge **18** and chime at the end (the badge says "18 ways", so it isn't read as the 18 extra).
- **recap**: L0 card "Sort by how many factors match: 6, 3 or 1 orders". L1 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 14: forgets the two products with equal factors · B 15: 90 ÷ 6 · D 18: 14 + 4, each two-equal product twice · E 90: ordered count.

## Thumb
Chip "AMC 10 Practice", hook **"Count Each Set Once"** ("Once" red). Figure: slots "□ × □ × □ = 2024" with the tokens 2, 2, 2, 11, 23 above them, unplaced. No 16, no 90, no choice row.

## As built
Scenes follow the plan above with these differences: `sol1-ordered` shows three way-cards (three 2s: 10 ways, 11: 3 ways, 23: 3 ways) with 11 and 23 stepping through the slots;
`sol1-equal` keeps the slots on screen (x x y, matching 2-tokens, greyed 11 / 23 bank) and lists 1·1·2024 and 2·2·506 top right; `sol2` has two bars (all different 6, two equal 3 + 3 ghosts);
try1 and asked also show the five choice chips; thumb hook "Count Each Set Once" (3 lines).
After the review: intro voice shortened (247 frames); all five choices are up from question L1; try1 has the choices left and the countdown right;
`sol1-equal` L0 shows x × x × x = 2024; `variant-answer` writes "x: up to two 3s, one 5"; the 18 badge waits for the second "eighteen" of L6.
