# Build brief: 2026-12-25-odd-factors-gap-of-four

Question `amc_practice_amc10_mock_test_template:c4-091` (AMC 10, level 4)
Prompt: How many ordered pairs \((x,y)\) of integers satisfy \(x^2+6xy+5y^2=2025\)?
Choices: A 15, B 20, C 28, D 30, E 60. **Answer 30 (D).** Variant (same left side = 96): **8**.
Core trick: factor (x+y)(x+5y) = 2025; the gap 4y between the factors is always a multiple of 4 because 2025 leaves 1 when divided by 4.

Closest existing video: `2026-12-22-negative-factor-pairs` (m² − 3mn + 2n² = 2025, POSITIVE m and n). Judged not a duplicate: there every
factor pair gives integers and the work is the sign check; here every sign works and the work is the divide-by-4 check. Solution 2 and the
variant differ too. Don't publish the two back to back.

Hook pattern: **surprise** (factor gaps of 2025 are all multiples of 4). Sign-off: "See you at the next one!"
`narration.json` and `verify.py` are the contract: don't change maths or meaning. `captions` overrides hold the digit forms.
Line numbers are 0-based (`at()` index). px on 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.

## Global rules
- First factor x + y = green `#0cc281`, always left. Second factor x + 5y = violet `#7b61ff`, always right. Gap 4y / y = orange. Red `#ef4343` only for traps and fails.
- Never show 30 as a result (only as the neutral choice D) before sol1-count L5; L4 shows "15 + 15 = ?".
- Never show 15 as a count before sol1-count L2, or any count, "(x + y)(x + 5y)" or "4y" before sol1.
- Never show 8 as a count, or any ✓/✗ on a gap, before its line in variant-sol. (8 is also a factor there: "8 × 12".)
- Before sol1-four L4 don't claim on screen that every gap works in general. The intro shows it as a fact with examples, no reason and no link to x, y.
- "Gap" = second − first. It can be negative or 0; 0 is a multiple of 4. The word "remainder" may be a small label; the voice says "leaves".
- Pictures with lengths (rectangle, triangle) need positive sizes: put the note "picture: positive sizes; the algebra works for all integers" on the rectangle, and |2y|, |x + 3y| on the triangle.
- One idea per row, longest row ends before x ≈ 1880.

## Scenes
**intro** (2). Frame 0: big "2025" at the top with two cards "3" and "675" joined by ×. L0 the cards step (hard cuts) through 3 × 675, 5 × 405, 25 × 81.
L1 under the cards three rows: `675-3=672=4\times168`, `405-5=400=4\times100`, `81-25=56=4\times14`. No tally of pairs.

**question** (4). Full card from the first frame: "How many ordered pairs (x, y) of integers satisfy x² + 6xy + 5y² = 2025?" L0 underline "ordered pairs", then "integers".
L1 the terms x², 6xy, 5y², 2025 pulse as read. L2 chips A–E enter as read, all neutral. L3 no change (name line, no wordmark).

**asked** (2). Card shrinks to the top. L0 number line from −4 to 4, negative dots, 0 and positive dots light up, tag "all integers". L1 chips "(1, 2)" and "(2, 1)", labelled x and y,
with "≠" between them, tag "order matters: just an example" (neither solves the equation).

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices visible.

**sol1-factor** (4). L0 row `x^2+6x+5`, tag "imagine y = 1". L1 `1\times5=5`, `1+5=6`, then `(x+1)(x+5)`. L2 the row morphs: `x^2+6xy+5y^2=(x+y)(x+5y)`.
L3 rectangle, top-left (1040, 330). Width x + 5y = 240 + 5·56 = 520 (one x column, five y columns), height x + y = 240 + 56 = 296.
Pieces: x² (240×240), five strips 56×240 bracketed "5xy", bottom-left strip 240×56 "xy", five squares 56×56 bracketed "5y²" below. Labels outside the thin strips.
"5xy + xy = 6xy" lands on "makes six x y"; then the row gets ✓.

**sol1-back** (6). L0 `(x+y)(x+5y)=2025`, tags "first" and "second". L1 vertical subtraction `(x+5y)-(x+y)=4y`, both x struck. L2 pills `y=\dfrac{\text{second}-\text{first}}{4}` and `x=\text{first}-y`.
L3 `3\times675=2025`, `675-3=672`, `y=672\div4=168`. L4 `x=3-168=-165`, chip "(−165, 168)" ✓. L5 the y pill with "÷ 4" pulsing and an example `y=\dfrac{\text{gap }6}{4}=1.5` ✗, tagged "would be lost".

**sol1-four** (6). L0 `\text{first}\times\text{second}=2025`, tag "both positive, both odd"; two strips of 4-blocks with 1 or 3 blocks left over, tags "leaves 1" / "leaves 3".
L1 `(4a+1)(4b+3)=4(\dots)+3` with `1\times3=3` circled; the product tag "leaves 3" (also covers leaves 3 × leaves 1). L2 `2025=2024+1`, `2024=4\times506`, "leaves 1"; the L1 case gets a red ✗.
L3 two cases side by side: "1 and 1", "3 and 3"; second − first with the leftover blocks sliding off, only full 4-blocks left. L4 "gap = multiple of 4, so y is always an integer" ✓ (aha, the strong beat).
L5 `(-3)\times(-675)=2025`; `-675-(-3)=-672=4\times(-168)` ✓.

