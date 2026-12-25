# Builder brief: 2026-12-25-four-roots-one-ratio

Question `amc_practice_amc10_mock_test_template:c3-009` (AMC 10, level 4).
Prompt: The polynomial \(x^4 - 63x^3 + ax^2 - bx + 81 = 0\) has four distinct positive real roots that form a geometric progression. What is \(a\)? Choices A 486, B 495, C 504, D 549, E 567. **Answer 504 (C)**.
Core trick: the outer pair and the inner pair of the four roots both multiply to 9, so a = 9 + 9 + (inner sum)(outer sum) = 18 + 9 · 54.
Variant: x⁴ − 112x³ + ax² − bx + 16 = 0 → **840** (= 4 + 4 + 8 · 104).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **real-world setup** (as assigned): zooming in on a ladybug by the same factor three times.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title (60 chars): "Four Roots in Geometric Progression: Find a | AMC 10 Algebra". **Thumb hook: "What's Missing?"**
Pairs considered: (1) the chosen one; (2) "Four Roots, One Ratio: What's a? | AMC 10 Polynomials" + "Same Zoom?"; (3) "Can You Find a Without b? | AMC 10 Polynomials" + "Two Unknowns!"; (4) "63 and 81: That's All You Get | AMC 10 Algebra" + "Find the Roots?"; (5) "Pair Up These Four Roots | AMC 10 Polynomials" + "Which Two?".
(1) beat (2) because it holds the words people search for ("geometric progression", "roots", "AMC 10 algebra"); (5) gives the method away.
Closest existing videos (not duplicates): `2026-12-15-mirror-quartic-roots` (palindrome, u = x + 1/x), `2026-12-25-roots-seen-from-minus-one` (integer roots).

58 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: inner pair (p, q, the inner sum, n) green `#0cc281`; outer pair (smallest, biggest, the outer sum) purple `#7b61ff`. Red `#ef4343` only for traps. The colours start at `sol1-pairs[0]`; before that all four roots look the same.
- Outside the choice row, **never show 504 or highlight C before `sol1-solve[5]`**. Never show 9 as a pair product before `sol1-pairs[4]`, 9 and 54 as sums before `sol1-solve[4]`, or 486 before `sol1-solve[5]`.
- **Never show the size of the zoom factor or a value for any root before `sol2-solve[4]`**, and then only "y² = 7 − 1/y²" and "a little under 7". The factor cards say "× ?" until then. No decimals anywhere.
- 567 is the right side of n³ − 18n = 567 and also choice E. Keep it plain there: no link to the choice row, no box. In that scene keep the choice row off screen until line 5.
- Variant: never show 4 (pair product) before `variant-a[0]`, 56 before `[1]`, w = 4 before `[2]`, 8 and 104 before `[3]`, 840 before `[4]`.
- The two facts "roots add to 63" and "roots multiply to 81" stay as a strip at the top (y ≈ 90) from `sol1-sums[2]` to the end of Solution 2.
- Maths ≥ 48 px, `\dfrac` for every fraction, rows end before x ≈ 1880, stage above y ≈ 860; double the KaTeX backslashes in JS strings.

## Shared piece: the ladder of roots
Four equal rounded cards, 230 × 130 px, y ≈ 330, centres x ≈ 420, 780, 1140, 1500, smallest on the left. Curved arrows between neighbours, labelled with the step factor. Cards do not grow with the value: the true sizes differ far too much to draw. Contents by scene:
- `asked`: "root" ×4, arrows "× ?".
- `sol1-pairs`: p²/q, p, q, q²/p; arrows "× q/p".
- `sol2-middle`: 3/y³, 3/y, 3y, 3y³; arrows "× y²". (y > 1, since 3y is the bigger inner root.)
An outer bracket joins cards 1 and 4 from above, an inner bracket joins 2 and 3 from below.

## Scenes
**intro** (≤ 8 s). Frame 0: four square photo frames side by side, all 300 px, each with a ladybug drawn from circles, bigger in each frame (width 24, 58, 139, 334 px, a steady × 2.4, the last one spilling out of its clipped frame). Small tag "picture only, not to scale". Arrows "× ?" between them.
- 0: the zoom arrows light in turn. 1: a width bracket under each ladybug, then the four brackets slide into "x⁴ − 63x³ + ax² − bx + 81 = 0".

**question**: the FULL card is up from the first frame: "The polynomial x⁴ − 63x³ + ax² − bx + 81 = 0 has four distinct positive real roots that form a geometric progression. What is a?" plus the choice row.
- 0 sweeps x⁴ − 63x³; 1 sweeps the rest; 2 underlines "four distinct positive real roots", then "geometric progression", then a; 3 lights chips A–E in turn, all in the same neutral style; 4 (name line) nothing new.

**asked**: the equation on top, the ladder below.
- 0: "= 0" glows, the four "root" cards pop, arrows "× ?". 1: a gets a ring; b fades to grey.

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-sums** (chapter). Roots are neutral dots r₁, r₂, r₃, r₄.
- 0: (x − r₁)(x − r₂)(x − r₃)(x − r₄).
- 1: from one factor pick −r₁, from the others x: "−r₁x³"; the same for the other three; "−(r₁ + r₂ + r₃ + r₄)x³ = −63x³" → "add to 63".
- 2: pick −r in all four; four minus signs pair off to +; "r₁r₂r₃r₄ = 81".
- 3: pick −r twice: "(−r₁)(−r₂)x² = +r₁r₂x²"; then the six pairs listed one after another: r₁r₂, r₁r₃, r₁r₄, r₂r₃, r₂r₄, r₃r₄ (3 + 2 + 1, drawn as rows of that length). Row "a = the sum of these 6".

