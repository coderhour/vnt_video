# Build brief: 2026-12-24-strip-and-two-stacked

AMC 8-style, Level 4, `amc_practice_amc8_geometry_template:c1-252`. Answer **72 (choice C, index 2)**. Variant answer **120**.
Parent: none (NEAR; `2026-12-01-circle-splits-hypotenuse` only shares wording). All scenes are new.

Prompt (verbatim): "A rectangle is cut into three pieces of equal area, as shown. The left piece is \(4\) wide, and the top right piece is \(3\) tall. What is the area of the whole rectangle?"
Choices: (A) 48 (B) 60 (C) 72 (D) 84 (E) 96

Contract: `narration.json` + `verify.py` (don't change maths or meaning). `caption_digits` on. Line numbers are 1-based inside a scene.
Not shown before the pause: any ✓, any result. Rows ≥ 56 px, labels ≥ 48 px, stage above y ≈ 860. try1 / try2 = PauseCard +
`<Countdown seconds={5}>` with the figure (try1 also the choice row). Reveals: chime at the end of the line, one strong beat.
Question scene: full prompt card + choice row up by about 8 s; the last line pulses the five chips one by one. Recap last line = `<SignOff>`.

## Figures
- Main, OFF-scale (the bank SVG is to scale, 22 px per unit: don't use it before the reveal). Outer 600 × 320 px; left strip 170 wide, full
  height; right part 430 wide, cut across 140 below the top (bottom piece 180 tall). Labels: "4" under the strip, "3" on the right edge of the
  top right piece. Small tag "not to scale". Fills: strip green, top right violet, bottom right orange (25 %).
  Ruler estimates 106, 88, 97 land nearest 96, 84, 96 (verify.py).
- True figure, from sol1 L5 on (morph): 12 × 6 units, strip 4 wide, right part 8 wide cut at 3 / 3. The full width "12" label only from sol2 L4.
- Variant, OFF-scale: outer 600 × 330; strip 170 wide; right part cut into heights 140, 100, 90 (top to bottom). Labels "5" under the strip,
  "2" beside the top right piece. True figure from variant-answer L1: 20 × 6 units, strip 5 wide, three right pieces 15 × 2.

## Scenes
- intro: the figure as a brownie pan (brown tint), two knife cuts; no numbers needed.
- question L3: labels 4 and 3 pop. L4: the outer outline glows with "area = ?".
- asked L1: strip lights top to bottom, then the right side. L2: three "same area" chips. L3: a ruler icon crossed out.
- sol1 L1-L2: strip dims; one width bracket (no number) spans both right pieces. L3: "area = width × height". L4: two equal height brackets.
  L5: morph to the true figure; "3" beside the bottom right piece too.
- sol1-area L1: row `3 + 3 = 6`, height bracket 6. L2: strip `4 × 6 = 24`. L3: `3 × 24 = ?`, "24" in each piece. L4 reveal 72, chip C ✓.
- sol2 L2: "1/3 of the area". L3: the strip copied twice to the right fills the width exactly (3 strips of 4). L4: `3 × 4 = 12`, width bracket 12.
  L5: `12 × 6 = 72`. L6: tip card.
- traps (red cards): L1 A 48 = two pieces lit, `2 × 24`. L2 E 96 = `4 × 24`, a fourth ghost piece crossed out. L3-L4 B 60: `60 ÷ 3 = 20`,
  `20 ÷ 4 = 5`, right side 5 tall = 3 + 2, "2 ≠ 3". L5-L6 D 84: `84 ÷ 3 = 28`, `28 ÷ 4 = 7`, 7 = 3 + 4, "4 ≠ 3".
- variant L1-L4: variant figure; labels 5 and 2 as said. No 6, 30 or 120.
- variant-answer L1: "2" on each right piece. L2: `2 + 2 + 2 = 6`, `5 × 6 = 30`. L3: `4 × 30 = ?`. L4 reveal 120.
- recap L1: one piece lit, then all. L2: two stacked pieces, shared width, equal heights.

## Not before
24, 6, second "3": sol1. 12: sol2 L4. 72: sol1-area L4. 120: variant-answer L4.

## Thumb
Hook "How Big Is It?" (last word red). The OFF-scale main figure with labels 4 and 3 and three "same area" tints; no 6, 24 or total.
Title pair: "3 Fair Pieces, 2 Lengths: What's the Area?"
