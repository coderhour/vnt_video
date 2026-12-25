# Builder brief: 2026-12-25-every-digit-to-2026

Question id: `amc_practice_amc10_number_theory_template:c1-688` (AMC 10, level 4, no bank figure).
Prompt: Let S(n) be the sum of the digits of n. What is S(1) + S(2) + S(3) + ⋯ + S(2026)?
Choices A 28,054 / B 28,135 / **C 28,189** (correct_index 2) / D 28,216 / E 29,189.
Core trick: total of all digits from 1 to 2026: columns for 000–999, or pair n with 1999 − n (digits add to 28 each time), then the tail 2000–2026.
Contract: `narration.json` (`caption_digits: true` + `captions` overrides; if a line is reworded, change its key too) + `verify.py` (runs from anywhere, asserts every number below). Variant: 1 to 312 → **3,090**.
Hook pattern: **guess first** (as assigned): ones digits or hundreds digits, which add up to more? Answered in sol1-total line 2 (9,111 against 9,000: tied through 1999, the tail breaks the tie). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
App-first: `"mp4": "pending"`, so NO mp4 is rendered. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the list from `tts.py`.

## Packaging
Title (53 chars): **Add Every Digit From 1 to 2026 | AMC 10 Number Theory**. Thumb hook: **"Which column wins?"**.
Pairs considered: (1, chosen) title above / "Which column wins?"; (2) "Digit Sums, 1 to 2026: A Fast Trick | AMC 10 Number Theory" / "Pair them up"; (3) "0 + 1999: Why Pair Them? | AMC 10 Number Theory" / "Same total?";
(4) "2,026 Numbers, One Big Digit Sum | AMC 10 Number Theory" / "By hand?!"; (5) "Ones or Hundreds: Which Is More? | AMC 10 Number Theory" / "Close race!".
(1) beats (2): it is the whole question in seven plain words, and the thumb adds a second question that pays off the intro guess instead of giving away the method.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Which", "column", "wins?" ("wins?" in purple, ≥ 96 px). Figure: three stacked numbers 1987 / 1988 / 1989, digits ≥ 120 px, in aligned columns, with the hundreds column boxed in purple and the ones column boxed in green. No totals, no choices.

## Shared figure: digit columns
- A number = one row of digit cells (cell 84 × 84, digit ≥ 60 px, tabular numerals), columns always thousands / hundreds / tens / ones from left to right, header labels above ("thousands", "hundreds", "tens", "ones", ≥ 32 px).
- Column colours, the same everywhere: thousands orange, hundreds purple #7b61ff, tens blue, ones green #0cc281. The header label always shows too, so colour is never the only cue.
- Padding zeros are light grey (007, 0000), and never disappear once a block is padded.
- A long block shows its first rows, a "⋮" row, and its last row. Never draw a ⋮ block as if it were complete.
- Layout: digit columns at x 120–620, working rows at x 760–1840, y 140–840. Maths ≥ 48 px, rows end before x 1880, nothing below y 860.
- **Block bar** (reused in sol1): three segments in a row, "0–999", "1000–1999", "2000–2026". Draw the tail segment visibly shorter, with a small "not to scale" tag. Each segment gets its total under it when the voice says it.

## Scenes (line indices 0-based)
- **intro** (0–1): from frame 0, digit columns with 1, 2, 3, ⋮, 2025, 2026 (right-aligned, no padding). Line 0: rows scroll gently through real whole numbers. Line 1: ones column boxed green on "ones digits", hundreds column boxed purple on "hundreds digits", a "?" between. No totals.
- **question** (0–2): full question card `S(1) + S(2) + S(3) + \cdots + S(2026)` with "S(n) = the sum of the digits of n" and choices A–E up at once. Line 0 highlights the S(n) definition; line 1 highlights the sum. Line 2 = shared name line.
- **asked** (0–1): line 0: tiles 5 and 8, "S(58) = 5 + 8 = 13". Line 1: goal pill "add S(n) for n = 1, 2, 3, …, 2026".
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-split** (0–2): line 0: one long bar 0–2026 cuts into the block bar, tags "thousands digit 0 / 1 / 2". Line 1: each segment lights on its words ("2000–2026" on "a short tail"). Line 2: small note "S(0) = 0".
- **sol1-ones** (0–3): columns 000, 001, …, 009, ⋮, 999. Line 0: 7 → 007. Line 1: ones column glows and runs 0 1 2 … 9, 0 1 2 …. Line 2: "1000 ÷ 10 = 100 runs", "each digit: 100 times". Line 3: "0 + 1 + 2 + ⋯ + 9 = 45", then "100 × 45 = 4500" under the ones column.
- **sol1-other** (0–2): line 0: tens column of 000–999 as coloured bands (ten 0s, ten 1s, … in 000–099), then ×10 for the ten hundreds: "10 × 10 = 100 times"; "4500" under tens. Line 1: hundreds column as ten long bands, "100 in a row"; "4500" under hundreds. Line 2: "3 × 4500 = 13,500", also under segment 1 of the block bar.
- **sol1-second** (0–2): line 0: columns 1000, 1001, ⋮, 1999; the three right columns keep "4500" each, the orange 1s glow, "1000 × 1 = 1000". Line 1: "13,500 + 1,000 = 14,500" under segment 2. Line 2: "13,500 + 14,500 = 28,000".
- **sol1-tail** (0–4): all 27 tail numbers on screen, no ⋮: three groups side by side, 2000–2009, 2010–2019, 2020–2026 (10 + 10 + 7 rows, row pitch 62 px, digits 48 px; x 80–980, so the working rows start at x 1040 in this scene). Line 0: "26 + 1 = 27 numbers". Line 1: all front 2s glow, "27 × 2 = 54". Line 2: hundreds column "all 0", then the ones column glows.
  Line 3: "45 + 45 = 90" (first two groups), "0 + 1 + ⋯ + 6 = 21" (third), "90 + 21 = 111". Line 4: tens column: group 2 "10 × 1 = 10", group 3 "7 × 2 = 14", "10 + 14 = 24"; group 1 tens are 0.
