# Builder brief: 2026-12-25-ruler-across-two-pins

Question `amc_practice_amc10_counting_template:c5-117` (AMC 10, level 4, no figure in the bank). On-screen text, exact:
"The \(16\) points \((x,y)\) with \(x\) and \(y\) each in \(\{0,1,2,3\}\) are marked. How many different lines pass through at least two of the marked points?"
Choices A 58, B 62, C 70, D 72, E 120. Answer **B, 62**. Variant: 4 dots across, 3 tall (12 dots) → **35**.
Core trick: count pairs of points (120), then correct every line that holds 3 or 4 points.
`verify.py` (brute force of both solutions, traps, variant, the example lines) passes. 59 narration lines. `caption_digits: true` plus a `captions` map: if you reword a line, change its key there too.
Hook pattern: **real-world setup** (pins and a ruler). Sign-off: `<SignOff text="Happy solving!" />`. Line numbers (L0…) start at 0 within each scene, as in `at(scene, i)`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Near relatives, not duplicates: `2026-12-15-tic-tac-toe-cube-lines` (4×4×4 cube, lines through 3 or more points, solved by hops),
`2026-12-01-grid-line-dodge` (pigeonhole on the same 16 dots).

## Packaging
Title + thumb-hook pairs considered:
1. **"16 Dots: How Many Different Lines? | AMC 10 Counting" + "Got Them All?"** (chosen, 51 chars)
2. "Can You Count Every Line on a 4×4 Grid? | AMC 10 Counting" + "Any Two Pins" (runner-up)
3. "One Ruler, 16 Pins: How Many Lines? | AMC 10 Counting" + "Try Every Slant"
4. "It Looks Easy: Join Any 2 of 16 Dots | AMC 10 Counting" + "How Many Lines?"
5. "62 or 120? Lines Through 16 Dots | AMC 10 Counting" + "Count Again"
Pair 1 beats pair 2 because the whole puzzle fits in its first 34 characters, so a phone feed shows all of it.
**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook lines "Got" / "Them All?" (second line error red). Figure on the right: the 4×4 dots, big, with four drawn lines running past the
dots, one each through (0,1)-(2,2), (0,0)-(1,2), (1,0)-(2,3), (0,3)-(3,2); a ruler lies along the first. Each of these lines holds exactly two dots, so nothing hints at crowded lines. No numbers, no choices.

## Shared pieces
- **Board (main):** dot (x, y), maths coordinates, y up: `X = 260 + 150x`, `Y = 680 − 150y` → dots span x 260–710, y 230–680, radius 16, ink. Square spacing, equal both ways. It keeps this position in every scene that uses it.
- **Lines** run past the dots: clip every full line to the box x 160–810, y 130–780. Stroke 8, one line per dot set, never drawn twice. Equations live at x = 900–1860.
- **Colours:** rows and columns green `#0cc281`, long diagonals violet `#7b61ff`, shorter three-dot diagonals amber `#f59e0b`, two-dot corner diagonals grey, slants of solution 2 blue `#2f8fe0`.
- **Dot sets:** long diagonals (0,0)-(3,3) and (0,3)-(3,0). Three-dot diagonals: (0,1)(1,2)(2,3); (1,0)(2,1)(3,2); (0,2)(1,1)(2,0); (1,3)(2,2)(3,1).
  Corner diagonals (two dots): (0,2)(1,3); (2,0)(3,1); (0,1)(1,0); (2,3)(3,2).
- **Board (variant):** 4 across, 3 tall: `X = 260 + 150x`, `Y = 605 − 150y` (y = 0, 1, 2) → dots y 305–605. Clip lines to x 160–810, y 205–705.

## Global rules
- 62, or any highlight on choice B, not before sol1-answer L1 (badge + chime at the END of the line). The plain choices row is fine.
- Before sol1-repeat never show one line through three or more dots, and don't hint that lines repeat (intro, question, asked use only two-dot lines).
- "120" is always tagged "pairs", never "lines", except the trap card, where that mix-up is the point.
- No running counter of lines that passes through 58, 62, 70 or 72 before sol1-answer. In solution 2 write the five group counts without partial sums (8 + 10 + 24 + 12 + 8, not 18, 42, 54).
- In sol2 never leave more than one slant's lines on the board at full strength: fade the earlier ones out, or it reads as a tangle.
- Variant: 66, 15, 16, 35 and the crowded lines not before their lines in variant-answer.
- Don't put C(16, 2) or "slope" on screen, since the voice never explains them; use "slant" and "2 across, 1 up".
- Stage above y ≈ 860. Maths ≥ 48 px.

## Scenes
1. **intro** (2 lines, ≤ 8 s). Frame 0: board with 16 pins (dots with a small highlight) and a ruler resting on (0,1) and (2,2). L0: a pencil draws that line along the ruler; the ruler turns to (0,0)-(1,2), second line. L1: "How many lines?" at the right.
2. **question** (2 lines). Full question card at the right with the choices row from L0, board at the left. L0: axis labels 0 1 2 3 under the columns and left of the rows (outside the line box), Mark "16 points"; L1: Mark "different lines" and "at least two".
3. **asked** (4 lines). L0: name line, no wordmark. L1: braces "4 across", "4 tall". L2: tag "at least 2 dots"; line (0,1)-(2,2), then the line (1,0)-(2,3), drawn one at a time. L3: tag "each different line: once".
4. **try1** pause, `<Countdown seconds={5}>`, question, board and choices visible.
5. **sol1-pairs** (4 lines). L0: dots A = (0,1) and B = (2,2) pulse, the one line through them draws; tag "2 dots → 1 line". L1: A pulses, tag "16 choices"; the other 15 dots pulse, "15 choices". L2: arrows A→B and B→A,
   "same pair", "÷ 2". L3: `\dfrac{16 \times 15}{2} = 120`, tag "pairs of dots".
