# Build brief: 2026-12-28-twelve-gon-scalene-count

Question `amc_practice_amc10_mock_test_template:c1-811` (AMC 10, level 5). Answer **168** (choice C, index 2). Variant (regular 10-sided polygon): **80**.
Parent: `2026-12-24-twelve-gon-isosceles` (same 12-gon, scenes and components; itself adapted from `2026-11-29-nine-corner-isosceles`).
Prompt (verbatim): "How many triangles with all three vertices among the vertices of a regular \(12\)-gon are scalene, with three sides of
different lengths?" Choices: A \(160\), B \(164\), C \(168\), D \(172\), E \(180\). Badge "AMC 10-style · Level 5".
Line numbers are 1-based inside a scene. `narration.json` and `verify.py` are the contract. Both pauses `Countdown seconds={5}`.

**Differs from the parent:** the goal is the scalene count, so 52 is only a step here (never the green answer). New scene `sol1-all` (220 triangles),
two extra steps at the end of sol1-repeats, solution 2 lists SCALENE shapes and needs mirror images, all trap cards and the variant are new.
The parent's choices 48, 52, 56, 60, 64 must not survive on any chip. The parent's "Equilateral ones count too" must not appear on question cards.

## Figures
- No lengths are labelled, so no figure can act as a ruler; keep every polygon truly regular.
- Main 12-gon: vertex k at angle -90° + 30°·k, clockwise, vertex 0 on top, vertex 6 straight below. Parent centres and radii.
- Variant 10-gon: vertex k at -90° + 36°·k; vertex 0 on top, vertex 5 straight below.
- Pair colours for 1-5 steps as the parent (`PC`); equilateral triangles magenta shades (four).
- Many copies: rotate ONE triangle with faint ghosts and a ×n counter, never a mesh.

