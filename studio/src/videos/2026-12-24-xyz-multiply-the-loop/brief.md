# Builder brief: 2026-12-24-xyz-multiply-the-loop

Question `amc_practice_amc10_mock_test_template:c2-005` (AMC 10, level 4).
Real x, y, z with x + 1/y = 2, y + 1/z = 3, z + 1/x = 3/2. Sum of all possible values of xyz? Choices A 2, B 5/2, C 6, D 13/2, E 9. **Answer 5/2 (B)**: xyz = 1/2 from (1, 1, 1/2), or xyz = 2 from (10/7, 7/4, 4/5).
Variant: right sides 1, 2, 5 → xyz = 1 only, sum **1** (x = 1/3, y = 3/2, z = 2).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Find xyz Without Solving for x | AMC 10 System of Equations". **Thumb hook: "Think it's 9?"**
Pairs considered: (1) the chosen one; (2) "2 × 3 × 3/2 = 9, but xyz Isn't | AMC 10 Algebra" + "What's Missing?"; (3) "x + 1/y = 2: What Can xyz Be? | AMC 10 Algebra" + "Think it's 9?"; (4) "Multiply 3 Equations, 8 Terms Pop Out | AMC 10 Algebra" + "xyz = 9?"; (5) "3 Letters, 3 Flips, One Product | AMC 10 Algebra" + "Not 9!".
(1) beat (3) because it promises a surprising shortcut and holds the search words "system of equations"; the thumb adds the separate trap.

59 narration lines. Line refs are `scene[line]`, 0-based. All-algebra video: no geometric figure; the star visual is the 2 × 4 tile board of eight terms.

## Global rules
- **One colour per EQUATION everywhere:** ① x + 1/y = 2 purple `#7b61ff`; ② y + 1/z = 3 blue (from theme.ts); ③ z + 1/x = 3/2 orange (never the error red). xyz and 1/(xyz) are green `#0cc281`. x and 1/y therefore share a colour, y and 1/z share one, z and 1/x share one. In the raw grid (`sol1-grid`) tiles are neutral grey except the two green corners; the colours arrive only in `sol1-group`.
- The three equations stay on screen (small strip at the top or left) in every Solution 1, Solution 2 and traps scene.
- **5/2 appears only as a choice chip before `sol1-group[3]`**, and only as "t + 1/t" from there. Never highlight choice B, or write "sum = 5/2", before `sol1-check[3]`.
- **Never show xyz = 2 or xyz = 1/2 before `sol1-solve[3]`.** Never show the triples (1, 1, 1/2) or (10/7, 7/4, 4/5) before `sol1-check[1]` / `[2]`. No example numbers for x, y, z earlier.
- 13/2 as a sum only from `sol1-group[2]`.
- **Variant: never show t = 1 before `variant-a[3]`, the triple before `[4]`, or "sum = 1" before `[5]`.**
- Always write 1/(xyz) and 1/(yz) as `\dfrac{1}{xyz}`, `\dfrac{1}{yz}`, never "1/xyz". Maths ≥ 48 px, `\dfrac` everywhere, rows end before x ≈ 1880, stage above y ≈ 860.
- KaTeX in JS strings needs doubled backslashes.
- Nothing is divided by zero: x, y, z sit under 1, so none is 0. Small screen-only note at `sol1-solve[1]`: "t ≠ 0, since x, y, z ≠ 0".

## Scenes
**intro** (≤ 8 s). Frame 0: the three equations stacked large (each in its colour) with "xyz = ?" on the right. Line 0: the right sides 2, 3, 3/2 glow and fly into "2 × 3 × 3/2 = 9". Line 1: red strike through "xyz = 9".

**question**: the full question card is up from the first frame of the scene: "Real numbers x, y and z satisfy ①, ②, ③. What is the sum of all possible values of xyz?" Lines 1–3 highlight ①, ②, ③. Line 4 underlines "sum of all possible values of xyz". Line 5: choice chips A–E light in turn (2, 5/2, 6, 13/2, 9). Line 6 (name line): nothing new.

**asked**: equations left. Line 0: "x · y · z" in a green box. Line 1: two empty boxes "value 1: ?" and "value 2: ?", a "+" between, "= ?" after; second box dashed (there may or may not be one).

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-multiply** (chapter):
- line 0: the left sides slide into one row: (x + 1/y)(y + 1/z)(z + 1/x), coloured brackets.
- line 1: "= 2 · 3 · 3/2 = 9" joins it.
- line 2: third bracket dims; four arcs link the parts of the first two brackets (x→y, x→1/z, 1/y→y, 1/y→1/z).
- line 3: the four products appear one by one with their word: xy, x/z, 1, 1/(yz). Under the third: "1/y · y = 1". Row: xy + x/z + 1 + 1/(yz).

**sol1-grid**: a multiplication table. Column heads: xy, x/z, 1, 1/(yz). Row heads: "× z", "× 1/x" (the two parts of the third bracket).
Suggested layout (1920×1080): row-head column centred x ≈ 300; four 300-wide columns centred x ≈ 620, 960, 1300, 1640; head row y ≈ 300, rows y ≈ 480 and 660, tiles ≈ 280 × 150.
- line 0: row × z fills left to right on the words: xyz | x | z | 1/y. A tiny line under each tile shows the cancel: "x/z · z", "1 · z", "1/(yz) · z".
- line 1: row head × 1/x glows.
- line 2: row × 1/x fills: y | 1/z | 1/x | 1/(xyz), tiny lines "xy · 1/x", "x/z · 1/x", "1 · 1/x", "1/(yz) · 1/x".
- line 3: "8 terms" counter 1…8 over the tiles, then "all together = 9". The corners (top left xyz, bottom right 1/(xyz)) turn green.

