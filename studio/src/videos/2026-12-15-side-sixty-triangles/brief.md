# Builder brief: 2026-12-15-side-sixty-triangles

Question `amc_practice_amc10_number_theory_template:c4-141` (AMC 10, level 5):
"How many right triangles with whole-number side lengths have a side of length 60? (Congruent triangles count once.)"
Choices A 14 · B 15 · C 26 · D 27 · E 28. Answer **A, 14** (13 with 60 as a leg + 1 with 60 as the hypotenuse).
`verify.py` asserts everything below (brute force + both methods + variant). 60 lines. Hook pattern: **surprise** (assigned).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").

The 13 leg triangles (pair u·v = 900 → b = v − u, c = u + v):
(1,900)→899,901 · (2,450)→448,452 · (3,300)→297,303 · (4,225)→221,229 · (5,180)→175,185 · (6,150)→144,156 ·
(9,100)→91,109 · (10,90)→80,100 · (12,75)→63,87 · (15,60)→45,75 · (18,50)→32,68 · (20,45)→25,65 · (25,36)→11,61.
Hypotenuse case: 36, 48, 60 only.

## Global rules
- Never show 14 as a result (count, badge, highlighted choice A) before line 40 ("The answer is choice A: fourteen!"). Chime at the END of line 40.
- Never show the 36-48-60 triangle before line 39. Never show "13 pairs" / a ×13 counter total before line 26 (a running counter 1…12 during lines 21–24 is fine, ending at 13 on line 24 when the last pair lands; the word "thirteen" appears on line 26).
- Variant (side 30): never show 5, the four pairs or 18-24-30 before their lines (54–57); "5 triangles" only on line 57.
- Choice row in the question scene: `<Tex>` chips 14 · 15 · 26 · 27 · 28, none highlighted.
- All math ≥ 48 px; KaTeX `\dfrac` if any fraction; keep stage above y ≈ 860.
- Figures: when a triangle is meant as a specific triple, draw it to scale. The generic "60, b, c" triangle in Case 1 uses the 60-80-100 shape (legs 60 vertical, b horizontal) but is labelled only 60 / b / c.

## Scenes

