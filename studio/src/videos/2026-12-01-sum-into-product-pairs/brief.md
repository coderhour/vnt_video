# Builder brief: 2026-12-01-sum-into-product-pairs

Question: amc_practice_amc10_number_theory_template:c4-126 (AMC 10, level 5). Answer **71 (choice A)**. Variant (a, b ≤ 30): **39**.
Contract: `narration.json` (60 lines) + `verify.py`. Don't change the maths or what the lines mean.
Hook pattern: **surprise** (21 + 28 = 49 divides 21 × 28 = 588). Sign-off: `<SignOff text="See you at the next one!" />` on recap line 2.
App-first: meta.json has `"mp4": "pending"`; replace the `CHAPTERS` line in the description with the tts.py chapter list.

No geometry figure. The visuals are a **pair ladder board** (one row per base pair, its rungs as chips) and equation rows. Colours: equal pairs in secondary purple `#7b61ff`, unequal pairs in primary green `#0cc281`, traps in red `#ef4343`, correct in `#21c45d`. Maths at 48 px or larger, `\dfrac` where needed, stage above y ≈ 860.

## Scenes

**intro** (≤ 8 s, on screen from frame 0): a big centred stack. Line 0: `21 + 28 = 49` writes in, then `21 × 28 = 588` below it. Line 1: `588 ÷ 49 = 12` with a green check, and `49 | 588` gets a highlight sweep (Mark). Don't show 71 or any choice.

**question**: the full question card by about 8 s: "How many ordered pairs \((a,b)\) of positive integers with \(a\le 50\) and \(b\le 50\) have \(a+b\) dividing \(ab\)?" Line 3 adds the choice row (A 71, B 73, C 96, D 117, E 142) as Tex chips.

**asked**: line 0: a chip `(3, 6)`: 3 + 6 = 9, 3 × 6 = 18, 9 | 18 ✓. Line 1: a flip arrow `(3,6) ↔ (6,3)` with "2 pairs", then a chip `(2, 2)`: 2 + 2 = 4, 4 | 4 ✓. Highlight "ordered" and "a ≤ 50, b ≤ 50" on the question card.

**try1**: pause card, `hold: 5`, `<Countdown seconds={5}>`, question still visible.

**sol1-gcd** (chapter "Solution 1: Divide out the GCD"): line 0: `g = gcd(a, b)`. Line 1: `a = g·x`, `b = g·y`, with the note `gcd(x, y) = 1`. Line 2: a worked example beside it: `21 = 7·3`, `28 = 7·4`, so g = 7, x = 3, y = 4.

**sol1-key**: right-panel equation rows, one per line:
- L0: `a + b = g(x + y)`, `ab = g²·xy`
- L1: `g(x+y) | g²xy` → (cancel one g, show the struck g) → `(x+y) | g·xy`
- L2: `d | (x+y)` and `d | x` ⇒ `d | (x+y) − x = y` (show the subtraction)
- L3: `gcd(x, y) = 1` ⇒ `gcd(x+y, x) = 1`, `gcd(x+y, y) = 1`
- L4: `gcd(x+y, xy) = 1` ⇒ **`(x+y) | g`** (the aha: one strong motion beat here, xy faded out)

**sol1-family**: L0: `g = k(x+y)`. L1: the boxed formula `a = k·x(x+y)`, `b = k·y(x+y)`. L2: plug in x = 3, y = 4, k = 1: `a = 1·3·7 = 21`, `b = 1·4·7 = 28` ✓ (ties back to the hook).

