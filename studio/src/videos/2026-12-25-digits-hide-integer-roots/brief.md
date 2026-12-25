# Builder brief: 2026-12-25-digits-hide-integer-roots

Question `amc_practice_amc10_mixed_template:c1-127` (AMC 10, level 4).
A three-digit number has digits a, b, c in that order. For how many such numbers are both roots of ax² + bx + c = 0 integers (they may be equal)?
Choices A 19, B 32, C 44, D 51, E 90. **Answer 51 (D)** (two brute forces in `verify.py`; matches the bank).
Core trick: factor as a(x + u)(x + v), so a divides b and c; count c = 0 (32) and c > 0 (19). Second way: put in x = 10, and the number itself is a(10 + u)(10 + v) with no carrying: 22 starters, times a.
Related, not a duplicate: `2026-12-25-fifty-fifty-root-pairs` (leading coefficient 1, bounds of 50, a dot grid). Keep the look different: here the hero visuals are DIGIT TILES and the STARTER TABLE.
Variant: each digit at most 6 → **30** (14 + 6 + 4 + 2 + 2 + 2).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. 60 lines; captions with maths are in `captions` (keyed by the exact spoken line: if you reword a line, change its key too).
Hook pattern: **surprise** (as assigned): 12 × 13 = 156 solves x² + 5x + 6 = 0. It pays off in `sol2-ten`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Which 3-Digit Numbers Hide Integer Roots? | AMC 10 Algebra" (58 chars). **Thumb hook: "What's inside 156?"**
Pairs considered: (1) the chosen one; (2) "12 × 13 Solves This Quadratic. Why? | AMC 10 Algebra" + "Pure luck?"; (3) "Turn a Number Into a Quadratic | AMC 10 Algebra" + "Try 156!"; (4) "The Zero Trap: Count the Quadratics | AMC 10 Algebra" + "Missed some?"; (5) "32 or 51? Digits With Integer Roots | AMC 10 Algebra" + "Count them all!".
(1) beat (2) because it states the actual question and holds the search words "integer roots", while (2) gives away the second solution.

Line refs are `scene[line]`, 0-based.

## Global rules
- Digit colours all video: a = purple `#7b61ff`, b = green `#0cc281`, c = amber `#d97706`. u and v are dark text `#333`. Red `#ef4343` only for traps and broken rules.
- **Digit tiles**: three square tiles (150 px, gap 16) holding a, b, c. They are the recurring object; a tile's digit flies down into its coefficient slot in the equation. Write the coefficient 1 faintly ("1x²") the first time, then x².
- Never show 51 as a total, or highlight D, before `sol1-nonzero[9]` (the neutral choice row is fine). Never show 32 as a total before `sol1-zero[5]`, nor 19 before `sol1-nonzero[8]`. No live running counter.
- In the intro and question, never write 156 = (10 + 2)(10 + 3) or explain the hook. That waits for `sol2-ten[3]`.
- Row counts in every table appear on their own line, not before. Never show 30 before `variant-a[3]`, nor any variant row before `variant-a`.
- Roots are −u and −v; always write the factors with PLUS signs: (x + u)(x + v).
- Never write a number followed by "!" on screen (it reads as a factorial).
- Maths ≥ 48 px, except the starter table cells (≥ 40 px). Rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes; `\dfrac` for fractions.

## Scenes
**intro** (≤ 8 s). Frame 0: tiles 1, 5, 6 centred at y ≈ 420, with "12 × 13 =" to their left. On "solved a quadratic" the tiles' digits drop into 1x² + 5x + 6 = 0 at y ≈ 660, with a "?" over the equation. No roots shown yet.

**question** (the FULL card is up from line 0: letter tiles a b c, "ax² + bx + c = 0", "For how many three-digit numbers are both roots integers? (They may be equal.)", choice row)
- line 0: tiles a, b, c pop in order. Line 1: the equation, then "both roots integers", is underlined. Line 2: "(They may be equal.)" is underlined. Line 3: each choice lights as read. Line 4: name line, nothing new.

