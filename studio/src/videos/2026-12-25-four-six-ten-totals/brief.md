# Builder brief: 2026-12-25-four-six-ten-totals

Question `amc_practice_amc10_algebra_template:c3-022` (AMC 10, level 4): Positive real numbers a, b, c satisfy a + b + c = 4, a^2 + b^2 + c^2 = 6, a^3 + b^3 + c^3 = 10. What is the value of a^5 + b^5 + c^5?
Choices A 34, B 38, C 42, D 46, E 50. **Answer 34 (A)**; the numbers are 1, 1, 2.
Core trick: the three totals give the pairs total (5) and the product (2), which catch the numbers (or climb a power ladder).
Variant: sum 5, squares 9, cubes 17 → fifth powers **65** (the numbers are 1, 2, 2).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace the `CHAPTERS` line in its description with the chapter lines from tts.py.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned; the trap is the +2, +4, +6, +8 guess, which is not one of the five choices, so never say it is).
Line refs are 0-based.

Nearest sibling: `2026-12-25-fifth-power-trade-rule` (sum, squares and PRODUCT given; pairs 0). Here the cubes are given instead, so the product has to be found, and the main solution catches whole numbers. Keep the look different: use the **ladder** and the **two 3 × 3 tables** below, not that video's totals table and "trade rule" card. Publish the two far apart.

Title: "Totals Go 4, 6, 10: Fifth Powers Next? | AMC 10 Algebra". **Thumb hook: "Think it's 24?"**
Pairs considered: (1) the chosen one; (2) "Sum 4, Squares 6, Cubes 10: Find a⁵+b⁵+c⁵ | AMC 10 Algebra" + "Not 24!"; (3) "Three Totals Catch Three Numbers | AMC 10 Algebra" + "a⁵ + b⁵ + c⁵ = ?"; (4) "4, 6, 10, ?, ? What Comes Next? | AMC 10 Algebra" + "Not 16!"; (5) "Skip the Fourth Powers? | AMC 10 Algebra" + "4, 6, 10…".
(1) beat (2): it reads in one breath on a phone and still says "fifth powers", which people search for.

## Global rules
- All algebra, no geometric figure. Star visuals: the **ladder** (one rung per power) and the **two multiplication tables**.
- Colours: a purple `#7b61ff`, b blue, c orange (theme.ts; never the error red). Totals green `#0cc281`. Mixed pieces light yellow, a·b·c light green, cubes and squares light blue.
- Ladder: 5 rungs, bottom to top `a + b + c = 4`, `a² + b² + c² = 6`, `a³ + b³ + c³ = 10`, `a⁴ + b⁴ + c⁴ = ?`, `a⁵ + b⁵ + c⁵ = ?`. Rung centres y = 750, 620, 490, 360, 230; ladder centred x ≈ 480, width 760. "Up" is always a higher power.
- **34 only as a choice chip until `sol1-answer[2]`.** Do not highlight choice A before that line. `sol1-answer[1]` stops at "1 + 1 + 32 = ?".
- **Never show 18 before `sol2-climb[2]`.** Never show 1 or 2 as values of a, b, c before `sol1-test[4]` (c = 1) and `[5]` (a, b).
- The pairs total 5 not before `sol1-pairs[2]`; mixed total 14 not before `sol1-product[2]`; product 2 not before `sol1-product[4]`.
- **Variant: never show 65 before `variant-answer[6]`** (line 5 stops at "1 + 32 + 32 = ?"), nor 8, 28, 4 or the numbers 1, 2, 2 before their lines.
- The totals are SUMS: always label "a³ + b³ + c³ = 10", never "a³ = 10".
- Maths ≥ 48 px, one idea per row, rows end before x ≈ 1880, stage above y ≈ 860. Double backslashes in KaTeX JS strings.

## Scenes
**intro** (≤ 8 s). Frame 0: the ladder with 4, 6, 10 filled and the top two rungs "?".
- 0: 4, 6, 10 pulse on their words; dashed grey ghosts "16?" and "24?" land on rungs 4 and 5, with gap tags +2, +4, +6?, +8? between rungs. 1: the two ghosts turn red with a "?" stamp and shake off; both rungs go back to "?".

