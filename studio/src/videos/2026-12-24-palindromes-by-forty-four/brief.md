# Build brief: 2026-12-24-palindromes-by-forty-four
AMC 8-style · Level 4, `amc_practice_amc8_number_theory_template:c1-078`. Answer **20** (choice B, index 1). Variant (six-digit palindromes divisible by 44: **200**).
Nearest video: `2026-11-18-palindromes-by-11` (NEAR, only the topic).
Prompt (verbatim): "A palindrome reads the same forward and backward, like \(4774\). How many four-digit palindromes are divisible by \(44\)?"
Choices A–E: 10, 20, 25, 40, 45.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860. No bank figure, nothing measured, so no off-scale concern.
NEAR: new scenes; digit tiles in the style of `2026-12-21-palindromes-by-nine` (its Composition has tiles and trap cards). Letters a, b, c, d are lower-case italic so they never look like choice letters.

## Not on screen before
- `sol1-eleven` L1: the split 4 × 11; L6: "11 always divides". `sol1-four` L9: 20 as a result, check on B.
- `variant-answer` L6: 200. Variant and try2 cards: question only.
- 4774 is only an example of a palindrome: 44 does NOT divide it (4774 = 44 × 108.5). Never put a check beside it.

## Scenes
- **intro**: big tiles `4 4`; behind them faint four-digit tile rows with "?".
- **question**: L3 tiles `4 7 7 4`; L4 question card; L5 choice row A–E, chips pulse in order.
- **asked**: L1 "÷ 44, nothing left over"; L2 a `0` tile bounces off the first slot.
- **try1**: PauseCard, countdown 5.
- **sol1-eleven**: L1 `44 = 4 × 11`, "no shared factor". L2 two gates "÷ 4" and "÷ 11". L3 signs `+ − + −` drop over four slots. L4 "0, 11, 22, … → 11 divides it". L5 `a − b + b − a = 0`, equal terms cancel in pairs. L6 the "÷ 11" gate turns green and opens; "÷ 4" stays.
- **sol1-four**: L1 tiles `a b | b a`, last two lit. L2 four columns headed a = 2, 4, 6, 8. L3 column 2: 12 32 52 72 92. L4 a grey `22` appears beside it, "2 left over", then fades. L5 column 4: 04 24 44 64 84. L6 column 6: 16 36 56 76 96. L7 column 8: 08 28 48 68 88. L8 `4 × 5 =`. L9 `20`, B green, strong beat, chime at line end.
- **sol2**: L1 ending `12` mirrors into `2112`. L2 a 5 × 5 grid of endings 04 … 96, `96 = 4 × 24`. L3 `00` joins, "25 endings". L4 00, 20, 40, 60, 80 struck red. L5 `25 − 5 = 20`. L6 pill "when to use it".
- **traps**: L1 C, the five struck endings come back. L2 D `4 × 10 = 40`. L3 `2222`: even, but 22 is not a multiple of 4. L4 E `90 ÷ 2 = 45` beside the found 20. L5 A, only the columns for 4 and 8 lit; 12 32 52 72 92 and 16 36 56 76 96 missing.
- **variant / try2**: six blank mirrored tiles with "÷ 44 ?". Countdown 5.
- **variant-answer**: L1 `a − b + c − c + b − a = 0`. L2 "÷ 11" gate opens. L3 last two tiles lit, "20 endings". L4 the c tiles spin 0–9 together, "10 choices". L5 `20 × 10 =`. L6 `200`, chime at line end.
- **recap**: L1 `44 = 4 × 11`; L2 "even number of digits → ÷ 11"; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you soon!" />`.

## Traps, one line each (the bank has no choice notes)
A 10 = only endings with an even tens digit (a = 4 or 8) · C 25 = the five endings in 0 kept · D 40 = even palindromes, 4·10 · E 45 = half of all 90.

## Thumb
Chip "AMC 8 Practice", hook **"Mirror, Mirror… ÷?"** (last word red). Figure: tiles `? ? ? ?` with a mirror line in the middle and a big "÷ 44" badge. No 4 × 11, no count.

## As built (Composition.tsx)
- `asked` and both pause cards show the question card, the choices (not on `try2`/`variant`: question only) and the `a b b a` tiles; `Strip` takes 2, 4 or 6 tiles.
- sol1-eleven: `44 = 4 × 11` stays on top, gates "÷ 4" / "÷ 11" on the right (÷ 11 turns green on L6); signs + − + − drop over the tiles on L3 and stay; L4/L5 rows sit at y 650–755.
- sol1-four / traps L5 share one `Cols` component (four columns of endings; traps dims the a = 2 and 6 columns and marks them "missed"); sol1-four also puts a "5" beside each finished column.
- sol2: grid 5 × 5 of endings 04…96 + 00 at left, results on the right; 00, 20, 40, 60, 80 struck red on L4.
- traps: choice row on top strikes C, D, E, A as each is explained; card D stays on top while 2222 comes in as four tiles below it on L3.
- variant-answer: c tiles spin 0–9 together on L4 (ends on 9, back to c on L5); gates ÷ 11 / ÷ 4 right; 200 badge + chime at the end of L6.
- Thumb: four "?" tiles, mirror line, "÷ 44" badge, hook "Mirror, Mirror… ÷ ?".
