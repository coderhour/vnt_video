# Builder brief: 2026-12-22-beetle-tour-start-cube

Question `amc_practice_amc10_mock_test_template:c1-994` (AMC 10, level 4). Answer **14 (C)**. Variant (5 by 5 board) answer **13**.
Contract: `narration.json` (59 lines) + `verify.py` (runs, asserts; every shown path below is asserted there).
App-first: meta.json has `"mp4": "pending"` (no full render). Hook pattern: **trap-first** (26 is wrong).
Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="You have got this!" />`. No bank figure: draw the cube yourself.
Line numbers below are 0-based within each scene. Coordinates: screen px on 1920x1080, y down, stage above y 860.
Chosen title: "3x3x3 Cube Beetle: Where Can It Start? | AMC 10 Counting". Thumb hook: **"Think It's 26?"** (no word shared with the title).

## Maths in one paragraph
Colour cube (x, y, z) (each 0..2) green when x+y+z is even, purple when odd. Green = 8 corners + 6 face centres = 14;
purple = 12 edge cubes + the centre = 13. Every face-step changes the colour, so a 27-visit trip has visits 1,3,...,27
(14 visits) on the start colour and visits 2,...,26 (13) on the other. Purple has only 13 cubes, so the start is green: at most 14.
Each green cube really starts a trip (corner path and face-centre path below; symmetry covers the rest). 8 + 6 = 14.

## Shared figure 1: solid isometric cube (intro, question, asked, thumb)
3x3x3 isometric cube, small-cube edge ~95 px, three visible faces (top, front-left, front-right). Neutral light grey
small-cube faces with thin darker outlines (NO green/purple before sol1-color). Beetle icon (simple round body, 6 legs) on the
top-front corner cube. Place it left (centre ~ (500, 480)); question text on the right (x 1000-1860).

## Shared figure 2: the three layers, laid flat (all solution scenes)
Three 3x3 grids side by side, cell 100 px:
- TOP layer (z=2): x 120-420, MIDDLE (z=1): x 520-820, BOTTOM (z=0): x 920-1220; all y 300-600. Labels "top", "middle", "bottom"
  above each at y ~265, >= 44 px. Cell (col, row) centre = (x0 + 100*col + 50, 350 + 100*row), row 0 at the top.
- Morph from figure 1 into figure 2 on sol1-color L0 (the cube splits into three slabs that slide apart and flatten). The hidden
  centre cube is the middle grid's middle cell: give it a soft "centre" tag the first time the middle layer shows.
- Right panel x 1300-1860 for counts / Tex. Drop arrows between layers = curved arrow from a cell in one grid to the SAME
  (col, row) cell in the next grid, with a small "down" label.
- Colours: green `#0cc281`, purple `#7b61ff` (cell fill ~70% opacity, numbers / text dark). Green iff col+row+z even:
  top & bottom grids: corners + middle cell green (5), the 4 edge-middle cells purple (4); middle grid the reverse (4 green, 5 purple).

## Scenes
**intro** (chapter "The question"; figure 1 from frame 0, beetle on its corner)
- L0: big red trap card "26?" (`#ef4343`) next to the cube: "every cube but the centre" under it; a red X stamps over 26 near
  the end of the line ("It's wrong").
- L1: a faint "?" pattern flickers over several cubes (do NOT mark which ones are bad, no colours, no counts).

**question**: question card (prompt + 5 choice chips 8 / 13 / 14 / 26 / 27) on the right, cube on the left. Full card up by ~8 s.
- L1: "3 × 3 × 3 = 27" small Tex under the cube.
- L3: beetle makes one face-step (top-front corner -> neighbour beside it), a short arrow.
- L5/L6: highlight chips as they are read.

**asked**: L0: a short dotted trail of 4-5 face steps across the visible faces (no full path). L1: six arrows from one small cube
(left/right/front/back/up/down) in green, and one diagonal arrow crossed out in red.

**try1**: pause card `<Countdown seconds={5}>`, question still visible.

