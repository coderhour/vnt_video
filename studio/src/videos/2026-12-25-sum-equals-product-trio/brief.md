# Builder brief: 2026-12-25-sum-equals-product-trio

Question `amc_practice_amc10_algebra_template:c6-135` (AMC 10, level 4).
Prompt: Positive real numbers \(x\), \(y\) and \(z\) satisfy \(x+y+z=xyz\). What is the smallest possible value of \(xy+yz+zx\)?
Choices A 3, B 6, C 9, D 12, E 27. **Answer 9 (C)**, reached only at x = y = z = √3.
Core trick: divide x + y + z = xyz by xyz, so the flips (reciprocals) of the three pair products add to 1; then (a + b + c)(1/a + 1/b + 1/c) ≥ 9.
Variant: 2(xy + yz + zx) = xyz, smallest x + y + z → **18** (x = y = z = 6).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace the `CHAPTERS` line in its description with the chapter lines from tts.py.
`verify.py` asserts every number below. Hook pattern: **guess first** (as assigned): 1, 2, 3 gives 11, can we go lower? Closed on the last trap line.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Duplicate check: none. `2026-12-22-x-y-64-floor` is also a minimum of positive numbers, but with one expression and no condition.

Title: "1, 2, 3 Gives 11. Can You Go Lower? | AMC 10 Inequalities". **Thumb hook: "Same Sum & Product?"**
Pairs considered: (1) the chosen one; (2) "Sum = Product: How Small Can xy + yz + zx Get? | AMC 10" + "Beat 1, 2, 3?"; (3) "When x + y + z = xyz | AMC 10 Algebra Minimum Problem" + "How Low?"; (4) "9 Tiles Crack This Minimum | AMC 10 Inequalities" + "Sum = Product?"; (5) "Can You Find the Smallest Pair Total? | AMC 10 Algebra" + "1, 2, 3?".
(1) beat (2) because its numbers can be checked at a glance and make a challenge, and it fits 60 characters with the topic word; (4) gives the answer away.

59 narration lines. Line refs are 0-based within each scene. All-algebra video: no geometric figure. The star visual is the 3 × 3 tile table.

## Global rules
- **Colours:** a = yz purple `#7b61ff`, b = zx blue (theme.ts), c = xy orange (never the error red). A flip 1/a has its pair's colour. T is dark text, P green `#0cc281`.
- The rule "x + y + z = xyz" stays on screen as a strip in every scene from `question` to `traps`.
- **Never show 9 as a bound or a total before `sol1-total[1]`** (only as a choice chip; "9 tiles" is a tile count). Never highlight choice C before `sol1-reach[3]`.
- **Never show √3, or x = y = z, before `sol1-reach[1]`.** No hint before `traps` that 1, 2, 3 is or isn't the best trio.
- **Variant: 18 not before `variant-a[3]`, "6, 6, 6" not before `variant-a[4]`.**
- Reciprocals are always `\dfrac{1}{yz}`, never "1/yz". Maths ≥ 48 px, `\dfrac` everywhere, rows end before x ≈ 1880, stage above y ≈ 860. KaTeX in JS strings needs doubled backslashes.
- "At least" is always drawn as ≥, never as =.
- Any `\cancel` strikes the same factors top and bottom.

## Scenes
**intro** (≤ 8 s). Frame 0: three big number discs 1, 2, 3. Line 0: "1 + 2 + 3 = 6" and "1 × 2 × 3 = 6" pop under them, a green "=" links the two 6s. Line 1: arcs join the discs in pairs: "1·2 + 2·3 + 3·1 = 2 + 6 + 3 = 11"; on "Guess", a pill "lower than 11?".

**question**: the full question card with all five choices is up from the first frame. Line 0 underlines "positive real numbers"; 1 highlights x + y + z = xyz; 2 highlights xy + yz + zx; 3 choice chips light in turn (3, 6, 9, 12, 27); 4 name line, nothing new.

**asked**: Line 0: number line from 0 with a green ray over the positive side (open dot at 0), pill "not only whole numbers". Line 1: two boxes "sum = product" ✓ and "xy + yz + zx = as small as possible".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-divide** (chapter): one row per line.
- 0: the three pairs in xy + yz + zx glow in their colours.
- 1: x/(xyz) + y/(xyz) + z/(xyz) = xyz/(xyz).
- 2: right side → 1; in the first piece x cancels top and bottom → 1/(yz) (purple).
- 3: 1/(zx) (blue), then 1/(xy) (orange).
- 4: full row 1/(yz) + 1/(zx) + 1/(xy) = 1, boxed. Small tag: "flip = 1 over the number".
- 5: labels a = yz, b = zx, c = xy; the row morphs to 1/a + 1/b + 1/c = 1; goal pill "smallest a + b + c = ?".

