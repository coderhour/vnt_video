# Build brief: 2026-12-24-roots-of-65-and-63
Question `amc_practice_amc8_arithmetic_template:c1-676`. Answer **0.125** (choice B, index 1). Variant answer **0.3**.
Prompt: "Which of these is closest to \(\sqrt{65} - \sqrt{63}\)?" Choices: 0.0625, 0.125, 0.25, 0.5, 1.414.
Parent: `2026-11-29-root-past-a-million` (NEAR: a root minus a whole number; its grow-a-square figure is the model for sol2). Script is new.

## Global
Line numbers are 1-based within a scene (`sol1-x L2`). `caption_digits` is on, with `captions` overrides. Math at 48 px or more.
Right answers green #21c45d, traps red #ef4343, main accent #0cc281, second accent #7b61ff. Full question + A-E chips on screen by about 8 s;
each chip pulses as it is read. try1 / try2: PauseCard + 5 s countdown (hold 5) with the question still visible; try2 has no choices.
Recap last line: SignOff card. The chosen chip turns green only on the reveal line.

## Figure (off-scale on purpose)
Big square side 560 px, small square side 470 px, sharing the top left corner; the L border is therefore far too fat (it would read as about 1.3).
Small caption "not to scale". Before the pause: never write 2, 16, 8 or a length next to the border. Colours: big outline violet, small fill pale green, border amber.

## Scenes
- intro: `√65` and `√63` as two big tiles with a "?" double arrow between them. No sizes.
- question: card `√65 − √63` "closest to?", chips.
- asked: L1 two separate squares, areas 65 and 63 written inside. L2 sides labelled √65, √63; "?" at the side difference.
- sol1-nest: L1 small square slides into the top left corner of the big one. L2 border lights up, `65 − 63 = 2`. L3 width marks at several places, all labelled "gap".
- sol1-straight: L1 cut the L into a strip along the full big side (√65 long) and one along the small side (√63 long). L2 strips slide end to end: one thin
  rectangle, "area 2". L3 length brace `√65 + √63`, width "gap".
- sol1-estimate: L1 number line 7.9 to 8.1 with 8 = √64 in the middle. L2 √65 just right, √63 just left, `√65 + √63 ≈ 16`.
  L3 `16 × gap ≈ 2`, `gap ≈ 2/16` (do not show 1/8 or 0.125 yet). L4 `0.125`, chip B green.
- sol1-check: L1 `7.9² = 62.41 < 63`, `8.1² = 65.61 > 65`. L2 band of one tenth each side of 8.
- sol2: L1 square with side 8, area 64. L2 grows to area 65, "+1". L3 the +1 as two strips of length 8, `1/16`. L4 shrink to 63, `1/16`.
  L5 `1/16 + 1/16 = 1/8 = 0.125`. L6 pill "a perfect square in the middle". Use ≈ for the 1/16 steps.
- traps: A (L1-2) `1/16 = 0.0625`, half of the gap bar filled. C (L3-4) `2/8 = 0.25`, second strip missing. E (L5-7) `√(65−63) = √2 ≈ 1.414`,
  then `√(25−9) = √16 = 4` against `5 − 3 = 2`. D (L8-9) `7.9 + 0.5 = 8.4`, `8.4² = 70.56 > 65`.
- variant: card `√103 − √97 ≈ ?` "to one decimal place".
- variant-answer: L1 border `103 − 97 = 6`. L2 thin rectangle, length about 20. L3 `6/20` only. L4 `0.3`.
- recap: L1 `√a − √b = (a − b) / (√a + √b)` with the strip picture. L2 sign-off.

## Not on screen early
0.125 as a result or 1/8 before sol1-estimate L4 (chips only); 0.3 before variant-answer L4.

## Traps
A 1 on top instead of 2 (bank). C one root on the bottom (bank). E root of the difference (bank). D no natural slip: shown to be too big.

## Thumb
Chip "AMC 8 Practice". Hook: "How Big a **Gap?**". Figure: `√65 − √63` over two separate squares. No strips, no 64, no answer.
