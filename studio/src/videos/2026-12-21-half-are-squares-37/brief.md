# Builder brief: 2026-12-21-half-are-squares-37

Question `amc_practice_amc10_number_theory_template:c4-117` (AMC 10, level 5): how many ordered pairs (x, y),
0 ≤ x ≤ 36, 0 ≤ y ≤ 36, have x² − y³ divisible by 37? Choices A 18, B 19, C 36, D 37, E 73.
Answer **37 (choice D)**. Variant (mod 13, x² − y⁵, 0..12) answer **13**. `verify.py` asserts every number below.
Contract: `narration.json` (58 lines, 15 scenes, 7 chapters). App-first: `meta.json` has `"mp4": "pending"` (no video.mp4).
Hook pattern: **surprise** (true fact: squares leave only 18 of the 36 nonzero remainders mod 37). Sign-off "Happy solving!".
Thumb hook: **"Half Are Squares?"** (title: "When Is x² − y³ Divisible by 37? | AMC 10 Number Theory"; no shared words).

## Global rules
- The answer "37" as a COUNT (green answer badge, choice D highlighted, "= 37 pairs") never appears before s1-count line 3.
  37 as the modulus is in the question and is fine everywhere. No running counter may pass through 18, 19, 36 or 73 before the
  line that says it.
- "36 pairs" (18 × 2) first appears on s1-count line 2. "18 members" first appears on s1-club line 5 (don't light all 18
  club cells before that line; light them on line 5).
- Math as KaTeX ≥ 48 px. Use "≡ (mod 37)" sparingly; the narration says "same remainder", so on screen prefer
  `x^2 \equiv y^3 \pmod{37}` with a small "same remainder" label.
- Stage above y ≈ 860 (captions below).