**sol1-color** (chapter "Solution 1: checkerboard colors")
- L0: morph to figure 2 (all neutral). L1: paint the TOP grid: corners first, then alternate; counter "5 green · 4 purple" under it.
- L2: paint MIDDLE (reversed), "4 green · 5 purple". L3: paint BOTTOM, "5 green · 4 purple".
- L4: right panel Tex: green 5 + 4 + 5 = 14, purple 4 + 5 + 4 = 13 (two rows, coloured).

**sol1-steps**
- L0: in TOP grid, highlight a pair of side-by-side cells (e.g. (0,0) green and (1,0) purple) with a double arrow.
- L1: a drop arrow from TOP (1,1) green to MIDDLE (1,1) purple (same cell position), double arrow.
- L2: a strip of alternating chips "G P G P G ..." on the right panel (green/purple dots, no number yet).

**sol1-slots**
- L0: a row of 27 small numbered circles 1..27 (y ~700, x 120-1800, ~62 px step, numbers >= 28 px is OK here as a strip;
  keep the key numbers 1, 14, 13, 27 called out at >= 48 px in the right panel).
- L1: odd circles fill with the START colour (leave as "start colour" gold outline first), counter "1, 3, 5, …, 27 → 14 visits".
- L2: even circles in the other colour: "2, 4, …, 26 → 13 visits".
- L3: try start = purple: odd circles turn purple, a card "need 14 purple · have 13" with a red X.
- L4: switch back: odd circles green; "start on green → at most 14". Do NOT show "Answer" / choice C yet.

**sol1-works**
- L1: pulse the green cells; tag "8 corners" (top+bottom grid corners) and "6 face centres" (top middle cell, bottom middle cell,
  and the 4 green cells of the middle grid). Note on screen: the middle grid's 4 green cells are the centres of the 4 SIDE faces.
- L2: CORNER TRIP (verify `corner_path`), drawn as a growing polyline with numbered dots 1..27:
  TOP: (0,0)→(1,0)→(2,0)→(2,1)→(1,1)→(0,1)→(0,2)→(1,2)→(2,2); drop; MIDDLE: (2,2)→(1,2)→(0,2)→(0,1)→(1,1)→(2,1)→(2,0)→(1,0)→(0,0);
  drop; BOTTOM: (0,0)→(1,0)→(2,0)→(2,1)→(1,1)→(0,1)→(0,2)→(1,2)→(2,2). Start dot = big ring "start".
- L3: small cube icon with all 8 corners lighting up, "8 ✓".
- L4-L5: clear, then FACE-CENTRE TRIP (verify `face_path`): TOP: (1,1) start → (1,0)→(2,0)→(2,1)→(2,2)→(1,2)→(0,2)→(0,1)→(0,0)
  (L4: centre → edge → around the ring, ends at corner (0,0)); L5: drop to MIDDLE (0,0)→(1,0)→(2,0)→(2,1)→(1,1)→(0,1)→(0,2)→(1,2)→(2,2);
  drop to BOTTOM (2,2)→(1,2)→(0,2)→(0,1)→(1,1)→(2,1)→(2,0)→(1,0)→(0,0).
  The path passes through cells in colour order G P G P …: draw path segments on top of the cell colours so it stays readable.
- L6: cube icon with the 6 face centres lighting up, "6 ✓".

**sol1-answer**: L0: Tex "8 + 6 = 14", `Answer` chime at the END of the line; choice chip C (14) green.

