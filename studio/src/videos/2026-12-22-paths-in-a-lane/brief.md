# Builder brief: 2026-12-22-paths-in-a-lane

Question `amc_practice_amc10_counting_template:c2-023` (AMC 10, level 4). Answer **486 (choice B)**.
Prompt: A path goes from (0,0) to (6,6) on a grid, each step one unit right or one unit up. For how many such paths does
every point (x,y) on the path satisfy that x and y differ by at most 2?
Choices: A 64, B 486, C 540, D 792, E 924. Variant (0,0) → (5,5), same rule → **162**. `verify.py` asserts every number below.
60 lines. Hook pattern: **surprise** (as assigned): "over half of all paths still fit in the lane" (486 > 924/2, asserted).
Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"` on the last recap line).
Title: "924 Grid Paths, One Narrow Lane | AMC 10 Counting". **Thumb hook: "How Many Fit?"**

## Global rules
- Maths coordinates, y UP. Dot grid 7×7 for x, y = 0..6. Suggested: origin pixel (260, 800), spacing 100 px → (6,6) at (860, 200);
  right panel x 1000–1880 for rows/text. Stage stays above y ≈ 860.
- **The lane** = the 29 dots with |x − y| ≤ 2 (5 diagonals: x − y = −2, −1, 0, 1, 2). Draw it as a soft green (#0cc281, low alpha)
  band between the lines y = x − 2 and y = x + 2 (clipped to the 0..6 square), lane dots dark, the 20 outside dots faint grey.
- Never show **486** before sol1-fill line 9 ("The answer is B…"): dot (6,6) shows "?" until then; on line 8 show "243 + 243" next to it, the
  sum only on line 9. Never show 540, 729 or 792 as a computed result anywhere except the traps scene.
- The variant answer 162 is on the solution-1 grid at (5,5): during `variant` and `try2` the solution grid must NOT be on screen.
- Every number the voice says is on screen at that moment (spoken "zero, zero" = (0,0) etc.).
- Valid sample path (purple #7b61ff), used in intro / question / thumb: R U R R U U U R R U R U
  = (0,0)(1,0)(1,1)(2,1)(3,1)(3,2)(3,3)(3,4)(4,4)(5,4)(5,5)(6,5)(6,6) (max |x−y| = 2, verified by hand: d = 1,0,1,2,1,0,−1,0,1,0,1,0).
  Bad path (red #ef4343), intro only: R R R … stops at (3,0) with a red ✕ on that dot (x − y = 3, outside the lane).

## Lane table (path counts, solution 1) — x across, y up
```
y=6:                       (4,6)=81  (5,6)=243 (6,6)=486
y=5:             (3,5)=27  (4,5)=81  (5,5)=162 (6,5)=243
y=4:   (2,4)=9   (3,4)=27  (4,4)=54  (5,4)=81  (6,4)=81
y=3:   (1,3)=3   (2,3)=9   (3,3)=18  (4,3)=27  (5,3)=27
y=2:   (0,2)=1   (1,2)=3   (2,2)=6   (3,2)=9   (4,2)=9
y=1:   (0,1)=1   (1,1)=2   (2,1)=3   (3,1)=3
y=0:   (0,0)=1   (1,0)=1   (2,0)=1
```
Symmetric about the diagonal. Numbers ≥ 48 px where possible (3-digit numbers at 100 px spacing: use ~40–44 px inside a white
rounded tag over the dot if 48 doesn't fit; the right panel repeats the key numbers at ≥ 48 px).

## Scenes
**intro** (chapter "The question", 2 lines, figure from frame 0): the 7×7 grid with the lane. Line 1: a few faint grey paths flash across the
whole grid, then the lane lights up green, the purple sample path draws inside it, and the red path walks R R R and gets a ✕ at (3,0).
Chip top-right: "over ½ of all paths fit?" (appears on "over half"). Line 2: chip turns into "Let's count!".

**question** (6 lines): question card on the right (prompt in KaTeX, (0,0), (6,6), "differ by at most 2" in bold), grid stays left.
Line 2 ("zero, zero to six, six"): label (0,0) and (6,6) with tags. Line 3: the purple path redraws, arrows → and ↑ by the step legend.
Line 4: lane highlight pulses. Line 6: choices row A 64 · B 486 · C 540 · D 792 · E 924 (no highlight).

**asked** (3 lines): Line 1: dashed diagonal y = x drawn in grey. Line 2: label the five lane diagonals at their top ends
"x − y = −2, −1, 0, 1, 2" (or "−2 … 2" bracket); show "−2 ≤ x − y ≤ 2". Line 3: "12 steps = 6 → + 6 ↑".

**try1** pause: `<Countdown seconds={5}>`, question card + grid still visible.

**sol1-rule** (chapter "Solution 1: Dot by dot", 4 lines): Line 2: pick dot (2,1): arrows into it from the left (1,1) and from below (2,0).
Line 3: right panel "dot = left + below". Line 4: outside dots get a small grey "0" (or a red ✕) and the rule "outside = 0".

**sol1-fill** (9 lines): fill by anti-diagonals.
L1: (0,0)=1, then (1,0)=1, (2,0)=1, (0,1)=1, (0,2)=1. L2: (1,1)=2 with "1 + 1" arrows. L3: (2,1)=3 with "2 + 1" (from left (1,1)=2, from below (2,0)=1).
L4: (3,1)=3: arrow from (2,1) green, arrow from below (3,0) red/✕ (outside). Mirror (1,2)=3 and (1,3)=3 may pop in quietly.
L5: (2,2)=6 with "3 + 3". L6: fill the rest, one anti-diagonal (x + y = const) at a time, stopping at x + y = 11 ((5,6), (6,5) = 243); (6,6) shows "?".
L7: highlight the diagonal dots (0,0)…(5,5) in sequence, right panel row "1, 2, 6, 18, 54, 162".
L8: arrows into (6,6) from (5,6) and (6,5), panel "243 + 243". L9: (6,6) = **486**, `Answer` badge "B · 486", chime at line end.

**sol2-track** (chapter "Solution 2: Steps in pairs", 5 lines): L1: the diagonal dots keep their numbers; show "2 ×3→ 6 ×3→ 18 ×3→ 54 ×3→ 162 ×3→ 486"
(starting at 2; 1 → 2 has no ×3). L2: a horizontal number line for x − y with slots −2, −1, 0, 1, 2 (green), −3 and 3 red/hatched.
L3: "→ : +1", "↑ : −1" with a token hopping. L4: the five green slots pulse. L5: token from 0 hops to +1 (right) or −1 (up): "step 1: 2 choices".

**sol2-pairs** (7 lines): token at +1. Four pair cards in a 2×2 layout, each showing its two hops on the number line:
L2 "→ →": 1 → 2 → 3, red ✕ at 3. L3 "→ ↑": 1 → 2 → 1 ✓. L4 "↑ →": 1 → 0 → 1 ✓. L5 "↑ ↑": 1 → 0 → −1 ✓.
L6: "3 of 4 pairs work"; small mirror card for −1 (↑ ↑ banned, the other three fine). L7: all ✓ cards end on ±1: arrows looping back to the ±1 slots.
Optional: the same 4 pair moves drawn on the grid from dot (3,2) (RR would hit (5,2), outside).

**sol2-total** (7 lines): L1–L3: product row with step labels underneath:
`2 × 3 × 3 × 3 × 3 × 3 × 1` / `step 1 | 2–3 | 4–5 | 6–7 | 8–9 | 10–11 | 12`. L2: grid inset shows (6,5) and (5,6) with one arrow each to (6,6).
L4: "= 2 × 243 = 486". L5: back to the solution-1 grid: highlight the one-off dots (1,0)=1, (2,1)=3, (3,2)=9, (4,3)=27, (5,4)=81, (6,5)=243 in purple,
in order. L6: "3⁰, 3¹, 3², 3³, 3⁴, 3⁵" under them (or "powers of 3"). L7: two small cards "dot by dot: always works" / "pairs: narrow lane, repeating choices".

**traps** (chapter "Common traps", 6 lines), each a red trap card:
- L1 E 924: full grid, no lane, "C(12,6) = 924" (KaTeX `\binom{12}{6}`), caption tag "no lane".
- L2–L3 A 64: a thinner lane (3 diagonals, |x − y| ≤ 1); L3 pair cards "→↑" and "↑→" only, "2⁶ = 64".
- L4 D 792: a wider lane (7 diagonals, |x − y| ≤ 3), "792" (no derivation shown).
- L5–L6 C 540: "486 = 2 × 3⁵" next to "540 ÷ 2 = 270"; powers of three row "1, 3, 9, 27, 81, 243, 729" with 270 falling between 243 and 729, red ✕.

**variant** (chapter "Your turn: a variant", 2 lines): a NEW 6×6 grid (0..5) with its lane, (0,0) and (5,5) tagged, "|x − y| ≤ 2". No counts.
**try2** pause: `<Countdown seconds={5}>`, variant card visible.
**variant-sol** (4 lines): L1 "step 1: 2"; L2 product row `2 × 3 × 3 × 3 × 3 × 1` with labels `1 | 2–3 | 4–5 | 6–7 | 8–9 | 10`;
L3 "= 2 × 3⁴ = 162", chime at line end. L4: flash the solution-1 grid with (5,5)=162 circled.

**recap** (chapter "Recap", 3 lines): L1 "narrow lane → track x − y"; L2 "pairs of steps × same choices → multiply". L3 `SignOff` "See you at the next one!".

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "How Many Fit?" at 96 px (shares no word with the title). Figure big on the right: the 7×7 dot grid with the green lane,
the purple sample path inside it, and the red path R R R ending in a red ✕ at (3,0). No numbers, no answer, no choices.

## Title / thumb pairs considered
1. "924 Grid Paths, One Narrow Lane | AMC 10 Counting" + "How Many Fit?" (chosen: a number from the problem, the trap total, the "fits" promise)
2. "Grid Paths That Hug the Diagonal | AMC 10 Counting" + "Stay in the Lane!" (runner-up: no number, weaker curiosity gap)
3. "Paths to (6,6) Within 2 of the Diagonal | AMC 10 Counting" + "How Many?" (over-long, hook buried)
4. "Why Do These Paths Triple? | AMC 10 Counting" + "×3 Every Time?" (gives the method away)
5. "Squeeze 924 Paths Into a Lane | AMC 10 Grid Paths" + "Over Half Fit?" (thumb half-states the hook's answer)
