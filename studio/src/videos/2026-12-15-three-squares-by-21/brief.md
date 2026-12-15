# Builder brief: 2026-12-15-three-squares-by-21

Question `amc_practice_amc10_number_theory_template:c3-010` (AMC 10, level 5): how many ordered triples (a, b, c),
1 ≤ a, b, c ≤ 21, have a² + b² + c² divisible by 21? Choices A 384, B 392, C 432, D 441, E 512. Answer **441 (D)**.
`verify.py` asserts every number below (brute force 441; case split 432 + 9; grid 9 × 49; variant 9).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: real-world setup (three friends each pick a number 1–21). Sign-off: "Keep that pencil moving!"
(`<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`).
Title: "a²+b²+c² Divisible by 21: How Many? | AMC 10 Number Theory". Thumb hook (chosen with the title): **"Think It's 432?"**.
59 narration lines; `caption_digits: true` + a `captions` map (math lines) are already in narration.json.

## Colors (use everywhere, sol1 AND sol2 AND thumb)
Square remainder mod 7 decides a number's color:
- color "1" (square leaves 1): green `#0cc281`: 1, 6, 8, 13, 15, 20 (n ≡ 1 or 6 mod 7)
- color "2" (square leaves 2): purple `#7b61ff`: 3, 4, 10, 11, 17, 18 (n ≡ 3 or 4 mod 7)
- color "4" (square leaves 4): amber `#f59e0b`: 2, 5, 9, 12, 16, 19 (n ≡ 2 or 5 mod 7)
- grey `#9ca3af` (square leaves 0): 7, 14, 21
Multiples of 3 inside each color: green 6, 15; purple 3, 18; amber 9, 12 (two each, four others each).
Label each color group by its remainder digit ("1", "2", "4", "0"), not by a color name (narration says "the colors one, two and four").

## Global rules
- Never highlight choice D / show 441 as THE answer before `sol1-sevens` line 3. No green answer badge earlier.
  432 appears on `sol1-colors` line 5 as a derivation (choice C): style it neutral, not as an answer.
- The 3×7 grid must not appear before `sol2-grid` line 0. "9 × 49" not before `sol2-count` line 3.
- "21³ ÷ 21 = 441" only on `traps` line 5. Variant answer 9 not before `variant-answer` line 4; the 9 pairs list on line 5.
- No animated counter running up through choice values (384/392/432/441/512).
- Stage above y ≈ 860; KaTeX ≥ 48 px (`\dfrac` not needed); rows end before x ≈ 1880.
- Spoken = shown: every number the voice says is on screen at that line.

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure from frame 0): three friend avatars/cards (simple circles labelled a, b, c,
no faces needed), each holding a number card "1–21". Line 0: the cards show "?". Line 1: each card gets a small "²", a "+"
joins them, then "÷ 21 ?" appears. No real numbers picked (do not show an example triple that works or fails).

**question**: full question card by ~8 s: "How many ordered triples (a, b, c) of integers with 1 ≤ a, b, c ≤ 21 have
a² + b² + c² divisible by 21?" (KaTeX). Choices row A 384, B 392, C 432, D 441, E 512 (Choices helper), each pill pops on
its spoken name in lines 3–4. Line 2 = name line (no wordmark needed).

**asked**: line 0: two chips "(1, 2, 3)" and "(3, 2, 1)" with "≠" between ("different triples"). Line 1: "21 = 3 × 7" then
two goal boxes "÷ 3 ✓" and "÷ 7 ✓" joined by "AND" (Mark sweep on AND).

**try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-three** (chapter "Solution 1: Sort by Remainders"): left table, header "n | n² | remainder ÷ 3".
Line 1: rows 1→1→1, 2→4→1, 3→9→0 appear one by one. Line 2: rule card "multiple of 3 → 0, any other → 1".
Line 3: three slots a² + b² + c², each shows 0 or 1; example animation: slot values flip 1,1,0 → total 2, then 1,1,1 → 3
(use only remainders, no specific a, b, c). Line 4: two green outcome cards "0 + 0 + 0" (all multiples of 3) and
"1 + 1 + 1 = 3" (none); the 1/2-non-multiple totals (1, 2) get red ✗. Keep these two cards as a small "Rule for 3:
all or none" sticky (top-right) for the rest of solution 1.

**sol1-seven**: table "n | n² | remainder ÷ 7" for n = 1..7: 1→1→1, 2→4→4, 3→9→2, 4→16→2, 5→25→4, 6→36→1, 7→49→0.
Line 0 builds the n and n² columns, line 1 fills the remainder column in order (one, four, two, two, four, one, zero).
Line 2: the distinct set {0, 1, 2, 4} boxed. Line 3: "4 + 4 + 4 = 12" → "total 0 or 7" (a mini number line 0…12 with 0
and 7 marked; 14 crossed off past 12). Line 4: "0 + 0 + 0" card (grey). Line 5: "1 + 2 + 4 = 7" card in green/purple/amber
chips. Optionally flash two failing tries in red at 0.5 opacity (e.g. 4 + 2 + 2 = 8, 1 + 1 + 4 = 6) — only if they are
on screen briefly and the voice covers them with "Nothing else adds to seven"; these exact sums are verified true.

