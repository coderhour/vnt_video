# Builder brief: 2026-12-21-binary-as-base-three

Question `amc_practice_amc10_mock_test_template:c4-111` (AMC 10, level 5). f(1)=1, f(2n)=3f(n), f(2n+1)=3f(n)+1.
How many positive n have f(n) ≤ 1000? Choices A 63, B 104, **C 105 (correct)**, D 127, E 128. Variant: f(n) ≤ 100 → **23**.
`verify.py` asserts every number below. 59 lines. Hook pattern: trap-first (127). Sign-off: "Now go try the variant again without me!"

Title: `f(2n) = 3f(n): How Many f(n) ≤ 1000? | AMC 10 Functions` (55 chars).
Pairs considered: (1) "Think It's 127? Count Again! | AMC 10 Number Theory" / thumb "Triple Rule"; (2) chosen; (3) "Double In, Triple Out: Count to 1000 | AMC 10 Functions" / "Not 127!";
(4) "Binary Digits Read in Base 3 | AMC 10 Number Theory" / "Think It's 127?" (gives the method away); (5) "A Function That Triples: Count to 1000 | AMC 10 Algebra" / "Base 3 Trap?".
Chosen beat (1): the rule itself is what a kid/parent searches ("f(2n) = 3f(n)"), and it leaves the trap number for the thumb.
**Thumb hook: "Think It's 127?"** (127 in red). Shares no word with the title.

## Global rules
- Visual style: number theory, no geometry. Digit strings are drawn as rows of digit tiles (one tile per digit, monospace-aligned
  so places line up across rows). Base-2 tiles purple `#7b61ff`, base-3 tiles green `#0cc281`; a small subscript "₂"/"₃" after each string.
- Never show 105 as an answer (no "n ≤ 105", no f(105)=1000) before sol1-count line 11 ("Sixty-three plus thirty-two..."). The bound 1000 = 1101001₃ may appear from sol1-count line 6.
  In sol2-read the binary reading 1101001₂ = 105 is shown on line 2 ("...base two") → computed on line 3.
- Never show 23 before variant-sol line 5. Never show 94 before variant-sol line 4.
- Never animate a counter through 105/104/127/128 in the traps-free scenes before the reveal.
- `caption_digits: true` (captions show digits). Choice values on screen as KaTeX ≥ 48 px.

## Scenes

**intro** (1 line, "The question" at 0:00). From frame 0: the full rule card top (f(1)=1, f(2n)=3f(n), f(2n+1)=3f(n)+1) and
the question "How many n with f(n) ≤ 1000?", plus a big red "127?" chip with a strike-through that draws at "It's wrong". Total ≤ 8 s.

**question** (6 lines). Rule card stays; highlight each rule as it is read (line 1: f(1)=1; line 2: f(2n)=3f(n); line 3: f(2n+1)=3f(n)+1;
line 4: "f(n) ≤ 1000" with the ≤ marked). Line 5: choice row A 63 · B 104 · C 105 · D 127 · E 128 (`Choices`, neutral colour). Line 6: name line.

**asked** (2 lines). Line 1: two arrow rows: "n → 2n" ⟹ "f → ×3"; "n → 2n+1" ⟹ "f → ×3, +1". Line 2: Mark sweep on "f(n) ≤ 1000" ("at most": 1000 itself counts — show "≤" in a small pill).

**try1** pause, hold 5, `<Countdown seconds={5}>`, question card visible.

**sol1-table** (chapter "Solution 1: spot the pattern, then count"). Table with columns n | f(n), rows n = 1..8 filling as spoken:
line 1 row 1 (1→1); line 2 rows 2, 3 with working "3·1 = 3", "3·1+1 = 4"; line 3 rows 4–8 (9, 10, 12, 13, 27).
Line 4: two new columns appear: "n in base 2" (purple) and "f(n) in base 3" (green). Fill them:
| n | base 2 | f(n) | base 3 |
|1|1|1|1| |2|10|3|10| |3|11|4|11| |4|100|9|100| |5|101|10|101| |6|110|12|110| |7|111|13|111| |8|1000|27|1000|
Line 5: highlight row 6 (110₂ and 12 = 110₃, both tile rows pulse). Line 6: check-marks run down every row; caption-like label
"f copies n's base-2 digits, read in base 3".

**sol1-why** (6 lines). Left: "n = 6 = 110₂" → "2n = 12 = 1100₂" (a 0 tile slides onto the end, line 1). Right: "f(6) = 12 = 110₃" → "3·12 = 36 = 1100₃"
(a 0 tile slides on, line 2). Line 3: that new 0 flips to 1 on both sides: 1101₂ = 13 and 1101₃ = 37 (shown as "+1").
Line 4: "13 = 1101₂" tiles. Line 5: same tiles turn green with place values under them 27 · 9 · 3 · 1 → "27 + 9 + 1 = 37".
Line 6: "f(13) = 3·f(6) + 1 = 3·12 + 1 = 37" ✓ (the 12 comes from the table, row 6).

