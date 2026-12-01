# Builder brief: 2026-11-30-perimeter-840-triangles

Question `amc_practice_amc10_number_theory_template:c2-039`. Answer **C, 8** (verify.py asserts it; hook: perimeter 841 -> 0;
variant: perimeter 120 -> 3). 60 narration lines. Hook pattern: which is bigger / guess first (as assigned, fits: 840 vs 841).
Sign-off: "Keep exploring!" (`<SignOff text="Keep exploring!">` on recap L3). App-first: `meta.json` has `"mp4": "pending"`, the
description has a literal `CHAPTERS` line to replace with the tts.py chapter list.
Colors: primary #0cc281, secondary #7b61ff, error #ef4343 (traps / failed checks), success #21c45d. Stage above y ~ 860. Math >= 48 px.

## Shared figure: the right triangle (intro, sol1-scale, thumb)
- Drawn to true 3:4:5 shape (it is the 210-280-350 triangle, scale 12/7 px per unit): right angle C0 = (360, 780),
  top A = (360, 420) (vertical leg 360 px), right B = (840, 780) (horizontal leg 480 px), hypotenuse 600 px.
  Right-angle square mark at C0 (24 px). Stroke #333 5 px, fill #0cc281 at 12%.
- Labels: "a" left of the vertical leg (x ~ 310, y 600), "b" under the horizontal leg (x 600, y 830), "c" on the hypotenuse
  outside (x ~ 640, y 570). In sol1-scale the letters swap for 210 / 280 / 350.
- Do NOT draw any of the other 7 triangles to scale on top of it (40-399-401 is a needle; if shown, draw it separately as a long thin
  triangle: (1100,780)-(1100,740)-(1500,780)-ish, only in sol1-answer/traps, and only after it is spoken).

## Scenes (line numbers 1-based inside each scene)
- **intro** (chapter "The question"): from frame 0 the triangle with "a + b + c = ?" above it. L1: two big cards right of the
  triangle, "P = 840" and "P = 841", each with a "?" count (no numbers). L2: "Which fits more? Guess first!" pill pulsing
  between the cards. Never show 0 or 8 here.