## Core figure: the remainder grid (reused in most scenes)
- A 6 × 6 grid of tiles holding 1..36, row-major (row 1: 1–6, row 2: 7–12, … row 6: 31–36), tile ~ 88 px, gap 10 px,
  left half of the stage (e.g. x 120–700, y 170–750). A separate "0" tile above or left of the grid (it's its own case).
- **Squares club** = {1, 3, 4, 7, 9, 10, 11, 12, 16, 21, 25, 26, 27, 28, 30, 33, 34, 36}: green fill (#0cc281 light) + bold.
  Non-members stay grey/white. Members are scattered (not a pattern), which is honest: don't rearrange them.
- Purple (#7b61ff) for "y" markers, red (#ef4343) for traps.

## Scenes
**intro** (≤ 8 s, figure from frame 0): grid on screen at frame 0, all tiles neutral. L0: a few quick "x → x² mod 37" arrows
(e.g. 2 → 4, 3 → 9, 6 → 36, 8 → 27) light their target tiles green. L1 ("Only HALF…"): the rest of the 18 club tiles sweep
green; a big "18 of 36" label is OK here (it's the hook fact, not an answer). It's fine that this anticipates s1-club; in
s1-club rebuild the grid neutral and re-light.

**question**: full question card by ~8 s: KaTeX "How many ordered pairs (x, y) with 0 ≤ x ≤ 36, 0 ≤ y ≤ 36 make x² − y³
divisible by 37?" + choices row A 18, B 19, C 36, D 37, E 73 (none highlighted). L2 "Hi, I'm Vantee." no new visual.

**asked**: L0 "37 × 37 = 1369 pairs" (a faint 37×37 dot square is a nice touch, no highlights). L1: `x^2` and `y^3` in two
boxes with an "=" sign labelled "same remainder ÷ 37"; "SAME" underlined (Mark).

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**s1-plan**: a table "y | x values that work" on the right. L1–L2: row "y = 0": `x^2 \equiv 0` → "37 is prime ⇒ x = 0";
write "(0, 0)" and a "1 pair" tally chip (purple).

**s1-club** (grid back, neutral): L0 title "Squares club". L1: pair arrows x and 37 − x land on the same tile:
show 8 and 29 → 27 (8² = 64 = 27 + 37; 29² = 841 = 22·37 + 27), and 1, 36 → 1. L2–L3: `x^2 \equiv a^2` ⇒
`37 \mid (x-a)(x+a)`. L4: "prime ⇒ 37 | x − a or 37 | x + a ⇒ x = a or x = 37 − a". L5: "36 nonzero x → 18 pairs → **18
club members**": light all 18 tiles green NOW. L6: "each member: exactly 2 values of x" (small "×2" badge on a tile, e.g. 27 ← 8, 29).

**s1-cube**: big row `y^3 = y \cdot y^2` (L0), with `y^2` boxed green "in club". L1: `a^2 \cdot b^2 = (ab)^2` green.
L2: "y NOT in club ⇒ y · s² NOT in club" in red. L3–L4: partner chip "2 × 19 = 38 = 37 + 1" (partner of 2 is 19).
L5–L6: `y\,s^2 \equiv t^2` → multiply by (partner of s)² → `y \equiv (t \cdot \text{partner}(s))^2`: contradiction (red X on
the assumption). L7: summary card "y³ in club ⇔ y in club" (both directions, green).

**s1-check**: grid again. L0: tile 2 grey, arrow to tile 8 grey ("2³ = 8"), both labelled "not in club". L1: tile 3 green,
arrow to 27 green ("3³ = 27"). L2: "8² = 64 = 27 + 37" → x = 8 or 29 (two purple chips under tile 27).

**s1-count**: L0: the 18 club tiles get a "y" label/purple ring, each with "×2". L1: "18 × 2 = 36" then "+ 1 (0, 0)".
L2: "= 37" answer badge (green, chime at line END), choice D highlighted. FIRST appearance of 37 as the count.

**s2** (Solution 2, right-side equation rows): L0 title "Recipe: x = t³, y = t²". L1: the recipe card. L2:
`x^2 = t^6 = y^3` with a green check. L3: t = 2 → (8, 4); `8^2 = 64 = 4^3`. L4: "same y ⇒ t's equal or add to 37"
(t and 37 − t). L5: "their cube remainders add to 37 too ⇒ x changes" (example t = 2 → x = 8; t = 35 → x = 29; 8 + 29 = 37;
verified: 35³ ≡ 29). Big "No repeats!" stamp. L6–L7: catcher row `t = x \cdot \text{partner}(y)` ⇒ `t^2 = y`, `t^3 = x`.
L8: "36 recipe pairs + (0, 0) = 37" (37 already revealed, fine). L9: tip card "a square must match a cube → try (t³, t²)".

**traps** (one red card per wrong choice, sums on the cards):
- A 18: "counted each good y once" → "18" (missing ×2).
- B 19: "18 × 1 + 1 = 19" with "x AND 37 − x both work" note.
- C 36: "18 × 2 = 36" with a red ghost "(0, 0) forgotten"; L3: "0 − 0 = 0, and 37 | 0" in green.
- E 73: "36 × 2 + 1 = 73" ("if every nonzero y³ were a square"); L5: "72 + 1", then "2³ = 8, 8 ∉ club" (grey tile 8).
- Choice D gets a green check at the end.

**variant**: card "x² − y⁵ divisible by 13, 0 ≤ x ≤ 12, 0 ≤ y ≤ 12. How many ordered pairs?"
**try2**: pause card, `<Countdown seconds={5}>`, variant still visible. Do NOT show 13-grid club before the answer scene.
**variant-answer**: a 3 × 4 grid of 1..12 (row-major), club {1, 3, 4, 9, 10, 12} green on L0.
L1: `y^5 = y \cdot y^4 = y \cdot (y^2)^2`. L2: "y⁵ in club ⇔ y in club". L3: "6 × 2 = 12". L4: "+ 1 = 13" answer badge (chime at line end).

**recap**: key idea card: "For a prime, multiplying by a nonzero square never changes whether a remainder is a square."
L1: `<SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Half Are Squares?"** (no word shared with the title). Figure: the 6 × 6 grid of 1..36 with the 18 club tiles
green (big, right/centre), plus a small `x^2 - y^3` KaTeX tag and "÷ 37". No answer, no choices, no captions.
