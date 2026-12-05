# Brief: 2026-12-04-pizza-18-vs-two-12 (Fun Math short #5, short-only; zh cut `2026-12-04-pizza-18-vs-two-12-zh`)

Question `math_fun_facts:m-006` (bank `banks/math_fun_facts.json`). Answer **One 18-inch pizza**. Skill: `.claude/skills/math-fun-short/SKILL.md`.
Choices (bank order): A Two 12-inch pizzas / B One 18-inch pizza / C Exactly the same.
Condition on screen from frame 0: round pizzas, sizes are diameters, same thickness (and same price, from the prompt).

## Numbers (all recomputed in Python; area = π r², r = diameter / 2)
- 18" pizza: r = 9, π × 81 = 254.47 → "254 sq in" (bank).
- 12" pizza: r = 6, π × 36 = 113.10 → "113 sq in" (on screen, 2 × 113 = 226).
- two 12": 2 × π × 36 = 72π = 226.19 → "226 sq in" (bank).
- left over: 81π − 72π = 9π = 28.27 (the uncovered ring; not shown as a number, but it is what the red ring is; NEW: not in the verify file).
- 81 / 72 = 1.125 → "12.5% more pizza" on screen in the reveal and in the descriptions (exact; the bank says "about 12%"; NEW as an exact value).
- 81 / 36 = 2.25: an 18" is more than 2 times a 12" (bank; used in the descriptions only).
- Bonus (NEW): 17" pizza: r = 8.5, π × 72.25 = 226.98 → "227 sq in" > 226 (by 0.35%), so even one 17" beats two 12".
- 12 + 12 = 24 > 18 (the trap: adding diameters).

## Visual (the aha, honest geometry)
Everything drawn to one scale (30 px per inch in `aha`): big r = 270 px, small r = 180 px.
1. The two 12" and the one 18" with a diameter line each; formula pill `A = πr²`, radii `r = 6` / `r = 9`.
2. Pizza 1 slides to the centre of the big one: fits exactly in the circle r = 6.
3. Pizza 2 is cut into 8 slices (45° each). Each slice flies over and morphs, with constant area, into the 45° ring
   sector between r = 6 and r = √72 ≈ 8.49 (an annular sector of angle θ between r₁ and r₂ has area θ(r₂² − r₁²)/2 =
   θ × 18 = the wedge's θ × 6²/2; during the morph r_out = √(36 + r_in²) keeps the area fixed).
4. What stays uncovered is the ring from r ≈ 8.49 to 9 = 9π ≈ 28 sq in: it glows red with a "left over!" label; zoom in on it.
Reveal: readouts 254 vs 226, chip B pops with a check. Bonus: the big crust shrinks from 18" to 17" (r 8.5 > 8.49): the
slices still fit, 227 vs 226. Loop end = the hook grid. No CtaPill (it would break the loop frame).