**sol1-group** (the aha beat): tiles travel out of the grid into pairs.
- line 0: x and 1/y (both in the × z row) turn purple and slide together: "x + 1/y = 2".
- line 1: first half y + 1/z = 3 (blue); second half z + 1/x = 3/2 (orange). Note z comes from the top row and 1/x from the bottom.
- line 2: "2 + 3 + 3/2 = 13/2".
- line 3: "9 − 13/2 = 18/2 − 13/2 = 5/2".
- line 4: only green tiles left: "xyz + 1/(xyz) = 5/2".

**sol1-solve**: rows on their lines, one each:
- 0: t = xyz ; t + 1/t = 5/2. 1: ×2t → 2t² + 2 = 5t → 2t² − 5t + 2 = 0 (show both rows). 2: (2t − 1)(t − 2) = 0. 3: t = 1/2 or t = 2, in the two boxes from `asked` ("value 1", "value 2"), each with a grey "really happens?" tag.

**sol1-check**:
- line 0: the tags pulse; pill "find x, y, z".
- line 1: card (x, y, z) = (1, 1, 1/2): 1 + 1/1 = 2 ✓ ; 1 + 1/(1/2) = 1 + 2 = 3 ✓ ; 1/2 + 1/1 = 3/2 ✓ ; product 1/2.
- line 2: card (10/7, 7/4, 4/5): 10/7 + 4/7 = 14/7 = 2 ✓ ; 7/4 + 5/4 = 12/4 = 3 ✓ ; 4/5 + 7/10 = 15/10 = 3/2 ✓ ; product (10/7)(7/4)(4/5) = 2.
- line 3: 1/2 + 2 = 5/2 → chip **5/2 · B**, light confetti, chime at the END of the line.

**sol2-chain** (chapter): three equation strips; the active one glows. On the right an arrow chain x → z → y → x showing which letter comes next.
- line 0: the two triple cards small, "where from?"; then x in a box "keep x".
- line 1: ③ glows: z = 3/2 − 1/x.
- line 2: z = 3x/(2x) − 2/(2x) = (3x − 2)/(2x).
- line 3: 1/z = 2x/(3x − 2) ; ② glows: y = 3 − 2x/(3x − 2).
- line 4: y = (9x − 6 − 2x)/(3x − 2) = (7x − 6)/(3x − 2).

**sol2-solve**:
- line 0: 1/y = (3x − 2)/(7x − 6) ; ① glows: x + (3x − 2)/(7x − 6) = 2.
- line 1: x(7x − 6) + 3x − 2 = 2(7x − 6) ; 7x² − 3x − 2 = 14x − 12 ; 7x² − 17x + 10 = 0. All three rows appear before the line ends.
- line 2: (x − 1)(7x − 10) = 0, then two branches: x = 1 → z = 1/2, y = 1 ; x = 10/7 → z = 4/5, y = 7/4.
- line 3: two tip cards: "Need xyz only → multiply" ; "Need x, y, z → substitute".

**traps** (chapter): the 8-tile board, small, stays beside the cards. Each wrong choice gets a card, struck red after its line.
- line 0, E: "2 · 3 · 3/2 = 9" = all 8 tiles lit; "xyz + 7 extra terms".
- line 1, C: "2 · 3 = 6" = (x + 1/y)(y + 1/z) = xy + x/z + 1 + 1/(yz); ③ greyed "not used". Do not light the 8-tile board here.
- line 2, D: "2 + 3 + 3/2 = 13/2" = the 6 coloured tiles lit, both green corners dark.
- line 3, A: "xyz = 2 ✓" and "xyz = 1/2 ← missing"; 2 + 1/2.

**variant-q** (chapter): new card, lines 0–1 bring in x + 1/y = 1, y + 1/z = 2, z + 1/x = 5 (same three colours); line 2 "sum of all possible values of xyz = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: equations left, rows right.
- line 0: 1 · 2 · 5 = 10 ; 1 + 2 + 5 = 8.
- line 1: t + 1/t + 8 = 10 → t + 1/t = 2.
- line 2: t² + 1 = 2t → t² − 2t + 1 = 0.
- line 3: (t − 1)² = 0 → t = 1; pill "only one value".
- line 4: (1/3, 3/2, 2): 1/3 + 2/3 = 1 ✓ ; 3/2 + 1/2 = 2 ✓ ; 2 + 3 = 5 ✓ ; product 1.
- line 5: red card "2 = t + 1/t counts 1 twice", struck; chip **sum = 1**, chime at END of line.

**recap** (chapter): line 0: three generic pills "□ + 1/△", "△ + 1/○", "○ + 1/□" in a ring with arrows, then "multiply → old sums + product + 1/product". Line 1: "solve for t ✓ then check it happens ✓". Line 2: `SignOff`. Check that the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's 9?" at 96 px, "9?" in red. Figure: the three equations stacked very large in their colours (x + 1/y = 2, y + 1/z = 3, z + 1/x = 3/2), and a green box "xyz = ?" beside or under them. No choices, no 5/2, no 1/2, no eight-tile board. Check the fractions read at scale 0.25.