**asked**
- line 0: tiles 1 5 6 → x² + 5x + 6 = 0, digits travel.
- line 1: roots −2 and −3 with a small check: (−2)² + 5(−2) + 6 = 4 − 10 + 6 = 0 and (−3)² + 5(−3) + 6 = 9 − 15 + 6 = 0. Tag "156 counts ✓".
- line 2: letter tiles: a "1 to 9", b "0 to 9", c "0 to 9".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-signs** (chapter). Equation on top; algebra rows build down the right side.
- line 0: number line with a "?" on the positive side.
- line 1: under ax², bx, c write "> 0", "≥ 0", "≥ 0" → "total > 0". The positive side of the number line gets a red strike.
- line 2: two dots on the zero-or-negative side, labelled −u and −v; "u ≥ 0, v ≥ 0". Dots at −2 and −3 are fine as a sketch; label them with letters only.
- line 3: ax² + bx + c = a(x + u)(x + v).
- line 4: in-between row a(x² + (u + v)x + uv), then b = a(u + v), matching terms glow green.
- line 5: c = a · u · v, amber. Then "u and v are integers → a divides b, a divides c".

**sol1-zero**: tiles with c = 0. Table on the right: a | b can be | count.
- line 0: ax² + bx = 0 → x(ax + b) = 0 → x = 0.
- line 1: ax + b = 0 → x = −b/a → "b is a multiple of a (0 counts)".
- line 2: row a = 1: 0 1 2 3 4 5 6 7 8 9 → 10. Small note at b = 0: "100: both roots are 0, equal roots are fine".
- line 3: rows a = 2: 0 2 4 6 8 → 5 ; a = 3: 0 3 6 9 → 4 ; a = 4: 0 4 8 → 3, each on its phrase.
- line 4: rows a = 5, 6, 7, 8, 9: "0 or a" → 2 each ; 5 × 2 = 10.
- line 5: 10 + 5 + 4 + 3 + 10 = 32 ; badge "c = 0: 32".

**sol1-nonzero**: badge "c = 0: 32" stays top right. Left: rules b = a(u + v) ≤ 9, c = a·u·v ≤ 9. Right: a table of (u, v) chips per value of a.
- line 0: "c ≠ 0 → u ≥ 1, v ≥ 1, u ≤ v" ; note "same pair in the other order = same number".
- line 1: a = 1 → u + v ≤ 9 and uv ≤ 9.
- line 2: chips (1,1) … (1,8). Under v = 9: 1 + 9 = 10, struck in red.
- line 3: chips (2,2), (2,3), (2,4) ; (3,3). Struck: 2 × 5 = 10, 3 × 4 = 12, 4 × 4 = 16. Then 8 + 3 + 1 = 12.
- line 4: a = 2 → 2 × 4 = 8 ✓, 2 × 5 = 10 ✗ → sum ≤ 4, product ≤ 4. Chips (1,1) (1,2) (1,3) (2,2) → 4. Their numbers: 242, 264, 286, 288.
- line 5: a = 3 → ≤ 3. Chips (1,1) (1,2) → 2. Numbers 363, 396.
- line 6: a = 4 → ≤ 2. Chip (1,1) → 1. Tiles 4 8 4: 4x² + 8x + 4 = 4(x + 1)(x + 1).
- line 7: a = 5: 5 × (1 + 1) = 10 ✗ ; rows 6 to 9 grey out.
- line 8: 12 + 4 + 2 + 1 = 19 ; badge "c ≠ 0: 19".
- line 9: the badges slide together: 32 + 19 = 51 → answer chip **51 · D**, light confetti, chime at the END of the line.

