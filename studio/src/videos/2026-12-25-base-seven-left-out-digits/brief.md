# Builder brief: 2026-12-25-base-seven-left-out-digits

Question id: `amc_practice_amc10_number_theory_template:c4-086` (AMC 10, level 4, no bank figure).
Prompt: How many four-digit base-\(7\) numbers have four different digits and are divisible by \(6\)?
Choices A 72 / B 126 / **C 144** (correct_index 2) / D 168 / E 288.
Core trick: in base 7, divisible by 6 ⇔ digit sum divisible by 6; count digit sets (directly, or by the three left-out digits), first digit not 0.
Contract: `narration.json` (`caption_digits: true` + `captions` overrides; if a line is reworded, change its key too) + `verify.py` (runs from anywhere, asserts every number below). Variant: base 6, four different digits, divisible by 5 → **60**.
Hook pattern: **surprise** (as assigned): all 24 orders of 1, 2, 4, 5 in base 7 are multiples of 6 (checked). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
App-first: `"mp4": "pending"`, so NO mp4 is rendered. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the list from `tts.py`.

## Packaging
Title (51 chars): **Base 7 Has a Shortcut for 6s | AMC 10 Number Theory**. Thumb hook: **"Shuffle away!"**.
Pairs considered: (1, chosen) title above / "Shuffle away!"; (2) "Base 7 Numbers Divisible by 6 | AMC 10 Number Theory" / "Any order?"; (3) "Think It's 168? Check the Zero | AMC 10 Number Theory" / "Who goes first?";
(4) "7 Digits, Leave Out 3 | AMC 10 Number Theory" / "What's missing?"; (5) "Shuffle 1245: What Stays the Same? | AMC 10 Number Theory" / "Always ÷ 6?" (too long).
(1) beats (2): it promises a payoff and keeps "Base 7" and "6s" up front; the exact search phrase is line 1 of the description.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Shuffle", "away!" ("away!" in green, ≥ 96 px; if "Shuffle" is too wide for 500 px, drop to 92 px). Figure: tiles 1, 2, 4, 5 in a 2×2 block (tile 200 px, digits ≥ 130 px),
slightly rotated, two curved swap arrows, and a small "base 7" tag. No 144, no choices.

## Shared figure: digit tiles
- Tile = white rounded square 110 px, pitch 130 px, digit ≥ 64 px Nunito bold. Digit 0 always orange with a dashed outline (the "careful" digit); used digits green #0cc281 border; left-out digits grey, dashed, lowered 40 px.
  Digit and position always tell the story too, so colour is never the only cue.
- A number in base 7 on screen always has the subscript 7 (1245₇); an unordered set is written with braces and commas {1, 2, 4, 5}, so the two never look alike.
- Seven-tile strip 0–6: 890 px wide, centred at x 960 (left edge 515) unless noted.
- **Set list** (sol1 and sol2): seven rows at x 100–900, pitch 90 px from y 150; orders/products on the right at x 1000–1840.
- Everything above y 860; maths ≥ 48 px; rows end before x 1880.

## Scenes (line indices 0-based)
- **intro** (0–1): from frame 0, tiles 1 2 4 5 large, "base 7" tag. Line 0: tiles hop to 5 4 2 1, then 2 5 1 4 (tiles travel along arcs, land in slots; no readout while moving).
  Line 1: three stacked stamps, one per landed order: "1245₇ = 6 × 79", "5421₇ = 6 × 321", "2514₇ = 6 × 157" with ✓. Don't show a digit sum here.
- **question** (0–2): full question card and choices A–E up at once. Line 0 highlights "four-digit base-7 numbers"; line 1 highlights "four different digits" and "divisible by 6". Line 2 = shared name line.
- **asked** (0–2): line 0: strip 0–6, then four slots with place values 343, 49, 7, 1 above and arrows "×7" pointing LEFT. Line 1: 1 2 4 5 drops into the slots; row "343 + 2 × 49 + 4 × 7 + 5", then "343 + 98 + 28 + 5 = 474".
  Line 2: "474 = 6 × 79" ✓ and "all different" ✓.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **rule** (0–3): dot blocks. Line 0: 7 dots in a row; six get ringed and fade, 1 stays: "7 = 6 + 1". Line 1: a 7 × 7 dot square, 48 dots fade in groups of six, 1 stays: "49 = 48 + 1", "48 = 6 × 8". Line 2: "343 = 342 + 1", "342 = 6 × 57".
  Line 3: four bundles of 7, each leaving one dot: "4 × 7 = 4 × 6 + 4"; the 4 leftover dots glow. Then slots 343 / 49 / 7 / 1 with "leaves 1" under each.
- **rule2** (0–2): line 0: 1 2 4 5 in the slots, leftovers 1, 2, 4, 5 drop out below and slide together with plus signs. Line 1: rule pill "base 7: number divisible by 6 ⇔ digit sum divisible by 6" (two rows).
  Line 2: "1 + 2 + 4 + 5 = 12 = 6 × 2"; the tiles swap places, the sum row stays still.
