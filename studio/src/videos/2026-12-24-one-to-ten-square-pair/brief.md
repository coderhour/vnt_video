# Build brief: 2026-12-24-one-to-ten-square-pair

AMC 8-style, `amc_practice_amc8_mock_test_template:c2-936` (Level 4). Answer **4/45** (choice C, index 2).
Variant (same question, 1 to 12) answer **5/66**. TWIN of `2026-12-21-two-picks-square` (that one: 1 to 20, 11/190; variant 1 to 15).
Its scenes carry over with a 2 × 5 tile board (1 to 10) in place of the 4 × 5 one. Line numbers are 1-based within a scene.

Prompt (verbatim on the card): "Two different whole numbers are picked at random from \(1\) to \(10\). What is the probability that their product is a perfect square?"
Choices: A \(\frac{2}{45}\), B \(\frac{1}{15}\), C \(\frac{4}{45}\), D \(\frac{1}{9}\), E \(\frac{2}{15}\) (draw with `\dfrac`).

## Rules
- No lengths, no scale issue. Ten equal tiles.
- Before the pause: no leftover colors, no groups, no good pair marked (not even 2 and 8, the parent's example: here it is trap B's missing pair).
- 45 as a total not before sol1-total L2; "4 good pairs" not before sol1-count L3; chip C green only on sol1-answer L2.
- Variant: 66, 5 good pairs, 5/66 only in variant-answer.
- Shown == said. Math at least 48 px. One equation per row. Traps red #ef4343, correct green #21c45d.
- Leftover colors as in the parent: 1 = green #0cc281, 2 = purple #7b61ff, 3 = amber #f5a524 (variant only); loners grey.

## Scenes
- intro: board of ten tiles, big; tiles 6 and 7 light up with × between, box "= ?" and tag "perfect square?". Don't show 42.
- question: parent's question scene; card and choice row in by L2; chips A-C pulse on L4, D-E on L5.
- asked: L1 `25 = 5 × 5`. L2 tiles 3 and 5 glow, `{3, 5} = {5, 3}: one pair`, "no number twice". No product shown.
- try1: PauseCard + 5 s countdown.
- sol1-total: L1 `10 × 9 = 90`. L2 `90 ÷ 2 = 45 pairs`.
- sol1-leftover: the parent's leftover machine. L2 `8 = 4 × 2` → 2. L3 `9 = 9 × 1` → 1, then 6 passes through unchanged → 6.
- sol1-rule: the parent's scene unchanged.
- sol1-groups: tiles fly to groups. L1 green 1, 4, 9, then purple 2, 8 as spoken. L2 grey shelf 3, 5, 6, 7, 10.
- sol1-count: L1-L2 three arcs in the green group, one per spoken pair, counter 3. L3 one purple arc, `3 + 1 = 4`.
- sol1-answer: parent's scene with 4/45. Chime at the end of L2. The one strong beat.
- sol2: a row of square chips. L1 `9 × 10 = 90`. L2 `4 = 1 × 4`, `9 = 1 × 9`. L3 `16 = 2 × 8`, `36 = 4 × 9`.
  L4 the other squares 1, 25, 49, 64, 81 small and faded, `8 × 8 = 64` with ✗ "same number". L5 counter 4 ✓.
- traps: L1-L2 card A, then `4 × 9 = 36`. L3-L4 card B `1/15 = 3/45`, then `2 × 8 = 16`. L5 card D `1/9 = 5/45` "+1". L6 card E
  `2/15 = 6/45` "+2". L7 `3 × 3` with ✗ "same number twice".
- variant / try2: board 1 to 12 (2 × 6), question only, no choices, no colors.
- variant-answer: L1 `12 × 11 ÷ 2 = 66`, green group. L2 purple 2, 8; amber 3, 12 with `12 = 4 × 3`. L3 loners 5, 6, 7, 10, 11 grey, then `3 + 1 + 1 = 5`. L4 big 5/66.
- recap: L1 "same leftover ⇔ square product". L2 calendar page icon with blank month and day, then SignOff "See you at the next puzzle!".

## Traps (one line each)
A 2/45 = only pairs with a 1 (bank). B 1/15 = 3/45, {2, 8} left out (bank). D 1/9 = 5/45, one pair too many (bank, no natural slip).
E 2/15 = 6/45, two pairs too many (bank, no natural slip).

## Thumb
Hook "Lucky Multiply?" (last word red). Figure: tiles 6 and 7, × between, an empty square outline with "?" after "=".
Never 1, 2, 4, 8 or 9 as the picked tiles (good pairs), no leftover colors, no fraction.

## As built
Composition copied from `2026-12-21-two-picks-square` (the twin). Differences from the plan above: `asked` and `try1` also show the question card, the choices and the board; sol2 has no per-row counters, only "4 pairs ✓" on L5;
traps are four cards (A+B side by side, then D and E replace them) and a closing `3 × 3` card (L7); the variant board is 2 × 6 (`c: 6`); sol1-count shows a triangle for 1, 4, 9 and one link for 2, 8;
recap: the SignOff starts on "see" so the calendar icon (blank month and day) is visible first. Thumb: board 1 to 10 with 6 and 7 lit, then `6 × 7 = [?]` (dashed empty square), hook "Lucky Multiply?".
After review: `5 × 5` stays into asked L2; the leftover header stays all of sol1-leftover; sol1-rule gives the reason first, "equal leftovers" on "they're"; `8 × 8 = 64` stays to the end of sol2;
trap cards D and E stay until "itself" in L7; the variant starts from tiles 1 to 10, and 11, 12 and the question card come with "twelve".
