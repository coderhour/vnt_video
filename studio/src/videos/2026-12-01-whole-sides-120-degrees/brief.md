# Builder brief: 2026-12-01-whole-sides-120-degrees

Question `amc_practice_amc10_geometry_template:c2-036`. Answer **16 (choice D)**. Variant (longest side <= 60): **19**.
60 narration lines. `verify.py` asserts every number below. Hook pattern: trap-first ("seven"). Sign-off: "Now go try the variant again without me!"
No bank figure: draw the triangle yourself.

## Base figure (used in intro, question, asked, rule, thumb)
Triangle drawn TO SCALE as the 3-5-7 triangle (exact, so not misleading), maths coords y up, 1 unit = 90 px:
- C = (0, 0) the 120° corner, P = (5, 0), Q = (-1.5, 2.598) (= 1.5·√3). CP = a = 5, CQ = b = 3, PQ = c = 7.
- Screen example (origin C at (700, 720), y flipped): C (700,720), P (1150,720), Q (565,486). Foot F = (-1.5, 0) -> screen (565,720).
- 120° arc at C (between CP and CQ), label "120°" inside the triangle. Side labels a (under CP), b (beside CQ, up-left), c (above PQ).
- In intro/question/asked show only letters a, b, c (no 3/5/7) so the figure doesn't hint the answer.

## Scenes
- **intro** (L1, chapter "The question"): figure from frame 0; red trap chip "7?" shakes then gets a red ✗ at end of line. Nothing else.
- **question** (L2-7): L2 name line. L3-4: question card (prompt text with "120°", "longest side ≤ 50"), figure right. L5-6: choice row (A 7, B 12, C 15, D 16, E 19) built 3+2 in sync.
- **asked** (L8-10): L8 pulse the 120° arc + tag "biggest angle". L9 highlight side c (thicker, primary colour) + tag "longest side c"; a and b in secondary. L10 goal pill: "a, b, c whole numbers, c ≤ 50. Count triangles".
- **try1**: pause card, Countdown 5, question + figure visible.
- **rule** (chapter "The 120-degree rule", L12-20):
  - L13: extend line PC past C to the left as a dashed line to F (-1.5,0); draw the dashed drop QF (vertical) with a right-angle mark at F.
  - L14: mark the 60° angle at C between CF and CQ (orange arc, "60°"), and a mini "60° + 120° = 180°" row.
  - L15: shade small triangle CFQ; ghost the mirror half (equilateral with side b) to show "half of an equilateral".
  - L16: label CF = "b/2" (row `CF = \dfrac{b}{2}`).
  - L17: row `h^2 = b^2 - \dfrac{b^2}{4} = \dfrac{3}{4}b^2`; label QF = h.
  - L18: shade big right triangle FPQ; label FP = `a + \dfrac{b}{2}`, QF = h, PQ = c.
  - L19: rows: `c^2 = \left(a+\dfrac{b}{2}\right)^2 + \dfrac{3}{4}b^2` -> `= a^2 + ab + \dfrac{b^2}{4} + \dfrac{3b^2}{4}` -> boxed `c^2 = a^2 + ab + b^2` (keep this boxed rule as a sticky top chip for the rest of the video).
  - L20: put 3, 5, 7 on the figure (b=3, a=5, c=7); row `9 + 15 + 25 = 49 = 7^2` with a green check.
