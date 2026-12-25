# Builder brief: 2026-12-25-ones-outnumber-zeros

Question `amc_practice_amc10_number_theory_template:c1-831` (AMC 10, level 4, no bank figure).
Prompt: How many positive integers less than \(256\) have more \(1\)s than \(0\)s when written in base \(2\)?
Choices A 93 / B 128 / C 141 / **D 142** (correct_index 3) / E 163.
Core trick: count by number of binary digits; the leading digit is a fixed 1, so only the other places are free.
Contract: `narration.json` + `verify.py` (runs from anywhere, asserts every number below). Variant: less than 64, more 0s than 1s → **13**.
Hook pattern: **trap-first** (as assigned). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
App-first: `"mp4": "pending"`, so NO mp4 is rendered. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the list from `tts.py`.

## Packaging
Title (55 chars): **More 1s Than 0s: Think It's 128? | AMC 10 Number Theory**. Thumb hook: **"Just half?"**.
Pairs considered: (1, chosen) title above / "Just half?"; (2) "How Many Binary Numbers Have More 1s? | AMC 10 Counting" / "Think it's 128?";
(3) "The First Digit Breaks the Tie | AMC 10 Number Theory" / "1s vs 0s"; (4) "255 Numbers, More 1s Than 0s | AMC 10 Counting" / "Exactly half?";
(5) "Flip the Digits, Skip the List | AMC 10 Number Theory" / "128? Nope".
(1) beats (2): the condition and the trap number both fit in the first 32 characters, and the thumb adds the reason for the trap without repeating it.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Just", "half?" ("half?" in red #ef4343, ≥ 96 px). Figure: a balance scale tilted DOWN on the left,
left pan stacked with four green "1" tiles, right pan with three purple "0" tiles. No 142, no choices.

## Shared figure: digit tiles
- Tile = white rounded square 110 px, pitch 130 px, digit ≥ 64 px Nunito bold. Up to 8 tiles = 1020 px wide, centred at x 960 unless a table shares the stage.
- Colours: digit 1 = green #0cc281, digit 0 = purple #7b61ff (printed digit always visible, so colour is never the only cue).
  The forced first 1 also gets a grey padlock/outline from sol1-rule on; free places get a dashed outline.
- Tally under a tile row: "1s: a  0s: b" with ✓ (more 1s), "tie" (grey) or ✗ (red).
- Binary set as text carries the subscript 2, with the decimal value beside it (1101₂ = 13). The voice never reads digits one by one.
- Everything above y 860; maths ≥ 48 px; rows end before x 1880.

**Length table** (sol1-small to sol1-total): one row per length k, columns "digits" | "0 zeros" | "1 zero" | "2 zeros" | "3 zeros" | "ways":
1: 1 → 1 · 2: 1 → 1 · 3: 1, 2 → 3 · 4: 1, 3 → 4 · 5: 1, 4, 6 → 11 · 6: 1, 5, 10 → 16 · 7: 1, 6, 15, 20 → 42 · 8: 1, 7, 21, 35 → 64.
Put it at x 1060–1840, 8 rows of 85 px from y 130 (header above); the worked tiles sit at x 80–1000 (8 tiles at pitch 112 there). Unused cells show a grey dash.
A cell appears only when its line reaches it.

## Scenes (line indices 0-based)
- **intro** (0–1): from frame 0, balance scale, level, one stack of "1" tiles and one of "0" tiles, equal heights. Line 0: "256 ÷ 2 = 128" chip, struck in red on "wrong".
  Line 1: the scale tips toward the 1s; a "?" over the 1s pan. Do not say why yet.
- **question** (0–2): full question card and choices A–E up at once. Line 0 highlights "positive integers less than 256"; line 1 highlights "more 1s than 0s" and "base 2". Line 2 = shared name line.
- **asked** (0–2): line 0: four tiles 1 1 0 1 with place values 8, 4, 2, 1 above, arrows "×2" pointing LEFT. Line 1: "8 + 4 + 1 = 13" (2 column dimmed), tally "1s: 3  0s: 1" ✓.
  Line 2: 1 1 0 0 = 12, "8 + 4 = 12", tally "1s: 2  0s: 2", tag "tie", red ✗.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-rule** (0–3): line 0: 255 = 11111111₂ as eight tiles, tag "largest number below 256"; pill "1 to 8 digits". Line 1: a 0 tries slot 1 and bounces off (red ✗); 1 locks in, padlock.
  Line 2: slots 2–8 dashed, "free: 0 or 1". Line 3: rule pill "number of 0s < half of the digits".
- **sol1-small** (0–3): table frame appears. Line 0: tile 1; row 1. Line 1: 1 0 tagged "tie" ✗, then 1 1 = 3 ✓; row 2. Line 2: 111 = 7, then 101 = 5 and 110 = 6 (the zero steps from place 2 to place 3); 1 + 2 = 3; row 3.
  Line 3: a 1001 "tie" example struck; 1111 = 15, then the zero steps through the three free places: 1011 = 11, 1101 = 13, 1110 = 14; 1 + 3 = 4; row 4.
