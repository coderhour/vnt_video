# Builder brief: 2026-12-24-drop-onto-diagonal
Question `amc_practice_amc8_mock_test_template:c2-929` (AMC 8, level 4). NEAR `2026-11-16-right-angle-on-side` (different problem; no scene reused).
Prompt: Rectangle \(ABCD\) has \(AB = 8\) and \(BC = 6\). Point \(E\) is on diagonal \(AC\) so that \(BE\) is perpendicular to \(AC\). What is \(AE\)?
Choices: A 3.6, B 4.8, C 5.4, D 6.4, E 7.2. Answer **D = 6.4** (index 3). Variant answer **16**.

## Figure
Maths coords, y up: A (0,0), B (8,0), C (8,6), D (0,6), E (5.12, 3.84). AC = 10, AE = 6.4, EC = 3.6, BE = 4.8. Lines are 0-based.
Before sol1 (intro, question, asked, try1) draw OFF scale: 8 wide, 4.6 tall, E at (6.01, 3.46) so BE still meets AC at a true right angle;
labels "8" on AB and "6" on BC, tag "not to scale". From sol1-diagonal on: true 8 by 6.
Small triangle AEB green #0cc281, big triangle ABC violet #7b61ff.

## Scenes
- intro: rectangle, AC, then a line drops from B onto AC; "?" where it lands.
- question: L1 rectangle, 8, 6; L2 AC, E, BE, square mark; L3 "AE = ?"; L4 choice row.
- asked: L0 pulse the square mark at E. L1 AE glows, EC greys; "not to scale" tag. try1: pause card, 5 s.
- sol1-diagonal: L0 tint ABC, right angle at B (figure settles to true scale). L1 AC² = 64 + 36 = 100, AC = 10.
- sol1-shape: L0 copies of AEB and ABC slide out side by side. L1 their right angles. L2 the shared angle at A, same arc in both; AEB is flipped so both sit the same way.
- sol1-shrink: L0 longest sides 8 and 10. L1 "× 8/10" arrow from big to small. L2 pair AE with AB. L3 8/10 × 8 = 64/10. L4 reveal 6.4. L5 badge D.
- sol2: L0 x on AE, 10 − x on EC. L1 BE glows, both small triangles tinted. L2 longest side 8: BE² = 8² − x² = 64 − x². L3 longest side 6: BE² = 36 − (10 − x)².
  L4 (10 − x)² = 100 − 20x + x², second row becomes 20x − 64 − x². L5 the −x² terms fade: 64 = 20x − 64. L6 20x = 128, x = 6.4, tick.
- traps: L0 A: glow EC, 6 × 6 ÷ 10 = 3.6. L1 B: glow BE, 8 × 6 ÷ 10 = 4.8. L2 "10 × AE = 64". L3 C: 54 cross; E: 72 cross.
- variant / try2: 20 by 15 rectangle, same drawing, "AE = ?". Draw off scale (20 wide, 11.5 tall).
- variant-sol: L0 400 + 225 = 625. L1 AC = 25. L2 20/25 = 4/5. L3 4/5 × 20. L4 reveal 16.
- recap: L0 two small copies glow in ABC. L1 "longest sides, then the matching side". L2 three paper triangles stack up, SignOff "See you soon!".

## Not on screen early
AC = 10 before sol1-diagonal L1; 6.4 outside the choice row before sol1-shrink L4; EC = 3.6 and BE = 4.8 before traps; 16 before variant-sol L4.

## Traps
A: the other piece EC, 6² ÷ 10 (bank note). B: the altitude BE (bank note). C and E: no natural slip, shown to fail 10 × AE = 64 (54 and 72).

## Thumb
Hook "Where's E?" Figure: the off-scale rectangle with AC, BE and its square mark, "?" on AE, labels 8 and 6; no 10, no tinted triangles.