- **sol1-total** (0–2): line 0: "54 + 111 + 24 = 189". Line 1: "28,000 + 189 = 28,189", Answer badge, choice C, chime at the END of the line. Line 2: two-row race table: columns "0–1999", "2000–2026"; ones: "2 × 4500 = 9000", "+ 111"; hundreds: "2 × 4500 = 9000", "+ 0"; ones row gets the ✓.
- **sol2-pair** (0–3): line 0: number line 0 … 1999, both ends light. Line 1: arcs 0–1999, then 1–1998; rows "0 + 1999 = 1999", "1 + 1998 = 1999". Line 2: column addition 0358 + 1641. Line 3: result 1 9 9 9 appears column by column (3 + 6, 5 + 4, 8 + 1), tag "no carrying".
- **sol2-why** (0–3): line 0: column subtraction "1999 − 0358 = 1641" with 9 − 3, 9 − 5, 9 − 8 marked, "never borrow". Line 1: "digits of 358: 3 + 5 + 8 = 16", "digits of 1641: 1 + 6 + 4 + 1 = 12", "16 + 12 = 28"; and "1 + 9 + 9 + 9 = 28".
  Line 2: "2000 numbers ÷ 2 = 1000 pairs". Line 3: "1000 × 28 = 28,000".
- **sol2-tail** (0–4): line 0: "27 × 2 = 54", the front 20.. fades and 00–26 stays. Line 1: arcs 0–19, 1–18, … 9–10; "0 + 19 = 19, 1 + 9 = 10", "10 pairs × 10 = 100". Line 2: 20 21 22 23 24 25 26 with digit sums 2 3 4 5 6 7 8 below, "= 35". Line 3: "54 + 100 + 35 = 189", then "28,000 + 189 = 28,189", chime at END.
  Line 4: tip card "Block ends in 9s → pairs. Any block → columns."
- **traps** (0–4): red trap cards. Line 0: B "28,000 + 135 = 28,135", with "111 + 24 = 135" and the 54 struck out. Line 1: A "28,000 + 54 = 28,054", the 111 and 24 greyed. Line 2: D "28,216 = 28,189 + 27", "27 × 3 = 81, not 27 × 2 = 54". Line 3: E "29,189 = 28,189 + 1,000", "+1,000" shown twice with the second struck.
  Line 4: checklist per block with ticks: "0–999: 3 columns", "1000–1999: 3 columns + front 1s", "2000–2026: front 2s + tens + ones (hundreds are 0)".
- **variant** (0): card "What is S(1) + S(2) + ⋯ + S(312)?"; the scene needs `S(n) = sum of the digits` on the card too.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–5): line 0: arcs 0–299, 1–298 on a number line 0 … 299, tail segment 300–312. Line 1: "2 + 9 + 9 = 20". Line 2: "300 ÷ 2 = 150 pairs", "150 × 20 = 3000". Line 3: the 13 numbers 300–312 listed, front 3s glow, "13 × 3 = 39". Line 4: 300–309: "0 + 1 + ⋯ + 9 = 45"; 310, 311, 312: "1 + 2 + 3 = 6".
  Line 5: "3000 + 39 + 45 + 6 = 3090", Answer badge, chime at END.
- **recap** (0–2): line 0: block bar, then a mini column block and a mini pair arc side by side. Line 1: tail segment glows, front 2s orange. Line 2: SignOff card.

## Global rules
- Never mark C or show 28,189 (outside the neutral choice row) before sol1-total line 1; hide it through sol2 until sol2-tail line 3. Never show 3,090 before variant-sol line 5.
- Never show a total for the ones or hundreds column in the intro. Never show the pairing arcs or "28 per pair" before sol2-pair / sol2-why line 1.
- A column total appears only when the voice reaches that column. No running total sweeps past a choice value.
- D (and A) are "what you'd get if…", never a claim about what students do.
- The numbers on screen are always real whole numbers from the block. Rows step, they never tween between digits.
- Chapters: The question / Solution 1: column by column / Solution 2: pair them up / Common traps / Your turn: a variant / Recap (≥ 10 s).
