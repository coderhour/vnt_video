# Builder brief: 2026-12-25-treasure-map-two-cubes

Question `amc_practice_amc10_mock_test_template:c2-006` (AMC 10, level 4).
Prompt: Real numbers \(x\) and \(y\) satisfy \(x^3-3xy^2=2\) and \(3x^2y-y^3=11\). What is \(x^2+y^2\)?
Choices A 2, B 5, C 13, D 25, E 125. **Answer 5 (B)**.
Core trick: square both equations and add; the sum collapses to (x² + y²)³ = 4 + 121 = 125.
Variant: right sides 18 and 26, same question → **10** (18² + 26² = 1000; whole-number pair x = 3, y = 1).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **real-world setup** (as assigned): a treasure map.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Captions are overridden in `narration.json` (`captions`); if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "2 and 11, but the Answer Isn't 13! | AMC 10 Algebra". **Thumb hook: "Don't Add Yet!"**
Pairs considered: (1) the chosen one; (2) "Two Strange Clues, One Treasure | AMC 10 Algebra" + "How Far?"; (3) "Skip x and y, Find x² + y² | AMC 10 Algebra" + "Two Cubic Clues"; (4) "Three Spots, One Circle | AMC 10 Algebra Problem" + "Where's the X?"; (5) "Think It's 13? Two Cubic Equations | AMC 10 Algebra" + "Square First!".
(1) beat (2): it names the real trap with the problem's own numbers, and the thumb hints at the fix without naming it.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: x, x², p and the east leg purple; y, y², q and the north leg green; the dashed start-to-treasure line and the goal orange. Red only for ✗ and traps.
- **Never show x = 2, y = 1 before `sol1-hunt[3]` (y) / `sol1-hunt[4]` (x); 5 as the answer (or B highlighted) before `sol1-answer[0]`.** The plain choice row is fine.
- **Never show more than one treasure spot, or any circle, before `sol2-map[0]`** (circle: `sol2-map[1]`).
- **Never show squaring or p, q before `sol2-why[2]` / `[3]`; the 1, 3, 3, 1 or (p + q)³ before `sol2-add[1]` / `[2]`; 125 (other than in the choice row) before `sol2-add[3]`.**
- **Never show the variant's 1000 or 10 before `variant-a[2]`, or x = 3, y = 1 before `variant-a[3]`.**
- The dashed line is the DISTANCE, √(x² + y²). The goal x² + y² is the distance SQUARED: never label the dashed line "x² + y²", "p + q" or "5". Draw the goal as a separate pill.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Figures
**Sketch map** (intro, question, asked, try1, variant, thumb): parchment-coloured card, small compass (N up), start flag, red treasure ✗. Screen pixels, y down:
start (250, 700); corner (690, 700); treasure (690, 350). East leg "x steps", north leg "y steps", right-angle mark at the corner.
The ratio (440 : 350) is deliberately NOT 2 : 1, there is no grid and no tick marks, and it carries the tag "not to scale", so nobody can read x and y off it.
In the question scene, scale it to fit left of the question card.

**True map** (sol1-answer, sol2-map): square grid, 125 px per step, start at (520, 440), grid lines from −2 to 2 both ways. Only here is the scale real.
| spot | (x, y) | pixel |
|---|---|---|
| A | (2, 1) | (770, 315) |
| B | (−1 − √3/2, √3 − 1/2) ≈ (−1.866, 1.232) | (287, 286) |
| C | (√3/2 − 1, −√3 − 1/2) ≈ (−0.134, −2.232) | (503, 719) |
Circle: centre = the start, radius 125·√5 ≈ 279.5 px (screen x 240–800, y 160–720). Equations go right of x ≈ 900.
B and C lie off the grid crossings, which is right; give them ✗ marks but no coordinates.

## Scenes
**intro** (≤ 8 s). Frame 0: sketch map with the start flag and the treasure ✗ already visible.
- line 0: the east leg draws on "x steps east", then the north leg on "y steps north".
- line 1: two sealed scrolls pop in on the right, "Clue 1" and "Clue 2" with their equations unrolling: x³ − 3xy² = 2, 3x²y − y³ = 11.

**question**: the FULL question card (text, both equations, goal, choice row) is up from line 0.
- line 0 highlights "Real numbers"; lines 1 and 2 light each equation term by term (write 3xy² with the exponent only on y); line 3 underlines x² + y²; line 4 lights each choice as read; line 5 nothing new.

