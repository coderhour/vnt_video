# Builder brief: 2026-12-01-cevian-feet-triangle
Question amc_practice_amc10_geometry_template:c1-251. Answer 16 (choice C). Variant answer 12. 60 lines.
Hook pattern: trap-first (assigned). Sign-off: `<SignOff text="Now go try the variant again without me!" />`.
Thumb hook: "Think It's 20?" (20 in red). Title: "Areas 2:3:4 Around P: How Big Is DEF? | AMC 10 Geometry".
Title runner-ups considered: "Think It's 20? One Flipped Ratio | AMC 10 Geometry" (lost: hook spent in title, thumb would repeat it);
"Three Lines Through P: Find the Middle", "Cevian Triangle Area from 2:3:4", "Cut Off 3 Corners, Keep the Middle".
Winner: problem's own numbers + "area" for search, and the trap lives on the thumb with no shared words.

## Figure (left half; screen = 120 + 3x, 60 + 3y of the bank SVG; verify.py prints and checks these)
A (390,150)  B (210,750)  C (930,750)  P (430,550)  D (450,750)  E (606,390)  F (287.1,492.9)
BD:DC = 1:2, CE:EA = 3:2, AF:FB = 4:3 (exact). DEF angles 55.8 / 48.7 / 75.5 (no fake right angle, no side parallel to ABC).
Labels: D below (450,800), E up-right of E, F left of F, P right of P, all >= 48 px, stage above y 860.
Equation panel on the right, x 1000-1880. Colours: corner A green-ish primary #0cc281 tint, corner B purple #7b61ff tint,
corner C amber/orange tint; DEF grey shade (bank) then success green at the reveal. Traps in #ef4343.
Area-part chips: write "2", "3", "4" inside PAB, PBC, PCA (use part units, NOT 140/9 etc.: never show those decimals).

## Scenes
- intro (1 line, <= 8 s): full figure from frame 0 with DEF shaded and the 3 area chips 2 / 3 / 4. A red "20?" card with a
  strike on "It's wrong." A small flip icon on BD:DC (the trap). Do NOT show 16.
- question (5 lines): question card on the right by ~8 s: the prompt + choices row (A 14, B 15, C 16, D 18, E 20) in KaTeX.
  L0 highlight P; L1 tint PAB/PBC/PCA with chips 2,3,4; L2 draw AP->D, BP->E, CP->F one by one; L3 "Area 70" pill + DEF pulse; L4 name line.
- asked (2 lines): L0 pills "parts 2 : 3 : 4" and "total 70"; L1 DEF outline glows, "Find [DEF]".
- try1 (pause): Countdown seconds=5, figure + question still visible.
- sol1-plan (chapter): L0 the three corner triangles AFE, BDF, CED tint in their colours and slide out slightly (then back);
  L1 row "[DEF] = 70 − (corner A + corner B + corner C)"; L2 "?" tags at D, E, F on the sides.
- sol1-lemma: grey out everything except line AD and side BC. L0 shade ABD and ACD (two tints), dashed height from A to BC;
  L1 row "ABD : ACD = BD : DC"; L2 shade small PBD and PCD, dashed height from P; row "PBD : PCD = BD : DC";
  L3 animate subtraction: ABD − PBD leaves PAB, ACD − PCD leaves PCA (rows "ABD − PBD = PAB", "ACD − PCD = PCA");
  L4 chips 2 and 4 on PAB and PCA; L5 "BD : DC = 2 : 4 = 1 : 2", tick marks: BD one segment, DC two equal segments.
- sol1-rule: L0 rule card "each line splits its side like the two areas on either side of it". L1 highlight line BE, areas
  PBC (3, C side) and PAB (2, A side) -> "CE : EA = 3 : 2" on CA. L2 line CF, PCA (4, A side) and PBC (3, B side) -> "AF : FB = 4 : 3".
  Keep all three ratio labels on the figure after this scene.
- sol1-cornerA: L0 highlight AFE. L1 shade triangle ABE, mark AE as 2/5 of AC. L2 dashed height from B to line AC;
  row "ABE = 2/5 × 70 = 28". L3 F on AB, "AF = 4/7 AB". L4 dashed height from E to AB; row "AFE = 4/7 × 28 = 16"; chip 16 in corner A.
- sol1-others: L0 corner B (BDF) tinted, "BF = 3/7 BA, BD = 1/3 BC"; L1 row "3/7 × 1/3 × 70 = 10", chip 10.
  L2 corner C (CED) tinted, "CD = 2/3, CE = 3/5", row "2/3 × 3/5 × 70 = 28", chip 28.
- sol1-answer: L0 row "16 + 10 + 28 = 54"; L1 row "70 − 54 = 16", Answer badge "16 (C)" after the pause tag, chime at END of line.
- sol2-fractions (chapter): rows (\dfrac, >= 48 px): L1 "A: 4/7 × 2/5", L2 "B: 3/7 × 2/6", L3 "C: 4/6 × 3/5" (keep 2/6 unreduced);
  L4 circle the bottoms 5, 6, 7 and label "2+3, 2+4, 3+4".
- sol2-pattern: L0 "48/210, 30/210, 84/210"; L1 "48+30+84 = 162, 210 − 162 = 48"; L2 "48 = 2 × 2 × 3 × 4" (pop);
  L3 formula card "[DEF]/[ABC] = 2xyz / ((x+y)(y+z)(z+x))" with x,y,z = 2,3,4; L4 small note "any point inside";
  L5 "48/210 × 70 = 16".
- sol2-check: L0 small side figure, centroid case: "2·1·1·1 / (2·2·2) = 2/8 = 1/4"; L1 medial triangle drawn on a small
  triangle (4 equal copies visible); L2 "pick it: to check / short on time".
- traps (chapter): red trap cards, one per pair of lines.
  Card E 20: L0 "BD : DC flipped to 2 : 1"; L1 corners "16 + 20 + 14 = 50", "70 − 50 = 20" (red); L2 fix: arrow PAB (2) to B side,
  BD short piece, green tick.
  Card D 18: L3 "70 ÷ 4 = 17.5 ≈ 18" (equal-areas guess, midpoints); L4 "areas 2, 3, 4 → not midpoints" with D,E,F off midpoints
  (draw the midpoints as hollow dots next to D,E,F).
  Card A/B 14, 15: L5 "70 − 56 = 14", "70 − 55 = 15", vs "corners = 54".
- variant (chapter): figure with chips 1, 2, 3 (same picture, re-label; geometry with 1:2:3 is P=(2A+3B+C)/6, D on BC with BD:DC=1:3,
  E with CE:EA=2:1, F with AF:FB=3:2; recompute points from the bank corners A,B,C via verify.py's solve(...,1,2,3,60)), "Area 60", "[DEF] = ?".
- try2 (pause): Countdown 5.
- variant-answer: L0 three ratio labels; L1 corners "12 + 6 + 30 = 48"; L2 "60 − 48 = 12" Answer badge 12 (chime at line end);
  L3 "2·1·2·3 / (3·5·4) = 12/60 = 1/5", "1/5 × 60 = 12".
- recap (chapter): L0 key-idea card "area ratios → side ratios → subtract the corners"; L1 SignOff start at(recap,1,0.1),
  text "Now go try the variant again without me!".

## Thumb (lib/Thumb.tsx ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's 20?" at 96 px, "20" in #ef4343. Figure big on the right: triangle ABC with the three
lines through P, DEF shaded, chips 2 / 3 / 4 in PAB, PBC, PCA, and a "?" on DEF. No 16, no choices, no captions.
