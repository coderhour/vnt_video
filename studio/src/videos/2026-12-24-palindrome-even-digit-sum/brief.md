# Build brief: 2026-12-24-palindrome-even-digit-sum
AMC 8-style · Level 4, `amc_practice_amc8_counting_template:c1-092`. Answer **4500** (choice D, index 3). Variant (nine-digit palindromes with an odd digit sum: **45000**).
Nearest video: `2026-12-21-palindromes-by-nine` (NEAR, only the topic).
Prompt (verbatim): "A palindrome reads the same forwards and backwards, like \(3405043\). How many seven-digit palindromes have an even digit sum?"
Choices A–E: 450, 900, 2250, 4500, 9000.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860. No bank figure, nothing measured, so no off-scale concern.
NEAR: new scenes; digit tiles in the style of `2026-12-21-palindromes-by-nine` (its Composition has tiles and trap cards). Letters a, b, c, d are lower-case italic so they never look like choice letters.

## Not on screen before
- `sol1-pairs`: letters a b c d, any pairing colors or arcs between matching tiles. `sol1-pairs` L6: "d even". `sol1-count` L6: 4500 as a result, check on D.
- `variant-answer` L1: the pairing of the nine tiles; L6: 45000. Variant and try2 cards: question only.

## Scenes
- **intro**: seven big tiles `3 4 0 5 0 4 3` from frame 0; a pointer runs right to left as the digits are read. No matching colors.
- **question**: L3 tiles shrink to the top; L4 question card; L5 choice row A–E, chips pulse in order.
- **asked**: L1 plus signs between the tiles; L2 row `3 + 4 + 0 + 5 + 0 + 4 + 3 = 19`; L3 red tag "19 is odd: doesn't count".
- **try1**: PauseCard, countdown 5, card and choices stay.
- **sol1-pairs**: L1 tiles `a b c d c b a`. L2 first four solid, last three ghost copies slide out of the first three. L3 tiles regroup as `a+a`, `b+b`, `c+c`, `d`, in three pair colors with d in purple. L4 each pair gets an "even" tag, then one bracket "pairs: even". L5 `even + even d = even`, `even + odd d = odd`. L6 rule card "digit sum even ⇔ d even".
- **sol1-count**: seven slots; L1 a: `9` (chips 1–9, 0 struck out); L2 b, c: `10`, `10`; L3 d: chips 0 2 4 6 8, `5`; L4 `9 × 10 × 10 = 900`; L5 `900 × 5 =`; L6 `4500`, D green, strong beat, chime at line end.
- **sol2**: L1 empty slots; L2 `9 × 10 × 10 × 10 = 9000`; L3 tiles `3 4 0 5 0 4 3` with only the middle tile lit; L4 five swap chips 0↔1, 2↔3, 4↔5, 6↔7, 8↔9; L5 the middle 5 turns to 4 (sum 19 → 18: odd → even); L6 a bar of 9000 splits into halves "even" and "odd", `9000 ÷ 2 = 4500`; L7 pill "when to use it".
- **traps**: L1 E, no parity check. L2 B, middle slot empty, `9 × 10 × 10 = 900`. L3 C, row `9 × 10 × 5 × 5 = 2250`; L4 `c + c` tagged "always even". L5 A, c slot missing, `9 × 10 × 5 = 450`; L6 a five-digit tile row beside a seven-digit one.
- **variant / try2**: nine blank tiles, "odd digit sum?". Countdown 5.
- **variant-answer**: L1 four colored pairs + one middle tile; L2 "middle: odd"; L3 chips 1 3 5 7 9; L4 `9 × 10 × 10 × 10 = 9000`; L5 `9000 × 5 =`; L6 `45000`, chime at line end.
- **recap**: L1 pairs card; L2 middle tile glows; L3 `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Traps, one line each
A 450 = 9·10·5, digit c forgotten (= five-digit palindromes with an even sum) · B 900 = 9·10·10, middle digit left out (bank note) · C 2250 = 9·10·5·5, c forced even too · E 9000 = every palindrome (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Add Them Up!"** (last word red). Figure: tiles `3 4 0 5 0 4 3` with plus signs and a big "= ?". No pair colors, no highlighted middle tile, no 19, no count.

## As built (differences from the plan above)
- Intro (line reworded in review, was 10.9 s): a violet pointer runs right to left under the tiles from "backwards" to "same", each tile glows as it passes; label "Read it right to left".
- question: tiles shrink from frame 0 (not L3); card and choice row are up from the first frame. Asked: question card and choices stay on top; plus signs between the tiles (L1), `3 + … = 19` row (L2), red tag (L3).
- sol1-pairs: ghost copies of c, b, a dip below the row into slots 5–7; regroup `a+a | b+b | c+c | d` with pair colors a green, b amber, c blue, d violet. Bracket "pairs: even", rows `even + even d = even` / `even + odd d = odd`, rule card "digit sum even exactly when d even" at L6 with an "even" tag on d.
- sol1-count: digit chips 0–9 (0 struck out) for a, 0–9 for b/c, 0 2 4 6 8 for d; counts 9 10 10 5 under the tiles; `9 × 10 × 10 = 900`, `900 × 5 = 4500` + badge + D green.
- sol2: slots, `9 × 10 × 10 × 10 = 9000`, five swap chips, `19 → 18` with odd/even tags, bar of 9000 split into even/odd halves, `9000 ÷ 2 = 4500`, "when to use it" card.
- traps: E 9000, B middle slot empty, C `9 × 10 × 5 × 5 = 2250` (chip "c even: 5 choices" struck at L4, `c + c` always even), A c slots empty, then a five-digit row beside the seven-digit row.
- variant-answer: nine tiles with four colored pairs and a violet middle tile, chips 1 3 5 7 9, `9 × 10 × 10 × 10 = 9000`, `9000 × 5 = 45000`. Recap: mirror arcs over a b c d c b a, middle tile glows.
