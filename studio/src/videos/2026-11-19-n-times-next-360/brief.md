# Builder brief: 2026-11-19-n-times-next-360

Question `amc_practice_amc8_number_theory_template:c1-150` (no bank figure). Answer **D = 80** (80 × 81 = 6480 = 360 × 18).
Variant (280 instead of 360) answer **55**. `narration.json` + `verify.py` are the contract. Don't change maths or meaning;
list any reworded line. Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: trap-first
(135 really works but isn't the smallest). `caption_digits: true` is set (captions show digits, voice reads words).

Choices (letters fixed): A `44`, B `63`, C `72`, D `80`, E `135`.
Prompt on screen: "What is the smallest positive whole number \(n\) such that \(n \times (n + 1)\) is divisible by \(360\)?"
Spoken "n times n plus one" = `n \times (n + 1)` on screen, always with the brackets.

## Global rules
- **Never show 80 as a result, a "✓" on 80, or "D" highlighted before `sol1-cases` L8.** (80 appears as a plain number
  "Next, 80" on L4 with its ✓ pair 80 | 81: that's fine, it is the line that finds it; but no "smallest" badge until L8.)
  Never show 55 before `variant-answer` L1. No answer chip on the variant before L5.
- Before the pause (intro, question, asked, try1): show NO factorization of 360, no pieces 8 / 9 / 5, no case lists.
  The only numbers on screen: 135, 136, 360 (intro), the prompt and the five choices.
- No figures to draw to scale (no geometry), so no off-scale concern.
- **Central objects (reuse everywhere):**
  1. **Two neighbor boxes**: two big rounded cards side by side labelled `n` and `n + 1` (later filled with real numbers,
     e.g. `80` | `81`), joined by a small "next door" bracket / "1 apart" tag.
  2. **Piece chips**: `8` (blue chip, with three tiny `2` dots inside or under it), `9` (orange chip, two tiny `3` dots),
     `5` (primary green `#0cc281` chip). Chips drop INTO a neighbor box when assigned. Glued pieces = two chips fused into
     one pill showing the product (`8·9` → `72`; use `8 × 9 = 72` in KaTeX).
  3. **"twos" dots**: purple `#7b61ff` small dots under an even number = how many 2s it has (10 → 1, 36 → 2, 44 → 2,
     46 → 1, 54 → 1, 80 → 4, 64 → 6 not needed). Purple = twos everywhere.
- Trap red `#ef4343` for trap cards, ✗ and strikes; success `#21c45d` for ✓. Text `#333`. Stage above y ≈ 860.
  KaTeX ≥ 48 px, rows end before x ≈ 1880, `\times` never `·`.
- No jargon on screen: no "mod", no "gcd", no "coprime", no "prime factorization", no "!". Use "pieces", "neighbors",
  "share no factor bigger than 1".
- Shown == said: the numbers listed per line below must be on screen during that line. Strike-throughs strike the whole row.

## intro (1 line, chapter "The question")
- L0 (frame 0): big row `135 \times 136` with a green ✓ "divisible by 360", then a red stamp "WRONG ANSWER?" / "?" over 135.
  Shown: 135, 136, 360. (Don't show 18360 or 51.)

## question (2 lines) — full prompt + choices on screen by ~8 s; poster frame ≈ end of L1
- L0: prompt card appears in full at the START of L0 (top); intro row shrinks away. Mark-sweep "smallest" and
  "\(n \times (n+1)\)" and "360". Shown: 360.
- L1: choices row A–E: 44, 63, 72, 80, 135, each chip popping as it is said.

## asked (3 lines)
- L0: name line ("Hi, I'm Vantee."). Keep the prompt + choices visible (smaller).
- L1: the two neighbor boxes `n` | `n + 1` with "next door" tag; under them `n \times (n+1) \div 360` = "whole number" ✓.
  Shown: 360.
- L2: a few faint example boxes would leak values; instead a "SMALLEST n" goal tag with an arrow pointing at `n`. No numbers.

## try1 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-pieces — chapter "Solution 1: glue the pieces" (7 lines)
- L0: big `360` card. Shown: 360.
- L1: `360 = 8 \times 9 \times 5`; the three piece chips split off from 360. Shown: 360, 8, 9, 5.
- L2: under each chip: `8 = 2 \times 2 \times 2` (3 purple dots), `9 = 3 \times 3`, `5 = 5`. Shown: 8, 2, 9, 3, 5.
- L3: neighbor boxes `n` | `n + 1`; rule card "Neighbors share no factor bigger than 1". Shown: 1.
- L4: number line 0…12 with multiples of 3 (3, 6, 9, 12) as dots and "3 apart" brackets; a neighbor pair (e.g. 6 | 7)
  with a "1 apart" bracket. Shown: 3 (the multiples), 1.
- L5: boxes become "odd" | "even" (label both orders, e.g. a small flip); the `8` chip with its 3 purple dots drops whole
  into the even box; a ghost attempt to split 2·2 | 2 gets a red ✗ (odd box can't take a 2). Shown: 8, 3 (dots).
- L6: `9` chip drops whole into one box (two 3-dots together), `5` chip into one box. Shown: 9, 5.

## sol1-cases (10 lines) — four case cards in a 2×2 grid (or 4 rows), filled in order
Card layout: header = the glue (`8 \times 9 = 72` etc.), body = the multiples tried with their two neighbors, ✗ or ✓.
- L0: text "3 pieces, 2 numbers → 2 pieces share a number". Two chips fuse. Shown: 3, 2.
- L1: Card 1 header `8 \times 9 = 72`; row `71 \;|\; 72 \;|\; 73`, 71 and 73 get ✗ "not a multiple of 5". Shown: 8, 9, 72, 71, 73, 5.
- L2: row `143 | 144 | 145` (144 = 2 × 72 small grey note); 145 ✓ "ends in 5"; card result chip "n = 144". Shown: 144, 145, 5.
  (143 may be shown faint, it isn't said; better: show only `144 | 145`.)
- L3: Card 2 header `8 \times 5 = 40`; row `39 | 40 | 41`, ✗ "not a multiple of 9". Shown: 8, 5, 40, 39, 41, 9.
- L4: row `80 | 81`, `81 = 9 \times 9` ✓; card result chip "n = 80" (neutral colour, no "smallest" yet). Shown: 80, 81, 9.
- L5: Card 3 header `9 \times 5 = 45`; row `44 | 45 | 46`, ✗ "not a multiple of 8". Shown: 9, 5, 45, 44, 46, 8.
- L6: row `89 | 90 | 91` ✗, then row `135 | 136`, `136 = 8 \times 17` ✓; result chip "n = 135". Shown: 90, 89, 91, 135, 136, 8, 17.
- L7: Card 4 header `8 \times 9 \times 5 = 360`; row `359 | 360`; result chip "n = 359". Shown: 360, 359.
- L8: the four result chips line up: 144, 80, 135, 359; 80 lifts out with the strong motion beat (answer reveal) and
  choice D lights green; soft chime at END of line. Shown: 144, 80, 135, 359, D.
- L9: check row `80 \times 81 = 6480 = 360 \times 18`. Shown: 80, 81, 6480, 360, 18.

## sol2 — chapter "Solution 2: walk the nines" (7 lines)
- L0: title tag "walk the nines"; reminder chip "every good pair holds a multiple of 9". Shown: 9.
- L1: a row of tiles 9, 18, 27, 36, 45, 54, 63, 72, 81 appearing left to right (on "and so on" the middle ones appear quickly).
  Shown: 9, 18, 27, 81 (all nine tiles are fine on screen; 9 and 81 are said, the rest are "and so on").
- L2: "also needs a multiple of 5" chip; 18, 27, 63, 72 fade out (grey, small ✗), their neighbors 17/19, 26/28, 62/64, 71/73
  need not be drawn. Shown: 5, 0 (the "ends in 0 or 5" note).
- L3: remaining tiles 9, 36, 45, 54, 81 each grow into their pair(s): `9|10`, `35|36`, `44|45` and `45|46`, `54|55`, `80|81`.
  Shown: 9, 36, 45, 54, 81 (+ the pair partners).
- L4: chip "need 8 = three 2s"; purple dots under 10 (1), 46 (1), 54 (1), and those pairs get ✗. Shown: 8, 10, 46, 54, 1.
- L5: dots under 36 (2) and 44 (2) → ✗; then `80 = 16 \times 5` with 4 purple dots → `80 | 81` ✓ green. Shown: 36, 44, 2, 80, 16, 5, 4.
- L6: "When to pick it" card: "one big piece (9) → few multiples → short list". Shown: 9.

## traps — chapter "Common traps" (7 lines). One red-bordered card per choice, previous cards shrink to a row.
- L0: Card E: `135 \times 136` with ✓ "multiple of 360" (it's a TRUE statement, so a green ✓ on divisibility, red tag
  "not the smallest"). Shown: 135, 136, 360.
- L1: on card E: glue chip `9 \times 5 = 45` and "80 < 135". Shown: 9, 5, 80.
- L2: Card C: `72 = 8 \times 9`; pair `72 | 73`, no 5-chip anywhere → red ✗ "no 5". Shown: 72, 8, 9, 73, 5.
- L3: Card B: pair `63 | 64`; 8-chip drops on 64, 9-chip on 63, 5-chip bounces off → ✗. Shown: 63, 64, 8, 9, 5.
- L4: Card A: glue `9 \times 5 = 45`, arrow to neighbor 44. Shown: 44, 9, 5, 45.
- L5: `44 = 4 \times 11` with 2 purple dots vs "8 needs 3" → ✗. Shown: 44, 4, 11, 8, 3 (and 2 as dots / "2 twos").
- L6: habit card: "Check EVERY way to share the pieces before you call one the smallest."

## variant — chapter "Your turn: two hundred eighty" (1 line)
- L0: prompt card: "Smallest \(n\) with \(n \times (n+1)\) divisible by \(280\)?" Shown: 280. Nothing else (no 8 × 5 × 7 yet).

## try2 (pause, hold 5): PauseCard `<Countdown seconds={5}>` with the variant prompt.

## variant-answer (6 lines) — same case-card style as sol1-cases, three cards + a small fourth
- L0: `280 = 8 \times 5 \times 7`. Shown: 280, 8, 5, 7.
- L1: Card `8 \times 7 = 56`: row `55 | 56`, 55 ✓ "multiple of 5". Shown: 8, 7, 56, 55, 5. (No "answer" chip yet.)
- L2: Card `5 \times 7 = 35`: row `34 | 35 | 36` ✗ "not multiples of 8". Shown: 5, 7, 35, 34, 36, 8.
- L3: Card `8 \times 5 = 40`: row `39 | 40 | 41` ✗ "not multiples of 7". Shown: 8, 5, 40, 39, 41, 7.
- L4: next tries `70`, `80` and the all-three card `280` slide in, each with "> 56" tag, greyed. Shown: 70, 80, 280, 56.
- L5: answer chip **55** (strong beat, chime at END of line); row `55 \times 56 = 3080 = 280 \times 11` — show 3080 small or
  omit it (it isn't said); must show 55, 56, 280, 11.

## recap — chapter "Recap" (4 lines)
- L0: `360 = 8 \times 9 \times 5` with the three chips. Shown: 8, 9, 5.
- L1: neighbor boxes with each chip sitting whole in one box. Shown: 1 ("no factor bigger than 1").
- L2: the four sol1 case cards as small thumbnails, 80 circled. (80 may show; it was revealed.)
- L3: sign-off: `<SignOff start={at("recap", 3, 0.1)} text="Glue some pieces!" />` (vary from "Keep exploring!").

## Thumb (`Thumb` export, ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px, 135 in red): **"135 Works. Still Wrong?"**
- Figure: the two neighbor boxes `n` | `n + 1` with a big `× … ÷ 360` under them and a red "?" in the `n` box.
  No 8 / 9 / 5 pieces, no 80, no choice row.

## meta.json (videos/2026-11-19-n-times-next-360/meta.json)
- `"title"`: `135 Works. So Why Is It Wrong? | AMC 8 Number Theory` (52 chars)
- `"description"` (then tts.py chapter lines appended after a blank line, as usual):
```
135 × 136 is a multiple of 360, yet 135 is not the answer. What is the smallest n with n × (n + 1) divisible by 360?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on divisibility of two consecutive numbers, solved by splitting 360 into pieces and checking every way to share them between neighbors, and by walking the multiples of 9. (Level 5 of 5)
Watch out for an answer that works but isn't the smallest, and for a missing factor.
Then try the same question with 280 on your own.
```
- `"pinned_comment"`: `What is the smallest positive whole number n such that n × (n + 1) is divisible by 360? Comment your answer before you watch the solution!`
- `"created": "2026-11-19"`, `"question_id": "amc_practice_amc8_number_theory_template:c1-150"`, `"posts": []`, no `status`.
