# Build brief: 2026-11-17-repeating-37

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-148` (difficulty 5). Answer **36, choice C**.
`narration.json` (52 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and the decimal / equation lines have caption overrides in `narration.json`
`captions` (they use `0.027027…`, `27/999`, `×`, `=`). If you reword a line that has a `captions` key, move the key with it.
Lines most likely to need TTS rewording: the "zero point a b c" lines (question L2, variant L1) and the digit-by-digit
blocks "zero two seven, two seven zero, and seven zero two" (traps L5). Keep the meaning; update the caption keys.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **trap-first** (the tempting 37). The bank has **no figure**: this is an algebra / number video, built from
KaTeX rows, a big "decimal strip" and number tiles.
Choices (letters fixed): A 12, B 27, C 36, D 37, E 999.

## Key idea in one picture
0.(abc) = N/999, where N is the 3-digit block (001 … 999). 999 = 27 × 37. Denominator exactly 37 ⇔ the whole 27 cancels and
the 37 stays ⇔ N = 27 × M with M = 1 … 36 (M = 37 gives 999/999 = 1). So 36.

## Colours (one meaning each, whole video, shapes AND KaTeX)
- the block N / digits a b c = primary green `#0cc281` (each repeat of the block in the strip a lighter tint of it).
- factor **27** = secondary violet `#7b61ff` everywhere; factor **37** = amber `#f59f0a` everywhere (also in the variant, where
  roles flip: 37 cancels, 27 stays; keep the same colours, the colours belong to the numbers).
- answer / found = success green `#21c45d`; traps, struck-out items, the 999/999 = 1 case = error red `#ef4343`.

## Visual pieces
- **Decimal strip D**: a big monospaced-looking row (Nunito, ≥ 72 px) `0. 1 2 3 | 1 2 3 | 1 2 3 | …` with each 3-digit block in a
  rounded green-tint box, so the repeat is visible. Generic version shows `0. a b c | a b c | a b c | …`. KaTeX form for rows:
  `0.\overline{abc}` (overline) and `0.\overline{123}`.
- **Fraction rows**: KaTeX `\dfrac`, ≥ 56 px, right panel x 960–1860 or centered; longest row must end before x ≈ 1880.
- **Strike-throughs must keep every row true**: when you strike a cancelled factor, strike it top AND bottom, and show the result
  (`\dfrac{27\cdot M}{27\cdot 37} = \dfrac{M}{37}`, `\dfrac{999}{999} = 1`, `\dfrac{37\cdot k}{37\cdot 27} = \dfrac{k}{27}`,
  `\dfrac{3}{27} = \dfrac{1}{9}`).
- **No live counter that passes a choice value.** Never animate a running count through 12, 27, 36 or 37 before the line that says
  it. Lists of multiples appear as the first few values + "…" + last value, never as a ticking counter.

## Scenes (numbers on screen per line; shown == said)

