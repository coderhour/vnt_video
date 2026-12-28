# Build brief: 2026-12-28-dodecagon-sharp-triangles

Question `amc_practice_amc10_mixed_template:c4-006` (level 4). Answer **A = 40** (index 0). Variant (regular 9-gon) answer **30**.
Parent: `2026-11-29-ten-dot-sharp-triangles` (10 points on a circle, answer 20). Its scene structure is kept.
`narration.json` (57 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above
y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question visible, chime at the END of
each reveal line (sol1-answer L1, sol2 L6, variant-answer L5). The bank has no figure.

Prompt (verbatim on the card): "Three of the vertices of a regular 12-sided polygon are chosen to form a triangle. How many of these triangles are acute?"
Choices: A \(40\), B \(60\), C \(100\), D \(120\), E \(160\).

## What differs from the parent (check for leftovers)
- 12 corners of a POLYGON, not 10 points on a circle: draw the 12-gon outline; the circle appears only at asked L2.
- Step 30 deg at the center, 15 deg at a corner (parent 36 / 18). Diameter = 6 steps (parent 5). Obtuse = gap >= 7 (parent 6).
- Total 220, right 60, obtuse 120 (parent 120, 40, 60: the SAME numbers with other meanings, so copy no row).
- Answer is chip A (parent B). Three gap patterns, counted 12 + 24 + 4 (parent two patterns, 10 + 10).
- Trap cards 60, 120, 160, 100. The parent's "ten" card and its 2, 4, 4 angle scene are gone.
- The parent's variant IS this question. The new variant is the 9-gon, where no diameter exists, so no right triangles.
- New lines: question L1-L4 (choices take two lines), asked L2, sol1-total L2, sol1-obtuse has 8 lines, sol2 has 8.

## Figure (px, y down; exact regular polygons, no lengths labelled)
Center (560, 470), R = 300, dots r 12, outline 4 px grey. Corner k at -90 + 30k deg, clockwise on screen:
P0 (560,170) P1 (710,210) P2 (820,320) P3 (860,470) P4 (820,620) P5 (710,730) P6 (560,770) P7 (410,730) P8 (300,620) P9 (260,470) P10 (300,320) P11 (410,210).
Variant 9-gon, corner k at -90 + 40k deg: V0 (560,170) V1 (753,240) V2 (855,418) V3 (820,620) V4 (663,752) V5 (457,752) V6 (300,620) V7 (265,418) V8 (367,240).
No corner names or clock numbers on screen. Equations on the right, x 1000-1880. Corners step dot to dot, never a smooth tween.
Colours: acute `#21c45d`, right `#7b61ff`, obtuse `#f59e0b`, trap cards `#ef4343`.
Triangles (checked in verify.py): acute P0-P3-P7 (gaps 3, 4, 5) · right P0-P2-P6 (diameter P0-P6) · obtuse P0-P2-P5 (wide corner P2, big gap P5 to P0 = 7)
· 5,5,2 = P0-P2-P7 (short gap P0 to P2) · 5,4,3 = P0-P3-P7 and P0-P3-P8 · 4,4,4 = P0-P4-P8.

## Not on screen too early
- intro, question, asked, try1: no diameters, center dot, angle numbers, gap numbers or counts. The intro triangle gets no angle labels and no "acute" colour.
- 220 not before sol1-total L3; 60 (right) not before sol1-right L2; 120 (obtuse) not before sol1-obtuse L6. The choice chips are the only exception.
- 40 or a tick on chip A not before sol1-answer L1 (L0 ends on "=").
- Gap patterns not before sol2 L2; their counts 12, 24, 4 only on L3, L4, L5.
- variant and try2: 9-gon and question only, no choices, no hint. "No right triangles" not before variant-answer L1; 54 not before L4; 30 not before L5 (L4 ends on "=").

## Scenes
- **intro**: frame 0 = the 12 dots with the faint polygon outline, big, centred. L0 triangle P0-P3-P7 draws in neutral dark; a "?" at each corner on "sharp".
- **question**: L0 figure slides to its place; full card and five chips appear at once. L1 highlight "Three of the vertices" and "regular 12-sided polygon".
  L2 highlight "acute". L3 chips A, B, C pulse as read; L4 chips D, E.
- **asked**: L0 row "all 3 angles < 90 deg -> acute" with a sharp triangle. L1 three icons: acute, right (square mark), obtuse ("one angle > 90 deg").
  L2 the circle draws through all 12 corners.
- **try1**: card, chips and figure stay visible.
- **sol1-total**: L0 bar "all = acute + right + obtuse", the last two bracketed. L1 three corner slots fill with 12, 11, 10.
  L2 `12 x 11 x 10 = 1320`. L3 one triangle with its 6 orders as chips, then `1320 / 6 = 220`.
- **sol1-angle**: triangle P0-P3-P7. L0 corner P0 glows, the arc P3 to P7 (through P4, P5, P6) is thick. L1 center dot, radii to P3 and P7,
  "corner angle = 1/2 x center angle". L2 one step wedge P0-P1, `360 / 12 = 30 deg`. L3 `30 / 2 = 15 deg` per step looked across.
  L4 triangle P0-P2-P6: corner P2 looks across the half circle P6 to P0, `6 x 15 = 90 deg`, square mark at P2.
- **sol1-right**: L0 diameter P0-P6, "6 steps". L1 six diameters one by one, then keep P0-P6 and step the third corner through the other 10 dots (counter x10).
  L2 `6 x 10 = 60 right`; "no triangle has 2 diameter sides".
- **sol1-obtuse**: L0 triangle P0-P2-P5, corner P2 looks across P5 to P0, `7 x 15 = 105 deg`. L1 three arcs coloured, `gap + gap + gap = 12`
  (no numbers on the two small gaps). L2 `12 - 7 = 5`: other two gaps together <= 5. L3 bracket over the six dots P0-P5.
  L4 P0 tagged "start" (right after the big gap, clockwise), then the tag steps round, x12. L5 highlight P1-P5, the 10 pairs as small
  triangles, `(5 x 4) / 2 = 10` with "order doesn't matter". L6 `12 x 10 = 120 obtuse`. L7 tag "only one gap >= 7 -> one start".
- **sol1-answer**: L0 `220 - 60 - 120 =`, terms slide in, in colour. L1 `40`, chip A green with a tick (the strong beat).
- **sol2**: L0 triangle P0-P3-P7 with gap pills 3, 4, 5; "every gap < 6". L1 "every gap <= 5", `5 + 5 + 5 = 15`, "need 12".
  L2 `15 - 12 = 3` and three pattern cards (5, 5, 2) (5, 4, 3) (4, 4, 4), each with its triangle. L3 card 1: the short gap's start steps through 12 dots, 12.
  L4 card 2: the 3-step side steps through 12 dots, then P0-P3-P7 beside P0-P3-P8 ("2 orders"), `12 x 2 = 24`.
  L5 card 3: the start goes P0, P4, P8 on the SAME triangle ("same triangle 3 times"), `12 / 3 = 4`. L6 `12 + 24 + 4 = 40`. L7 pill "evenly spaced, few gap patterns".
- **traps** (one card per choice, voiced card bright): L0 card B 60, right triangle P0-P2-P6. L1 card D 120, obtuse P0-P2-P5 with the bracket P0-P5.
  L2 card E `220 - 60 = 160`, "forgot obtuse". L3 card C `220 - 120 = 100`, "forgot right". L4 on card C: square corner, "90 deg is not < 90 deg".
- **variant**: L0 9-gon draws. L1 card "Three of the vertices of a regular 9-sided polygon are chosen to form a triangle. How many of these triangles are acute?"
- **variant-answer**: L0 `(9 x 8 x 7) / 6 = 84`. L1 a line from V0 through the center lands midway between V4 and V5, no dot there; `9 / 2 = 4 1/2 steps`, "0 right".
  L2 triangle V0-V1-V3, bracket V0-V4 (five dots). L3 start tag x9, highlight V1-V4, `(4 x 3) / 2 = 6`. L4 `9 x 6 = 54`, then `84 - 54 =`. L5 `30`.
- **recap**: L0 card with P0-P2-P6 and its square mark, "diameter side -> right angle". L1 card with P0-P2-P5 inside a shaded arc shorter than a half circle,
  "obtuse"; "acute = all - right - obtuse". L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
B 60: right triangles only · C 100: `220 - 120`, keeps the right ones · D 120: obtuse triangles only · E 160: `220 - 60`, keeps the obtuse ones.

## Thumb
Title "How Many Acute Triangles in a 12-Gon? | AMC 10 Counting". Chip "AMC 10 Practice", hook **"Every Corner Sharp?"** ("Sharp?" red).
Figure: the 12-gon with dots, big, one neutral triangle P0-P3-P7 with a "?" at each corner. No numbers, diameters, circle or center dot.

## As built (differences from the plan above)
- Figure = 12-gon outline; the faint circle draws at asked L2 (small figure, icon rows fade out) and stays in the solution scenes. 9-gon variant has no circle.
- sol1-obtuse L4: the start marker steps through all 12 corners with a counter "start xN"; L5 shows the 10 pairs as mini triangles (5 x 2 grid).
- sol2: three pattern cards side by side with mini triangles, counters x12 / x2 = 24 / ÷3 = 4; final 12 + 24 + 4 = 40 stays, chime at L6 end.
- traps: card C also holds a mini right triangle with "90° is not < 90°" (L4). Cards labelled B 60, D 120, E 160, C 100.
- sol1-answer L1: choice row at x 920 so the tick chip fits. Pause2 has no "Your turn!" tag (the 4-line card needs the room).
- After review: both pause cards = question card top left, figure under it, countdown right. sol1-obtuse L7 redraws P0-P2-P5 with its big gap ("only one gap >= 7 -> one start").
- 9-gon answer: the circle draws at L1, the 6-step gap P3 to P0 is thick at L2; `9 x 6 = 54` stands above `84 - 54 = 30`. sol2 L2 shows each pattern on the big figure too.
