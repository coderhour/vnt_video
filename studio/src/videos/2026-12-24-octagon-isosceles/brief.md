# Build brief: 2026-12-24-octagon-isosceles

Question `amc_practice_amc8_mock_test_template:c2-391`. Answer **24** (choice C, index 2). Variant (regular hexagon): **8**.
Parent: `2026-11-29-nine-corner-isosceles` (same scenes and components). Big difference: an octagon has NO equilateral triangle, so
nothing is subtracted in the main question; the fix appears only in the variant.
Prompt (verbatim): "How many isosceles triangles have all three vertices among the vertices of a regular octagon?"
Choices: A 8, B 16, C 24, D 32, E 56. Line numbers are 1-based inside a scene. `narration.json` and `verify.py` are the contract.

## Figures
- No lengths are labelled, so no figure can act as a ruler; keep every polygon truly regular.
- Octagon: vertex k at angle −90° + 45°·k, clockwise, vertex 0 on top, vertex 4 straight below. Parent centres and radii.
  The intro octagon may be a stop sign turned to rest on a flat side (offset 22.5°), red with a white edge and NO "STOP" text, then turn
  into the standard position in question L1 (rotating the whole polygon is fine).
- Hexagon (variant): vertex k at −90° + 60°·k, vertex 0 on top, vertex 3 straight below.
- Pair colours for 1–3 steps: green, violet, amber. Equilateral triangles magenta.
- Many copies: rotate ONE triangle with faint ghosts and a ×n counter, never a mesh.

## Must not be on screen early
- Before sol1-apex: no triangle, axis, pair or count on the octagon (only 8, 3, 2 and the choices).
- `8 × 3 =` first on sol1-repeats L5; `24`, the green chip C and the chime on L6 only. On sol1-apex L8 show "3 triangles per top" and
  "8 tops" as two separate chips, no product (the voice doesn't say it yet).
- Variant and try2: only the hexagon and the question. `12` on variant-answer L3, `12 − 4 =` on L6, `8` on L7 only.

## Scenes (parent scene → what changes)
- **intro**: stop-sign octagon, corners pulse. Chip "isosceles?" with a generic two-tick icon beside it, not on the octagon.
- **question**: parent Question; octagon, the new prompt and chips A–E. L2 highlights "regular octagon", L3 "isosceles triangles",
  L4 pulses 8, 16, 24, 32, 56.
- **asked**, **try1**: as the parent, with the octagon (tick marks on all 8 edges).
- **sol1-apex** (8 lines): L1 icon as parent. L2 vertex 0 "top", "7 others". L3 dashed axis 0–4; vertex 4 grey ring "no partner".
  L4 mirror arrows 1↔7 and 2↔6, "6 left". L5 triangle 0-1-7 with ticks. L6 "same distance ⟺ mirror pair".
  L7 pairs (1,7), (2,6), (3,5) one per phrase with their triangles; "3 pairs". L8 the "top" tag walks round all 8 corners.
- **sol1-repeats** (6 lines): L1 triangle 0-2-6, one top. L2 a generic equilateral icon in the RIGHT panel with three "top" tags in turn,
  never on the octagon. L3 "×3?" then "3 equal jumps = 8 edges?".
  L4 "+2" hops 0→2→4→6, "6: too short" (2 edges still open, amber); then "+3" hops 0→3→6→1, "9: too far" (passes vertex 0, red).
  Draw hop arcs only, no closed triangle. "0 equilateral". L5 `8 × 3 =`. L6 `24`, ✓ chip C.
- **sol2** (8 lines): L1 triangle 0-1-2 (gaps 1, 1, 6) with three arc bands. L2 "gaps add to 8", "2 equal sides ⟺ 2 equal gaps".
  L3 "equal + equal + third = 8". L4 three shape cards: 1,1,6 · 2,2,4 · 3,3,2; triangles 0-1-2, 0-2-4, 0-3-6. L5 a dashed ghost card
  "4, 4, ?" struck. L6 spin 1,1,6, ×8. L7 "×8" on the other two cards, row `3 × 8 = 24`. L8 "when to use it" pill.
- **traps** (7 lines), one card per choice:
  - L1 B 16: `8 × 2 = 16`; two of the three step triangles lit, the third dashed "missed".
  - L2 A 8: `8 × 1 = 8`; only triangle 0-1-7 lit.
  - L3–L4 D 32: `8 × 4 = 32`; L4 vertex 4 pulses "no partner", "7 corners: 3 pairs + 1 alone", strike.
  - L5–L7 E 56: L5 "every triangle"; L6 `8 × 7 × 6 ÷ 6 = 56`; L7 triangle 0-1-3 with gap labels 1, 2, 5, "3 different sides", strike.
- **variant** (2 lines), **try2**: hexagon, card "Regular hexagon: how many isosceles triangles? (Equilateral counts.)".
- **variant-answer** (7 lines): L1 vertex 0 top, "5 left". L2 vertex 3 "no partner"; pairs (1,5), (2,4). L3 `6 × 2 = 12`.
  L4 "+2" hops 0→2→4→0, magenta triangle 0-2-4. L5 the triangle slides one corner to 1-3-5; "2 equilateral, each ×3", `2 × 2 = 4 extra`. L6 `12 − 4 =`.
  L7 `8`, chime.
- **recap** (3 lines): cards as the parent (L2 says "check for", not "fix"); L3 `<SignOff text="Stay curious!" />` over the stop sign.

## Thumb
Hook **"Stop-Sign Puzzle"**. Figure: the octagon with ONE triangle 0-2-6 (violet), no tick marks, no axis, no counts.

## Title + thumb pair
"How Many Isosceles Triangles in an Octagon? | AMC 8 Counting" + "Stop-Sign Puzzle": the title is the search, the thumb the picture.
