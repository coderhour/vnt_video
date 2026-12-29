# Build brief: 2026-12-24-net-corner-triples

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-919` (level 4). Answer **288 (choice B, index 1)**. Variant answer **240**.
Parent: none (NEAR only, new scenes). No bank figure unless stated below.

Bank prompt (verbatim on the card): "The net shown is folded into a cube. At each of the \(8\) corners of the cube, the three numbers on the faces that meet there are multiplied. What is the sum of these \(8\) products?"
Choices in order A–E: 243, 288, 315, 343, 720.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Question card (bank prompt, verbatim) + choice row A–E appear at question L2 or earlier and stay through try1.
- Shown == said: a line's numbers are on screen while it is spoken, no extra numbers. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveal lines are their own lines: green #21c45d + chime at the line's start. Trap cards red #ef4343.
- Pause scenes: `<Countdown seconds={5}>`, the question (or variant) card still visible.

## Figure: the bank's net, redrawn
Unit squares (column, row), row 0 at the top: 1 at (1,0), 2 at (1,1), 3 at (1,2), 6 at (1,3); 4 at (0,1), left of the 2; 5 at (2,2), right of the 3.
Square 150 px, stroke #333 5 px, digits 72 px upright, neutral fill, net centred at x ≈ 420, y 130–730. All squares are equal, no lengths: nothing to put off-scale.
Folded cube: 3 = front, 2 = top (folds back from the top edge of 3), 6 = bottom, 5 = right, 1 = back, 4 = left (attached to 2, so it hangs from the top). verify.py folds the net and checks this.
In a view from front, top and right the visible faces are 3, 2, 5; 1, 6, 4 are hidden (ghost labels if needed). Never show opposite faces side by side on one drawn cube.

## Not before
- Any pair colouring or folding order beyond a generic "it folds" wobble: not before sol1-fold. Before the pause a cube may appear only with BLANK faces.
- 288 or a tick on B: not before sol1-sum L4 (choice chip is fine). 4, 8, 9 as pair sums: not before sol2 L2. Variant: pair colours and 240 not before variant-answer L1 / L4.

## Scenes
- intro: the net, blank cube beside it with eight corner dots blinking. No product.
- question L2: net + card. L3: on the blank cube one corner glows with its three faces, "□ × □ × □". L4: "sum = ?". L5: choice chips.
- asked L1: three blank faces meet at a dot. L2: arrow net → cube.
- sol1-fold L1: two opposite faces of the blank cube flash. L2: strip 1, 2, 3, 6 highlighted, then curls into a belt. L3: 1 and 3 turn blue #3b82f6, 2 and 6 orange #f59e0b (two-step hop arrows).
  L4: flaps 4 and 5 turn violet #7b61ff and close.
- sol1-list L1: three pair chips {1, 3}, {2, 6}, {4, 5}. L2: 2 × 2 × 2 = 8. L3: rows 1 × 2 × 4 = 8, 1 × 2 × 5 = 10. L4: 1 × 6 × 4 = 24, 1 × 6 × 5 = 30. L5: = 72. Each row lights one corner dot of face 1 (cube turned to show face 1).
- sol1-sum L1: a second column headed "face 3" with four empty rows tagged "× 3" (don't print its products: they aren't said). L2: 3 × 72 = 216. L3: 72 + 216 = ?. L4: 288, B ticks.
- sol2 L2: 1 + 3 = 4, 2 + 6 = 8, 4 + 5 = 9. L3: (1 + 3)(2 + 6)(4 + 5), one number picked from each bracket at a time, each pick lights a cube corner. L4: 4 × 8 × 9. L5: 4 × 8 = 32, 32 × 9 = 288.
- traps: E "1 × 2 × 3 × 4 × 5 × 6". D "7 × 7 × 7" + a regular die. A (L4–L5) pairs 1–2, 3–6, 4–5 → 3 × 9 × 9, shared edges red in the net. C (L6–L7) pairs 1–6, 2–3, 4–5 → 7 × 5 × 9, belt closing where 6 meets 1.
- variant: same net shape: 5 / 1 / 3 / 2 down the strip, 4 left of the 1, 6 right of the 3. No choices.
- variant-answer L1: pair colours 5–3, 1–2, 4–6. L2: 5 + 3 = 8, 1 + 2 = 3, 4 + 6 = 10. L3: 8 × 3 = 24, 24 × 10 = ?. L4: 240.
- recap L1: three coloured pairs → "+ + +" → "×". L2: strip of four with the two-step hop. L3: `<SignOff text="Happy folding!" />`.

## Thumb
Hook "What's the Total?" Figure: the uncoloured net with its six digits and a blank cube with one glowing corner. No pair colours, no products.

## As built
- Net left (x 195–645) in every scene; cube drawn oblique (front/top/right visible, hidden corner dashed). Question/asked: card + chips at right, small blank cube below with "□ × □ × □".
- sol1-fold: front/back tint, strip glow + belt arrow, two-step hop arrows (flaps dimmed), flaps violet. sol1-list/sol2: cube turned to face 1 (front 1, top 2, right 4), one corner dot per row / per pick.
- traps: one red card per choice beside the net (pairs coloured on the net, shared edges / belt arrow in red, regular die with pips for D). Variant squares and numbers appear as read.
- Reworded in narration: sol1-fold L4 "…the last two sides, and they are opposite as well." (TTS heard "opposite to").
- After review: hidden faces are ghost circles in their pair colour (no tint inside the cube); sol1-list, sol1-sum and sol2 also show the three hidden numbers and "1 in front" / "3 in front". Pause cards use a smaller net (130 px squares, x 90–480).
