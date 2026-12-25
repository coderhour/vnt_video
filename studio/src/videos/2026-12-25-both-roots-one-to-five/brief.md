# Builder brief: 2026-12-25-both-roots-one-to-five

Question `amc_practice_amc10_algebra_template:c6-080` (AMC 10, level 4).
For how many ordered pairs (b, c) of integers with 1 ≤ b ≤ 20 and 1 ≤ c ≤ 20 does x² − bx + c = 0 have two different real roots that are both strictly between 1 and 5? Choices A 5, B 6, C 7, D 9, E 10. **Answer 7 (C)**: (5,5), (5,6), (6,6), (6,7), (6,8), (7,11), (7,12).
Core trick: go b by b; the roots are m ± d around the middle m = b/2, so c = m² − d² is squeezed between its value at the nearer fence and m². Second way: heights at both fences + b² − 4c > 0, drawn as dots on a (b, c) map.
Related, not a duplicate: `2026-12-25-fence-in-both-roots` (c6-016, one unknown k, pinned point). Keep the look different: here the hero visuals are the SLIDING ROOTS on a number line and the DOT MAP.
Variant: fences at 1 and 6, b and c positive integers → **16** (b = 5..9 gives 2, 3, 6, 3, 2).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **guess first** (as assigned): whole-number roots or messy ones? It pays off in `sol1-rest[8]` (3 whole, 4 messy).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Squeeze 2 Roots Between 1 and 5 | AMC 10 Quadratics". **Thumb hook: "Think it's 10?"**
Pairs considered: (1) the chosen one; (2) "400 Quadratics, 2 Fences: How Many Fit? | AMC 10 Algebra" + "Think it's 9?"; (3) "Whole or Messy Roots: Which Wins? | AMC 10 Quadratics" + "Guess first!"; (4) "Slide Two Roots Until They Hit a Fence | AMC 10 Algebra" + "Stop before 5!"; (5) "Seven Dots Under a Curve | AMC 10 Algebra" + "Spot them!" (gives the answer away, rejected).
(1) beat (2) because "roots between 1 and 5" is the phrase people search, and the thumb names a real trap (counting equal roots).

58 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: roots = green `#0cc281` dots; middle m = purple `#7b61ff` tick; fences = gold vertical posts; curve purple. Red only for traps and broken rules.
- **Never show the total 7, the seven dots on the map, or highlight C before `sol1-rest[7]`** (the plain choice row is fine). Never show an individual c range before its own line.
- Never show "3 whole / 4 messy", or which kind wins, before `sol1-rest[8]`.
- **Variant: never show its row counts before their lines, nor 16 before `variant-a[5]`.** (16 as the c end for b = 8 appears in `variant-a[3]`; write it "12 < c < 16", never as a lone big number.)
- End values are never allowed: always OPEN circles on c lines. Roots never sit on a fence in a "good" picture.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes; `\dfrac` for fractions.

**Slide figure** (intro, asked, all of Solution 1, traps): horizontal x-axis, ticks 0 to 6, 170 px per unit; posts at 1 and 5; dots at m − d and m + d, dashed purple tick at m, two equal arrows labelled d. d must be driven by ONE value so the arrows are always equal. Below it a **c line** (its own scale, only the range in use) whose marker is c = m² − d², from the same d.
| b | m | nearer fence, slide there | roots there | c range (both ends open) | integers |
|---|---|---|---|---|---|
| 3 | 1.5 | 1, d = 0.5 | 1, 2 | 2 to 2.25 | none |
| 4 | 2 | 1, d = 1 | 1, 3 | 3 to 4 | none |
| 5 | 2.5 | 1, d = 1.5 | 1, 4 | 4 to 6.25 | 5, 6 |
| 6 | 3 | both, d = 2 | 1, 5 | 5 to 9 | 6, 7, 8 |
| 7 | 3.5 | 5, d = 1.5 | 2, 5 | 10 to 12.25 | 11, 12 |
| 8 | 4 | 5, d = 1 | 3, 5 | 15 to 16 | none |
| 9 | 4.5 | 5, d = 0.5 | 4, 5 | 20 to 20.25 | none |

Roots of the seven pairs: (5,5) 1.38, 3.62 · (5,6) 2, 3 · (6,6) 1.27, 4.73 · (6,7) 1.59, 4.41 · (6,8) 2, 4 · (7,11) 2.38, 4.62 · (7,12) 3, 4.

