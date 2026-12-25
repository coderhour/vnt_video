# Builder brief: 2026-12-25-zeros-ones-base-three

Question id: `amc_practice_amc10_number_theory_template:c2-069` (AMC 10, level 4, no bank figure).
Prompt: How many positive integers less than \(3^7=2187\) are divisible by \(4\) and have no digit \(2\) when written in base \(3\)?
Choices A 32 / B 34 / **C 35** (correct_index 2) / D 36 / E 64.
Core trick: 3 is one less than 4, so base-3 places count +1, −1, +1, … mod 4; balance the 1s in 4 plus places against 3 minus places.
Contract: `narration.json` (`caption_digits: true` + `captions` overrides; if a line is reworded, change its key too) + `verify.py` (asserts every number below). Variant: base 4, only 0s and 1s, below 1024, divisible by 5 → **9**.
Hook pattern: **which is bigger / guess first** (as assigned): exactly a quarter, or not? Paid off in traps line 1. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
App-first: `"mp4": "pending"`, NO mp4 is rendered. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the list from `tts.py`.
Related, not a duplicate: `2026-12-21-four-binary-ones` (exactly four 1s in base 2, multiples of 3, one balanced case). Here any number of 1s is allowed, there are two score cases and the zero trap, and Solution 2 (paint) is new.

## Packaging
Title (60 chars): **Ban the 2s in Base 3: Divisible by 4? | AMC 10 Number Theory**. Thumb hook: **"Exactly a quarter?"**.
Pairs considered: (1, chosen); (2) "No 2s in Base 3, Divisible by 4? | AMC 10 Number Theory" / "Exactly a quarter?" (runner-up); (3) "Base 3, But No 2s: How Many ÷ 4? | AMC 10 Number Theory" / "On or off?";
(4) "7 Switches: Which Sums Divide by 4? | AMC 10 Number Theory" / "Flip them!"; (5) "The Paint Trick for Base 3 | AMC 10 Number Theory" / "Which ones?".
(1) beats (2): "Ban" gives the title an action, and it reads less like the sibling title "Four 1s in Binary, Divisible by 3?".
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Exactly", "a quarter?" ("a quarter?" red, ≥ 96 px, check it fits its column). Figure: a big tile "2" with a red ban ring, above a row of tiles 1, 0, 1 with the tag "base 3".
101₃ = 10 is not a multiple of 4, so it gives nothing away. No signs, no paint, no 35, no choices.

## Shared figure: the seven places
- Seven tiles, 160 px wide, 160 px high, pitch 200 px, centres x = 360, 560, …, 1560, tile centre y 400. Left to right the place values are **729, 243, 81, 27, 9, 3, 1** (label above each, 48 px). The digit in the tile (≥ 80 px) is 0 (off, grey) or 1 (on, dark ink, thick border).
- Sign badges under the tiles (y 530): **+ − + − + − +** left to right. Plus = primary green `#0cc281`, minus = violet `#7b61ff`; the + / − glyph is always drawn, so colour is never the only cue.
- "Painted" (Solution 2 only) = the whole tile fills amber plus a small brush mark in the corner. Paint is a different layer from the digit: painted never means "on".
- Base-3 numbers on screen always carry the subscript 3. Rows stay above y 860, maths ≥ 48 px, rows end before x 1880.

## Scenes (line indices 0-based)
- **intro** (0–1): from frame 0, seven tiles (no signs) with tag "base 3". Line 0: a "2" tile gets the red ban ring and drops away; tiles flip among 0 and 1 in whole steps. Line 1: "exactly 1/4 divisible by 4?" with three guess pills "fewer", "exactly", "more". No number read-out.
- **question** (0–2): full question card and choices A–E up at once. Line 0 highlights "less than 3^7 = 2187"; line 1 "divisible by 4", then "no digit 2". Line 2 = shared name line.
- **asked** (0–3): line 0: "2187 = 3^7 = 10000000₃" (a 1 and seven 0s), then the seven tiles. Line 1: place values appear from the right, "×3" arrows pointing LEFT; then "0 = off, 1 = on". Line 2: tiles 27 and 1 switch on, tag "0001001₃ = 1001₃". Line 3: "1 + 27 = 28 = 4 × 7" ✓.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **signs** (0–4): one row per place, dots in groups of four with the extra dot green, or a missing dot as a violet dashed ring. Line 0: "1 = 0 + 1". Line 1: "3 = 4 − 1", "9 = 8 + 1". Line 2: three copies of "group + 1 extra dot" slide together: 3 extra dots + 1 dashed gap = "one short".
  Line 3: three copies of "one short": three dashed gaps; a group of four with three gaps is 1 dot, "one extra". Line 4: "27 = 28 − 1", "81 = 80 + 1", "243 = 244 − 1", "729 = 728 + 1" in small rows, then the seven tiles with the sign badges landing right to left; "4 plus places", "3 minus places".
