# Builder brief: 2026-12-25-box-216-twice

Question `amc_practice_amc10_mock_test_template:c1-945` (AMC 10, level 4).
Prompt: A box has volume \(216\) and surface area \(216\). What is the total length of its \(12\) edges?
Choices A 54, B 60, C 66, D 72, E 78. **Answer 72 (D)**, only the 6 × 6 × 6 cube. No bank figure.
Core trick: abc = 216 and ab + bc + ca = 108 is exactly the AM-GM tie (a cube has the least surface for its volume), so a = b = c = 6.
Variant: edges total 48, surface area 96 → volume **64** (a + b + c = 12, pair total 48, 12² = 3 · 48 is a tie, so 4 × 4 × 4).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace the `CHAPTERS` line in its description with the chapter lines from tts.py.
`verify.py` asserts every number below. Hook pattern: **surprise** (as assigned): three unknowns, two clues, still one answer.
Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="Happy solving!" />`.
Duplicate check: none. Nearest: `2026-12-24-square-base-box-volume` and `2026-11-17-box-volume-area` (volume = surface area, but whole-number edges and factor pairs); `2026-12-25-three-ties-at-once` (AM-GM tie on an equation, then sign counting); `2026-12-25-sum-equals-product-trio` (a minimum).

Title: "Volume 216, Surface Area 216: Which Box? | AMC 10 Geometry". **Thumb hook: "Enough Clues?"**
Pairs considered: (1) the chosen one; (2) "3 Unknown Edges, 2 Clues: Solve the Box | AMC 10 Geometry" + "216 Twice?"; (3) "How Long Are All 12 Edges? | AMC 10 Volume Problem" + "216 In, 216 Out"; (4) "Can You Find the Box With Only 2 Facts? | AMC 10 Geometry" + "216 = 216?"; (5) "The Box Where 216 Shows Up Twice | AMC 10 Geometry" + "Find Its Edges".
(1) beat (2) because it carries the exact words a student types (volume, surface area) and the numbers of the problem.
Searches: "AMC 10 volume and surface area problem", "box volume 216 surface area 216", "AM-GM box problem".

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: a purple `#7b61ff`, b blue `#3c83f6`, c amber `#f59f0a`; the target 36 / tie and the sum T green `#0cc281`. Red `#ef4343` only for failures and traps.
- Condition strip at the top (y ≈ 90) from `sol1-setup[3]` to the end of `traps`: "abc = 216" and "ab + bc + ca = 108".
- **Never show a cube, a 6, or any "6 × 6 × 6" before `sol1-cube[0]`.** The box before it is always Figure X.
- **Never show 18 as the sum, highlight choice D, or show 72 as the edge total before `sol1-answer[1]`.** `sol1-closer` / `sol1-slide` show 72 as "sum of two faces": label it so, plain text, not a chip. The cube in `sol1-cube` gets a "fits" tick but no edge total.
- **sol2: 18 not before `sol2-floor[1]`; T = 18 not before `sol2-ceiling[5]`.**
- **Variant: 4, 4³ and 64 not before `variant-a[2]`; "tie" as a result not before `variant-a[1]`; no cube before `[2]`** (the variant box is Figure X again).
- "At least" is always ≥, "at most" always ≤, never "=".
- Maths ≥ 48 px, `\dfrac` for fractions, stage above y ≈ 860, rows end before x ≈ 1880, doubled backslashes in JS strings.
- Units: none in the question, so none on screen.

## Figures
- **Figure X** (unknown box, oblique): front rectangle x 300–820, y 400–720 (520 × 320), depth offset (+190, −130). Length a = bottom front edge, height c = left front edge, depth b = bottom right slanted edge. Pill "not drawn to scale" beside it whenever it is on screen. Hidden edges dashed. Labels "?" until `sol1-setup[0]`, then a, b, c.
- **Cube** 6 × 6 × 6: front square 340 × 340, depth offset (+145, −100) (same 0.5-ish foreshortening).
- **Test box** 4 × 6 × 9, drawn at the cube's scale (≈ 57 px per unit): length 9, depth 4, height 6.
- **Face bars** (`sol1-slide`): vertical scale 0–70, three bars under the names "face 1, 2, 3", dashed green line at 36. Sample heights **60, 28, 20** (sum 108), pill "pretend faces". First slide: 60 → 44 and 20 → 36 (16 each). Second slide: 44 → 36 and 28 → 36 (8 each). Products: 33,600 → 44,352 → 46,656 = 36³.

## Scenes
**intro** (≤ 8 s). Frame 0: Figure X with three "?" on its edges. Line 0: the "?" pulse one after another, then two clue cards slide in, "volume 216" and "surface area 216". Line 1: "3 unknowns, 2 clues" pill; "1 answer" pops.

**question**: full card with all five choices from the first frame, Figure X at the side. Line 0 sweeps "volume 216" then "surface area 216"; 1 sweeps "total length of its 12 edges"; 2 chips light in turn, all neutral; 3 name line, nothing new.

**asked**: Line 0: the inside of the box fills (volume), then the six faces flash (surface area). Line 1: pill "edges can be any positive numbers"; the 12 edges light and peel off into one long line with "total = ?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-setup** (chapter), Figure X left, rows right:
- 0: labels a, b, c; the 4 parallel edges of each colour light together, "4 of each".
- 1: "edge total = 4(a + b + c)".
- 2: "abc = 216".
- 3: front/back, left/right, top/bottom pair up: 2(ab + bc + ca) = 216, then ab + bc + ca = 108. The two results fly to the top strip.