## Must not be on screen early
- Before sol1-all: no triangle, axis, pair or count on the 12-gon (only 12, 3 and the choices).
- `220` first on sol1-all L4. `60` first on sol1-apex L8. `4` equilateral on sol1-repeats L4. `52` on L6.
- `220 − 52 =` (no result) on sol1-repeats L7; `168`, the green chip C and the chime on L8 only (chime at the line's end).
- sol2: no "7 shapes" before L6, no `24` before L8.
- Variant and try2: only the 10-gon and the question. `120` on variant-answer L1, `40` on L3, `120 − 40 =` on L5, `80` on L6 only.

## Scenes
- **intro**: parent Intro; pulse corners 0, 4, 9 (gaps 4, 5, 3: all sides different), dots only, no sides drawn. Chip "3 different sides?".
- **question** (4 lines): prompt card and chips A-E from L1. L2 highlights "regular 12-gon", L3 "scalene, with three sides of different lengths",
  L4 pulses 160, 164, 168, 172, 180 as read.
- **asked** (2): L1 as the parent (tick marks on all 12 edges, circle brightens). L2 rows "Scalene: no 2 sides match", "2 equal sides: doesn't count";
  small generic scalene icon beside the panel, not on the 12-gon. **try1**: as the parent.
- **sol1-all** (5): L1 plan row "all triangles − not scalene = scalene" (words only). L2 three slots fill `12`, `11`, `10` while corners 0, 4, 9 light in turn.
  L3 `12 × 11 × 10 = 1320`. L4 the same three corners with their 6 orders (list 6 short colour-dot rows), then `1320 ÷ 6 = 220`, "220 triangles".
  L5 the words "not scalene" turn into "isosceles (equilateral included)" in the plan row; `220` stays as a small chip for the rest of solution 1.
- **sol1-apex** (8): exactly the parent's sol1-apex. L1 icon with ticks and "top". L2 vertex 0 "top", 11 others brighten. L3 dashed axis 0-6, vertex 6 grey ring
  "no partner". L4 mirror arrows 1↔11, 2↔10, "10 left". L5 triangle 0-1-11 with ticks. L6 "same distance ⟺ mirror pair". L7 pairs (1,11), (2,10), (3,9), (4,8),
  (5,7) one per phrase, "5 pairs → 5 triangles". L8 the fan rotates, ×12, row `12 × 5 = 60` (neutral colour).
- **sol1-repeats** (8): L1-L5 as the parent: L1 triangle 0-2-10, one top. L2 triangle 0-4-8, three ticks. L3 "3 equal jumps = 12", hop arcs "+4". L4 slides to 1-5-9,
  2-6-10, 3-7-11, then lands on 0-4-8 again; "4 equilateral triangles". L5 three "top" tags on 0-4-8, "should be 1", "2 extra". L6 `4 × 2 = 8 extra`,
  then `60 − 8 = 52 isosceles` (neutral). L7 the plan row returns with numbers: `220 − 52 =`. L8 `168`, ✓ chip C.
- **sol2** (10): L1 triangle 0-1-3 (gaps 1, 2, 9) with three arc bands. L2 "gaps add to 12", "2 equal sides ⟺ 2 equal gaps". L3 "3 different gaps, sum 12".
  L4 four shape cards, one per phrase: 1,2,9 · 1,3,8 · 1,4,7 · 1,5,6 (triangles 0-1-3, 0-1-4, 0-1-5, 0-1-6). L5 three more: 2,3,7 · 2,4,6 · 3,4,5
  (0-2-5, 0-2-6, 0-3-7). L6 dashed ghost card "4 + 5 + 6 = 15", "too big" (a true sum, so not struck), then "7 shapes". L7 triangle 0-1-3 spins, ghosts, counter to ×12.
  L8 from where the spin stopped (11-0-2) it flips across the line halfway between corners 0 and 1 (it swaps 0↔1 and 11↔2): the mirror image is 11-1-2 (gaps 2, 1, 9), in a second colour, spin, "+12"; row `12 + 12 = 24 per shape`.
  L9 `7 × 24 = 168`. L10 "when to use it" pill.
- **traps** (7), one card per choice:
  - L1-L2 A 160: `220 − 60 = 160` struck; L2 a magenta triangle "in the 60: ×3", "take away once".
  - L3 B 164: `60 − 4 = 56`, `220 − 56 = 164` struck; "2 extra counts each, not 1".
  - L4-L5 D 172: `52 − 4 = 48`, `220 − 48 = 172`; L5 the four magenta triangles "left in", three ticks, "not scalene", strike.
  - L6-L7 E 180: a "what if" card. L6 shape 5, 5, 2 (triangle 0-5-10) fades from a five-shape isosceles strip (1,1,10 · 2,2,8 · 3,3,6 · 4,4,4 · 5,5,2).
    L7 the triangle spins ×12 into the scalene pile, `168 + 12 = 180`, strike.
- **variant** (2), **try2**: 10-gon, card "How many scalene triangles have all 3 corners among the corners of a regular 10-sided polygon?". No choices.
- **variant-answer** (6): L1 `10 × 9 × 8 ÷ 6 = 120`. L2 vertex 0 top, vertex 5 grey "alone", pairs (1,9), (2,8), (3,7), (4,6), "4 pairs". L3 `10 × 4 = 40`.
  L4 "3 equal jumps = 10?": hops 0→3→6→9 stop one short of 0, crossed; "0 equilateral". L5 `120 − 40 =`. L6 `80`, chime.
- **recap** (3): L1 "all − not wanted". L2 card as the parent (equilateral, 3 tops). L3 `<SignOff text="Try it without me!" />`.

## Traps in one line each
A 160: takes away 60, no fixing · B 164: takes away 56 (one extra removed, not two) · D 172: takes away 48, equilateral left in as scalene · E 180: takes away 40,
one isosceles shape missed (the bank has no note for E, so it stays "what you'd get if").

## Thumb
Chip "AMC 10 Practice". Hook **"No Equal Sides?"**. Figure: the 12-gon with ONE triangle 0-4-9 (violet), no tick marks, no counts, no axis, no equilateral triangle.

## Title + thumb pair
"How Many Scalene Triangles in a 12-Gon? | AMC 10 Counting" + "No Equal Sides?": search words in the title, the same promise in other words on the thumb.

## As built
Gap labels 1, 2, 9 sit on the arc bands in sol2 L1; sol2 cards are 4 per row (7 shapes + dashed "4+5+6 = 15" card); the 12-gon with the x12 / +12 spins stays until L9.
The E trap uses a five-gon strip (1,1,10 ... 5,5,2) and a x1..x12 counter instead of a spinning triangle. "220" chip sits top-left in sol1-all L4, sol1-apex and sol1-repeats.
Variant answer shows `3 equal jumps = 10 ?` with a red cross where the third hop falls short of corner 0.