**asked**
- line 0: the triangle shades in, right-angle mark pulses.
- line 1: dashed line start → treasure draws, labelled "distance"; pill "distance² = x² + y² = ?".
- line 2: small side arrows: "x negative → west", "y negative → south".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-hunt** (chapter): both clues stay on top.
- line 0: tag "guess and check · whole numbers".
- line 1: 3x²y − y³ = 11 → y(3x² − y²) = 11, the two y's travel out front.
- line 2: 11 = 1 × 11; chips y = 1, 11, −1, −11.
- line 3: chip y = 1 lights; 3x² − 1 = 11.
- line 4: 3x² = 12 → x² = 4 → x = 2 or x = −2.
- line 5: clue 1 with x = 2, y = 1: 2³ − 3·2·1² = 8 − 6 = 2 ✓.
- line 6: x = −2: (−2)³ − 3·(−2)·1² = −8 + 6 = −2 ✗.

**sol1-answer**: true map on the left, spot A only.
- line 0: walk 2 east, 1 north on the grid; x² + y² = 4 + 1 = 5; answer chip **5 · B**, light confetti, chime at the END of the line.
- line 1: chip stays. line 2: "REAL numbers" lights in the question text; "another pair?" with a grey "?" floating off the map (no spot drawn).

**sol2-why** (chapter)
- line 0: the letters x and y fade to grey with "not needed".
- line 1: goal x² + y² with even powers lit; x³ in clue 1 and y³ in clue 2 lit as odd.
- line 2: big "( )²" brackets wrap each clue: (x³ − 3xy²)² = 2², (3x²y − y³)² = 11². Tag "even powers only".
- line 3: p = x², q = y²; goal pill becomes p + q = ?.

**sol2-expand**: two stacked blocks, one per clue. Keep the finished rows for sol2-add.
- line 0: x³ − 3xy² = x(x² − 3y²) = x(p − 3q) = 2.
- line 1: x²(p − 3q)² = 2² → p(p − 3q)² = 4.
- line 2: in-between row first: p(p² − 6pq + 9q²), then p³ − 6p²q + 9pq² = 4.
- line 3: 3x²y − y³ = y(3x² − y²) = y(3p − q) = 11.
- line 4: y²(3p − q)² = 11² → q(3p − q)² = 121.
- line 5: in-between row q(9p² − 6pq + q²), then 9p²q − 6pq² + q³ = 121.

**sol2-add**: the aha scene. Column addition, columns p³, p²q, pq², q³, right side.
| | p³ | p²q | pq² | q³ | = |
|---|---|---|---|---|---|
| clue 1 squared | 1 | −6 | 9 | | 4 |
| clue 2 squared | | 9 | −6 | 1 | 121 |
| sum | 1 | 3 | 3 | 1 | 125 |
Write full terms in the cells (p³, −6p²q, …); the right-side total stays "?" until line 3.
- line 0: the two middle columns light: −6 + 9 = 3 and 9 − 6 = 3.
- line 1: sum row p³ + 3p²q + 3pq² + q³ with 1, 3, 3, 1 enlarged.
- line 2: (p + q)(p + q)(p + q) → the sum row snaps into (p + q)³. The one strong motion beat.
- line 3: 4 + 121 = 125 → (p + q)³ = 125.
- line 4: 5³ = 125 → p + q = 5 → x² + y² = 5. Chime at the END.

**sol2-map**: true map.
- line 0: spots B and C pop in next to A. Pill "every real pair".
- line 1: the circle draws from A through B and C, with a dashed line from the start to each spot (equal tick marks). Side note x² + y² = 5 for all three.
- line 2: tip card "Want x² + y², not x and y? Square and add." with the two clues beside it.

**traps** (chapter): choice row on top from the first frame, B green. One card per line, order A, C, D, E.
- line 0, A 2: x = 2, ✗ stopped early; 2² + 1² = 5.
- line 1, C 13: 2 + 11 = 13 ✗; under it 2² + 11² = 125 = (x² + y²)³.
- line 2, D 25: 5² = 25 ✗; x² + y² = 5 already.
- line 3, E 125: (x² + y²)³ = 125 ✗; ∛125 = 5.

**variant-q** (chapter): new card with the sketch map.
- line 0: x³ − 3xy² = 18 and 3x²y − y³ = 26, both on screen in full, 18 and 26 lit; the left sides aren't read aloud (they are the same as before).
- line 1: pill "x, y real"; "x² + y² = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**
- line 0: "same left sides" → (x² + y²)³ = 18² + 26².
- line 1: 18² = 324, 26² = 676. line 2: 324 + 676 = 1000 = 10³ → x² + y² = 10. Chime at the END.
- line 3: x = 3, y = 1: 27 − 9 = 18 ✓, 27 − 1 = 26 ✓, 9 + 1 = 10. No choice letter here.

**recap** (chapter)
- line 0: (clue 1)² + (clue 2)² = (x² + y²)³ with 1, 3, 3, 1 under it.
- line 1: ∛125 = 5 next to the true map with its circle, x and y greyed.
- line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Don't Add" / "**Yet!**" (second line red, 96 px).
Figure, big: the sketch map (start flag, purple and green legs, dashed line, red ✗), with the two clues on scrolls beside it, their 2 and 11 in orange.
No x or y values, no circle, no 13, no answer, no choice row.