- **score** (0–3): line 0: tiles with badges, legend "1 in a + place: +1", "1 in a − place: −1", "0: nothing". Line 1: "1 + 27 = (0 + 1) + (28 − 1) = 28 + (1 − 1)", the "28" greys out as "multiple of 4", "(1 − 1)" is tagged "score".
  Line 2: tiles 27 and 1 on; "+1 − 1 = 0" ✓. Line 3: number line −3 … 4; 0 and 4 get rings, the others fade.
- **sol1-zero** (0–3): signs stay on the tiles; a case table fills on the right or below. Line 0: "score 0: same number of + and −", then a greyed row "0 of each = the number 0, not positive". Line 1: 4 × 3 grid, columns 3, 27, 243, rows 1, 9, 81, 729, cells 4, 28, 244 / 12, 36, 252 / 84, 108, 324 / 732, 756, 972; "4 × 3 = 12".
  Line 2: six plus pairs listed {1,9} {1,81} {1,729} {9,81} {9,729} {81,729}, three minus pairs {3,27} {3,243} {27,243}; "6 × 3 = 18"; example "1 + 9 + 3 + 27 = 40". Line 3: one plus tile switches off at a time (four steps), all three minus tiles on; "4 × 1 = 4"; example "1 + 9 + 81 + 3 + 27 + 243 = 364".
- **sol1-four** (0–3): line 0: all four + tiles on, all − tiles off, "score 4". Line 1: "1 + 9 + 81 + 729 = 820". Line 2: "820 = 4 × 205" ✓, "+1". Line 3: "12 + 18 + 4 + 1 = 35", Answer badge, choice C, chime at the END of the line.
- **sol2-paint** (0–3): line 0: "35 = ways to pick 3 of 7" with a "luck?" tag. Line 1: rule card, two rows: "+ place: paint when ON", "− place: paint when OFF". Line 2: tiles all 0; 243, 27, 3 fill amber, "painted = 3", "score = 0".
  Line 3: first sentence: turn on 9, paint 3 → 4, score 0 → 1. Second sentence: turn on 27, its paint goes, 4 → 3, score 1 → 0. Third: pill "painted = score + 3".
- **sol2-count** (0–5): line 0: "score 0 → 3 painted", "score 4 → 7 painted". Line 1: paint 243, 3, 1 and read it back: painted + means 1, unpainted + means 0, painted − means 0, unpainted − means 1, so 27 and 1 are on: 28 again. Line 2: "7 × 6 × 5 = 210", "210 ÷ 6 = 35", side note "6 orders of the same trio" (3 × 2 × 1).
  Line 3: "35 + 1 = 36", then the trio 243, 27, 3 painted = all digits 0 = the number 0, red ring. Line 4: "36 − 1 = 35", chime at END. Line 5: tip card "Many cases? Look for one count that covers them all."
- **traps** (0–5): red trap cards. Line 0: A "2^7 = 128", "128 ÷ 4 = 32". Line 1: bar with a mark at 1/4 = 25% and the true "35 of 127 ≈ 27.6%" just past it; the three guess pills from the intro return, "more" gets ✓. Line 2: B "12 + 18 + 4 = 34", missing "820" pulses. Line 3: D "36 = 35 + the number 0", 0 struck.
  Line 4: E "64 even, with 0". Line 5: "1 + 9 = 10" even ✓, "10 = 4 × 2 + 2" ✗.
- **variant** (0–1): five tiles, place values **256, 64, 16, 4, 1**, tag "base 4"; line 1 the full variant card "How many positive integers less than 1024 are divisible by 5 and use only the digits 0 and 1 in base 4?". No signs yet.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–3): line 0: badges + − + − + land right to left; "4 = 5 − 1", "16 = 15 + 1", "64 = 65 − 1", "256 = 255 + 1". Line 1: number line −2 … 3, ring only 0. Line 2: "3 × 2 = 6", "3 × 1 = 3".
  Line 3: "6 + 3 = 9" with Answer badge; then side row "10 − 1 = 9" with two of five tiles painted (painted = score + 2). Chime at the END of the line.
- **recap** (0–2): line 0: seven tiles with + − + − + − +, "3 = 4 − 1". Line 1: a balance beam, + tiles left and − tiles right, notes "0 is not positive" and "score 4 works too". Line 2: SignOff card.

## Global rules
- Never mark C or show 35 (outside the neutral choice row) before sol1-four line 3. Never show 9 as the variant's answer before variant-sol line 3 (the place value 9 is fine in the main problem).
- No + / − badges before signs line 4 (single row equations may appear on their lines), no paint before sol2-paint line 1, no 820 before sol1-four line 1.
- The guess in the intro is not answered before traps line 1; never colour a guess pill early.
- 32 and 64 are "what you'd get if…", never a claim about what students do.
- The signs belong to place values, not to screen positions: the rightmost place (1) is always +.
- Tiles change in whole steps; no live value read-out while they flip.
- Chapters: The question / Solution 1: keep a score / Solution 2: the paint trick / Common traps / Your turn: a variant / Recap (≥ 10 s each).