**question**: full card up from the first frame: "Positive real numbers a, b, c satisfy a + b + c = 4, a² + b² + c² = 6, a³ + b³ + c³ = 10. What is a⁵ + b⁵ + c⁵?" with chips A 34, B 38, C 42, D 46, E 50.
- 1: highlight a + b + c = 4. 2: highlight = 6, then = 10. 3: underline a⁵ + b⁵ + c⁵. 4: chips A, B, C light in turn. 5: D, E. All five chips keep the same style.

**asked**: 0: three clue cards "sum 4", "squares 6", "cubes 10". 1: a, b, c as "?" tiles; goal box "a⁵ + b⁵ + c⁵ = ?".

**try1** (pause): `<Countdown seconds={5}>`, question + chips visible.

**sol1-pairs** (chapter). 3 × 3 table for (a + b + c)(a + b + c): heads a, b, c across and down; cells 170 px, table centred x ≈ 480, y 260–770. Equation rows on the right (x ≈ 900–1850).
- 0: the three clue cards along the top (keep them small through all of sol1).
- 1: diagonal a², b², c² light on "three squares"; then ab, bc, ca light as matching pairs. Row: (a + b + c)² = a² + b² + c² + 2(ab + bc + ca).
- 2: 16 = 6 + 2(ab + bc + ca) → 10 = 2(ab + bc + ca) → ab + bc + ca = 5. New clue card "pairs 5".

**sol1-product**. TWO tables, left then right; both must stay on screen at line 3. Cells 130 px; left table centred x ≈ 480, right table centred x ≈ 1420, y 250–640; equation rows under each (y 680–850).
- 0: goal card "abc = ?".
- 1: left table: rows a, b, c; columns a², b², c². Diagonal a³, b³, c³ (light blue); the other six yellow: row a: ab², ac²; row b: a²b, bc²; row c: a²c, b²c.
- 2: under it: 4 · 6 = 24; 24 − 10 = 14; tag the six yellow cells "mixed: 14". The 10 flies from the cubes clue card.
- 3: right table: rows a, b, c; columns ab, bc, ca. Row a: a²b, abc, a²c; row b: ab², b²c, abc; row c: abc, bc², ac². The three abc cells (row a/col bc, row b/col ca, row c/col ab) light green; the six others yellow, and each links to its twin in the left table (short pulses in turn, no tangle of lines).
- 4: under it: 4 · 5 = 20; 20 − 14 = 6 = 3 · abc → abc = 2. New clue card "product 2".

**sol1-test**:
- 0: three big cards: sum 4 (a + b + c), pairs 5 (ab + bc + ca), product 2 (abc). 1: "Is one of them 1?".
- 2: (1 − a)(1 − b)(1 − c); then a = 1 makes the first bracket show 0, whole product 0 (note "example: a = 1"; remove it after the line).
- 3: = 1 − (a + b + c) + (ab + bc + ca) − abc, each piece appearing on its words. Small working note: "pick 1 or the letter from each bracket: one letter → −, two letters → +, three letters → −".
- 4: = 1 − 4 + 5 − 2 = 0; the values fly in from the cards; then c = 1, small note "the order doesn't matter".
- 5: a + b = 4 − 1 = 3; ab · 1 = 2 → ab = 2; then a = 1, b = 2, small "1 + 2 = 3 ✓, 1 × 2 = 2 ✓".

**sol1-answer**: tiles 1, 2, 1 for a, b, c, then reorder them to 1, 1, 2 with a label "a, b, c in some order".
- 0: three check rows: 1 + 1 + 2 = 4 ✓; 1 + 1 + 4 = 6 ✓; 1 + 1 + 8 = 10 ✓.
- 1: 1⁵ + 1⁵ + 2⁵ = 1 + 1 + 32 = ?, with 2⁵ = 2·2·2·2·2 = 32 as a side note. 2: = 34; chip **34 · A**, light confetti, chime at the END of the line.

