# Build brief: 2026-12-28-zeros-ones-below-729

Question `amc_practice_amc10_number_theory_template:c1-840` (AMC 10, level 4, no bank figure). Answer **C = 19** (correct_index 2). Variant answer **5**.
Prompt (verbatim): "How many positive integers less than \(729\) use only the digits \(0\) and \(1\) in base \(3\) and are divisible by \(4\)?"
Choices: A \(9\), B \(15\), C \(19\), D \(20\), E \(21\).
Parent: `2026-12-25-zeros-ones-base-three` (reuse its `tiles.tsx` / `parts.tsx` as copies; never edit the parent).
`narration.json` (`caption_digits: true` + `captions` overrides; if a line is reworded, change its key too) and `verify.py` are the contract. Lines are 0-indexed.
1920x1080, stage above y 860, maths >= 48 px, rows end before x 1880, badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>`, chime at the END of each reveal line.
App only: `"mp4": "pending"`, no render. Replace the `CHAPTERS` line in meta.json with the list from `tts.py`.

## What differs from the parent
- SIX places, not seven: 243, 81, 27, 9, 3, 1. There is no 729 tile (729 is the bound). Signs left to right are now **− + − + − +**, 3 plus and 3 minus.
- Scores run −3 to 3, so ONLY score 0 works. The parent's "score 4", 820 and 7-painted cases do not exist here.
- Counts: 9 + 9 + 1 = 19 (parent 12 + 18 + 4 + 1). Paint: 6 × 5 × 4 ÷ 6 = 20 trios, minus the number 0.
- Scene `sol1-four` is replaced by `sol1-all`. All trap stories are new except "counts the number zero". No "even numbers" trap, no "1 + 9 = 10" line in traps.
- Variant is base 9, four places, below 6561, divisible by 10 (parent: base 4, divisible by 5).
- Must not appear anywhere: 2187, 3^7, 820, 35, 36 as a total, 34, 32, 128, 1024. (36 = 9 + 27 as a grid cell is fine.)

## Shared figure: the six places
- Six tiles 160 x 160, pitch 200, centres x = 460, 660, 860, 1060, 1260, 1460, centre y 400. Place values left to right **243, 81, 27, 9, 3, 1** (label above, 48 px). Digit >= 80 px: 0 (off, grey) or 1 (on, dark ink, thick border).
- Sign badges under the tiles (y 530): **− + − + − +**. Plus = `#0cc281`, minus = `#7b61ff`; the glyph is always drawn. The rightmost place (1) is always +.
- "Painted" (Solution 2 only) = whole tile amber plus a small brush mark. Paint is separate from the digit: painted never means "on".
- Base-3 numbers always carry the subscript 3.

## Scenes
- **intro** (0–1): from frame 0 six tiles, tag "base 3", no signs. L0: a "2" tile gets the red ban ring and drops away; tiles flip among 0 and 1 in whole steps, no value read-out. L1: "exactly 1/4 divisible by 4?" with three neutral pills "fewer", "exactly", "more".
- **question** (0–2): full question card and choices A–E at once. L0 highlights "less than 729"; L1 "only the digits 0 and 1 in base 3", then "divisible by 4". L2 = shared name line.
- **asked** (0–3): L0 "729 = 3^6 = 1000000₃" (a 1 and six 0s), then the six tiles. L1 place values appear from the right, "×3" arrows pointing LEFT; then "0 = off, 1 = on". L2 tiles 27 and 1 switch on, tag "001001₃ = 1001₃". L3 "1 + 27 = 28 = 4 × 7" ✓.
- **try1**: pause card with question and choices visible.
- **signs** (0–4): one row per place, dots in groups of four, extra dot green, missing dot a violet dashed ring. L0 "1 = 0 + 1". L1 "3 = 4 − 1", "9 = 8 + 1". L2 three copies of "group + 1 extra": 3 extra dots + 1 dashed gap = "one short". L3 three copies of "one short": three gaps; a group of four with three gaps is 1 dot, "one extra".
  L4 "27 = 28 − 1", "81 = 80 + 1", "243 = 244 − 1" in small rows, then the six tiles, badges landing right to left; "3 plus places", "3 minus places".
- **score** (0–4): L0 tiles with badges, legend "1 in a + place: +1", "1 in a − place: −1", "0: nothing". L1 "1 + 27 = (0 + 1) + (28 − 1) = 28 + (1 − 1)"; 28 greys out as "multiple of 4", "(1 − 1)" tagged "score". L2 rule card "number is a multiple of 4 ⇔ score is a multiple of 4". L3 tiles 27 and 1 on, "+1 − 1 = 0" ✓. L4 number line −3 … 3; ring only 0, the others fade.
- **sol1-zero** (0–4): signs stay on the tiles. L0 "score 0: same number of + and −". L1 greyed row "0 of each = the number 0, not positive".
  L2 3 x 3 grid, columns 3, 27, 243, rows 1, 9, 81, cells 4, 28, 244 / 12, 36, 252 / 84, 108, 324; "3 × 3 = 9".
  L3 plus tiles: one switches off at a time, giving {1,9} {1,81} {9,81}; then the minus tiles give {3,27} {3,243} {27,243}. "3 pairs" beside each. L4 second grid, columns 30, 246, 270, rows 10, 82, 90, cells 40, 256, 280 / 112, 328, 352 / 120, 336, 360; "3 × 3 = 9".