**sol1-cube**:
- 0: cube appears, "6 × 6 × 6 = 216".
- 1: "6 faces × 36 = 216", green tick "fits".
- 2: 4 × 6 × 9 box beside it, labels 4, 6, 9.
- 3: "4 × 6 × 9 = 216 ✓"; "2(24 + 36 + 54) = 2 × 114 = 228 ✗" with 228 > 216 in red.
- 4: a row of grey "other boxes" silhouettes with "why?".

**sol1-faces**:
- 0: three face tiles ab, bc, ca; "ab + bc + ca = 108", "108 ÷ 3 = 36 average".
- 1: ab · bc · ca, the letters regroup: a·a · b·b · c·c = (abc) · (abc) = 216 × 216. Two arcs from each letter to its two faces.
- 2: 216 = 6³, so 216 × 216 = 6³ × 6³ = (6 × 6)³ = 36³. Show the middle step.
- 3: two cards "average 36" and "product 36³", then "all 36?".

**sol1-closer**:
- 0: number line, two dots sliding toward their middle; pill "same sum".
- 1: two rectangles to scale: 40 × 32 = 1,280 and 36 × 36 = 1,296, both tagged "40 + 32 = 72 = 36 + 36".
- 2: number line again: middle labelled m, dots at m − d and m + d, both distances labelled d.
- 3: (m + d)(m − d) = m² − d²; d shrinks and the −d² tile shrinks with it.

**sol1-slide** (star visual, Face bars):
- 0: bars 60, 28, 20 with the green line; "above" on 60, "below" on 20 and 28.
- 1: 60 and 20 slide by 16 in lockstep and stop when 20 reaches 36: 44, 28, 36. Tags "sum 108" (fixed), "product 33,600 → 44,352" (numbers change only at the end of the slide).
- 2: tag "44 + 28 = 72"; both slide by 8 → 36, 36, 36.
- 3: product track 33,600 < 44,352 < 46,656 = 36³; "started smaller" on the first.
- 4: "ours: ab · bc · ca = 36³ already", the slide arrows get crossed out, the three tiles read ab = bc = ca = 36.

**sol1-answer**:
- 0: ab = bc, `\cancel` b on both sides → a = c; then bc = ca → b = a. "a = b = c, a² = 36, a = 6". Cube returns.
- 1: 6 + 6 + 6 = 18, 4 × 18 = 72 → chip **72 · D**, light confetti, chime at the END of the line.

**sol2-rule** (chapter): p, q, r in neutral grey.
- 0: discs p, q, r, empty box "the rule".
- 1: (p − q)² + (q − r)² + (r − p)² ≥ 0.
- 2: 2(p² + q² + r²) − 2(pq + qr + rp) ≥ 0, then ÷ 2: p² + q² + r² ≥ pq + qr + rp.
- 3: + 2(pq + qr + rp) on both sides; the left packs into (p + q + r)², the right is 1 + 2 = 3 copies.
- 4: box fills: (p + q + r)² ≥ 3(pq + qr + rp); tag "tie only if p = q = r (all three differences are 0)".

**sol2-floor**: the rule box stays at the top. Left: a vertical number line for T, marks from 10 to 26, no label on 18 yet.
- 0: T = a + b + c; p, q, r ← a, b, c; pair total ab + bc + ca = 108.
- 1: T² ≥ 3 × 108 = 324 = 18².
- 2: T ≥ 18; a green floor bar lands at 18, the part below greys out.

**sol2-ceiling**:
- 0: p, q, r ← ab, bc, ca; "sum = 108".
- 1: ab · bc = b · (abc) = 216b.
- 2: bc · ca = 216c, ca · ab = 216a; sum 216(a + b + c) = 216T.
- 3: 108² ≥ 3 · 216 · T.
- 4: 108² = 108 · 108 and 3 · 216 = 648 = 6 · 108, so 108 ≥ 6T, then T ≤ 18; a ceiling bar comes down to 18.
- 5: floor and ceiling meet: T = 18; 4 × 18 = 72 (chime at END).
- 6: tip cards "one box fits by a guess → slide" ; "nothing jumps out → squeeze".

**traps** (chapter): one card per line, each wrong choice struck red after its line.
- 0, A: 3 × 18 = 54, box with 4 edges of one colour lit; correct is 4 × 18.
- 1, B: 5-cube: 12 × 5 = 60, volume 5 × 5 × 5 = 125 ≠ 216.
- 2, C: 66 ÷ 4 = 16½ < 18, dot under the floor of the T line.
- 3, E: 78 ÷ 4 = 19½ > 18, dot over the ceiling.

**variant-q** (chapter): Figure X, card "12 edges total 48, surface area 96. Volume = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card and the rule box (p + q + r)² ≥ 3(pq + qr + rp) with "tie only if all match" visible.

**variant-a**:
- 0: a + b + c = 48 ÷ 4 = 12; ab + bc + ca = 96 ÷ 2 = 48.
- 1: 12² = 144; 3 × 48 = 144; the "≥" of the rule turns into "=" with a "tie" stamp.
- 2: a = b = c = 12 ÷ 3 = 4; 4³ = 64 → chip **64**, cube appears, chime at END.

**recap** (chapter): Line 0: product fixed → smallest sum → all equal, with the box bars settling into three equal ones. Line 1: `SignOff`. Check that the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Enough Clues?" at 96 px, "Clues?" in red. Figure X, big, "?" on three edges, "216" on a tag inside the box and "216" on a face with a small "volume" / "surface" word each. No cube, no 6, no 72, no choices. Check it at scale 0.25.
