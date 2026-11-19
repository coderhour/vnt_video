# Build brief: 2026-11-18-polygon-angles-step-5

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-123` (difficulty 5). Answer **9 sides, choice B**.
Variant answer **6 sides** (never shown or said before `variant-answer` L3).
`narration.json` (50 lines) and `verify.py` are the contract. Don't change maths or meaning; reword only for TTS and list
every reworded line. `caption_digits` is on; `captions` overrides one line (trap D's −5, −10, −15). If you reword it, re-key the override.
Line numbers are 1-based within each scene. Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860.
Hook pattern: **trap-first** (16 makes the angle sum work, but "convex" rules it out).

The bank has **no figure**. Choices (letters fixed): **A 8, B 9, C 12, D 16, E 25**.
Question card text: "The interior angles of a convex polygon, from smallest to largest, are 120°, 125°, 130°, and so on,
each 5° more than the one before. How many sides does the polygon have?"
Words: say "inside angle" = interior, "outside angle" = exterior. Label both on screen the first time ("inside (interior)",
"outside (exterior)"), then use the short words. Degrees: show `120°` etc.

## Global rules
- **Uncountable figure before try1 (required).** Before the pause (intro, question, asked, try1) and in the Thumb, never draw a
  closed polygon (with 8, 9, 12, 16 or 25 sides you could count). Draw an OPEN convex chain: 4 sides and 5 corners, with the
  first three corners labelled 120°, 125°, 130°, then a dashed "…" continuation fading out. Angle arcs are schematic and
  OFF-scale (draw them all about the same size; don't make the chain's real turns measurable).
  Suggested chain (screen): (300, 640) → (560, 640) → (720, 480) → (760, 300) → dashed fade toward (700, 170). Arcs at
  (560, 640) "120°", (720, 480) "125°", (760, 300) "130°".
- Never show 9 (as the answer), 160° (as the last angle), the exterior list ending at 20, or a closed 9-gon before `sol1` L1.
  The answer chip "9 sides · Choice B" lands on `sol1-list` L4 (chime at the end of the line).
- No counter or slider sweeping through n (it would pass 8, 9, 12, 16, 25). The running total is discrete steps.
- Never show 6, 145°, 35° (as the last outside angle) or a closed hexagon before `variant-answer` L3. The variant figure before
  try2 is an open chain too (95°, 105°, 115°, "…").
- Trap D's 16-angle outside total really is 360: mark it with a red "not convex ✗", never strike the sum.
- Equations stay true: no strike-through that leaves a false row.

## The core figure (from sol1 on): the real convex 9-gon
These vertices give the exact interior angles 120°, 125°, …, 160° in order (checked numerically):
V0 (404, 677) 120°, V1 (602, 677) 125°, V2 (729, 496) 130°, V3 (677, 302) 135°, V4 (540, 223) 140°,
V5 (417, 244) 145°, V6 (340, 322) 150°, V7 (311, 430) 155°, V8 (333, 554) 160°.
Walk direction V0 → V1 → … → V8 → V0: right along the bottom, then up the right side, so it looks counterclockwise on screen
and turns left at every corner. Exterior angle at a vertex: extend the incoming side past the vertex as a dashed ray
(~90 px), arc between the ray and the outgoing side, labelled with 180 − interior: V0 60°, V1 55°, V2 50°, V3 45°, V4 40°,
V5 35°, V6 30°, V7 25°, V8 20°. Right panel (x ≈ 1000–1860) holds rows/lists.

## intro (1 line) — chapter "The question"
- L1: Open chain (see Global rules) on the left from frame 0. Big red chip "16 sides?" with a small "✓ angles add up", then a
  highlight on a word chip "convex" with "?". Question card slides in at the end of the line. Numbers: 16.

## question (5 lines)
- L1: Question card; Mark sweep on "interior angles of a convex polygon, from smallest to largest". No numbers.
- L2: Mark on "120°, 125°, 130°, and so on"; chain labels pulse in turn. Numbers: 120, 125, 130.
- L3: Mark on "each 5° more" and "How many sides". Number: 5.
- L4: Choices row: A 8, B 9, C 12, D 16, E 25.
- L5 ("Hi, I'm Vantee."): card stays; no new numbers.

## asked (2 lines)
- L1: Chip "convex = no dents": a small convex shape ✓ next to a small dented (arrow-head) shape ✗; row `\text{every inside angle} < 180°`. Number: 180.
- L2: Chain labels get "+5°" step arrows between them (120° →+5→ 125° →+5→ 130°); goal chip "how many angles? = how many sides".
  Number: 5.

## try1 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`), question card + choices + open chain visible.

