# Builder brief: 2026-12-01-altitude-sixty-triangles

Question `amc_practice_amc10_mixed_template:c1-816`. Answer **B, 2** (triangles 75-100-125 and 65-156-169; verify.py asserts it,
plus the hook 6-8-10 -> 4.8 not whole, 15-20-25 -> 12 whole, and the variant: altitude 120 -> 3). 60 narration lines.
Hook pattern: which is bigger / guess first, as assigned ("which has a whole-number height on its long side?").
Sign-off: "Now go try the variant again without me!" (`<SignOff text="Now go try the variant again without me!">` on recap L3).
App-first: `meta.json` has `"mp4": "pending"`; the description has a literal `CHAPTERS` line to replace with the tts.py chapter list.
Colors: primary #0cc281, secondary #7b61ff, error #ef4343 (traps / failed checks), success #21c45d. Stage above y ~ 860. Math >= 48 px.
Language: the narration says "basic" triangle for primitive triple; x, y, z = basic legs/long side; k = scale; j = k / z.

## Shared figure A: a right triangle standing on its hypotenuse (asked, sol1-area, sol2, thumb)
- True 75-100-125 shape at 4 px per unit: hypotenuse A = (300, 700) to B = (800, 700) (500 px), foot D = (480, 700),
  right-angle vertex C = (480, 460). Checks: AC = 300 px (75), BC = 400 px (100), CD = 240 px (60), AD = 180 (45), DB = 320 (80).
  Right-angle square at C (rotated with the legs, 22 px) and a small square at D for the altitude. Stroke #333 5 px, fill #0cc281 12%.
- Altitude CD dashed #7b61ff 5 px, label "h" (later "60") left of it at (450, 590).
- Labels: "a" on AC outside (x ~ 360, y 560), "b" on CB outside (x ~ 670, y 560), "c" under AB (x 550, y 750).
- Do NOT write 75 / 100 / 125 / 45 / 80 on this figure until those numbers are spoken (sol1-scale L4, sol2-list L4). Before that
  it is just "a, b, c, h". It is the answer triangle, so keep it unlabelled with numbers in the intro / question / try1.

## Hook figure B: two same-shape triangles, true relative size (intro, sol1-area L5-L6)
- Both standing on their long side, 20 px per unit, baseline y = 640:
  left 6-8-10: A (160, 640), D (232, 640), B (360, 640), C (232, 544) (height 96 px = 4.8);
  right 15-20-25: A (560, 640), D (740, 640), B (1060, 640), C (740, 400) (height 240 px = 12).
