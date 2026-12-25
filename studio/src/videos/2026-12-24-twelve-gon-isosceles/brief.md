# Build brief: 2026-12-24-twelve-gon-isosceles

Question `amc_practice_amc8_mock_test_template:c2-402`. Answer **52** (choice B, index 1). Variant (regular 15-sided polygon): **95**.
Parent: `2026-11-29-nine-corner-isosceles` (same scenes and components; its variant scene already draws a 12-gon, `G12`).
Prompt (verbatim): "How many isosceles triangles (including equilateral ones) have all three vertices among the vertices of a regular
\(12\)-sided polygon?" Choices: A 48, B 52, C 56, D 60, E 64.
Line numbers are 1-based inside a scene. `narration.json` and `verify.py` are the contract.

## Figures
- No lengths are labelled, so no figure can act as a ruler; keep every polygon truly regular.
- Main 12-gon: vertex k at angle −90° + 30°·k, clockwise, vertex 0 on top, vertex 6 straight below. Parent centres and radii.
- Variant 15-gon: vertex k at −90° + 24°·k; vertex 0 on top, straight below is the MIDDLE of the edge 7–8 (no corner). Dots ≤ 16 px.
- Pair colours for 1–5 steps: green, violet, amber, blue, cyan (parent `PC`); 6 and 7 steps (variant): `#f97316`, `#64748b`.
  Equilateral triangles magenta shades (four needed in the main question, five in the variant).
- Many copies: rotate ONE triangle with faint ghosts and a ×n counter, never a mesh.

## Must not be on screen early
- Before sol1-apex: no triangle, axis, pair or count on the 12-gon (only 12, 3, 2 and the choices).
- `60` first on sol1-apex L8 (stays through sol1-repeats as "60 counted so far"); `4` equilateral on sol1-repeats L4; `60 − 8 =` on L7; `52`, the green chip B and the chime on L8 only.
- Variant and try2: only the 15-gon and the question. `105` on variant-answer L2, `105 − 10 =` on L4, `95` on L5 only.

## Scenes (parent scene → what changes)
- **intro**: parent Intro with the 12-gon; L1 pulses three corners (0, 4, 9; gaps 4, 5, 3, all sides different), dots only, no sides drawn.
  Chip "2 matching sides?".
- **question**: parent Question; 12-gon, the new prompt and chips A–E. L2 highlights "regular 12-sided polygon", L3 "isosceles triangles
  (including equilateral ones)", L4 pulses 48, 52, 56, 60, 64.
- **asked**, **try1**: as the parent, with the 12-gon (tick marks on all 12 edges).
- **sol1-apex** (8 lines): L1 icon as parent. L2 vertex 0 "top", the other 11 brighten, "11 others". L3 dashed axis 0–6; vertex 6 gets a
  grey ring "no partner". L4 mirror arrows 1↔11 and 2↔10, "10 left". L5 triangle 0-1-11 with ticks. L6 "same distance ⟺ mirror pair".
  L7 pairs (1,11), (2,10), (3,9), (4,8), (5,7) one per phrase with their triangles; "5 pairs → 5 triangles".
  L8 the fan rotates, counter ×12, row `12 × 5 = 60` (neutral colour).
- **sol1-repeats** (8 lines): L1 triangle 0-2-10, one top. L2 triangle 0-4-8, three ticks. L3 "3 equal jumps = 12", then hop arcs "+4" 0→4→8→0.
  L4 (new line) the triangle slides to 1-5-9, 2-6-10, 3-7-11, then the fourth slide lands on 0-4-8 again (flash); "4 equilateral triangles".
  L5 three "top" tags on 0-4-8, "should be 1", "2 extra". L6 `4 × 2 = 8 extra`. L7 `60 − 8 =`. L8 `52`, ✓ chip B.
- **sol2** (9 lines): L1 triangle 0-1-2 (gaps 1, 1, 10) with three arc bands. L2 "gaps add to 12", "2 equal sides ⟺ 2 equal gaps".
  L3 "equal + equal + third = 12". L4 five shape cards (three + two): 1,1,10 · 2,2,8 · 3,3,6 · 4,4,4 (magenta) · 5,5,2; triangles 0-1-2,
  0-2-4, 0-3-6, 0-4-8, 0-5-10. L5 a dashed ghost card "6, 6, ?" struck. L6 spin 1,1,10, ×12. L7 "×12" on the other three uneven cards,
  "×4" on 4,4,4. L8 `4 × 12 = 48`, `48 + 4 = 52`. L9 "when to use it" pill.
- **traps** (6 lines), one card per choice:
  - L1 D 60: `12 × 5 = 60`, "no fixing", a magenta triangle with "×3".
  - L2 C 56: `60 − 4 = 56` struck; "each: 2 extra copies, not 1".
  - L3–L4 A 48: `60 − 12 = 48` ("3 counts × 4"); L4 the four magenta triangles fade out, green note "Equilateral counts!", strike.
  - L5–L6 E 64: `60 + 4 = 64`; L6 "already in: ×3 each" → "now ×4", strike.
- **variant** (2 lines), **try2**: 15-gon, card "How many isosceles triangles have all 3 corners among the corners of a regular
  15-sided polygon? (Equilateral ones count.)".
- **variant-answer** (5 lines): L1 vertex 0 top, "14 left", the axis meets the bottom edge between corners 7 and 8 ("no corner here").
  L2 pairs (k, 15−k), k = 1…7, "7 pairs", row `15 × 7 = 105`. L3 "+5" hops 0→5→10→0, then it slides through its 5 spots (starts 0–4); "5 equilateral, each ×3".
  L4 `5 × 2 = 10 extra`, `105 − 10 =`. L5 `95`, chime.
- **recap** (3 lines): cards as the parent; L3 `<SignOff text="See you at the next one!" />`.

## Thumb
Hook **"Which Sides Match?"**. Figure: 12-gon with ONE triangle 0-2-10 (violet) and no tick marks. No equilateral triangle, no counts, no axis.

## Title + thumb pair
"12 Corners: Count the Isosceles Triangles | AMC 8 Counting" + "Which Sides Match?": search words in the title, the puzzle in the thumb.