## sol1 (5 lines) — chapter "Solution 1: walk around the outside"
- L1: The closed 9-gon draws itself (self-drawing polygon). At V0, the side V8→V0 extends past V0 as a dashed ray. No numbers.
- L2: Arc between the dashed ray and side V0→V1, labelled "outside (exterior)". No numbers.
- L3: Interior arc at V0 too; show the two arcs together forming a straight line, row `\text{inside} + \text{outside} = 180°`. Number: 180.
- L4: Row `180° - 120° = 60°`; label V0's outside arc "60°". Numbers: 180, 120, 60.
- L5: Two-row table on the right: inside 120, 125, 130, … (arrows "+5") over outside 60, 55, 50, … (arrows "−5"). Only these
  three of each, then "…". V1, V2 outside arcs get 55°, 50°. Numbers: 5, 60, 55, 50.

## sol1-walk (2 lines)
- L1: A small walker dot/arrow moves along V0→V1→V2… and rotates at each corner (rotation drawn as the outside arc). No numbers.
- L2: When it is back at V0, its heading has turned once; a "360°" full-circle icon (all nine outside arcs slid to one point
  and fanned into a full circle is ideal, unlabelled except the total). Row `\text{outside angles add to } 360°`. Number: 360.

## sol1-list (5 lines)
Right panel: two columns, "outside angle" and "running total", one row per line beat. Each new outside arc lights on the 9-gon.
- L1: rows 60 → 60; 55 → 115; 50 → 165. Numbers: 60, 55, 115, 50, 165.
- L2: 45 → 210; 40 → 250; 35 → 285. Numbers: 45, 210, 40, 250, 35, 285.
- L3: 30 → 315; 25 → 340; 20 → 360 (green ✓). Numbers: 30, 315, 25, 340, 20, 360.
- L4: The nine rows get counted 1…9 (small numbers beside each); answer chip **9 sides · Choice B** (chime at line end;
  the one strong motion beat). Numbers: 9.
- L5: V8 labelled inside 160°; row `180° - 20° = 160° < 180°` ✓ "convex". Numbers: 180, 20, 160.

## sol2 (8 lines) — chapter "Solution 2: check the angle sum"
- L1: Clean slate; title chip "inside-angle sum". No numbers.
- L2: The 9-gon (or a generic 6-gon, labelled "n sides") with diagonals from one corner fanning into triangles; row
  `n \text{ sides} \to n - 2 \text{ triangles}`. Number: 2. (If you use the 9-gon, it is 7 triangles; don't say/show 7 until L7.
  A generic hexagon avoids that: 4 triangles, unlabelled count.)
- L3: Row `\text{sum} = (n - 2) \times 180°`. Numbers: 2, 180.
- L4: Row `\text{Try } n = 9`; mini number line 120 → 160 with 8 "+5" jumps drawn; `120° + 8 \times 5° = 160°`. Numbers: 9, 8, 120, 5, 160.
- L5: Row `\text{average} = \dfrac{120° + 160°}{2} = 140°`. Numbers: 2, 140 (and 120, 160 on the row).
- L6: Row `9 \times 140° = 1260°`. Numbers: 9, 140, 1260.
- L7: Row `(9 - 2) \times 180° = 7 \times 180° = 1260°` ✓. Numbers: 9, 2, 7, 180, 1260.
- L8: "When?" chip: "test a choice fast" + "then: convex check ✓". No numbers.

## traps (11 lines) — chapter "Common traps"
One red trap card (`#ef4343` border + ✗) at a time: choice letter + value big, working inside. Reuse the outside-angle list
(60, 55, 50, 45, 40, 35, 30, 25, 20) as a horizontal row of chips.
- L1 (A 8): card "A 8". Chip row of the nine outside angles reappears. Number: 8.
- L2: Little "−5" jump arcs between chips, counted 1…8; then the chips counted 1…9 in green. Rows `60° - 20° = 40°`,
  `40° \div 5° = 8 \text{ jumps}`, "8 jumps, 9 angles". Numbers: 60, 20, 40, 8, 5, 9.