- **sol1-sums** (0–3): strip 0–6. Line 0: pill "digit sum: multiple of 6". Line 1: 0, 1, 2, 3 lift, "0 + 1 + 2 + 3 = 6". Line 2: 3, 4, 5, 6 lift, "3 + 4 + 5 + 6 = 18". Line 3: number line 6 – 12 – 18; 6 and 18 get "1 set" each, 12 pulses with "?".
- **sol1-twelve** (0–4): set list; {0, 1, 2, 3} and {3, 4, 5, 6} already in the first and last rows (labels "sum 6", "sum 18"), five "sum 12" rows empty between them.
  Line 0: "0 + ? + ? + ? = 12". Line 1: {0, 1, 5, 6} on "one and five", {0, 2, 4, 6} on "two and four", with "6 + 6 = 12". Line 2: {0, 3, 4, 5}; side note "2 + 3 + 4 = 9, too small".
  Line 3: "1 + 2 + 9", then {1, 2, 3, 6} on "three and six", {1, 2, 4, 5} on "four and five". Line 4: side note "1 + 3 + 4 + 5 = 13, too big" (smallest sum without 0 that isn't using both 1 and 2); badge "7 sets".
- **sol1-orders** (0–2): line 0: {1, 2, 4, 5} into four slots, "4 × 3 × 2 × 1 = 24" (the 24 only on its word). Line 1: {0, 1, 5, 6}: 0 tries the first slot and bounces off (red ✗). Line 2: "3 × 3 × 2 × 1 = 18"; tag on the first 3 "not 0", on the second 3 "0 is back".
- **sol1-total** (0–2): set list with a tag per row (24 without 0, 18 with 0). Line 0: the 3 rows {1,2,3,6}, {1,2,4,5}, {3,4,5,6} glow, "3 × 24 = 72". Line 1: the 4 rows with 0 glow, "4 × 18 = 72". Line 2: "72 + 72 = 144", Answer badge, choice C, chime at the END of the line.
- **sol2-flip** (0–2): strip 0–6 at y 200. Line 0: 0, 3, 6 sink (grey) and 1, 2, 4, 5 stay up; labels "use 4" / "leave out 3". Line 1: "0 + 1 + 2 + 3 + 4 + 5 + 6 = 21". Line 2: column "used: 6, 12, 18" on the first sentence;
  on the second, beside it "21 − 6 = 15", "21 − 12 = 9", "21 − 18 = 3", one per spoken number.
- **sol2-list** (0–2): a new left-out list, grey tiles. Line 0: "sum 3: {0, 1, 2}", "sum 15: {4, 5, 6}". Line 1: "sum 9": {0, 3, 6}, {0, 4, 5}. Line 2: {1, 2, 6}, {1, 3, 5}, then {2, 3, 4}; side note "3 + 4 + 5 = 12, too big".
- **sol2-count** (0–3): line 0: badge "7 sets"; the 3 left-out sets with 0 ({0,1,2}, {0,3,6}, {0,4,5}) glow, tag "no 0 used". Line 1: "3 × 24 = 72", "4 × 18 = 72". Line 2: "72 + 72 = 144", chime at end.
  Line 3: tip card "Leaving out fewer than you use? List the left-outs."
- **traps** (0–4): red trap cards. Line 0: D "7 × 24 = 168", example 0156₇ struck, "only 3 digits really". Line 1: A "3 × 24 = 72", the four sets with 0 greyed out, example 1056₇ ✓. Line 2: B "7 × 18 = 126", with {1, 2, 4, 5} → "24, not 18".
  Line 3: E "2 × 144 = 288". Line 4: "6 × 6 × 5 × 4 = 720", tag on the first 6 "not 0". On the second sentence "720 ÷ 6 = 120" labelled "rough estimate"; bars 120 vs 288, "too big".
- **variant** (0–1): card "How many four-digit base-6 numbers have four different digits and are divisible by 5?"; line 0 strip 0–5; line 1 highlights "divisible by 5".
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–5): line 0: "6 = 5 + 1", "36 = 35 + 1", "216 = 215 + 1". Line 1: "0 + 1 + 2 + 3 + 4 + 5 = 15", then "used = 15 − left out" with both marked "multiple of 5". Line 2: "4 + 5 = 9 at most" and "0 + 1 = 1 at least", 10 struck, "sum = 5".
  Line 3: pairs {0, 5}, {1, 4}, {2, 3} sink in turn. Line 4: tags 24, 18, 18. Line 5: "24 + 18 + 18 = 60", Answer badge, chime at END.
- **recap** (0–2): line 0: tiles 1 2 4 5 with leftovers and "digit sum 12". Line 1: strip with three tiles sinking, "leave out 3". Line 2: SignOff card.

## Global rules
- Never mark C or show 144 (outside the neutral choice row) before sol1-total line 2; hide it again through sol2 until sol2-count line 2. Never show 60 before variant-sol line 5.
- Never show the digit sum idea before rule2, "7 sets" before sol1-twelve line 4, or "can't start with 0" before sol1-orders line 1.
- 126 and 288 are "what you'd get if…", never a claim about what students do. 120 is a rough estimate, never an exact count.
- A set row appears only when its line names it. Shuffles land in slots; no live value readout while tiles move.
- Chapters: The question / The digit sum trick / Solution 1: list the digit sets / Solution 2: look at what's left out / Common traps / Your turn: a variant / Recap (≥ 10 s).