**Dot map** (sol2-map): b across from 2 to 10 (110 px per unit), c up from 0 to 26 (27 px per unit, NOT equal scales; ticks every 5). Lines c = b − 1 and c = 5b − 25, curve c = b²/4. The region is a thin curvy triangle with corners (2, 1), (6, 5), (10, 25): above BOTH lines, below the curve. The curve only touches the lines at (2, 1) and (10, 25), so never draw it crossing them. Exactly 7 lattice dots inside. Dots ON the edge are open grey rings: (3,2), (4,3), (4,4), (5,4), (6,5), (6,9), (7,10), (8,15), (8,16), (9,20), and the two corners. Dot radius ≤ 9 px, thin lines, so (7,12) reads as below the curve (12.25 there).

## Scenes
**intro** (≤ 8 s). Frame 0: slide figure with posts at 1 and 5, two green dots, equation x² − bx + c = 0 above. Line 0: two tags pop, "whole: 2, 3, 4" on "whole-number", "messy: with √" on "messy"; the dots drift in and out from m = 3 without touching the posts or each other (no b or c values). "Guess now!" → a "?" between the tags.

**question**: the FULL question card (equation, "b and c are integers from 1 to 20", "How many pairs (b, c) give two different real roots, both strictly between 1 and 5?", choice row) is up from line 0. Line 1 underlines the range, line 2 "two different real roots" then "strictly between 1 and 5", line 3 lights each choice as read, line 4 (name line) nothing new.

**asked**
- line 0: small curve crossing the axis at two green dots; "x² − bx + c = 0 is true here"; tag "whole or not".
- line 1: posts rise at 1 and 5; a red ghost dot on the post at 5 and one past it, both struck. Pill "count pairs (b, c)".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-middle** (chapter)
- line 0: dots labelled r and s; x² − bx + c = (x − r)(x − s).
- line 1: (x − r)(x − s) = x² − (r + s)x + rs; matching terms glow in pairs: r + s = b, rs = c.
- line 2: m = (r + s)/2 = b/2, purple tick lands halfway.
- line 3: 1 < b/2 < 5 → 2 < b < 10 → chips 3 4 5 6 7 8 9 (these chips stay as the to-do row for Solution 1; note "b ≤ 20 is no problem").

**sol1-slide**
- line 0: both dots stacked at m, then slide apart, equal arrows d; r = m − d, s = m + d.
- line 1: c = rs = (m − d)(m + d) = m² − d² (show the middle row −md + md cancelling, both terms struck).
- line 2: dots back together, tag "equal roots ✗"; c < m² ; open circle at the top end of the c line, labelled m².
- line 3: dots slide out, the c marker moves down; stop just before the nearer post; that end gets an open circle "c at the fence".
- line 4: the stretch between the two open circles glows; the dots sweep back and forth inside it.

**sol1-six**: chip 6 active.
- line 0: m = 6/2 = 3; two arrows "2" to the posts.
- line 1: d = 0: 3 × 3 = 9 ; d = 2: 1 × 5 = 5.
- line 2: 5 < c < 9, ticks 6, 7, 8 pop; "3 pairs" on chip 6.

**sol1-rest**: table fills row by row (b | c range | pairs), slide figure follows.
- line 0: b = 5, m = 2.5, distances 1.5 (to 1, glows) and 2.5 (to 5).
- line 1: roots 1, 4 → 1 × 4 = 4 ; 2.5² = 6.25.
- line 2: 4 < c < 6.25 → 5, 6 → "2 pairs".
- line 3: b = 7, m = 3.5, post at 5 glows; roots 2, 5 → 2 × 5 = 10.
- line 4: 3.5² = 12.25 ; 10 < c < 12.25 → 11, 12 → "2 pairs". Note "c ≤ 20 is no problem".
- line 5: b = 4: fence roots 1 and 3 → 1 × 3 = 3 ; 2² = 4 ; 3 < c < 4 → none.
- line 6: three rows with their working: b = 8: 3 × 5 = 15, 4² = 16, 15 < c < 16 ; b = 3: 1 × 2 = 2, 1.5² = 2.25, 2 < c < 2.25 ; b = 9: 4 × 5 = 20, 4.5² = 20.25, 20 < c < 20.25. All "none".
- line 7: 3 + 2 + 2 = 7 → answer chip **7 · C**, light confetti, chime at the END of the line.
- line 8: the intro tags return. Whole: (5,6) → 2, 3 ; (6,8) → 2, 4 ; (7,12) → 3, 4. Messy: (5,5) → (5 ± √5)/2 ; (6,6) → 3 ± √3 ; (6,7) → 3 ± √2 ; (7,11) → (7 ± √5)/2. "3 vs 4".