- Side labels 6, 8, 10 and 15, 20, 25 (>= 48 px, outside each triangle; the small one's labels may sit on short leader lines).
  Dashed #7b61ff height on each with a "?" chip. Never show 4.8 or 12 before sol1-area L5 / L6.

## Scenes (line numbers 1-based inside each scene)
- **intro** (chapter "The question"): figure B from frame 0, title chip "whole-number height?". L1 the two "?" chips pulse in turn
  (left then right as each triangle is named). L2 pill "Guess first!" between them (no answer shown).
- **question**: L1 shared name clip (figure B fades to the side or out). L2-L3 full question card by ~8 s (KaTeX): "How many
  non-congruent right triangles with positive integer side lengths have an altitude of length 60 to the hypotenuse?" with figure A
  (letters only) next to it. L3 the "60" and "count once" bits highlight. L4 choice row A 1, B 2, C 3, D 4, E 6 (light each as spoken).
- **asked**: on figure A. L1 hypotenuse AB glows #0cc281, label "hypotenuse = long side". L2 altitude CD draws down from C, "h = 60"
  chip, right-angle mark at D. L3 chips "a, b, c whole" and a mini mirrored copy with "=" (legs swapped = same triangle).
- **try1** pause: Countdown seconds={5}, question card + choices visible.
- **sol1-area** (chapter "Solution 1: area two ways"): figure A left, equation rows right (x 1000-1880).
  L1 title "Area two ways". L2 shade the triangle, legs AC and CB highlighted: Tex "\text{Area} = \tfrac12 \cdot a \cdot b" (use \dfrac).
  L3 AB + CD highlighted: "\text{Area} = \dfrac12 \cdot c \cdot h". L4 "h = \dfrac{a\,b}{c}" boxed (keep it pinned for the next scenes).
  L5 figure B returns small: left one "h = \dfrac{6 \cdot 8}{10} = \dfrac{48}{10}" red ✗ "not whole". L6 right one
  "h = \dfrac{15 \cdot 20}{25} = \dfrac{300}{25} = 12" green ✓ (hook paid off).
- **sol1-scale**: rows stack, one idea per row. L1 "6, 8, 10 = 2 × (3, 4, 5)", "15, 20, 25 = 5 × (3, 4, 5)", then
  "h = \dfrac{k \cdot 12}{5}". L2 "12 and 5 share no factor ⇒ k = 5, 10, 15, …" (the 5 = long side, circled in #7b61ff).
  L3 "k = 5 → h = 12", "k = 25 → h = 60". L4 figure A now labelled 75, 100, 125, h = 60: "25 × (3, 4, 5) = (75, 100, 125)" green "#1".
  L5 new row "(5, 12, 13): h = \dfrac{k \cdot 60}{13}". L6 "k = 13 → h = 60 → (65, 156, 169)" green "#2" (no running total that reads 2 as an answer:
  label them "#1", "#2" only). L7 "(8, 15, 17): h = \dfrac{k \cdot 120}{17}, k = 17, 34, … → h = 120, 240, …" red ✗ "too tall".
- **sol1-rule**: right panel, rows. L1 "\text{triangle} = k \times (x, y, z)" with "basic" tag. L2 "x, y, z: no common factor".
  L3 "z shares no factor with x or with y". L4 the proof row: "z^2 - x^2 = y^2" - a factor of z and x is circled in z^2 and x^2, then
  lands on y^2 ("so it divides y too") -> red "then all three share it ✗". L5 "h = \dfrac{k\,x\,y}{z}", arrow from z to k only, then "k = z \cdot j".
  L6 "h = j \cdot x \cdot y = 60" ⇒ boxed "x\,y \mid 60" (show it as "x·y divides 60").
- **sol1-list**: L1 "x < y ⇒ x^2 < x\,y ≤ 60". L2 "x ≤ 7" (7^2 = 49 < 60, 8^2 = 64 > 60 as a small side note). L3 a 3-row table of basic
  triangles with short leg ≤ 7: (3, 4, 5) | (5, 12, 13) | (7, 24, 25), with a column "x·y": 12, 60, 168 filled on L4.
  L4 "12 | 60 ✓", "60 | 60 ✓", "168 > 60 ✗". L5 big answer "2", choice B highlighted, chime at END of the line; the two triangles
  (75, 100, 125) and (65, 156, 169) as green chips.
- **sol2** (chapter "Solution 2: split the long side"): figure A again (letters only). L1 D marks the split: AD labelled "p", DB "q".
  L2 shade triangle ACD green 18% and CDB purple 18%, both "same shape as ABC" (small ghost copies rotating to match is optional;
  if done, rotate/flip smoothly, no distortion). L3 matching legs: in ACD the legs are p and 60; in CDB they are 60 and q.
  Tex "\dfrac{p}{60} = \dfrac{60}{q} \Rightarrow p\,q = 3600". L4 highlight AD (p) and AC (a) in ACD vs AC (a) and AB (c) in ABC:
  "\dfrac{p}{a} = \dfrac{a}{c} \Rightarrow a^2 = p\,c" (and a faint "b^2 = q\,c" beneath). L5 "p + q = c (whole), p·q = 3600 (whole)"
  ⇒ "p, q whole".
- **sol2-list**: a 2-column grid of the 22 factor pairs (p, q), p < q, filled quickly as L1 is spoken:
  (1,3600) (2,1800) (3,1200) (4,900) (5,720) (6,600) (8,450) (9,400) (10,360) (12,300) (15,240) (16,225) (18,200) (20,180) (24,150)
  (25,144) (30,120) (36,100) (40,90) (45,80) (48,75) (50,72). L2 header test "c = p + q; p·c and q·c both perfect squares?".
  L3 highlight (36,100): "36 × 136 not a square" red ✗ (do not show 4896, it is not spoken). L4 (45,80) green: "c = 125, a = 75, b = 100"
  (45·125 = 75^2, 80·125 = 100^2). L5 (25,144) green: "c = 169, a = 65, b = 156". L6 all the other rows grey out with small ✗;
  "2 triangles" green. L7 "pick it when" card: "rule feels shaky → a careful list".
- **traps** (chapter "Common traps"): red trap cards, one per line.
  L1 "A: 1" — only "25 × (3, 4, 5) = (75, 100, 125)"; (65, 156, 169) missed.
  L2 "C: 3" — "8.5 × (8, 15, 17)" (show "8\tfrac12" as a mixed number, do not speak a decimal; 60 ÷ (120/17) = 17/2).
  L3 same card: "(68, 127\tfrac12, 144\tfrac12)" with the two halves circled red, "not whole ✗".
  L4 "D: 4" — "2 × 2 = 4": (75, 100) and (100, 75) counted twice, same for (65, 156).
  L5 "E: 6" — the six factor pairs 1×60, 2×30, 3×20, 4×15, 5×12, 6×10; "6^2 + 10^2 = 136, not a square ✗"; only 5×12 is a real pair of legs (keep 5×12 green).
- **variant** (chapter "Your turn: a variant"): card "Right triangles, whole-number sides, altitude 120 to the hypotenuse: how many?"
  with a small figure A copy, h = 120.
- **try2** pause: Countdown seconds={5}.
- **variant-sol**: L1 "x·y | 120", "x^2 < 120 ⇒ x ≤ 10". L2 table of basic triangles with short leg ≤ 10: (3,4,5) 12 ✓, (5,12,13) 60 ✓,
  (8,15,17) 120 ✓ (rows light as spoken; the scaled results may appear in small grey beside them: (150, 200, 250), (130, 312, 338),
  (136, 255, 289) - optional, unspoken, so keep them small or leave them out). L3 (7,24,25) 168 ✗ and (9,40,41) 360 ✗ red.
  L4 big "3", chime at END of the line.
- **recap** (chapter "Recap"): L1 boxed "h = \dfrac{a\,b}{c}" with figure A. L2 "k × (x, y, z): x·y must divide h".
  L3 SignOff "Now go try the variant again without me!".

## Thumb (`Thumb` export, ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Just 3-4-5?"** (shares no key word with the title).
- Figure: figure A big (scale it ~1.4x, keep the true 3:4:5 shape), dashed purple altitude labelled "60" in big type, the three sides
  labelled "?" in #7b61ff. No 75/100/125, no answer, no choice row.
- Title + thumb-hook pairs considered: (1) "Altitude 60: How Many Right Triangles? | AMC 10 Geometry" / "Just 3-4-5?" (chosen);
  (2) "6-8-10 or 15-20-25: Whole Height? | AMC 10 Geometry" / "Altitude 60?"; (3) "Right Triangles With Height 60 | AMC 10 Number Theory" / "Just 3-4-5?";
  (4) "Same Shape, Different Height? | AMC 10 Right Triangles" / "Altitude 60?"; (5) "Sixty Tall on Its Long Side | AMC 10 Geometry" / "How Many?".
  (1) beat (2): it states the real question with the search words "altitude", "right triangles", "AMC 10" (query test: "AMC 10 altitude
  to hypotenuse", "integer right triangle altitude 60"), while (2) only names the hook. The thumb's "Just 3-4-5?" names the tempting
  one-triangle answer without giving the count.