**sol1-count** (6). L0 `2025=3^4\times5^2`. L1 chips 0 1 2 3 4 under 3⁴ ("5 choices"), chips 0 1 2 under 5² ("3 choices"). L2 `5\times3=15`, then first → second "forced" with the example 675 → 3.
Under it the 15 first factors: 1, 3, 5, 9, 15, 25, 27, 45, 75, 81, 135, 225, 405, 675, 2025. L3 a second row, the same with minus signs, "+15". L4 `15+15=?`. L5 30, chip D green, chime at line end.

**sol2-square** (5). L0 `(x+3y)^2`. L1 `=x^2+6xy+9y^2`; compare 9y² with 5y², then `x^2+6xy+5y^2=(x+3y)^2-4y^2`. L2 `(x+3y)^2-4y^2=2025`, then `(x+3y)^2=2025+4y^2`, then `(x+3y)^2=45^2+(2y)^2`.
L3 pill `c^2=a^2+b^2` beside it. L4 right triangle, right angle at (1180, 730), leg 45 along the bottom to (1540, 730) (360 px), leg |2y| up to (1180, 506) (224 px): the true 28–45–53 shape. Hypotenuse |x + 3y|. Tag "signs ignored".

**sol2-list** (7). Call the hypotenuse h on screen. L0 `h^2-(2y)^2=45^2`, then `(h-2y)(h+2y)=2025`. L1 `\text{gap}=(h+2y)-(h-2y)=2\cdot(2y)`; table with 7 rows "pair | 2y = half the gap | h":
1·2025 | 1012 | 1013; 3·675 | 336 | 339; 5·405 | 200 | 205; 9·225 | 108 | 117; 15·135 | 60 | 75; 25·81 | 28 | 53; 27·75 | 24 | 51 (rows ≤ 70 px, scale the table to stay above y = 860).
L2 the 2y column glows, y column appears: 506, 168, 100, 54, 30, 14, 12, tag "y whole, so x = ±h − 3y is whole". L3 triangle 28–45–53: y = ±14, x + 3y = ±53 gives (11, 14), (−95, 14), (95, −14), (−11, −14); then `7\times4=28`.
L4 row 45·45 | 0 | 45: the triangle flattens to a segment; chips (45, 0), (−45, 0). L5 `28+2=30` ✓. L6 pills "Factoring: faster here" and "Complete the square: factors hard to spot".

**traps** (4). One red card per wrong choice, spoken card at full opacity, order A, B, C, E.
A 15: "positive only", `5\times3=15`, missing "(−3)(−675)" dashed. B 20: `3^4\times5` struck ("one 5 missing"), `5\times2=10`, `10\times2=20`, beside the correct `3^4\times5^2`.
C 28: `30-2=28`, missing chips (45, 0), (−45, 0) dashed. E 60: `30\times2=60`; "3 × 675 and 675 × 3 are already both in the 30".

**variant** (2). Card "x² + 6xy + 5y² = 96. How many ordered pairs (x, y) of integers?" No choices, no factor list.

**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.

**variant-sol** (6). L0 `(x+y)(x+5y)=96` and six cards: 1·96, 2·48, 3·32, 4·24, 6·16, 8·12, no gaps yet. L1 gaps 95, 46, 29 with ✗ one by one. L2 gap 20 ✓, gap 10 ✗. L3 gap 4 ✓, tally "2 pairs".
L4 from 4·24: factors (4, 24), (24, 4), (−4, −24), (−24, −4) give (x, y) = (−1, 5), (29, −5), (1, −5), (−29, 5); from 8·12: (8, 12), (12, 8), (−8, −12), (−12, −8) give (7, 1), (13, −1), (−7, −1), (−13, 1).
L5 `2\times4=8`, green, chime at line end.

**recap** (3). L0 `(x+y)(x+5y)=2025` with "+ +" and "− −" tags. L1 `y=\dfrac{\text{gap}}{4}`, `x=\text{first}-y`, "integers?" ✓. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb
Chip "AMC 10 Practice". Hook, 96 px: **"Think It's 15?"** ("15?" in red `#ef4343`). Figure: a big rectangle with "2025" inside as its area and "?" on two sides
(sides 520 × 296 as in sol1-factor, no inner pieces). No equation (it is the title), no 30, no choice row.

## Title / thumb pairs considered
1. **"x² + 6xy + 5y² = 2025: How Many? | AMC 10 Number Theory" + "Think It's 15?"** chosen
2. "Every Factor Gap in 2025 Is a 4 | AMC 10 Number Theory" + "Why Always 4?" (runner-up: gives away the key step, and "is a 4" isn't exactly true)
3. "One Equation, How Many Pairs? | AMC 10 Number Theory" + "2025 = ? × ?" (too generic)
4. "2025 Hides Seven Right Triangles | AMC 10 Problem" + "Legs of 45?" (only solution 2)
5. "Zero Counts in This 2025 Puzzle | AMC 10 Algebra" + "28 or More?" (gives the C trap away)
#1 beats #2: the real equation is searchable and gives nothing away, and the thumb adds the trap instead of repeating it.
Query test: "AMC 10 number theory problem", "integer solutions x^2 + 6xy + 5y^2 = 2025", "AMC 10 factoring ordered pairs": key words are in the title or the first description lines.