- **question**: L1 shared name clip. L2 full question card (prompt KaTeX: "How many right triangles with whole-number side lengths
  have perimeter 840? (Congruent triangles count once.)"). L3 choice row A 1, B 7, C 8, D 9, E 16 (light each as spoken). Card up by ~8 s.
- **asked**: highlight on the card "whole-number", "right", "840", "count once". L1 Tex "a + b + c = 840" (a,b,c chips on the
  triangle). L2 Tex "a^2 + b^2 = c^2". L3 two copies of a small right triangle, one mirrored (legs swapped), with "=" between and
  "counts once" label.
- **try1** pause: Countdown seconds={5}, question card + choices visible.
- **sol1-scale** (chapter "Solution 1: Euclid's recipe"): L1 triangle labelled 3, 4, 5 and "P = 12". L2 Tex "840 \div 12 = 70".
  L3 labels morph 3->210, 4->280, 5->350, "x70" chip, then "210 + 280 + 350 = 840" and a green check "#1". L4 Tex
  "\text{any triangle} = k \times \text{basic}" (k in #7b61ff). L5 chip "basic: no common factor" next to "3, 4, 5"; "6, 8, 10" shown
  with "÷2" in grey = not basic.
- **sol1-recipe**: right panel "Euclid's recipe" card. L2 "m > n" (m, n whole). L3 three rows: "leg = m^2 - n^2", "leg = 2mn",
  "long side = m^2 + n^2" (each row appears as spoken). L4 plug m=2, n=1: "4 - 1 = 3", "2·2·1 = 4", "4 + 1 = 5" with green check.
  L5 two rule chips: "m, n share no factor", "one even, one odd". L6 red: m=3, n=1 -> "9-1 = 8, 2·3·1 = 6, 9+1 = 10" -> "6, 8, 10 = 2 × (3, 4, 5)" with a "repeat!" tag.
- **sol1-perim**: L1 Tex row "(m^2 - n^2) + 2mn + (m^2 + n^2)" with both n^2 terms struck (\cancel on BOTH). L2 "= 2m^2 + 2mn = 2m(m+n)",
  circle the 2. L3 "P = 2k\,m(m+n)" with "always even" chip. L4 the intro cards return: "P = 841" card gets "odd -> 0" in red
  and a big 0; "P = 840" card gets a crown/"wins" (still no count on it). L5 Tex "2k\,m(m+n) = 840 \Rightarrow k\,m(m+n) = 420".
- **sol1-rules**: L1 "t = m + n", number line showing m < t < 2m. L2 chips "t odd", "t, m share no factor". L3 "m·t | 420 ⇒ m | 420",
  then "m^2 < m·t ≤ 420 ⇒ m ≤ 20".
- **sol1-search**: a table, one row per m in 2, 3, 4, 5, 6, 7, 10, 12, 14, 15, 20 (header "m divides 420, m ≤ 20"). Each row shows the
  odd t values tested and m·t. Fill rows as spoken: L1 m=2: t=3, "6 | 420" ✓. L2 m=3: t=5 (15) ✓; m=4: t=5 (20) ✓, t=7 (28) ✓.
  L3 m=5: t=7 (35) ✓, t=9 (45) ✗ red. L4 m=6: t=7 (42) ✓, t=9 ✗, t=11 ✗; m=7: t=9, 11, 13 all ✗. L5 rows 10, 12, 15 greyed "none",
  m=14: t=15 (210) ✓, m=20: t=21 (420) ✓. Keep a running tick counter but do NOT show its total until sol1-answer L3 (it would read 8).
- **sol1-answer**: L1 the 8 green pairs as a column of chips; m=14, n=1 row expands: "28, 195, 197" (k = 420/210 = 2). L2 "×2 → 56, 390, 394",
  "56 + 390 + 394 = 840". L3 big answer "8" + choice C highlighted, chime at END of line. Optional side table of all 8 triangles
  (k: 70, 28, 21, 15, 12, 10, 2, 1 -> (210,280,350), (140,336,364), (168,315,357), (105,360,375), (240,252,348), (120,350,370),
  (56,390,394), (40,399,401)) appears only on L3.
- **sol2** (chapter "Solution 2: factor pairs"): equation rows on a right panel, one idea per row, all as KaTeX:
  L1 "c = 840 - a - b". L2 "(840 - a - b)^2 = a^2 + b^2" then expanded "840^2 + a^2 + b^2 - 1680a - 1680b + 2ab = a^2 + b^2" with a^2, b^2
  struck on both sides. L3 in-between rows (must be on screen): "840^2 - 1680a - 1680b + 2ab = 0" -> "÷2: 352800 - 840a - 840b + ab = 0"
  -> "840^2 - 840a - 840b + ab = 352800". L4 "(840 - a)(840 - b) = \dfrac{840^2}{2}". L5 "= 352\,800". L6 "a < b + c ⇒ a < 420",
  same for b. L7 window bar 420 ... 840 with both factors inside.
- **sol2-pairs**: L1 the 8 factor pairs appear one by one in a 2-column list: 441×800, 450×784, 480×735, 490×720, 504×700, 525×672,
  560×630, 588×600 (show the list, don't count it aloud beyond "exactly eight"). L2 highlight 560×630 -> "a = 840 - 630 = 210",
  "b = 840 - 560 = 280". L3 "210, 280, 350 = 70 × (3, 4, 5)" + "8 pairs = 8 triangles". L4 two-column "pick it when" card (recipe: fast; pairs: no formula).
- **traps** (chapter "Common traps"): four red trap cards, one per line.
  L1 "A: 1" — only basic: "(40, 399, 401)" (the only basic one; its m=20, n=1, k=1). L2 "B: 7" — "8 - 1 = 7": the list missed the giant (40, 399, 401).
  L3 "D: 9" — "8 + 1 = 9": m=3, n=1 adds (6,8,10)×35 = (210,280,350) again. L4 "E: 16" — "8 × 2 = 16": (a, b) and (b, a) both counted.
- **variant** (chapter "Your turn: a variant"): card "Perimeter 120: how many right triangles?"
- **try2** pause: Countdown seconds={5}.
- **variant-sol**: L1 "k·m·t = 60, m^2 < 60 ⇒ m ≤ 7". L2 pairs (2,3), (3,5), (4,5) with checks (optionally faint ✗ for (4,7): 28 ∤ 60, (5,7): 35 ∤ 60).
  L3 three triangles: (2,3): k=10 -> 30, 40, 50; (3,5): k=4 -> 20, 48, 52; (4,5): k=3 -> 24, 45, 51 (shown in the order spoken).
  L4 big "3", chime at end of line.
- **recap** (chapter "Recap"): L1 "right triangle = k × basic". L2 "P = 2k\,m(m+n) → hunt divisors". L3 SignOff "Keep exploring!".

## Thumb (`Thumb` export, ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"How Many Fit?"** (shares no key word with the title "840 or 841: More Right Triangles?").
- Figure: the shared 3:4:5 right triangle, big, with sides labelled "a", "b", "c" and a large "a + b + c = 840" under/next to it, a "?" in #7b61ff.
  No answer, no 8, no choice row.
- Title/hook pairs considered: (1) "840 or 841: More Right Triangles?" / "How Many Fit?" (chosen: the hook's puzzle + both numbers);
  (2) "Right Triangles With Perimeter 840?" / "Guess First!"; (3) "Perimeter 840: Count the Triangles" / "Only 3-4-5?";
  (4) "Euclid's Recipe vs Perimeter 840" / "How Many?"; (5) "Odd Perimeter, Zero Triangles?" / "840 vs 841".
  (1) beat (2): it carries the which-is-bigger hook and a number pair that reads in the feed; (5) half-spoils the 841 twist.
