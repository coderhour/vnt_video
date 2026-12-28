# Build brief: 2026-12-24-octagon-no-shared-side

Question `amc_practice_amc8_mock_test_template:c2-524`. Answer **16** (choice B, index 1). Variant (nine corners): **30**.
Parent: `2026-11-18-octagon-no-side-triangles`: the same question with the same choices, so nearly every scene is the parent's. New: intro, name line,
the reveal on its own line, the choice A trap, the variant, sign-off, thumb.
Prompt (verbatim): "Three of the eight corners of a regular octagon are chosen to form a triangle. How many such triangles have no side that is also a side of the octagon?"
Choices: A 8, B 16, C 24, D 32, E 48. Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.

## Figures
- Octagon: the parent's coordinates, centre (600, 485), R 290 (clear of the chapter pill), kid 1 on top, clockwise; it says "regular", never "convex". No lengths or angles are
  labelled, so nothing is a ruler; keep it regular.
- Nonagon (variant): kid k at −90° + 40°·(k−1), clockwise, same centre and radius.
- Many copies: rotate ONE triangle with a ×n counter, never a mesh.

## Must not be on screen early
- `16` and the green chip B: first on sol1 L11. sol1 L10 shows `48 ÷ 3 =` with no result.
- Kid numbers from sol1 L1. Variant and try2: nonagon and question only. `90 ÷ 3 =` on variant-answer L4, `30` on L5.

## Scenes (parent scene → what changes)
- **intro**: plain octagon, no kids yet. A pencil line tries an octagon edge, which flashes red; then loose dots pulse on three corners. No closed triangle.
- **question**: new prompt and chips A–E, all up by L2. L3 highlights "no side that is also a side of the octagon". L4 pulses the chips.
- **asked**: L1 the 8 tokens land on the corners, a rope joins 1-4-6. L2 rope 1-2-5, side 1-2 red. L3 back to 1-4-6 with a check.
- **try1**, **try2**: the countdown ring sits inside the polygon, so question, choices and figure stay up.
- **sol1** L1–L5: the parent's L0–L4. L6 `5 × 4 = 20`, "each pair twice", `20 ÷ 2 = 10`. L7 the 4 gaps of the row red, `10 − 4 = 6`.
  L8 a "6" tag on every kid. L9 `8 × 6 = 48`, triangle 1-4-6 "counted 3 times". L10 `48 ÷ 3 =`. L11 `16`, ✓ chip B, chime.
- **sol2** (10 lines): the parent's sol2, plus a "56 triangles in all" tag from L3 to L9.
- **traps** (5 lines), one card per choice:
  - L1 A 8: triangle 8-1-2 with two red sides, middle ring hopping, "2-side triangles only".
  - L2 D 32: a one-side triangle 1-2-5, "take these away".
  - L3 C 24: `56 − 32 = 24`, "forgot the 2-side ones".
  - L4 E 48: `56 − 8 = 48`, "forgot the 1-side ones"; second small row `8 × 6 = 48`, "no ÷ 3".
  - L5 habit card: a checklist "2 sides / 1 side, taken away ✓".
  Drop the parent's double-subtraction card for A (its L3–L5): our choice note gives a simpler reason.
- **variant** (2 lines), **try2**: nonagon with 9 tokens, card "9 kids: how many rope triangles have no two neighbors?".
- **variant-answer** (8 lines): parent layout. L1 kids 2 and 9 ✗, 3–8 glow. L2 row of six, `6 × 5 ÷ 2 = 15`. L3 the 5 gaps red, `15 − 5 = 10`.
  L4 `9 × 10 = 90`, `90 ÷ 3 =`. L5 `30`, chime. L6 `9 × 8 × 7 ÷ 6 = 84`. L7 `9` two-side, `9 × (9 − 4) = 45` one-side. L8 `84 − 9 − 45 = 30`.
- **recap**: L1–L2 the parent's cards. L3 `<SignOff text="Happy hunting!" />`.

## Thumb
Hook **"No Sides Allowed"**. Figure: octagon with thick red edges and only three gold corner dots at 1, 3 and 6, joined by loose dashed lines to a "?".
Not the parent's "No two neighbors?" layout (kids, 1-4-6 rope, ✗). No counts.