**sol1-count** (11 lines, hold 1.2). Left panel: running tally box. Right: base-3 tile rows.
- Line 1: label "values of f = base-3 numbers using only 0s and 1s".
- Line 2: "count those ≤ 1000" (one n per value).
- Line 3: six empty slots □□□□□□, each flips 0/1; "2⁶ − 1 = 63" (the −1 = all zeros). Tally: 63.
- Line 4: "111111₃ = 364 < 1000".
- Line 5: seven slots; "1000000₃ = 3⁶ = 729".
- Line 6: big reference row: **1000 = 1101001₃** with place values 729 · 243 · 81 · 27 · 9 · 3 · 1 under it and "729 + 243 + 27 + 1".
  Keep this row pinned at the top for the rest of the scene.
- Line 7: row "1 0 _ _ _ _ _" (5 blank slots), max "1011111₃ = 850 ≤ 1000" ✓, "2⁵ = 32". Tally: 63 + 32.
- Line 8: row "1 1 1 0 0 0 0" = 1053 > 1000, red ✗ (whole branch crossed out).
- Line 9: row "1 1 0 0 _ _ _", max "1100111₃ = 985" ✓, "2³ = 8". Tally: + 8.
- Line 10: rows "1101000₃ = 999" ✓ and "1101001₃ = 1000" ✓ (and greyed "1101010₃ = 1002 ✗" as a small note). Tally: + 2.
- Line 11: "63 + 32 + 8 + 2 = 105"; `Answer` badge "C · 105" with chime at the END of the line.

**sol2-order** (chapter "Solution 2: read 1000 in base two", 5 lines). Line 1: "bigger n → bigger f(n)" with a monotone row of dots
n = 1..8 → f = 1, 3, 4, 9, 10, 12, 13, 27 (arrows never cross). Line 2: "more digits → bigger" (e.g. 1000₃ = 27 vs 111₃ = 13).
Line 3: two equal-length strings aligned, first differing place circled. Line 4: "1000₃ = 27 > 111₃ = 9 + 3 + 1 = 13" (and in base 2: 8 > 4 + 2 + 1).
Line 5: label "f keeps the order".

**sol2-read** (6 lines, hold 1.2). Line 1: the row 1101001₃ = 1000 again, tiles all 0/1 glow. Line 2: same tiles recolour purple: "1101001₂".
Line 3: place values 64 · 32 · 16 · 8 · 4 · 2 · 1 under it, "64 + 32 + 8 + 1 = 105", then "f(105) = 1000". Line 4: "f(106) = 1101010₃ = 1002 > 1000" ✗.
Line 5: "n = 1, 2, …, 105 → 105 numbers", `Answer` "C · 105" (chime at line end). Line 6: tip pill "×base + digit ⟹ read the digits across".

**traps** (chapter "Common traps", 5 lines). One red trap card per choice, each with its sum:
- Line 1–2 (D 127): "2⁷ − 1 = 127 strings of up to 7 digits" then "1111111₃ = 1093 > 1000" ✗ (some strings too big).
- Line 3 (E 128): "2⁷ = 128 includes 0000000; f(n) is never 0".
- Line 4 (A 63): "2⁶ − 1 = 63 stops at 6 digits; misses 729 … 1000".
- Line 5 (B 104): "f(n) < 1000 drops n = 105 (f(105) = 1000)".

**variant** (chapter "Your turn: a variant"). Card: "Same f. How many n with f(n) ≤ 100?" Then **try2** pause, hold 5, `<Countdown seconds={5}>`.

**variant-sol** (5 lines, hold 1.2). Line 1: "100 = 10201₃" (place values 81 · 27 · 9 · 3 · 1: "81 + 2·9 + 1"), the 2 tile red.
Line 2: "100 is not a value of f". Line 3: arrow: 10201₃ → 10111₃ (the 2 becomes 1, the digits after it become 1).
Line 4: "10111₃ = 81 + 9 + 3 + 1 = 94 ≤ 100" ✓ (optionally grey "next value 11000₃ = 108 > 100"). Line 5: tiles turn purple "10111₂ = 16 + 4 + 2 + 1 = 23", Answer "23" (chime at line end).

**recap** (chapter "Recap", 3 lines, hold 1.5). Line 1: "×2 on n, ×3 on f ⟹ f(n) = n's base-2 digits read in base 3". Line 2: "order kept: limit → base 3 → read in base 2".
Line 3: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 127?" at 96 px, "127" in red `#ef4343`. Figure: big rule card "f(2n) = 3f(n)" / "f(2n+1) = 3f(n) + 1"
over a short n | f(n) strip (1→1, 2→3, 3→4, 4→9, …) and "f(n) ≤ 1000 ?". No 105, no base-2/base-3 tiles (that's the method), no choice row.