**sol2** (chapter "Solution 2: four kinds of cubes"): figure 2 back to neutral, then kinds in 4 tints (NOT green/purple yet):
- L0-L1: tint cells by kind and count: corners 8 (top+bottom grid corners), edge cubes 12 (4 edge-middles in top, 4 corners of
  the middle grid, 4 edge-middles in bottom), face centres 6 (top & bottom middle cell + 4 edge-middles of the middle grid),
  centre 1 (middle grid's middle cell). Legend chips on the right with counts 8 / 12 / 6 / 1.
- L2-L4: build a CHAIN diagram on the right: [corner] — [edge] — [face centre] — [centre] (each link appears on its line:
  L2 corner–edge, L3 edge–face, L4 face–centre). Optional: a corner cell with its 3 neighbours pulsing (all edge cubes).
- L5: wrap corners + face centres in a green team box, edge cubes + centre in a purple team box; the grid recolours to the
  sol1 green/purple pattern (same picture!).
- L6: "8 + 6 = 14" and "12 + 1 = 13" under the team boxes. L7: brief call-back to the 27-dot strip (odd = team of 14).

**traps** (chapter "Common traps"): four red trap cards, one per line group; grid (coloured) stays visible:
- L0-L1: card "26 = 27 − 1"; on L1 the 12 edge cubes + centre (all purple) flash red: "13 bad starts, not 1".
- L2: card "27": purple cells flash with a red X.
- L3: card "13 = 12 + 1 (purple)": "the colour that can't start".
- L4: card "8 = corners only": the 6 face centres pulse green, "+ 6 forgotten".

**variant** (chapter "Your turn: a five by five board"): a 5x5 grid, cell 90 px, x 200-650, y 220-670, neutral; bug icon. Card text
on the right: question + "How many starting squares?". NO colours, NO 13 shown.

**try2**: pause card `<Countdown seconds={5}>`, variant still visible.

**variant-answer**
- L0-L1: checkerboard the 5x5 (corners green): green when col+row even; "13 green · 12 purple".
- L2: strip "1, 3, …, 25 → 13 visits". L3: "purple: only 12" red X on purple.
- L4: four mini boards (cell 40 px, boards 200 px, at x 120, 560, 1000, 1440; y 300-500), one path each (col,row), row 0 top:
  corner `(0,0)`: row snake (0,0)→(4,0), (4,1)→(0,1), (0,2)→(4,2), (4,3)→(0,3), (0,4)→(4,4);
  edge middle `(2,0)`: (2,0)(1,0)(0,0)(0,1)(1,1)(2,1)(3,1)(3,0)(4,0)(4,1)(4,2)(3,2)(2,2)(1,2)(0,2)(0,3)(0,4)(1,4)(1,3)(2,3)(2,4)(3,4)(4,4)(4,3)(3,3);
  inner diagonal `(1,1)`: (1,1)(0,1)(0,0)(1,0)(2,0)(3,0)(4,0)(4,1)(3,1)(2,1)(2,2)(1,2)(0,2)(0,3)(0,4)(1,4)(1,3)(2,3)(2,4)(3,4)(4,4)(4,3)(3,3)(3,2)(4,2);
  centre `(2,2)` spiral: (2,2)(2,1)(3,1)(3,2)(3,3)(2,3)(1,3)(1,2)(1,1)(1,0)(2,0)(3,0)(4,0)(4,1)(4,2)(4,3)(4,4)(3,4)(2,4)(1,4)(0,4)(0,3)(0,2)(0,1)(0,0).
  Under each: "×4", "×4", "×4", "×1" (the green squares of that kind) — 4 + 4 + 4 + 1 = 13.
- L5: answer "13" with `Answer` chime at the END of the line.

**recap**: L0: one card "Colour the cells · one extra colour → start and end there"; the coloured 3-layer figure small. L1: SignOff.

## Global rules
- No green/purple colouring anywhere before sol1-color L1 (intro, question, asked, try1 stay neutral).
- "14" as a total / answer badge never before sol1-color L4 (except as the choice chip); "Answer" + chip C only at sol1-answer.
- The variant's "13" never before variant-answer L1 (note 13 is also a choice chip in the main question: fine there).
- Never draw a path step between cells that don't share a side (no diagonal hops, drops only to the same (col,row)).
- Paths grow one step at a time (dot to dot), never a smooth sweep through invalid positions.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **26**?" with 26 in red `#ef4343`. Figure: the big isometric 3x3x3 cube (figure 1),
right half, small cubes in neutral light tones (or a subtle 2-tone checkerboard; no counts), beetle icon on the top corner with a
short dotted trail of 3 face-steps. No answer, no choices, no captions.