**intro** (L1–2, chapter "The question", ≤ 8 s). Frame 0: the 60-899-901 triangle drawn TO SCALE (it is a sliver, that's the surprise): right angle at (180, 620), leg 60 vertical up to (180, 524) (1.6 px/unit → 96 px), leg 899 horizontal to (1618, 620), hypotenuse from (180,524) to (1618,620). Labels "60" left of the short leg, "899" below, "901" above the hypotenuse, all ≥ 56 px. Small right-angle mark. L1: a check row fades in above: `901^2 - 899^2 = 3600 = 60^2` (verified). L2: big "How many?" with a "60" chip.

**question** (L3–5). Full question card (prompt + the five choices) up by ~8 s, figure shrinks to a corner thumbnail. L5 shared name line.

**asked** (L6–7). Two small generic right triangles side by side: left labelled "60 = leg" (60 on a leg, highlighted green), right "60 = hypotenuse" (60 on the hypotenuse, highlighted purple). L7: a third mini triangle flips/rotates and lands on the first with "= same" (counts once).

**try1** pause card, `hold 5`, `<Countdown seconds={5}>`, question still visible.

**leg-setup** (L9–13, chapter "Solution 1: List the factor pairs"). Generic triangle (60-80-100 shape, labels 60 / b / c) on the left; equation rows on a right panel, one per line:
- L10 `60^2 + b^2 = c^2`
- L11 `c^2 - b^2 = 3600`
- L12 `c^2 - b^2 = (c-b)(c+b)` (difference of squares; show the factoring morph)
- L13 `(c-b)(c+b) = 3600`, both factors boxed.

**leg-parity** (L14–19). L14: `(c+b) - (c-b) = 2b` → "even" tag. L15: two tags "both even / both odd"; "product 3600 is even" crosses out "both odd". L16: red example card `9 × 400 = 3600` → `c = \dfrac{9+400}{2} = 204.5` with a red ✗. L17: `c - b = 2u`, `c + b = 2v`. L18: `4uv = 3600` → `uv = 900`. L19: `u < v`.

**leg-list** (L20–26). Factor-pair "rainbow" list of 900, a two-column table u | v filling row by row ON the words: L21 rows 1·900, 2·450, 3·300; L22 4·225, 5·180, 6·150; L23 9·100, 10·90, 12·75, 15·60; L24 18·50, 20·45, 25·36. (13 rows; two columns of 7+6 if one column won't fit above y 860.) L25: a greyed row 30·30 struck out in red, tag "b = 0". L26: counter "13 pairs → 13 triangles".

**leg-check** (L27–29). L27: formula chips `c = u + v`, `b = v - u`. L28: highlight row 1·900 → triangle 60, 899, 901 (the intro sliver comes back, to scale, small) with "first triangle!" tag. L29: highlight row 25·36 → triangle 11, 60, 61 drawn to scale (leg 11 short horizontal, 60 vertical): right angle at (1400, 700), up to (1400, 460) (4 px/unit), across to (1444, 700).

**hyp-threes** (L30–33, chapter "Case 2: 60 as the hypotenuse"). L30: generic triangle with 60 on the hypotenuse (legs a, b; NOT the 36-48 proportions: use legs in ratio about 1 : 1.9, e.g. right angle (300,640), (300,440), (680,640)), row `a^2 + b^2 = 3600`. L31: table "square ÷ 3 leaves": 1→1, 4→1, 9→0, 16→1, 25→1, 36→0 (leftovers 0 or 1, never 2). L32: leftover-sum grid 0+0=0 ✓, 0+1=1 ✗, 1+1=2 ✗. L33: `a, b` divisible by 3 → hypotenuse label morphs 60 → 20.

**hyp-twos** (L34–39). L34: `(2k+1)^2 = 4k^2+4k+1` with examples 9 = 8+1, 25 = 24+1, 49 = 48+1. L35: odd+odd → "multiple of 4 + 2" ✗; odd+even → "odd" ✗. L36: 20² = 400 is a multiple of 4 → hypotenuse 20 → 10. L37: 100 → hypotenuse 10 → 5. L38: rows `25-1=24`, `25-4=21`, `25-9=16 = 4^2` ✓, `25-16=9 = 3^2` ✓ (legs 1 to 4; 3 and 4 both hit, the same pair). L39: 3-4-5 scales ×12 (= 3 × 2 × 2) to 36-48-60, drawn to scale; tag "exactly 1".

**answer** (L40). Sum card `13 + 1 = 14`, choice A chip turns green, Answer reveal + chime at line end (the one strong motion beat).

**sol2** (L41–46, chapter "Solution 2: Count the divisors"). L42: `900 = 2^2 · 3^2 · 5^2`. L43: three columns of choices {2⁰,2¹,2²} {3⁰,3¹,3²} {5⁰,5¹,5²}. L44: `3 × 3 × 3 = 27`. L45: 27 dots in pairs, the 30 dot alone (pairs with itself) → `\dfrac{27-1}{2} = 13`. L46: "too many to list" tag.

**traps** (L47–51, chapter "Common traps"). Red trap cards with their sums:
- C 26: `13 × 2 = 26` (L47), with "1 · 900" and "900 · 1" → same triangle (L48).
- D 27: `26 + 1 = 27`; E 28: `26 + 2 = 28` (L49).
- B 15: `13 + 1 + 1 = 15`, the "+1" for 30·30 struck: b = 0, no triangle (L50).
- grey card "13: forgot the hypotenuse, not a choice" (L51).

**variant** (L52, chapter "Your turn: a variant"). Card: "Side of length 30: how many right triangles?" **try2** pause card, hold 5.

**variant-sol** (L54–57). L54: `c^2 - b^2 = 900`, `uv = 225`. L55: `225 = 3^2 · 5^2` → 9 divisors, 15·15 struck → pairs 1·225, 3·75, 5·45, 9·25 (= triangles 30-224-226, 30-72-78, 30-40-50, 16-30-34; table may show them). L56: hypotenuse 30 → (÷3) 10 → (÷2) 5. L57: 18, 24, 30; `4 + 1 = 5` green.

**recap** (L58–60, chapter "Recap"). L58: rule card `\text{leg}^2 = (c-b)(c+b)`, "both even or both odd". L59: "+ hypotenuse case". L60: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"How Many Exist?"** (shares no word with the title). Figure: a fan of 4 to-scale right
triangles sharing the vertical leg 60 and the right angle: right angle at (300, 600), top at (300, 300) (5 px/unit), feet at
b = 11 → (355, 600), 25 → (425, 600), 45 → (525, 600), 80 → (700, 600); hypotenuses from (300, 300) to each foot, alternating
green / purple strokes, one big "60" label left of the shared leg, a "?" on the open floor. No answer, no 13/14, no choice row.

## Packaging (meta.json)
Title pairs considered (title / thumb hook):
1. "60, 899, 901: A Right Triangle?! | AMC 10 Number Theory" / "How Many Exist?"  ← chosen
2. "Side 60: How Many Right Triangles? | AMC 10 Number Theory" / "Leg or Hypotenuse?"
3. "Think It's 26? Count Again | AMC 10 Number Theory" / "Side of 60"
4. "60 as Leg AND Hypotenuse? | AMC 10 Number Theory" / "Count Them All"
5. "One Side Is 60: Count the Right Triangles | AMC 10" / "Don't Double Count"
Chosen 1 over 2: it is the surprise hook (matches the intro), with concrete numbers from the problem, and 2 sounds like the
existing "Altitude 60: How Many Right Triangles?" video. Query test: "AMC 10 Pythagorean triples problem", "right triangles
with a side of 60", "how many right triangles have a leg of 60": the title has "Right Triangle", "AMC 10"; description
lines 1 and 3 have "right triangles … side of length 60" and "Pythagorean triples".
