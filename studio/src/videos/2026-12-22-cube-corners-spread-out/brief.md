# Builder brief: 2026-12-22-cube-corners-spread-out

Question `amc_practice_amc10_counting_template:c5-059` (AMC 10, level 4). Answer **D, 35** (1 + 8 + 16 + 8 + 2; also 31 + 4).
Variant (triangular prism, 6 corners, 9 edges): **13** (1 + 6 + 6, no triples). `verify.py` (asserts every number below,
brute force) and `narration.json` (59 lines) are the contract.
Hook pattern: trap-first (33 = forgetting the two sets of four). Sign-off: "Now go try the variant again without me!"
(`<SignOff start={at('recap', 1, 0.1)} text="Now go try the variant again without me!" />`).
Title: "Think It's 33? Count the Cube's Corners | AMC 10 Counting". **Thumb hook: "No Two Touching?"**

Title + thumb pairs considered:
1. "Think It's 33? Count the Cube's Corners | AMC 10 Counting" + "No Two Touching?" (chosen)
2. "8 Corners, No Two Touching: How Many Sets? | AMC 10 Counting" + "Think It's 33?"
3. "Spread-Out Cube Corners: How Many Sets? | AMC 10 Counting" + "No Shared Edge?"
4. "Pick Cube Corners, No Edge Between | AMC 10 Counting" + "33? Look Again"
5. "One Cube, How Many Spread-Out Sets? | AMC 10 Counting" + "Skip the Edges"
Why 1 beat 2: it leads with the trap number (the hook of the intro) in 14 chars and keeps "cube" + "corners" as search words,
while the thumb carries the rule in 3 words; 2 is 60 chars flat and puts the trap only on the thumb.

## Global rules
- Never show **35** as a result before `sol1-total` L1 (answer badge + chime at the END of that line). Choice chips on the question card are fine.
- Never show the triple count **8** (sets of three) before `sol1-triples` L3, the **2** sets of four before `sol1-fours` L2,
  the **16** pairs before `sol1-pairs` L2. The running size table (right panel) fills one row per line as spoken.
- Never show **31** before `sol2-count` L2, **4** mixed sets before `sol2-mixed` L4.
- Variant: never show **13** before `var-sol` L3 (chime at END of `var-sol` L3).
- Colours: picked corner = green `#0cc281` filled dot (r 22); a forbidden edge between two picked corners = red `#ef4343` thick edge + ✗;
  neighbours / "third corner" highlight = purple `#7b61ff` ring. In Solution 2 the teams are green `#0cc281` and purple `#7b61ff` fills.
  Unpicked corner = white dot with grey `#999` outline (r 16). Never animate through an invalid set (step from corner to corner;
  a red ✗ only on the edges-to-throw-out demo in `sol1-pairs` L1 and `asked` L1).
- Binomials as `\dbinom{8}{2}`, `\dbinom{6}{2}`, digits ≥ 48 px. Spoken "eight choose two" = `\dbinom{8}{2} = 28`.

## Shared figure: the cube (oblique view, left stage)
Corner (x, y, z) ∈ {0,1}³ → screen **X = 360 + 320x + 170y, Y = 760 − 320z − 130y**:
(0,0,0) 360,760 · (1,0,0) 680,760 · (0,1,0) 530,630 · (1,1,0) 850,630 ·
(0,0,1) 360,440 · (1,0,1) 680,440 · (0,1,1) 530,310 · (1,1,1) 850,310.
12 edges (corners differing in one coordinate). The three edges at the back corner (0,1,0) are dashed (hidden), the rest solid,
stroke 6 `#333`. verify.py checks that no corner lies within 40 px of an edge it is not on (so no corner looks like it sits on an edge).
"Top face" = z = 1, "bottom face" = z = 0. Right panel x 1000–1860, y 140–840 for rows / the size table. Stage stays above y 860.
Teams (Solution 2): green = x+y+z even: (0,0,0), (1,1,0), (1,0,1), (0,1,1); purple = the other four.
For bigger moments the cube may scale to 1.15 about (605, 535); keep labels off the edges.

## Scenes
- **intro** (frame 0: the cube already drawn). L0: big red "33?" chip top-right with a red strike-through landing on "It's wrong".
  L1: the 8 corners pulse once in sequence (white → grey), no picks shown.
- **question**: L0 name line (cube stays). L1–L3: question card on the right (prompt text, the 5 choice chips 27 · 33 · 34 · 35 · 37
  labelled A–E). Full question up by ~8 s.