- **sol1-mid** (0–5): line 0: five tiles, four dashed; "2 zeros < 2.5". Line 1: cells 1, 4. Line 2: first zero takes one of 4, second one of 3: "4 × 3 = 12". Line 3: the zeros swap places, the row looks the same; "12 ÷ 2 = 6".
  Line 4: "1 + 4 + 6 = 11", row 5. Line 5: six tiles, five dashed, "3 zeros = tie" struck; "5 × 4 ÷ 2 = 10"; "1 + 5 + 10 = 16", row 6.
- **sol1-big** (0–4): line 0: seven tiles, six dashed; cells 1, 6 and "6 × 5 ÷ 2 = 15". Line 1: "6 × 5 × 4 = 120". Line 2: one trio of places labelled a, b, c with its 6 orders (abc, acb, bac, bca, cab, cba), "120 ÷ 6 = 20".
  Line 3: "1 + 6 + 15 + 20 = 42", row 7. Line 4: eight tiles, seven dashed; show ALL the working: "7 × 6 ÷ 2 = 21", "7 × 6 × 5 ÷ 6 = 35", "1 + 7 + 21 + 35 = 64", row 8.
- **sol1-total** (0–1): line 0: the "ways" column flies into "1 + 1 + 3 + 4 + 11 + 16 + 42 + 64". Line 1: "= 142", Answer badge, choice D, chime at the END of the line.
- **sol2-flip** (0–2): line 0: strip 1, 2, 3, …, 255, "255 numbers". Line 1: 1 0 0 1 0 (18) with slot 1 locked; the four free tiles turn over one after another to 1 1 1 0 1 (29); show the value only before and after, never in between.
  Line 2: they turn back; a two-way arrow 18 ↔ 29, tag "partners".
- **sol2-pairs** (0–3): 18 and 29 stacked. Line 0: bracket the free places of 18: "0s: 3  1s: 1", whole number "1s: 2  0s: 3" ✗. Line 1: free places of 29: "1s: 3  0s: 1", whole number "1s: 4  0s: 1" ✓; pill "not tied → exactly 1 of 2 counts".
  Small note on screen: "more free 0s: the first 1 can only reach a tie". Line 2: 5 = 101 ↔ 6 = 110, free places "1s: 1  0s: 1" tie. Line 3: the locked 1s glow, both ✓; pill "tied → both count"; echo the intro scale tipping.
- **sol2-count** (0–5): line 0: four slots "free places 0 / 2 / 4 / 6". Line 1: under 0: tile 1 = the number 1, "1". Line 2: under 2, 4, 6: "2", "6", "20", each with a tiny copy of the table cell it came from
  (rows 3, 5, 7, last cell); "1 + 2 + 6 + 20 = 29". Line 3: "255 − 29 = 226", "226 ÷ 2 = 113". Line 4: "113 + 29 = 142", chime at end. Line 5: tip card "Two sides that swap? Flip and pair up."
- **traps** (0–4): red trap cards. Line 0: B "256 ÷ 2 = 128", locked first 1 glowing. Line 1: C "142 − 1 = 141", tile 1 alone, "1s: 1  0s: 0" ✓. Line 2: A 93, "every number padded to 8 digits".
  Line 3: 7 = 111 ✓ beside 00000111 "1s: 3  0s: 5" ✗, the five front zeros in red and then struck. Line 4: E "93 + 70 ties = 163", with 00001111 as the tie example (70 = padded numbers with four 1s and four 0s).
- **variant** (0–1): card "How many positive integers less than 64 have more 0s than 1s in base 2?", "more 0s" highlighted.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–5): line 0: 63 = 111111₂, six digits; locked 1 with a "−" for the 0s side. Line 1: 1, 10, 11 with ✗ (10 is a tie). Line 2: 100 = 4 ✓, 1000 = 8 ✓ (note "two 0s would tie" for four digits).
  Line 3: five tiles; three zeros = one 1 in 4 places: 4 (10001, 10010, 10100, 11000); four zeros: 1 (10000); "4 + 1 = 5".
  Line 4: six tiles; four zeros = one 1 in 5 places: 5; five zeros: 1; "5 + 1 = 6" (note "three 0s would tie"). Line 5: "1 + 1 + 5 + 6 = 13", Answer badge, chime at END.
- **recap** (0–2): line 0: locked 1 plus dashed free places, lengths 1–8 as a staircase of tile rows. Line 1: 1 1 0 0 tagged "tie". Line 2: SignOff card.

## Global rules
- Never mark D or show 142 (outside the neutral choice row) before sol1-total line 1. Hide 142 through sol2 until sol2-count line 4. Never show 13 as the variant's answer before variant-sol line 5
  (13 also appears as the example number in asked and sol1-small, which is fine).
- Never show the padlock or the reason for the head start before sol1-rule; never show a table cell or total before its line.
- 93 and 163 are "what you'd get if…", never a claim about what students do.
- Never let animated tiles count through in-between values with a live readout.
- Chapters: The question / Solution 1: sort by length / Solution 2: flip the digits / Common traps / Your turn: a variant / Recap (≥ 10 s: raise the recap `hold` if `tts.py` warns).