**sol2-rule** (chapter): 0: the ladder is back: 4, 6, 10, ?, ?, a small climber dot on rung 3. Hide the tiles 1, 1, 2.
- 1: (1 − a)(1 − b)(1 − c) morphs to (t − a)(t − b)(t − c).
- 2: = t³ − 4t² + 5t − 2; above it, faint, t³ − (sum)t² + (pairs)t − (product).
- 3: "t = a, b or c" → t³ − 4t² + 5t − 2 = 0, then the three terms cross over: t³ = 4t² − 5t + 2, boxed as "the climbing rule".

**sol2-climb**: ladder left, rows right.
- 0: "× t" on the rule: t⁴ = 4t³ − 5t² + 2t.
- 1: three stacked rows: a⁴ = 4a³ − 5a² + 2a, the same for b and c; sum line: a⁴ + b⁴ + c⁴ = 4(a³ + b³ + c³) − 5(a² + b² + c²) + 2(a + b + c).
- 2: 10, 6 and 4 fly from the rungs: 4·10 − 5·6 + 2·4 = 40 − 30 + 8 = 18; rung 4 fills, climber moves up.
- 3: "× t": t⁵ = 4t⁴ − 5t³ + 2t²; rungs 4, 3 and 2 light up (18, 10, 6).
- 4: a⁵ + b⁵ + c⁵ = 4·18 − 5·10 + 2·6. 5: = 72 − 50 + 12 = 34 ✓; top rung fills (soft chime). 6: two tip cards: "A small whole number passes the test → catch the numbers"; "No nice numbers → climb the ladder".

**traps** (chapter):
- 0: ladder guess 4, 6, 10, 16, 24 with gaps +2, +4, +6, +8; 16 and 24 struck red.
- 1: real ladder 4, 6, 10, 18, 34 with gaps +2, +4, +8, +16; beside it 1 + 1 + 2, 1 + 1 + 4, 1 + 1 + 8, 1 + 1 + 16, 1 + 1 + 32, the two 1s grey, the last number highlighted.
- One card per choice, struck red after its line. Keep the right line "4·18 − 5·10 + 2·6 = 34" at the top for comparison.
- 2, B: 4 + 6 + 10 + 18 = 38. 3, C: 72 − 50 + 2·**10** = 42. 4, D: 72 − 50 + **4**·6 = 46. 5, E: 4·18 − 5·**6** + 2·**4** = 72 − 30 + 8 = 50. The wrong numbers in red.

**variant** (chapter): new card. 0: a + b + c = 5; a² + b² + c² = 9. 1: a³ + b³ + c³ = 17; "a⁵ + b⁵ + c⁵ = ?". The card says "positive real numbers a, b, c".
**try2** (pause): `<Countdown seconds={5}>`, variant card visible, prompts "pairs = ?" and "product = ?".
**variant-answer**: three result cards fill in (pairs, mixed, product).
- 0: 25 = 9 + 2(pairs) → pairs = 8. 1: 5·9 = 45; 45 − 17 = 28 (mixed). 2: 5·8 = 40; 40 − 28 = 12 = 3·abc → abc = 4.
- 3: 1 − 5 + 8 − 4 = 0 → one number is 1. 4: the other two: add to 5 − 1 = 4, multiply to 4 ÷ 1 = 4 → 2 and 2; small check 1 + 4 + 4 = 9 ✓, 1 + 8 + 8 = 17 ✓.
- 5: 1⁵ + 2⁵ + 2⁵ = 1 + 32 + 32 = ?. 6: = 65, chime at the END of the line.

**recap** (chapter): 0: "power totals" feed three cards: sum, pairs, product. 1: split into two pictures: a "1?" test tile, and the ladder (no values). 2: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`. Check the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's 24?" at 96 px, "24?" in red. Figure: the ladder, big, rungs from the bottom "a + b + c = 4", "a² + b² + c² = 6", "a³ + b³ + c³ = 10", then a skipped blank rung and a green top rung "a⁵ + b⁵ + c⁵ = ?". No choices, no 18, no 34, no 1, 1, 2. Check that the exponents read at scale 0.25.