- **asked**: L0: a counter "pick 0 to 8 corners". L1: demo: pick (0,0,1) and (1,0,1) (joined by the top front edge) → that edge turns red + ✗,
  then unpick (1,0,1), pick (1,1,1) instead → green ✓ (they're on a face diagonal, no edge). L2: all corners unpicked, a chip "∅ = 1 set ✓".
- **try1** pause: cube + question card still visible, `<Countdown seconds={5}>`.
- **sol1-small**: right panel = size table with rows "0 corners", "1 corner", "2", "3", "4", "5+" and an empty count column.
  L1: row 0 → 1. L2: one corner lit at a time is NOT needed; light all 8 corners in sequence (ticks), row 1 → 8.
- **sol1-pairs**: L0: row `\dbinom{8}{2} = 28`. L1: the 12 edges flash red one by one (fast, ~0.15 s each) with a "−12" counter.
  L2: `28 − 12 = 16`, row 2 → 16. L3: on the cube draw the 12 face diagonals in light green (thin) then the 4 long diagonals in purple (thin,
  through the inside), "12 + 4 = 16" under the table.
- **sol1-triples**: L1: pick corner (0,0,0) as the "centre" (purple ring), its neighbours (1,0,0), (0,1,0), (0,0,1) turn green.
  L2: show the three green dots joined by dashed grey lines labelled "no edge" (they're face diagonals). L3: the purple ring steps to the
  other 7 corners one by one (step, not tween), each time lighting its 3 neighbours; counter ×8; row 3 → 8.
- **sol1-why3**: L1: inset: the top face as a flat square (x 1100–1400, y 200–500): the 7 spread-out sets of a square, or just show
  that a third corner on the square always touches one of the diagonal two (red edge). L2: cube with top diagonal (0,0,1), (1,1,1) green.
  L3: the bottom corners under them, (0,0,0) and (1,1,0), get a red ✗ (vertical edge red); a bottom corner under a third top corner,
  e.g. (1,0,0) under (1,0,1), turns green; (1,0,1) gets the purple ring. L4: the three edges from (1,0,1) to the three greens glow purple:
  "neighbours of one corner".
- **sol1-fours**: L0: top diagonal (0,0,1), (1,1,1) green. L1: bottom diagonal (0,0,0), (1,1,0) tried → red vertical edges ✗;
  steps to the other diagonal (1,0,0), (0,1,0) → green ✓. L2: show both "every other corner" sets side by side as two small cubes
  (green team / purple team), row 4 → 2. L3: row 5+ → 0 with a top/bottom "≤ 2 + ≤ 2" note.
- **sol1-total**: L0: sum row `1 + 8 + 16 + 8 + 2` (terms fly in from the table). L1: "= 35" + answer badge D, chime at end of L1.
- **sol2-teams**: L0: the corners recolour checkerboard: green (0,0,0), (1,1,0), (1,0,1), (0,1,1); purple the others.
  L1: all 12 edges pulse once, each joining green ↔ purple. L2: highlight the green four alone (purple dim), then the purple four.
- **sol2-count**: L0: four green chips each with an in/out toggle, `2^4 = 16`. L1: purple `16`, the empty set ∅ shown in both with a
  red "counted twice". L2: `16 + 16 − 1 = 31`.
- **sol2-mixed**: L0: green (0,0,0) picked. L1: its purple neighbours (1,0,0), (0,1,0), (0,0,1) get red ✗. L2: (1,1,1) purple ring then
  picked; the long diagonal (0,0,0)–(1,1,1) drawn purple. L3: try adding any remaining corner: show each of the 6 touching one of the two
  (red edge flash, quick). L4: the 4 long diagonals, ×4 counter. L5: `31 + 4 = 35` (no chime; already revealed). L6: tip card
  "Two teams? Count one-team sets + mixed sets."
- **traps**: four trap cards (red border), each with its sum:
  A 27 = `1 + 8 + 16 + 2` (triples missing, the 8 struck out);
  B 33 = `1 + 8 + 16 + 8` (fours missing) labelled "the tempting one";
  C 34 = `8 + 16 + 8 + 2` (the empty set's 1 missing);
  E 37 = `1 + 8 + 16 + 8 + 2 + 2` (a set-of-four counted twice). Correct D 35 shown last in green.
- **var-q**: triangular prism, front triangle P1 (300, 720), P2 (620, 720), P3 (460, 440); back triangle Q1 (640, 630), Q2 (960, 630),
  Q3 (800, 350); edges: P1P2, P2P3, P3P1, Q1Q2, Q2Q3, Q3Q1, P1Q1, P2Q2, P3Q3 (Q1's three edges dashed: Q1 is hidden behind).
  verify.py checks no corner within 40 px of a non-incident edge. Labels "6 corners · 9 edges" on the right. No point labels needed on screen.
- **var-pause**: prism + question, `<Countdown seconds={5}>`.
- **var-sol**: same size table style. L0: rows 0 → 1, 1 → 6. L1: `\dbinom{6}{2} = 15`, `15 − 9 = 6`. L2: the two triangle ends glow
  (each "≤ 1"), row 3 → 0. L3: `1 + 6 + 6 = 13`, chime at END. L4: try to two-colour the front triangle: P1 green, P2 purple, P3 → red ✗
  (touches both colours).
- **recap**: key line card "Count by size; symmetry describes the big sets." L1: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook "No Two Touching?" at 96 px (the word "No" in red `#ef4343`). Figure: the cube big on the right (scale ~1.3), with two green corners
on a top face diagonal ((0,0,1), (1,1,1)) and two red corners (1,0,0), (1,1,0) joined by a red edge with a ✗. No numbers, no 35, no choices.