6. **sol1-repeat** (6 lines). L0: "120 lines?" with an amber question mark; bottom row pulses. L1: arcs BELOW the bottom row (y 700–800): three from (0,0), two from (1,0), one from (2,0), each group in its own shade; `3 + 2 + 1`. L2: `= 6 pairs`;
   the arcs melt into ONE green line, tag "counted 6 times". L3: six tally ticks, five struck out, `6 − 5 = 1`; card "4 dots: take away 5". L4: amber line (0,1)(1,2)(2,3), its three pairs flash, `3 − 2 = 1`; card "3 dots: take away 2".
   L5: blue line (0,1)-(2,2); card "2 dots: already right". The three cards stay stacked at the right.
7. **sol1-hunt** (5 lines). L0: tag "3 dots or more?". L1: two equal hop arrows (0,0)→(1,1)→(2,2), tag "2 equal hops". L2: braces "3 steps" along the bottom and up the side (three steps between four dots). L3: hops of 2 across from (0,1): first lands
   on (2,1), the second lands off the board at x = 4 (X = 860, red ✗), `2 + 2 = 4 > 3`; then the rule "one hop: at most 1 across, at most 1 up or down". L4: three small icons, row, column, diagonal; the line (0,0)-(1,2) shows as "2 dots at most".
8. **sol1-lines** (4 lines). L0: four rows sweep in green, then four columns; `4 + 4 = 8`. L1: rows and columns fade to 20 %, two long diagonals draw in violet; `8 + 2 = 10`, tag "4 dots each". L2: the four amber diagonals draw, each dot pulsing 1-2-3;
   `4` with tag "3 dots each". L3: the four grey corner diagonals draw, tag "2 dots: no fix".
9. **sol1-answer** (2 lines, hold 1.5). Board stays with violet and amber lines, rows and columns faint. L0: `10 × 5 = 50`, `120 − 50 = 70`. L1: `4 × 2 = 8`, `70 − 8 = 62`; badge "B  62", chime at line end.
10. **sol2-flat** (4 lines). Clear board; table at the right with columns "slant" and "lines". L0: empty table. L1: rows and columns, entry "rows + columns: 8". L2: hop arrow "1 across, 1 up", then the five parallel lines (long violet, two amber, two grey) one after another.
    L3: tag 5; mirror them, `5 + 5 = 10`, entry "1 and 1: 10".
11. **sol2-steep** (7 lines). L0: hop arrow (0,0)→(2,1). L1: the six possible left dots glow: x ∈ {0, 1}, y ∈ {0, 1, 2}; a try from (2,0) runs off the board (red ✗). L2: ONE blue segment slides through the six starts and leaves faint ghosts; `2 × 3 = 6`.
    L3: four small slant icons: 2 across 1 up, 2 across 1 down, 1 across 2 up, 1 across 2 down. L4: `4 × 6 = 24`, entry "2 and 1: 24". L5: segment (0,0)→(3,1) slides up through starts y = 0, 1, 2; `4 × 3 = 12`, entry "3 and 1: 12".
    L6: segment (0,0)→(3,2), starts y = 0, 1; `4 × 2 = 8`, entry "3 and 2: 8".
12. **sol2-answer** (3 lines, hold 1). L0: hop arrow (0,0)→(2,2) over the violet diagonal, passing through (1,1); tag "same line". L1: `8 + 10 + 24 + 12 + 8 = 62`, tick, soft chime at line end. L2: tip card "Few crowded lines? Count pairs. Then check by slant."
13. **traps** (4 lines), one red card at a time, small board beside it. L0 A: `120 − 50 − 4 × 3 = 58`, an amber line with three tallies all struck out disappears; "take away 2, not 3". L1 C: `120 − 50 = 70`, the four amber diagonals flash, "4 × 2 missing".
    L2 D: `120 − 8 × 5 − 4 × 2 = 72`, the two violet diagonals flash, "2 × 5 missing". L3 E: `120` with tag "pairs ≠ lines", the bottom row's six arcs beside one line.
14. **variant** (2 lines). Variant board and card: "12 points (4 across, 3 tall) are marked. How many different lines pass through at least two of the marked points?" No choices, no lines drawn.
15. **try2** pause, `<Countdown seconds={5}>`, variant card and board visible.
16. **variant-answer** (5 lines, hold 1.5). L0: `\dfrac{12 \times 11}{2} = 66`. L1: three rows in green, `3 × 5 = 15`. L2: four columns in green, then amber diagonals (0,0)(1,1)(2,2); (1,0)(2,1)(3,2); (0,2)(1,1)(2,0); (1,2)(2,1)(3,0). L3: `8 × 2 = 16`.
    L4: `66 − 15 − 16 = 35`, badge, chime at line end.
17. **recap** (3 lines, hold 1.5). Main board. L0: chips "count pairs" → "fix crowded lines". L1: cards "4 dots: 6 pairs, take away 5" and "3 dots: 3 pairs, take away 2" beside a violet and an amber line. L2: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