- **sol1-recipe** (chapter "Solution 1: a recipe for the families", L21-29): right panel rows appear on their lines: L22 `a = m^2 - n^2`, L23 `b = 2mn + n^2`, L24 `c = m^2 + mn + n^2`; L25 small note "expand: a² + ab + b² = c² for any m > n". L26: `m=2, n=1 → (3, 5, 7)` green check. L27: key-fact card "no common factor ⇒ comes from the recipe". L28: two skip rules as red-outlined chips: "m, n share a factor" and "m − n multiple of 3". L29: `m=4, n=1 → (15, 9, 21) = 3 × (5, 3, 7)` with a "copy" tag.
- **sol1-list** (L30-35): table of pairs (m, n) → sides, c ≤ 50, rows in this order, each appearing on its line:
  - L30: rows (2,1)→3,5,7 already kept; greyed/struck rows (4,1) "×3 copy", (4,2) "×4 copy", (5,2) "×3 copy" (= 21, 24, 39 = 3×(7,8,13)).
  - L31: (3,1)→7, 8, 13 and (3,2)→5, 16, 19. L32: (4,3)→7, 33, 37 and (5,1)→11, 24, 31. L33: (5,3)→16, 39, 49 and (6,1)→13, 35, 43.
  - L34: red rows (5,4)→c = 61 and (6,2)→c = 52 with "> 50"; note "m ≥ 7 → c ≥ 57".
  - L35: the 7 family c values light up as a pill row: 7, 13, 19, 31, 37, 43, 49.
- **sol1-copies** (L36-40): per family a ×n counter (slide ONE scaled copy along a ruler 0..50, leave ghosts; don't pop all at once).
  - L36: (3,5,7) → (6,10,14) (×2). L37: 7-family ruler ticks at 7,14,21,28,35,42,49 → "7". L38: 13-family 13, 26, 39 → "3"; 19-family 19, 38 → "2".
  - L39: 31, 37, 43, 49 each one tick ("×2 > 50") → "1 each". L40: sum row `7 + 3 + 2 + 4 = 16` → Answer badge D 16 (chime at end of line).
- **sol2** (chapter "Solution 2: count by longest side", L41-46): a number line 0..50; L42-43 drop tick marks at 7, 13, 14, 19, 21, 26, 28, 31 / 35, 37, 38, 39, 42, 43, 49 (colour by family). L44 counter "15 longest sides", 49 pulses. L45 two triangles stacked above 49: (21, 35, 49) = 7 × (3, 5, 7) and (16, 39, 49) own family. L46 row `15 + 1 = 16` green.
- **traps** (chapter "Common traps", L47-51): red trap cards:
  - A 7: "only the 7 families" (7 pills).
  - C 15: "different longest sides: 49 counted once" (two triangles under 49).
  - B 12: `7 + 3 + 2 = 12` "families + doubles (14, 26, 38) + triples (21, 39)".
  - E 19 (L50-51): "kept (4,1) and (5,2) as families": (9,15,21), (18,30,42), (21,24,39) each counted twice → `16 + 3 = 19`.
- **variant** (chapter "Your turn: longest side up to 60", L52): question card with "longest side ≤ 60" highlighted. **try2**: pause, Countdown 5.
- **variant-answer** (chapter "Up to sixty: the answer", L54-57): L54 row `m=7, n=1 → (48, 15, 57)`, "7 − 1 = 6, multiple of 3" → copy tag; L55 `= 3 × (16, 5, 19)`, (5,4)→61 red. L56 counts: 7 family ×8 (up to 56), 13 family ×4 (up to 52), 19 family ×3 (up to 57). L57 `8 + 4 + 3 + 4 = 19` green badge (chime at end of line).
- **recap** (chapter "Recap", L58-60): L58 boxed `c^2 = a^2 + ab + b^2` with the 120° figure. L59 "families (no common factor) → every scaled copy". L60 `<SignOff text="Now go try the variant again without me!" />`.

Spoken vs shown: captions use digits (`caption_digits`). "a times b" = `ab` on screen; "m times n" = `mn`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice". Hook (96 px): **"Think It's 7?"** with "7?" in red (#ef4343). Figure: the big 3-5-7 shaped triangle (coords above), 120° arc + "120°" label in primary green, sides labelled a, b, c (no numbers). No 16, no choice row.
Title: "How Many 120° Triangles Have Whole Sides? | AMC 10 Geometry" (thumb hook shares no word with it).
