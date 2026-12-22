# Builder brief: 2026-12-22-stones-turn-garden

Question `amc_practice_amc10_mock_test_template:c1-628` (AMC 10, level 4): 8 evenly spaced spots around a circular garden,
3 identical red, 3 identical blue, 2 identical green stones; rotations are the same. Answer **70 (choice B)**.
560 numbered arrangements (C(8,3)·C(5,3) = 56·10); no turn except the full turn fixes any of them (a fixing turn makes the
pattern repeat in 2, 4 or 8 equal copies, so every colour count would be even; 3 is odd), so 560 ÷ 8 = 70.
Solution 2 (greens first): gaps between the greens 0&6, 1&5, 2&4 give 20 fills each (C(6,3)) = 60; 3&3 gives 20 ÷ 2 = 10
(half turn swaps the gaps, never fixes a fill); 60 + 10 = 70.
Variant: 5 red, 2 blue, 1 green on 8 spots → 168 ÷ 8 = **21** (also: green on top, C(7,2) = 21).
`verify.py` asserts all of it (brute force over all 560 / 168 placements, orbit sizes, gap split {(0,6):20,(1,5):20,(2,4):20,(3,3):10},
trap values; it also prints 38 = the count if flips were allowed, NOT used in the script).
58 narration lines, `caption_digits` + a `captions` map: keep both. App-first (`"mp4": "pending"`): no full render.

Hook pattern: **trap-first** ("The tempting answer is 560. It's wrong." 560 = bank choice E, the fixed-spot count).
Title: "8 Stones in a Ring: How Many Patterns? | AMC 10 Counting" (56 chars). **Thumb hook: "Think It's 560?"**
Pairs considered: (1) chosen; (2) "Spin the Garden: Same Pattern? | AMC 10 Counting" / "Think It's 560?" (vaguer, no number);
(3) "8 Stones Around a Garden: Not 560! | AMC 10 Counting" / "Spin It?" (trap in title leaves thumb weak);
(4) "Circular Arrangements Without Double Counting | AMC 10" / "Same or New?" (dry, no hook); (5) "3 Red, 3 Blue, 2 Green in a
Circle | AMC 10 Counting" / "How Many Rings?" (list-y, loses the turn idea). Chosen: concrete number + question in the title,
the trap on the thumb, no shared word. Sign-off: `<SignOff text="You have got this!" />` on the last recap line.