**sol1-pairs**: the ladder.
- 0: p and q (green) in cards 2 and 3; check "p × q/p = q" → arrow label "× q/p".
- 1: card 4: q × q/p = q²/p; card 1: p ÷ (q/p) = p²/q.
- 2: p²/q × q²/p = p²q²/(pq) = pq; one p and one q cancel on top and bottom.
- 3: outer bracket "pq", inner bracket "pq", then "pq × pq = 81".
- 4 (aha beat): "pq = 9"; both brackets change to 9. Small "positive, so not −9".

**sol1-rect**: the six pairs from `sol1-sums` return as chips.
- 0: inner chip and outer chip turn into 9 and 9; the other four stay.
- 1: a rectangle, x 560–1360, y 260–700: rows p (top) and q (bottom), columns "smallest" and "biggest". Draw rows 180 and 260 px high, columns 260 and 540 px wide, tag "sketch, not to scale".
- 2: the four chips fly into the four cells; side bracket "inner sum", top bracket "outer sum"; row "a = 18 + (inner sum)(outer sum)", with "18 = 9 + 9".

**sol1-cube**:
- 0: "n = p + q" green; "outer sum = 63 − n" purple.
- 1: q²/p = (q² · q)/(p · q) = q³/(pq) = q³/9.
- 2: p²/q = p³/(pq) = p³/9; "outer sum = (p³ + q³)/9".
- 3: (p + q)³ = p³ + 3p²q + 3pq² + q³ first, then 3p²q + 3pq² = 3pq(p + q); row "n³ = p³ + q³ + 27n", with "3pq = 3 · 9 = 27".
- 4: p³ + q³ = n³ − 27n, then "outer sum = (n³ − 27n)/9".

**sol1-solve**:
- 0: (n³ − 27n)/9 = 63 − n → n³ − 27n = 567 − 9n (show 9 · 63 = 567 small).
- 1: n³ − 18n = 567.
- 2: n = 9: 9³ − 18 · 9 = 729 − 162 = 567 ✓.
- 3: n(n² − 18) = 567; "n > 0" and "n² − 18 > 0" with two up arrows; "only n = 9".
- 4: the rectangle returns small: inner sum 9, outer sum 63 − 9 = 54.
- 5: 9 × 54 = 486, then 486 + 18 = 504 → chip **504 · C**, light confetti, chime at the END of the line.

**sol2-middle** (chapter): fresh stage, the ladder with empty cards.
- 0: 81 = 3 × 3 × 3 × 3 = 3⁴; a "3" marker lands on the ladder's midpoint (x = 960), between cards 2 and 3.
- 1: 3/y and 3y drop in; "3/y × 3y = 9 ✓".
- 2: 3y ÷ 3/y = y² → arrows "× y²"; cards 1 and 4: 3/y³ and 3y³.
- 3: 3/y³ + 3/y + 3y + 3y³ = 63 → 1/y³ + 1/y + y + y³ = 21.

**sol2-solve**:
- 0: w = y + 1/y; w³ = y³ + 3y + 3/y + 1/y³ = y³ + 1/y³ + 3w (the two middle terms group as 3(y + 1/y)).
- 1: outer part y³ + 1/y³ = w³ − 3w; inner part y + 1/y = w; (w³ − 3w) + w = 21 → w³ − 2w = 21.
- 2: 3³ − 2 · 3 = 27 − 6 = 21 ✓; w(w² − 2), both parts grow; "only w = 3".
- 3: inner 3w = 3 · 3 = 9; outer 63 − 9 = 54; "a = 18 + 9 · 54 = 504"; chime at the END of the line.
- 4 (hook payoff): the intro's ladybug frames return small. w² = y² + 2 + 1/y² = 9 → y² = 7 − 1/y² → "a little under 7"; the arrows change from "× ?" to "× y²".
- 5: tip card "product = fourth power (81 = 3⁴) → build around the middle, 3".

**traps** (chapter): choice row on top, C green. One card per line, struck red at the end of its line.
- 0, A: "9 × 54 = 486"; two empty dashed boxes "+ 9" "+ 9" on the word "forgets".
- 1, B: "486 + 9 = 495"; one dashed box "+ 9".
- 2, D: "486 + 63 = 549"; under it the right row "486 + 18".
- 3, E: "9 × 63 = 567 = b". Below: two triples from the ladder, "(outer pair) × p = 9p" and "(inner pair) × biggest = 9 × biggest", then "every triple = a full pair × one more root, so b = 9 × (sum of the roots)". Give the scene more hold if this needs reading time.

**variant-q** (chapter): new card "x⁴ − 112x³ + ax² − bx + 16 = 0, four distinct positive real roots in geometric progression. What is a?" Line 0 lights 112 ("add to") and 16 ("multiply to"); line 1 lights a.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**:
- 0: 4 × 4 = 16, brackets "4" and "4"; 16 = 2⁴, middle 2.
- 1: 2/y³ + 2/y + 2y + 2y³ = 112 → ÷ 2 → w³ − 2w = 56.
- 2: 4³ − 2 · 4 = 64 − 8 = 56 ✓.
- 3: inner 2 · 4 = 8; outer 112 − 8 = 104.
- 4: 8 × 104 = 832; 832 + 4 + 4 = 840 → chip **840**, chime at the END of the line.

**recap** (chapter): 0: the ladder with the outer and inner brackets, both "same product". 1: the rectangle with "a = product + product + (inner sum)(outer sum)". 2: `SignOff`. The chapter must last ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook in two lines, "What's" / "Missing?", 96 px, "Missing?" in red. Figure: the polynomial in three big stacked rows, "x⁴ − 63x³", "+ ? x²", "− bx + 81", the "?" in a red dashed box; below, four equal root cards with "×" arrows between them. No pair brackets, no 9, no 504, no choices. Check at scale 0.25.