- **sol1-all** (0–2): L0 all six tiles on, "111111₃", "1 way". L1 "1 + 3 + 9 + 27 + 81 + 243 = 364", "364 = 4 × 91" ✓, "+1". L2 "9 + 9 + 1 = 19", Answer badge, choice C.
- **sol2-paint** (0–3): L0 the three case rows (9, 9, 1) shrink away, a brush appears. L1 rule card: "+ place: paint when ON", "− place: paint when OFF". L2 tiles all 0; 243, 27, 3 fill amber, "painted = 3", "score = 0".
  L3 first sentence: turn on 9, paint 3 → 4, score 0 → 1. Second: turn on 27, its paint goes, 4 → 3, score 1 → 0. Third: pill "painted = score + 3".
- **sol2-count** (0–5): L0 "score 0 → 3 painted". L1 paint 243, 3, 1 and read it back: painted + means 1, unpainted + means 0, painted − means 0, unpainted − means 1, so 27 and 1 are on: 28 again. L2 "6 × 5 × 4 = 120", "120 ÷ 6 = 20", side note "6 orders of the same trio" (3 × 2 × 1).
  L3 trio 243, 27, 3 painted = all digits 0 = the number 0, red ring. L4 "20 − 1 = 19", chime. L5 tip card "Many cases? Look for one count that covers them all."
- **traps** (0–5): red cards. L0 A: first grid, "3 × 3 = 9", second grid and 364 greyed as "missed". L1 B: "2^6 = 64", "64 ÷ 4 = 16", "16 − 1 = 15". L2 bar with a mark at 1/4 = 25% and the true "19 of 63 ≈ 30.2%" past it; the intro's pills return, "more" gets ✓.
  L3 D: "20 = 19 + the number 0", 0 struck. L4 E: "9 + 9 + 3 = 21", the 3 circled red. L5 the three + tiles and three − tiles all on, "1 × 1 = 1 way", the circled 3 becomes 1.
- **variant** (0–1): four tiles, pitch 200, centres x = 660, 860, 1060, 1260, place values **729, 81, 9, 1**, tag "base 9". L1 the full variant card "How many positive integers less than 6561 are divisible by 10 and use only the digits 0 and 1 in base 9?" No signs yet.
- **try2**: pause card, variant card visible.
- **variant-sol** (0–4): L0 badges − + − + (left to right) land right to left; "9 = 10 − 1", "81 = 80 + 1", "729 = 730 − 1". L1 number line −2 … 2, ring only 0. L2 "2 × 2 = 4", then all four tiles on, "1 way". L3 "4 + 1 = 5" with Answer badge; then side row "4 × 3 ÷ 2 = 6", "6 − 1 = 5" with two of four tiles painted.
  L4 list "1 + 9 = 10", "81 + 9 = 90", "1 + 729 = 730", "81 + 729 = 810", "1 + 9 + 81 + 729 = 820" (the last 820 is the VARIANT's own number and is allowed here), every final 0 highlighted. Chime at the end of L3.
- **recap** (0–2): L0 six tiles with − + − + − +, "3 = 4 − 1". L1 balance beam, + tiles left and − tiles right, note "0 is not positive". L2 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Not on screen too early
- Never mark C or show 19 (outside the neutral choice row) before sol1-all L2. Never show 5 as the variant's answer, or its list of numbers, before variant-sol L3.
- No + / − badges before signs L4 (single row equations may appear on their lines), no paint before sol2-paint L1, no 364 before sol1-all L1.
- The intro guess is not answered before traps L2; never colour a guess pill early.
- Tiles change in whole steps, no live value read-out while they flip.

## Traps in one line each
A 9: only one of each · B 15: 64 ÷ 4 − 1, a guess · D 20: counts 0 · E 21: 9 + 9 + 3, three ways for "three of each" instead of one. The bank only explains D; the others are "what you'd get if…", never a claim about what students do.

## Thumb
Chip "AMC 10 Practice", hook **"On or off?"** ("off?" red, 96 px or larger); shares no key word with the title. Figure: six tiles 0 1 0 1 1 0 drawn as switches, tag "base 3". 010110₃ = 93 is not a multiple of 4, so it gives nothing away. No signs, no paint, no 19, no choices.

## Build notes
Built from the parent files with six places. Differences from the plan: Score L2 rule card is a Card with a KaTeX arrow; traps L4 marks the 3 red (no box, KaTeX phantom layers draw box backgrounds); no Answer badge in sol2-count (chime only, it would cover the tip card); sol2-count L3 shows "20 trios" beside the all-zeros pill. After review: intro lines shortened, so the question card and choices are up by frame 240; signs L3 regroups three 3s into 4 + 4 + 1; traps D shows 20 = 19 + 1 (the extra 1 is the number 0); pause cards show the tiles.