## Global look
- **Garden figure** (the core visual, from frame 0): a soft green-grey circular garden (fill `#eef7f2`, stroke `#c9e3d6`), centre
  (560, 430), radius 260; 8 spots at angle 90° − 45°·k (spot 1 at top, numbered clockwise in screen terms):
  S1 (560,170), S2 (744,246), S3 (820,430), S4 (744,614), S5 (560,690), S6 (376,614), S7 (300,430), S8 (376,246).
  Stones = circles r ≈ 44: red `#ef4343`-ish stone red (use a warmer `#e8574a` so it isn't read as "error"), blue `#3b82f6`,
  green `#0cc281`. Spot numbers 1–8 (48 px) only in sol1-fixed / sol2 (numbered-spot scenes), outside the ring at radius 330.
- **Main pattern P** (question, intro, sol1-turn): S1..S8 = R, B, R, G, B, B, R, G (3R 3B 2G, no symmetry).
- Right panel (x ≥ 1000) for counts / equation rows; keep everything above y ≈ 860, the longest row ending before x ≈ 1880.
- Never show **70** (or "560 ÷ 8 = 70") before sol1-finish line 1 ("Five hundred sixty over eight is seventy."). The
  sol1-turn line 3 row "560 ÷ 8" appears WITHOUT a result. Never show 35/80/140 as computed values before the traps scene.
- Turning = rotate the whole stone ring about the centre in 45° steps (each step eased, stones land on spots; never stop between spots).

## Scenes
- **intro** (L0–1): garden with pattern P from frame 0. L0: big red chip "560?" right of the garden, then a red ✗ on it.
  L1: the garden rotates one 45° step (stones land on spots) and a faint ghost of the old position shows "same pattern, counted again":
  a small "= same" tag between ghost and new ring.
- **question** (L0–6): full question card on the right by ~8 s: "8 stones, evenly spaced around a circular garden",
  "3 red, 3 blue, 2 green (same colours look identical)", "Rotations = same", "How many arrangements?" Garden P stays left.
  L4–5: choice row A 35 · B 70 · C 80 · D 140 · E 560 (chips ≥ 48 px), each lit as read. L6 name line: no new visual.
- **asked** (L0–1): L0: the garden sits on a turntable (draw a darker ring under it with a curved rotation arrow ↻); two small
  copies of the garden (P and P turned 2 steps) with a "=" between them → "count once". L1: goal pill "truly different patterns = ?".
- **try1** (pause): countdown 5, question + garden visible.
- **sol1-fixed** (L0–4): L0: a padlock icon on the turntable ("can't turn"). L1: spot numbers 1–8 appear; 3 red stones drop
  into S1, S3, S7 (any 3) while the row "reds: choose 3 of 8 = 56" appears. L2: blues into S2, S5, S6, row "blues: choose 3 of 5 = 10".
  L3: greens fill S4, S8, row "greens: 1 way". L4: row "56 × 10 = 560" (560 boxed in neutral, not green).
- **sol1-turn** (L0–4): padlock off. L0–1: pattern P steps around 1 step at a time; a strip of 8 mini gardens fills in on the
  right (2 rows × 4, mini radius 70), one per position: "0 steps", "1 step", … "7 steps"; on "back home" the ring returns to start.
  L2: all 8 minis get a bracket "8 different numbered arrangements → 1 pattern". L3: row "560 ÷ 8" (no result).
  L4: a "?" over the minis: could two of them match?
- **sol1-check** (L0–5) (the aha): use small EXAMPLE gardens with other stones, clearly tagged "example" (grey tag):
  L0: example H = R, B, G, B, R, B, G, B (half-turn symmetric) with a dashed diameter between S8|S1 … S4|S5, halves outlined;
  rotate it 180° → lands on itself (green check on H only). L1: in H, the reds pair up across the diameter: draw 2 thin
  connectors red-to-red, label "reds come in pairs → even".
  L2: example Q4 = R, B, R, B, R, B, R, B (turn 2 steps keeps it, label "4 copies") and example Q8 = 8 blue (label "8 copies").
  L3: row "pattern kept by a turn ⇒ every colour count is even".
  L4: back to OUR counts: chips "3 red · 3 blue · 2 green"; "3" in red with "odd!" (Mark sweep). L5: big ✗ over the turn idea,
  text "only the full turn keeps it the same".
- **sol1-finish** (L0–2): L0: the 8-mini strip again, each pattern "× 8 exactly". L1: row "560 ÷ 8 = 70" (70 in success green, chime at line end).
  L2: choice B chip lights green.
- **sol2** (L0–9): garden on the left, spot 1 at top. L0: all stones fade except a green on S1 (top) and its partner.
  L1: four mini gardens in a row on the right (mini radius 80) with only the greens: gap 0&6 (greens S1,S2), 1&5 (S1,S3),
  2&4 (S1,S4), 3&3 (S1,S5); under each a label "0 & 6", "1 & 5", "2 & 4", "3 & 3", each lit as spoken.
  L2: on the big garden show greens S1,S3 (1&5 case) with a clockwise arrow along the short gap from the top green: "short gap clockwise".
  L3: padlock on the turntable; the 6 open spots outlined; 3 reds drop in. L4: rows "choose 3 of 6 = 20" under each of the first
  three minis, then "20 × 3 = 60". L5: big garden switches to greens S1,S5 (straight across); half-turn arrow; the two 3-stone
  gaps swap (animate a 180° rotation). L6: a fill like gap A = R,R,B / gap B = B,B,R: after the half turn it becomes a different
  fill (show both side by side with "≠"); note "3 reds can't split evenly". L7: row "20 ÷ 2 = 10" under the 3&3 mini.
  L8: row "60 + 10 = 70" (70 green, chime at line end). L9: tip pill "One colour rare? Pin it down first!".
- **traps** (L0–6): one red trap card per choice, the garden small on the left:
  E card (L0): "560 = numbered spots, no ÷ for turns". D card (L1–2): "Green fixed on top, arrange the other 7:
  3R 3B 1G → 140", then (L2) two minis with green A on top vs green B on top = the same pattern → "counted twice: 140 ÷ 2 = 70".
  C card (L3–4): "560 ÷ 7 = 80", then (L4) the 8-mini strip with "0 steps" highlighted: "staying put is a turn too → 8 turns".
  A card (L5–6): "560 ÷ 16 = 35 (turns AND flips)", then (L6) a flip icon crossed out: "only turns allowed".
  (Do not show the 38 from verify.py.)
- **variant** (L0–1): card "8 spots · 5 red · 2 blue · 1 green · turns = same · how many?" with an empty 8-spot garden.
- **try2** (pause): countdown 5, variant card visible.
- **variant-sol** (L0–3): L0: rows "green: 8 spots", "blue: choose 2 of 7 = 21". L1: "8 × 21 = 168". L2: chip "1 green: odd" →
  "168 ÷ 8 = 21" (21 green, chime at line end). L3: garden with green on top, 2 blue dropped into 2 of the 7 others:
  "choose 2 of 7 = 21 ✓".
- **recap** (L0–2): L0: key-idea card "Count on numbered spots, then ÷ the number of turns". L1: second line "…if no turn keeps a
  pattern the same (here: an odd colour count)". L2: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's **560**?" at 96 px with 560 in red; the garden with pattern P big on the right
(radius ~240), stones large, a thick curved rotation arrow ↻ around it. No answer, no choices, no captions.