**sol2-height** (chapter): curve y = x² − bx + c on the left, drawn for b = 6, c = 7 (roots 1.59 and 4.41, lowest height −2, height 2 at BOTH fences) with letters only, x 0 to 6; checklist on the right.
- line 0: the part under the axis between the roots shades.
- line 1: posts at 1 and 5 with vertical height bars up to the curve, tags "above".
- line 2: 1² − b · 1 + c = 1 − b + c > 0 → c > b − 1.
- line 3: 5² − b · 5 + c = 25 − 5b + c > 0 → c > 5b − 25.
- line 4: x = (b ± √(b² − 4c))/2, the part under the root glows; b² − 4c > 0 → c < b²/4.
- line 5: 1 < b/2 < 5 → b = 3 to 9; red ghost curve with both roots past 5 shows why the middle rule is needed (it is above the axis at both posts too).

**sol2-map**
- line 0: the dot map draws: the two lines on "both lines", the curve on "this curve", region tints. All lattice points start as faint grey.
- line 1: columns 5, 6, 7 light in turn, their dots turn green; counters 2, 3, 2.
- line 2: columns 3, 4, 8, 9 sweep: only open rings on the edge. "7" chip, C.
- line 3: two tip cards: "x² alone → slide from the middle" / "a number in front, like 2x² → check fence heights".

**traps** (chapter): choice row on top from the first frame, C green. Slide figure on the right follows the card.
- line 0, E: ✗ 7 + 3 = 10 ; the three extra pairs (4,4) → 2, 2 ; (6,9) → 3, 3 ; (8,16) → 4, 4. The dots stack at 3 on "three and three". Tag "two DIFFERENT roots".
- line 1, D: ✗ b = 6: 5, 6, 7, 8, 9 → 7 + 2 = 9.
- line 2: c = 5: dots ON the posts 1 and 5 (red); then c = 9: dots stacked at 3 (red).
- line 3, A: ✗ 2 + 3 = 5 ; the b = 7 row (11, 12) greyed out.
- line 4, B: ✗ 7 − 1 = 6 ; card b = 5, c = 5.
- line 5: its roots ≈ 1.38 and ≈ 3.62 between the posts, ✓.

**variant-q** (chapter): new card, equation, "b and c are positive integers", posts move to 1 and 6.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: slide figure with ticks 0 to 7 (150 px per unit), posts at 1 and 6.
- line 0: 1 < b/2 < 6 → 2 < b < 12 → chips 3 to 11.
- line 1: m = 3.5, arrows 2.5 to each post.
- line 2: 1 × 6 = 6 ; 3.5² = 12.25 ; 6 < c < 12.25 → 7, 8, 9, 10, 11, 12 → 6 pairs.
- line 3: b = 6: 1 × 5 = 5, 3² = 9 → 6, 7, 8 ; b = 8: 2 × 6 = 12, 4² = 16 → 13, 14, 15.
- line 4: b = 5: 1 × 4 = 4 < c < 6.25 → 5, 6 ; b = 9: 3 × 6 = 18 < c < 20.25 → 19, 20. None: b = 3 (2 to 2.25), 4 (3 to 4), 10 (24 to 25), 11 (30 to 30.25), small but readable.
- line 5: bars 2, 3, 6, 3, 2 over b = 5..9, sum → **16** chip, chime at END of line.

**recap** (chapter): line 0: the slide animation once more, stopping just before a post. Line 1: the c line with two open ends and the integers inside lighting (use b = 6). Line 2: `SignOff`. Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: "b", "c", "d", "m", "r and s", "pairs b, c". If one mishears, reword around it ("the pair b and c") without changing the maths. If a line changes, change its key in `captions` too.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's 10?" at 96 px, "10?" in red. Figure: thick number line with gold posts labelled 1 and 5, two big green dots at 1.6 and 4.4 pushed apart by two bold arrows from a purple middle tick. No b or c values, no choices, no 7.
