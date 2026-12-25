# Build brief: 2026-12-24-three-red-faces-corner

Answer **2/5** (index 2, third choice). Variant (3 of 12 edges red) answer **2/55**.
NEAR. The coloring videos (two-cubes-match etc.) count colorings up to turning; here the cube never turns.

Question `amc_practice_amc8_mock_test_template:c2-620` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "Three faces of a cube are chosen at random and painted red. The other three faces are painted blue. What is the probability that the three red faces all meet at one corner?"
Choices in order: \(\frac{1}{5}\), \(\frac{1}{4}\), \(\frac{2}{5}\), \(\frac{1}{2}\), \(\frac{3}{5}\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at(scene, 2, 0.1)} …>`.

## Not on screen before
- 20, 120: sol1-total. 8 good choices / dots on all 8 corners: sol1-corners L3. 2/5 as a result: sol1-corners L5.
- Before the pause show no list of face triples, no "opposite" tags, and never a finished cube that is labelled a hit or a miss. 220: variant-answer L2; 2/55: L5.

## Shared figure
Cube, edge 300 px, front bottom left at (420, 760), depth (130, −110). See-through: hidden faces as light tints with dashed edges, so all six faces can be painted.
Red `#ef4343` faces, blue `#3b82f6` faces. Beside it an unfolded cross net for painting hidden faces clearly.

## Scenes
- intro: a grey cube; three "?" red splashes hover, no face chosen yet.
- question: L2 red paint chip ×3 beside the grey cube; L3 blue chip ×3; L4 one corner of the cube pulses; L5 chips 1/5 … 3/5.
- asked: L1 net of six grey faces, "choose 3"; L2 a corner pulses.
- sol1-total: L2 slots 6 × 5 × 4 = 120. L3 six orders of the SAME three faces (T, F, R) listed: 3 × 2 × 1 = 6. L4 120 ÷ 6 = 20.
- sol1-corners: L1 one corner dot, its three faces red. L2 the dot hops to the next corner, faces repaint. L3 dots on 4 top, then 4 bottom corners, 8. L4 8/20, ÷ 4. L5 **2/5**, chip ✓.
- sol1-check: L1 top + bottom + front painted, "opposite faces" tag, 12. L2 three opposite pairs × 4 other faces = 12. L3 8 + 12 = 20.
- sol2: L2 top turns red. L3 five left, bottom crossed out: 4/5. L4 front turns red; bottom and back crossed: 2/4 = 1/2. L5 left, then right, light with the shared corner. L6 4/5 × 1/2 = 2/5. L7 "when to pick" card.
- traps: L1–L2 **1/2** two boxes of cubes, 8 and 12 (unequal). L3 **3/5** the 12 box, 12/20. L4 **1/5** only the top four corner dots, 4/20. L5 **1/4** 5/20, eight dots light.
- variant: grey cube wireframe, 12 thick edges, red chip ×3.
- variant-answer: L1 12 × 11 × 10 = 1320. L2 ÷ 6 = 220. L3 a corner with its three edges red, hopping over 8 corners. L4 8/220, ÷ 4. L5 **2/55**.
- recap: L1 "all choices | good choices"; L2 corner dot ↔ its three faces, 8; L3 sign-off "Happy counting!".

## Traps in one line
1/2 = two outcomes treated as equal; 3/5 = the chance of NOT meeting; 1/5 = only the top corners; 1/4 = needs 5 good choices, there are 8.

## Thumb
Hook "Lucky Paint?" (red "Paint?"). Figure: grey cube with three red paint drops falling, a "?" on one corner. No finished hit, no fraction.