**sol2-ten** (chapter)
- line 0: the intro frame returns: 12 × 13 = 156, x² + 5x + 6. On "ten" every x flips to 10.
- line 1: a · 10² + b · 10 + c = 100a + 10b + c ; the three terms collapse into the tiles a b c.
- line 2: number = a(10 + u)(10 + v), directly under a(x + u)(x + v), so the match shows.
- line 3: 156 = (10 + 2)(10 + 3) → u = 2, v = 3 → roots −2 and −3.
- line 4: 12 × 15: 10 + 2, 10 + 5 → 2 × 5 = 10 in red over the units tile, "won't fit in one digit". Small side note: 180 is x² + 8x, with roots 0 and −8, so it comes from 10 × 18.

**sol2-list**: the **starter table** (keep it as a component, `variant-a` reuses it). Rows, left aligned, cells about 125 px wide:
| row | cells | count |
|---|---|---|
| 10 × | 100 110 120 130 140 150 160 170 180 190 | 10 |
| 11 × | 121 132 143 154 165 176 187 198 | 8 |
| 12 × | 144 156 168 | 3 |
| 13 × | 169 | 1 |
- line 0: row 10 fills. Line 1: rows 11 and 12. Line 2: row 13, then 10 + 8 + 3 + 1 = 22.
- line 3: "a divides b and c, so number = a × starter", example 2 × 132 = 264.
- line 4: "× 2: digits ≤ 4" ; exactly these glow: 100 110 120 130 140 121 132 143 144 → 9.
- line 5: "× 3: digits ≤ 3": 100 110 120 130 121 132 → 6 ; then "× 4: digits ≤ 2": 100 110 120 121 → 4.
- line 6: "× 5 to × 9: digits ≤ 1": 100 110 → 5 × 2 = 10.
- line 7: 22 + 9 + 6 + 4 + 10 = 51, D chip again.
- line 8: two tip cards: "Bigger coefficients → factor, then cases" / "a, b, c are digits → put in x = 10".

**traps** (chapter): choice row on top from the first frame, D green. One card at a time.
- line 0, A: ✗ 19 = only c ≠ 0 ; example 120: x² + 2x = 0, roots 0 and −2 ✓.
- line 1, B: ✗ 32 = only c = 0 ; missed example 156.
- line 2, C: ✗ 32 + 12 = 44 ; the rows a = 2, 3, 4 (4 + 2 + 1 = 7) greyed with "forgotten".
- line 3, E: ✗ 9 × 10 = 90 (nine values of a, ten values of b, c = 0).
- line 4: tiles 2 3 0: 2x² + 3x = 0 → x(2x + 3) = 0 → x = 0 or x = −3/2 (red, "not an integer").

**variant-q** (chapter): new card: letter tiles, "each digit is at most 6", same equation, "both roots integers (may be equal)".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: the starter table, already filled with 22.
- line 0: cells with a digit above 6 fade: 170 180 190, 176 187 198, 168, 169. Row counts 7 + 5 + 2 = 14.
- line 1: "× 2: digits ≤ 3" (2 × 3 = 6): 100 110 120 130 121 132 → 6 ; "× 3: digits ≤ 2": 100 110 120 121 → 4.
- line 2: "× 4, × 5, × 6: digits ≤ 1": 100 110 → 3 × 2 = 6 ; "a stops at 6".
- line 3: 14 + 6 + 4 + 6 = 30 → chip **30**, chime at END of line.

**recap** (chapter): line 0: ax² + bx + c = a(x + u)(x + v), with an arrow from a to b and c, "a divides both". Line 1: two boxes "c = 0" and "c ≠ 0", the first one pulses. Line 2: `SignOff`. Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: "a" as a letter (heard as the article), "b", "c", "u and v", "a, b, c". If one mishears, reword around it ("the first digit") without changing the maths, and update its key in `captions`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "What's inside 156?" at 96 px, "156?" in red. Figure: the three big digit tiles 1, 5, 6 in the video's colours, each with an arrow down into 1x² + 5x + 6 = 0. No roots, no 12 × 13, no choices, no 51.