**intro** (chapter "The question"; one line, 15 words, ≤ 8 s). From frame 0: the generic strip `0. a b c | a b c | …` centered
(y ≈ 380), and a red chip `37?` that pops on "Thirty-seven" (y ≈ 600). On "whole number" one block of the strip wobbles
with a red `?` tag. Do not show 999 or `= 1` here (that's revealed in sol1 L7 and traps L2). Numbers on screen: 37 only.

**question** (no chapter). The full question card goes up at the START of this scene (during L1, the name line) so it is on screen by
~8 s: "Each repeating decimal  0.\overline{abc}  (digits a, b, c, not all zero) is written as a fraction in lowest terms.
For how many of them is the denominator 37?" (text ≥ 48 px, x 120–1800; KaTeX decimal ≥ 72 px). The intro strip shrinks above the card or hides.
- L2 Mark sweep on `0.\overline{abc}` then on "not all zero". L3 Mark on "lowest terms" and `37`.
- L4 choice row `(A) 12  (B) 27  (C) 36  (D) 37  (E) 999` (≥ 56 px), each chip lighting as it's read. Choice row stays until try1 ends.

**asked** (no chapter). Question card shrinks to the top; strip D centre stage.
- L1 strip D shows `0. 0 2 7 | 0 2 7 | 0 2 7 | …` (leading zero highlighted with a small green "allowed" tick). Numbers: 0, 2, 7.
- L2 goal card: "Count the decimals whose simplest fraction is  \dfrac{?}{37}". Number: 37.

**try1** pause card `<Countdown seconds={5}>` (hold 5), question card + choice row visible.

**sol1-fraction** (chapter "Solution 1: decimal to fraction"). Left: strips; right: KaTeX rows.
- L1 strip `0. 1 2 3 | 1 2 3 | 1 2 3 | …` appears (top, y ≈ 260), labelled `x`.
- L2 the first block `1 2 3` gets a green outline + label `N = 123`.
- L3 animate the decimal point jumping three places right (step digit by digit, 3 steps): second strip appears under it,
  labelled `1000x`. L4 that strip reads `1 2 3 . 1 2 3 | 1 2 3 | …`; the tails of both strips (everything after the point) glow
  together to show they are the same. Numbers: 1000 (L3), 123.123123… (L4).
- L5 subtraction: the two strips stacked with a minus sign, tails fade out (cancel), leaving the row `999x = 123`. Numbers: 999, 123.
- L6 row `x = \dfrac{123}{999}`, then generalise: `0.\overline{abc} = \dfrac{N}{999}`, with the chip `N = 1, 2, …, 999` and a small
  example `027 → N = 27` for "leading zeros allowed". Numbers: 999, 1, 999.

**sol1-factor** (no chapter). Keep `\dfrac{N}{999}` at the top-left as the anchor.
- L1 factor tree (left, x 200–800): `999` → `9 × 111`; also a row `9 × 111 = 999`. Numbers: 999, 9, 111.
- L2 `111` → `3 × 37` (37 in amber); then `9 × 3 = 27` (27 in violet); final row `999 = 27 × 37`. Numbers: 111, 3, 37, 9, 27.
- L3 row `\dfrac{N}{27 \times 37}` with "must cancel ALL" tag under the violet 27, "must stay" under the amber 37. Numbers: 37, 27.
- L4 red side row `\dfrac{?}{3 \times 37}` with the leftover `3` circled red and a "not just 37" tag. Numbers: 27, 3, 37.
- L5 tiles `27, 54, 81, …` (violet) appear one by one on the three numbers said, then `…`. Numbers: 27, 54, 81.
- L6 row `27 × 37 = 999`, and a computed chip `999 ÷ 27 = 37 multiples` (no counter). Tile row becomes `27, 54, 81, …, 972, 999`.
  Numbers: 27, 37, 999. (972 may sit in the tile row as a value; it is said in sol2, fine to show small.)
- L7 the `999` tile turns red; row `\dfrac{999}{999} = 1` with both 999s struck AND `= 1` shown; both 27 and 37 struck in a small
  `\dfrac{27\times37}{27\times37}` aside, or just the 999 row. Numbers: 999, 1, 37.
- L8 row `\dfrac{27 \times M}{27 \times 37} = \dfrac{M}{37}` (27s struck top and bottom), chip `M = 1, 2, …, 36` and "below 37".
  Say-check: L8 says "thirty-seven" only; the chip `M = 1 … 36` would show 36 before L9. So on L8 show `M < 37` (not 1 … 36).
- L9 `37 − 1 = 36` big, then the answer badge `36` + choice C chip lights success green, chime at the END of the line.

**sol2** (chapter "Solution 2: start from thirty-seven").
- L1 title tag "Work backwards". L2 a row of fraction tiles `\dfrac{1}{37}, \dfrac{2}{37}, …, \dfrac{36}{37}` (first two, "…", last).
  Numbers: 0, 1 (in "between 0 and 1" on a small number line 0 → 1 if you like), 37, 1/37, 36/37.
- L3 tag "37 is prime → none simplify" and `36 fractions`. Numbers: 37, 36.
- L4 reminder row `27 × 37 = 999` (violet / amber). Numbers: 27, 37, 999.
- L5 row `\dfrac{1}{37} = \dfrac{1 \times 27}{37 \times 27} = \dfrac{27}{999}`. Numbers: 1, 37, 27, 999.
- L6 strip `0. 0 2 7 | 0 2 7 | 0 2 7 | …` with the block boxed: `0, 2, 7`. Numbers: 0, 2, 7 (027).
- L7 row `\dfrac{36}{37} = \dfrac{36 \times 27}{37 \times 27} = \dfrac{972}{999}`. Numbers: 36, 37, 27, 972, 999.
- L8 the 972 boxed as a 3-digit block (`9 7 2` in 3 slots: "fits"), then `36` tag in success green ("Thirty-six again!").
  Numbers: 3 (digits), 36.
- L9 tip card: "Bottom number divides 999 → every such fraction is a repeating 3-digit decimal". Number: 999.

**traps** (chapter "Common traps"). One red trap card per choice, choice chip at left, working at right.
- L1 card D `37`: the tile row `27, 54, …, 972, 999` with `999` circled red. Numbers: 37, 999.
- L2 `0.\overline{999} = 1 = \dfrac{1}{1}`, amber 37 with a red "none" tag. Numbers: 0.999…, 1, 1/1, 37.
- L3 card B `27`: "multiples of 37" tag. Numbers: 27, 37.
- L4 tiles `37 × 1, …, 37 × 27` then chip `27 numbers`; then the amber 37 in `27 × 37` gets a red strike + "cancelled" tag.
  Numbers: 37, 1, 27.
- L5 card A `12`: three strips stacked: `0.\overline{027}`, `0.\overline{270}`, `0.\overline{702}`, with rotation arrows linking them.
  Numbers: 12, 027, 270, 702.
- L6 rows `270 = 27 × 10 → \dfrac{10}{37}` and `702 = 27 × 26 → \dfrac{26}{37}` (and `027 = 27 × 1 → \dfrac{1}{37}` already said
  in sol2, show it faint). Numbers: 270, 27, 10, 702, 26.
- L7 grid of 36 small block tiles grouped in 12 colour groups of 3 (show groups appearing, NOT a running count), then `36 ÷ 3 = 12`.
  Numbers: 36, 3, 12.
- L8 card E `999`: chip `N = 1, …, 999` = "every block"; red "most aren't /37". Numbers: 999, 1.

**variant** (chapter "Your turn: denominator twenty-seven"). Card: "Same decimals  0.\overline{abc}. For how many is the
denominator 27?" (≥ 56 px). Numbers: 27. No answer choices (open answer).

**try2** pause card `<Countdown seconds={5}>` (hold 5), variant card visible.

**variant-answer** (chapter "Denominator twenty-seven: the answer").
- L1 row `\dfrac{N}{27 \times 37}` with tags flipped: "must cancel" under amber 37, "must stay ALL" under violet 27. Numbers: 37, 27.
- L2 row `\dfrac{37 \times k}{37 \times 27} = \dfrac{k}{27}` (37s struck). Numbers: 37, 27.
- L3 chip `k = 1, 2, …, 26`; a red aside `k = 27 → \dfrac{999}{999} = 1`. Numbers: 1, 26, 27, 999, 1.
- L4 row `\dfrac{3}{27} = \dfrac{1}{9}` (red). Numbers: 3, 27, 1, 9.
- L5 the 26 k-tiles in a row (or 3-wide grid, 9 rows), multiples of 3 tinted red: `3, 6, …, 24`, then chip `8`.
  Numbers: 3, 26, 3, 6, 24, 8. No running count.
- L6 `26 − 8 = 18`, answer badge `18` success green, chime at the end of the line. Numbers: 26, 8, 18.

**recap** (chapter "Recap").
- L1 rule card: `0.\overline{abc} = \dfrac{abc}{999}`. Number: 999.
- L2 `999 = 27 × 37`, then two mini rows: `\dfrac{\;\cdot\;}{37}`: "cancel all 27, no 37" and `\dfrac{\;\cdot\;}{27}`: "cancel all 37, no 3".
  Numbers: 999, 27, 37.
- L3 red-outlined `0.\overline{999} = 1`. Numbers: 0.999…, 1.
- L4 `<SignOff start={at('recap', 3, 0.1)} text="Try two-digit blocks next!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook (96 px, red) **"Think it's 37?"**; figure: the big strip `0. a b c | a b c | a b c | …` with the green
block boxes, and under it `= \dfrac{?}{37}` (amber 37). Never show 36, 18, `27 × 37`, `999` or `0.999… = 1`.

## meta.json text (step 7)
- **title** (62 chars): `AMC 8 Practice: Repeating Decimals to Fractions — Why Not 37?`
- **description** line 1: `AMC 8 practice problem on repeating decimals: turn 0.abcabc… into a fraction over 999, factor 999 and count the numerators that cancel just right. (Level 5 of 5)`
  Then:
  `How many repeating decimals 0.abcabc… simplify to a fraction with denominator 37? Vantee shows the 1000x trick, a fast work-backwards check, every trap behind the wrong choices, and a your-turn variant.`
  `Pause at the countdown and try it first!`
  (then the chapter lines from tts.py)
- **pinned_comment**: `Each repeating decimal 0.abcabc… (digits a, b, c, not all zero) is written as a fraction in lowest terms. For how many of them is the denominator 37? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_arithmetic_template:c1-148`