**sol1-count**: the **ladder board**. One row per base pair (written smaller number first): the left column holds the base pair and (x, y), and rungs appear to the right as chips k·(base), one by one (step, don't tween). A faint "≤ 50" limit line on the right; the larger number decides.
- L0: an empty board, caption idea "×1, ×2, ×3…".
- L1–L2: row (1,1) → base (2, 2); 25 rungs (2,2), (4,4), …, (50,50). Show them as a compact purple strip with a "×25" counter (don't draw 25 full chips if space is short: draw the first 3, "…", the last one (50,50), then ×25).
- L3: row (1,2) → (3,6): 8 rungs, the last (24,48); show (27,54) as a ghost crossed out over 50.
- L4: row (1,3) → (4,12): 4 rungs, the last (16,48).
- L5: rows (1,4) → (5,20): 2 rungs [(5,20), (10,40)]; (1,5) → (6,30): 1; (1,6) → (7,42): 1.
- L6: row (2,3) → (10,15): 3 rungs [(10,15), (20,30), (30,45)].
- L7: rows (2,5) → (14,35), (3,4) → (21,28) [glow: the hook pair], 1 each.
- L8: rows (3,5) → (24,40), (4,5) → (36,45), 1 each.
- L9: grey crossed-out ghost rows: (1,7) → (8,56), (2,7) → (18,63) (the one spoken), (3,7) → (30,70), (5,6) → (30,66). A small note: bigger number = y(x+y) > 50.
- L10: a counter column next to the unequal rows, in row order: 8, 4, 2, 1, 1, 3, 1, 1, 1, 1. **Keep the row order (1,2), (1,3), (1,4), (1,5), (1,6), (2,3), (2,5), (3,4), (3,5), (4,5) and put the counts on screen as `8 + 4 + 2 + 1 + 1 + 3 + 1 + 1 + 1 + 1 = 23`**, which matches the spoken order.
- L11: a flip arrow `(3,6) ↔ (6,3)`; `23 × 2 = 46`.
- L12: `46 + 25 = 71`. Answer badge **71, choice A** with a chime at the END of the line.

**sol2-setup** (chapter "Solution 2: The factoring trick"): equation rows:
- L0: `\dfrac{ab}{a+b} = m` → `ab = ma + mb`
- L1: `ab − ma − mb = 0` → `ab − ma − mb + m² = m²`
- L2: **`(a − m)(b − m) = m²`** (the strong beat)
- L3: `ab = mb + ma > mb` ⇒ `a > m`; likewise `b > m`. So both brackets > 0.

**sol2-split**:
- L0: `m² = m × m` → `a = b = 2m` → (2,2) … (50,50): **25**, m = 1 … 25 (L0 says "twenty-five equal pairs"; the range "m from one to twenty-five" sits on screen as `1 ≤ m ≤ 25`).
- L1: `m = 6`, `m² = 36`.
- L2: four factor rows: 1 × 36, 2 × 18, 3 × 12, 4 × 9.
- L3–L4: add 6 to each factor: (7, 42), (8, 24), (9, 18), (10, 15), all ✓ ≤ 50. (6 × 6 gives (12,12), already among the equal pairs; show it greyed if shown at all.)
- L5: a table m → number of unequal pairs (only nonzero rows): 2→1, 3→1, 4→2, 5→1, 6→4, 8→2, 9→1, 10→2, 12→4, 14→1, 15→1, 16→1, 18→1, 20→1; **total 23**. The pairs per m (verify.py `by_m`): 2:(3,6); 3:(4,12); 4:(5,20),(6,12); 5:(6,30); 6:(7,42),(8,24),(9,18),(10,15); 8:(10,40),(12,24); 9:(12,36); 10:(14,35),(15,30); 12:(16,48),(18,36),(20,30),(21,28); 14:(21,42); 15:(24,40); 16:(24,48); 18:(30,45); 20:(36,45).
- L6: `2 × 23 + 25 = 71` ✓ (green).
- L7: a small "use it when m is fixed, e.g. m = 6" note.

**traps** (chapter "Common traps"): red trap cards, one per choice:
- L0–L1: **C 96** = `71 + 25`; a sub-visual: `(2,2) ↔ (2,2)` with "same pair" (equal pairs counted twice).
- L2: **E 142** = `71 × 2` (both orders counted twice).
- L3: **D 117** = `71 + 46` (the 46 flipped pairs added again).
- L4: **B 73** = just too many; a green `71` check beside it ("both methods").
- The order is C, E, D, B (as narrated).

**variant** (chapter "Your turn: a variant"): "Same question, but \(a\le 30\) and \(b\le 30\)." **try2**: pause card, `hold: 5`, `<Countdown seconds={5}>`.

**variant-answer**: the ladder board again with a "≤ 30" limit line:
- L0: (2,2) … (30,30): **15**.
- L1: (3,6) ×5 [last (15,30)]; (4,12) ×2 [(4,12), (8,24)].
- L2: (5,20) ×1, (6,30) ×1, (10,15) ×2 [(10,15), (20,30)], (21,28) ×1. Greyed: (7,42), (14,35), (24,40), (36,45) are over 30.
- L3: `5 + 2 + 1 + 1 + 2 + 1 = 12`, `12 × 2 = 24`.
- L4: `24 + 15 = 39`, success badge, chime at the end of the line.

**recap** (chapter "Recap"): L0: `a = gx, b = gy, gcd(x,y) = 1`. L1: `gcd(x+y, xy) = 1 ⇒ (x+y) | g`. L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Count the Pairs!"** (shares no word with the title "When Does a + b Divide ab?").
- Figure: the big hook equation stack `21 + 28 = 49` / `49 | 21 × 28` in green, plus 2–3 ladder chips (3,6), (10,15), (21,28) fanned out with a "?" chip. No 71, no choices.

## Title choices (picked: 1)
1. "When Does a + b Divide ab? | AMC 10 Number Theory" / thumb "Count the Pairs!" (picked: the search words "a + b divide ab" are right in the hook)
2. "21 + 28 Divides 21 × 28. How Many More? | AMC 10" / "Sum Into Product?" (runner-up: too long for the topic words)
3. "Sum Divides Product: How Many Pairs? | AMC 10 GCD" / "a + b | ab ?"
4. "Think It's 96? Sum Divides Product | AMC 10 Number Theory" / "Pairs Up to 50"
5. "Up to 50: When Does a + b Divide ab? | AMC 10 GCD" / "Hidden Ladders?"