**sol1-colors**: the 21 numbers as chips sorted into four colored rows (green, purple, amber, grey; lists above).
Line 0: numbers 1–21 fly into their rows in order. Line 1: count badges "6", "6", "6", "3". Line 2: three slots a, b, c;
the colors shuffle through the 6 orders (G P A, G A P, P G A, P A G, A G P, A P G) with a "×6" counter (slide one, ghosts).
Line 3: ring the multiples of 3 (6, 15 | 3, 18 | 9, 12) with a white outline; each row shows "2 + 4".
Line 4: "all multiples of 3: 2 × 2 × 2 = 2³ = 8", "none: 4 × 4 × 4 = 4³ = 64". Line 5: "8 + 64 = 72 per order",
"6 × 72 = 432" (neutral color).

**sol1-sevens**: grey row 7, 14, 21. Line 0: highlight it. Line 1: 21 gets the multiple-of-3 ring; triple chip
"(21, 21, 21)" → "1". Line 2: 7 and 14 in three slots, "2 × 2 × 2 = 2³ = 8", then "1 + 8 = 9". Line 3: "432 + 9 = 441"
big, answer badge, choice D highlights green, chime at END of the line.

**sol2-grid** (chapter "Solution 2: The 3 × 7 Grid"): 3 rows × 7 columns, row header "÷3 remainder" 0, 1, 2 (top to
bottom), column header "÷7 remainder" 0..6 (left to right). Cells (verified in verify.py):
- row 0: 21, 15, 9, 3, 18, 12, 6
- row 1: 7, 1, 16, 10, 4, 19, 13
- row 2: 14, 8, 2, 17, 11, 5, 20
Line 0: empty grid draws. Line 1: headers appear; then numbers 1→21 drop into their cells IN ORDER (1 at row 1 col 1, 2 at
row 2 col 2, 3 at row 0 col 3, …) so the diagonal walk is visible. Line 2: all 21 cells filled, "21 numbers = 21 cells";
pick one cell (e.g. 10) and show "row 1 + column 3". Line 3: tint the column headers in the mod-7 colors (col 0 grey,
cols 1 & 6 green, cols 2 & 5 amber, cols 3 & 4 purple); rows get a "rule for 3" bracket, columns a "rule for 7" bracket.
Cell numbers take their column's color (matches solution 1).

**sol2-count**: left = rows panel, right = columns panel. Line 0: "1 + 2³ = 1 + 8 = 9" (row 0 for all three; or rows 1/2
each). Line 1: "column 0: 1". Line 2: "6 orders × 2 × 2 × 2 = 6 × 8 = 48" with the color pairs (green cols 1, 6; purple 3, 4;
amber 2, 5). Line 3: "1 + 48 = 49" then "9 × 49 = 441" (green; no second chime needed, or a soft one at line end).
Line 4: tip card "Divisor = two parts with no common factor → split it" (21 = 3 × 7).

**traps** (chapter "Common traps"): five choice cards, wrong ones red border, each with its sum:
C "432 = case 1 only (9 × 48)", B "392 = 8 × 49 (missed: all multiples of 3)", A "384 = 8 × 48 (missed both)",
E "512 = 2⁹ (no 3, no 7)". Line 4: a check table: column "multiple of 9?" → 432 ✓, 441 ✓, others ✗; column
"multiple of 49?" → 392 ✓, 441 ✓, others ✗; only 441 row all ✓ (green). Line 5: "21³ ÷ 21 = 441" with a
"guess ≠ proof" tag (amber, not green). Leave 9261 off screen (not spoken).

**variant** (chapter "Your turn: a variant"): card "How many ordered pairs (a, b), each from 1 to 15, make a² + b²
divisible by 15?" No choices. **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.

**variant-answer**: Line 0: "15 = 3 × 5". Line 1: "0 + 1 = 1 ✗, 1 + 1 = 2 ✗, 0 + 0 ✓" → "both multiples of 3".
Line 2: squares ÷ 5 table n = 1..5: 1→1, 2→4, 3→4 (9), 4→1 (16), 5→0 (25); set {0, 1, 4}. Line 3: "0 + 0" and "1 + 4 = 5".
Line 4: "both 0: 1", "1 and 4: 2 × 2 × 2 = 8", "1 + 8 = 9". Line 5: "1 × 9 = 9" and the 9 pairs as chips:
(3, 6) (3, 9) (6, 3) (6, 12) (9, 3) (9, 12) (12, 6) (12, 9) (15, 15). Answer badge 9, chime at line end.
Line 6: "15 × 15 ÷ 15 = 15 ✗" in red vs "9 ✓" (spoken: "a one in fifteen guess would say fifteen").

**recap** (chapter "Recap", hold 1.5): line 0 card "÷ 21 → test ÷ 3 and ÷ 7 separately"; line 1 "list square remainders →
count each part → multiply" (3 step chips); line 2 SignOff.

## Thumb (`<slug>-thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: "Think It's **432**?" (432 in red `#ef4343`). Figure: big KaTeX
"a² + b² + c²" with "÷ 21" below it, and to the right a compact 3×7 grid of the 21 numbers colored by column (the
sol2 grid, no headers). No answer (never 441), no choices row, no captions. Title shares no words with the hook.

## Title pairs considered (title / thumb hook)
1. "a²+b²+c² Divisible by 21: How Many?" / "Think It's 432?"  ← chosen: search words (squares, divisible by 21) up front,
   thumb carries the trap.
2. "Square 3 Numbers, Divide by 21" / "Pick 1 to 21"  (runner-up: vaguer, less searchable)
3. "Three Squares, One 21: How Many Triples?" / "432 or 441?"  (63 chars with suffix, too long; thumb leaks the answer)
4. "Is It 432? Three Squares and 21" / "Divisible by 21?"  (trap duplicated, weaker search)
5. "Pick 3 Numbers to 21, Square, Add" / "Split 21 = 3 × 7"  (method leak, long)
