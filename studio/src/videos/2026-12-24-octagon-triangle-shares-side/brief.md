# Build brief: 2026-12-24-octagon-triangle-shares-side

Question `amc_practice_amc8_counting_template:c1-402`. Answer **40** (choice C, index 2). Variant (seven corners): **28**.
Parent: `2026-11-18-octagon-no-side-triangles` (kids + rope, same components). The parent counts triangles with NO side; here we want AT LEAST ONE.
Prompt (verbatim): "Three of the 8 corners of a regular octagon are chosen to make a triangle. How many of these triangles share at least one side with the octagon?"
Choices: A 16, B 32, C 40, D 48, E 56. Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.

## Figures
- Octagon: centre (600, 470), R 290 (moved down so kid 1's ring clears the chapter pill), kid 1 on top, clockwise. No lengths or angles are labelled, so nothing is a ruler; keep it regular.
- **Colours flip against the parent**: a rope on an octagon side is what we WANT here, so draw it green `#0cc281`, with a check. A triangle with no side is grey.
  Red only in the traps (a crossed-out kid is grey with a dark ✗).
- Heptagon (variant): kid k at −90° + 360°/7·(k−1), clockwise, same centre and radius.
- Many copies: rotate ONE triangle with a ×n counter, never a mesh.

## Must not be on screen early
- `40` and the green chip C: first on sol1 L8. `8 + 32 =` on sol1 L7 with no result.
- No kid numbers before sol2 L4 (sol1 needs none), no triangle counts before sol1.
- Variant and try2: heptagon and question only. `21 + 7 =` on variant-answer L3; `28` on L4.

## Scenes (parent scene → what changes)
- **intro**: parent octagon + 8 tokens; three kids lift a rope. Leave the rope loose (no closed triangle). Chip "along an edge?".
- **question**: new prompt card and chips A–E, all up by L2; L3 highlights "at least one side"; L4 pulses the chips.
- **asked**: L1 rope triangle 1-4-6 (grey). L2 rope triangle 1-2-5, side 1-2 green. L3 rope triangle 8-1-2 with both green sides, "counts once".
- **try1**: the new prompt and choices on the right; the countdown ring sits inside the octagon (also in try2).
- **sol1** = the parent's sort (its sol2 L4–L8), now adding up. L1 empty table "2 sides / 1 side / 3 sides". L2 triangle 8-1-2, the middle ring hops round, cell 8.
  L3 side 1-2 lit, "8 sides", ✗ on kids 1, 2, 8, 3. L4 dashed triangle 1-2-3 shows its second green side. L5 kids 4–7 glow, `8 − 4 = 4`, `8 × 4 = 32`, cell 32.
  L6 "3 sides" cell "—". L7 `8 + 32 =`. L8 `40`, ✓ chip C.
- **sol2** = the parent's sol2 L2–L3, then its sol1. L1 plan card "all − no-side ones". L2 `8 × 7 × 6 = 336`. L3 `336 ÷ 6 = 56`. L4 number badges 1–8, kid 1 gold.
  L5 kids 2 and 8 ✗, 3–7 glow. L6 row of five. L7–L8 the list 3&5, 3&6, 3&7, 4&6, 4&7, 5&7, "6 pairs". L9 a "6" tag on every kid.
  L10 `8 × 6 = 48`, triangle 1-4-6 "counted 3 times". L11 `48 ÷ 3 = 16` "no side". L12 `56 − 16 = 40`. L13 pill "unwanted ones = all one kind". A small "all: 56" pill stays up from L4.
- **traps**, one card per choice:
  - L1 A 16: the no-side triangles (triangle 1-4-6), "the opposite".
  - L2 B 32: the "1 side" row only; the "2 sides" row dimmed, "left out".
  - L3–L4 D 48: `8 × 6 = 48`; L4 triangle 8-1-2 flashes once per green side (a "+1" each), "8 two-side ones: counted twice", `48 − 8 = 40`; the card stays until the end of "fifty-six" in L5, so 40 can be read.
  - L5 E 56: `336 ÷ 6 = 56`, triangle 1-4-6 grey, "no side".
  - L6 habit card "At least one? Ask how many have none."
- **variant** (2 lines), **try2**: heptagon with 7 tokens; pill "7 kids, regular 7-sided shape", card with the question.
- **variant-answer**: L1 triangle 7-1-2, middle ring hops, ×7. L2 side 1-2, ✗ on 1, 2, 7, 3; kids 4, 5, 6 glow, `7 − 4 = 3`. L3 `7 × 3 = 21`, `21 + 7 =`. L4 `28`, chime.
  L5 `7 × 6 × 5 ÷ 6 = 35`. L6 badges 1–7, kids 2 and 7 ✗, list 3&5, 3&6, 4&6. L7 `7 × 3 ÷ 3 = 7`, `35 − 7 = 28`.
- **recap**: L1 card "at least one = all − the ones with none". L2 card "or sort by sides used: 2, 1". L3 `<SignOff text="Keep counting!" />`.

## Thumb
Hook **"Touch the Edge?"**. Figure: octagon with 8 tokens and ONE rope triangle 1-2-5, side 1-2 green. Don't reuse the parent's 1-4-6 triangle
(that is trap A), no ✗, no counts.