- L3 (C 12): card "C 12". Inside row 120, 125, …, 160 then three more in amber: 165, 170, 175 (all "< 180"). Numbers: 12, 180, 175.
- L4: "9 + 3 = 12 angles"; the three amber inside angles map to outside 15, 10, 5 (`180 - 165 = 15` etc. as small labels);
  running total `360 + 15 + 10 + 5 = 390` with red "≠ 360". Numbers: 3, 9, 12, 360, 15, 10, 5, 390.
- L5 (D 16): card "D 16". Outside chip row continues after 20: 15, 10, 5, 0, −5, −10, −15 (negatives in red). Numbers: 16, 0, 5, 10, 15 (as −5, −10, −15).
- L6: Arcs pair −5 with 5, −10 with 10, −15 with 15 (each pair "= 0"); total back at "360°", count "16 angles". Numbers: 15, 10, 5, 360, 16.
- L7: Row `180° - (-15°) = 180° + 15° = 195° > 180°`; small dented shape icon; red "not convex ✗" on the card (don't strike the 360).
  Numbers: 180, 15, 195.
- L8 (E 25): card "E 25". Row `\text{sum} = n \times 180°` with the missing "− 2" shown in red (a ghosted `(n - 2)`, the "− 2" circled). Numbers: 25, 2, 180.
- L9: Number line: 120 at left, 180 in the middle "average", 240 at right; brackets "60 below", "60 above". Numbers: 180, 60, 240.
- L10: Row `240° - 120° = 120°`, `120° \div 5° = 24 \text{ jumps} \to 25 \text{ angles}`; red "240° > 180°, not convex ✗". Numbers: 120, 240, 24, 5, 25.
- L11: Closing chip "check every word" with "convex" highlighted; row `\text{every inside angle} < 180°`. Number: 180.

## variant (2 lines) — chapter "Your turn: a variant"
- L1: Variant card: "A convex polygon's inside angles: 95°, 105°, 115°, …" with an open chain (OFF-scale, not closed). Numbers: 95, 105, 115.
- L2: "each 10° more · How many sides?" Number: 10.

## try2 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`) with the variant card visible.

## variant-answer (4 lines)
- L1: Row `180° - 95° = 85°`; outside list 85, 75, 65, … ("−10" arrows). Numbers: 180, 95, 85, 10, 75, 65.
- L2: Running-total rows 85 → 85; 75 → 160; 65 → 225; 55 → 280. Numbers: 85, 75, 160, 65, 225, 55, 280.
- L3: 45 → 325; 35 → 360 ✓; rows counted 1…6; answer chip **6 sides** (chime at line end). Numbers: 45, 325, 35, 360, 6.
  Optional: a closed convex hexagon with those angles may draw now.
- L4: Row `180° - 35° = 145° < 180°` ✓ "convex". Numbers: 180, 35, 145.

## recap (3 lines) — chapter "Recap"
- L1: Rule card: inside row "+step" arrows over outside row "−step" arrows (no digits needed). No numbers.
- L2: Rule card 2: "add outside angles until 360°" then "check: every inside angle < 180°". Numbers: 360, 180.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Happy angle hunting!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"16 Sides Fit?"** ("16" in red).
- Figure: the OPEN chain big (120°, 125°, 130° arcs + dashed "…" fading), never a closed polygon. No 9, no 160°, no
  exterior list, no choices, no captions.

## meta.json (step 7)
- **title** (67 chars): `The Angles Add Up for 16 Sides. Still Wrong! | AMC 8 Polygon Angles`
- **description**:
  ```
  A convex polygon's angles are 120°, 125°, 130°, and so on, each 5° more than the last. How many sides does it have?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on the interior and exterior angles of a polygon, solved with exterior angles and the angle-sum formula. (Level 5 of 5)
  Vantee walks around the outside of the polygon, checks the answer with the inside-angle sum, and explains every wrong choice.
  Then try the variant: angles starting at 95°, each 10° more.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `The interior angles of a convex polygon, from smallest to largest, are 120°, 125°, 130°, and so on, each 5° more than the one before. How many sides does it have: 8, 9, 12, 16 or 25? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_geometry_template:c1-123"`, `"created": "2026-11-18"`, `"posts": []`, no `status`.