**sol1-grid**: the table.
Layout (1920×1080): row heads a, b, c centred x ≈ 480; columns "× 1/a", "× 1/b", "× 1/c" centred x ≈ 760, 1060, 1360; head row y ≈ 280; rows y ≈ 430, 590, 750; tiles ≈ 270 × 140. Mirror pairs reflect across the diagonal from top left to bottom right.
- 0: top row (a + b + c)(1/a + 1/b + 1/c) = a + b + c, with "= 1" under the second bracket.
- 1: heads slide in, then tiles fill row by row: 1, a/b, a/c / b/a, 1, b/c / c/a, c/b, 1. Counter 1…9.
- 2: the diagonal turns green: "1 + 1 + 1".
- 3: a/b and b/a glow and an arc links them; then a/c with c/a, and b/c with c/b, each pair its own neutral tint.

**sol1-pair**: table small at the left, only a/b and b/a lit; rows at the right.
- 0: (a − b)² ≥ 0.
- 1: a² − 2ab + b² ≥ 0, then a² + b² ≥ 2ab.
- 2: a²/(ab) + b²/(ab) ≥ 2, then a/b + b/a ≥ 2, boxed. Tag "ab > 0".

**sol1-total**: table back at full size. Line 0: a "≥ 2" badge on each mirror pair, then "2 + 2 + 2 = 6". Line 1: diagonal glows, "3 + 6 = 9", then a + b + c ≥ 9 (the aha beat).

**sol1-reach**:
- 0: "≥ 9" with "= 9 ?"; tag "a/b + b/a = 2 only when (a − b)² = 0, so a = b".
- 1: a = b = c and a + b + c = 9 → a = b = c = 3; then x² = 3, x = y = z = √3.
- 2: sum √3 + √3 + √3 = 3√3; product √3·√3·√3 = 3·√3; green ✓ between.
- 3: 3 + 3 + 3 = 9 → chip **9 · C**, light confetti, chime at the END of the line.

**sol2-rule** (chapter): letters p, q, r in neutral grey (any three numbers).
- 0: discs p, q, r and an empty box "the rule".
- 1: (p − q)² + (q − r)² + (r − p)² ≥ 0.
- 2: 2(p² + q² + r²) − 2(pq + qr + rp) ≥ 0, then ÷ 2: p² + q² + r² ≥ pq + qr + rp.
- 3: + 2(pq + qr + rp) on both sides; the left packs into (p + q + r)²; the right is 1 + 2 = 3 copies.
- 4: box fills: (p + q + r)² ≥ 3(pq + qr + rp).

**sol2-use**: the rule box stays at the top.
- 0: T = x + y + z = xyz ; P = xy + yz + zx.
- 1: p, q, r ← x, y, z: T² ≥ 3P (tag ①).
- 2: p, q, r ← xy, yz, zx: P² ≥ 3( xy·yz + yz·zx + zx·xy ).
- 3: xy · yz = y · xyz = y·T.
- 4: yz · zx = z·T ; zx · xy = x·T ; sum = (x + y + z)·T = T·T = T². So P² ≥ 3T² (tag ②).
- 5: P² ≥ 3T² ≥ 3 · 3P = 9P (tag ① flies onto the second ≥).
- 6: P ≥ 9 ; small note "√3, √3, √3 reaches it".
- 7: tip cards "dividing leaves a plain number → flips" ; "link a sum and a pair total → this rule".

**traps** (chapter): one card per line; wrong cards struck red after their line.
- 0, A: (1, 1, 1): pairs 1 + 1 + 1 = 3 ; sum 3 ≠ product 1.
- 1, B: small tile table, diagonal dark: 2 + 2 + 2 = 6, "+ 3 forgotten".
- 2, D: (2, 2, 2): pairs 4 + 4 + 4 = 12 ; sum 6 ≠ product 8.
- 3, E: (3√3)² = 9 · 3 = 27 = T², not P.
- 4: the intro discs 1, 2, 3: "fits the rule ✓", "11 > 9". Not struck red: the trio is valid.

**variant-q** (chapter): line 0 card "x, y, z > 0 and 2(xy + yz + zx) = xyz"; line 1 "smallest x + y + z = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: condition strip stays.
- 0: 2(xy + yz + zx)/(xyz) = 1 ; the flips xy/(xyz) = 1/z, yz/(xyz) = 1/x, zx/(xyz) = 1/y.
- 1: 2(1/x + 1/y + 1/z) = 1, then 1/x + 1/y + 1/z = 1/2.
- 2: small tile table with x, y, z: (x + y + z)(1/x + 1/y + 1/z) ≥ 9, then (x + y + z) · 1/2 ≥ 9.
- 3: × 2: x + y + z ≥ 18.
- 4: (6, 6, 6): 2(36 + 36 + 36) = 2 · 108 = 216 ; 6 · 6 · 6 = 216 ✓.
- 5: chip **18**, chime at END of line.

**recap** (chapter): line 0: "sum = product → ÷ product → flips". Line 1: (a + b + c)(1/a + 1/b + 1/c) ≥ 9 with "a, b, c > 0", small tile table beside it. Line 2: `SignOff`. Check that the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Same Sum & Product?" at 96 px, "Product?" in red. Figure: the big equation x + y + z = xyz (x, y, z as three coloured discs on the left, touching with "×" on the right). No choices, no 9, no √3, no tile table, no 11. Check it reads at scale 0.25.
