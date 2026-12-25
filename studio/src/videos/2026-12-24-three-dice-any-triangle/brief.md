# Brief: 2026-12-24-three-dice-any-triangle

Question `amc_practice_amc8_counting_template:c1-954`. Answer **37/72, choice C (index 2)**. Variant answer **17/32**.
Parent `2026-12-03-dice-triangle-odds` (TWIN). Lines are 0-based within each scene.

Prompt (verbatim): "Three fair six-sided dice are rolled. What is the probability that the three numbers can be the side
lengths of a triangle? (A triangle cannot be flat.)"
Choices A–E: 1/3, 1/2, 37/72, 17/28, 13/18.

## Scenes (same = parent's scene unchanged)
- intro 0: NEW hook. Dice 3, 4, 6 on "dice"; sticks on "numbers", swinging into a triangle on "triangle"; "?" on "take".
- question 0–3: card + choice row by frame 240. 2 NEW (prompt has no "rolled"): mark "side lengths of a triangle".
  3 NEW: mark "(A triangle cannot be flat.)". The card is one row taller than the parent's, so choices sit lower.
- asked 0: NEW, one line for the parent's two. Sticks 1–6, then "how often? good rolls / all rolls".
- try1 0: same pause card, with this prompt and these choices.
- sol1-rule 0–2: same. short + short > long; 2, 3, 4 closes; 2, 3, 5 lies flat.
- sol1-shapes 0–7: 0–3 same (sort; 6 all-same; 6 × 5 = 30 pair shapes; fails when third ≥ 2 × pair).
  4 NEW, merges two parent lines: rows 112–116 red on "ones", 224–226 on "twos", 336 on "threes"; fails 5 + 3 + 1.
  5: 30 − 9 = 21 green. 6: 20 different-number shapes by biggest (show where 20 comes from: 1 + 3 + 6 + 10 for biggest 3, 4, 5, 6). 7: 134 fails, 7 work: 234, 245, 256, 345, 346, 356, 456.
- sol1-weights 0–7: same. 34 shapes; 555 1 way, 223 3 ways, 234 6 ways; 6 + 63 + 42 = 111; 111/216; ÷ 3; 37/72, ✓ on chip **C**.
- sol2 0–9: 0–7 same (big die 6, 5, 4, 3, 2 gives 15, 10, 6, 3, 1 fails; sum 35; any of 3 dice). Line 6: also show big 1 → 0.
  8 NEW, merges two parent lines: 3 × 35 = 105 fails, 216 − 105 = 111, same answer. 9: when to pick this way.
- traps 0–4: 0 same; 1–4 NEW, see below.
- variant 0, try2 0, variant-answer 0–4: same. Three four-sided dice: 64 rolls, 3 × 10 = 30 fails, 34/64, 17/32.
- recap 0: NEW, merges two parent lines: MORE than the longest; dice rolls, not shapes. 1: same sign-off "Happy rolling!".

## Traps
- D 17/28 (lines 0–1): counts shapes, 34 of 56, though shapes aren't equally likely. In the parent this was not a choice.
- E 13/18 (line 2): what you'd get if flat triangles counted: 45 extra rolls (111 + 45 = 156 of 216). Figure: 2, 3, 5 flat.
- B 1/2 (line 3): what you'd get calling it a coin flip; 108 rolls, 3 short.
- A 1/3 (line 4): only 72 rolls, way too few.
The bank gives no choice notes, so these stories are ours, not the bank's.

## Thumb
Hook "Close or Flat?", dice 3, 4, 6 and their triangle, no answer.
