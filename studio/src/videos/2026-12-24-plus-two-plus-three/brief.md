# 2026-12-24-plus-two-plus-three (amc_practice_amc8_mixed_template:c1-970)
Answer **54**, choice C (index 2). Variant (+3, +5, 75 larger: 6 by 10) answer **60**.
Parent: none (nearest 2026-11-30-turned-hexagon-overlap is unrelated, NEAR). All scenes new. No bank figure. Cousin: 2026-12-24-rectangle-grows-by-96 (grid idea from perimeters); keep the look different.
Prompt: "A rectangle's width is increased by \(2\) cm and its length by \(3\) cm. The new rectangle is similar to the old one, with width matching width, and its area is \(42\) square cm larger. What was the area of the old rectangle, in square centimeters?"
Choices: (A) 24 (B) 42 (C) 54 (D) 96 (E) 108

## Global
- Line numbers are 0-based inside each scene. Colours: main shape #0cc281, second colour #7b61ff, traps #ef4343, correct #21c45d. Numbers ≥ 48 px.
- Prompt card and all five choices up by about 8 s. Shown == said. One equation per row. "Not to scale" tag on every pre-pause figure.
- Label every spoken result and keep it up ≥ 2 s. try1 / try2: `<Countdown seconds={5}>` with the question card (try2: variant card, no choices).

## Figure
- Width is drawn UPRIGHT, length across, in every scene.
- Pre-pause (intro to try1, Thumb): old rectangle OFF-scale 520 across × 300 up, added side strip 90 px (+3), added top strip 40 px (+2). Labels only +2, +3.
  With +2 or +3 as a ruler the old area reads 390 or 173, nearest 108 (asserted). One plain L-shaped border colour, no strip lines or blocks yet.
- From sol1-strips:0 true scale, 50 px/unit: old 9 across × 6 up = 450 × 300, new 12 × 8 = 600 × 400. Keep the sides unlabelled until sol1-solve:1.
## Scenes
- intro:0 the rectangle grows a border, "?" inside. question:1 +2 up, +3 across; :2 "same shape" tag, width to width; :3 border "42 larger", old one "area = ?"; :4 chips pulse.
- asked:0 small and big rectangle, "both sides × the same number"; :1 old rectangle glows.
- sol1-ratio:0 two bars, each with its added end; :1 2/width = 3/length; :2 width : length = 2 : 3; :3 2 × length = 3 × width.
- sol1-strips:0 border splits into side strip, top strip, corner; :1 side strip 3 across, "3 widths"; :2 top strip 2 tall, "2 lengths = 3 widths"; :3 corner 2 × 3 = 6.
- sol1-solve:0 6 widths + 6 = 42, 6 widths = 36; :1 width 6, 3 × 6 = 18, length 9; :2 6 × 9 = ?; :3 reveal 54, chip C green.
- sol2:0 one block, 2 tall, 3 across; :1 "rows = columns"; :2 area 6, 42 is 7 blocks, border shown as 7 blocks; :3 corner block lifts off, 3 on top, 3 at the side; :4 the 3 by 3 grid fills, 9 × 6 = ?; :5 54; :6 text card.
- traps:0 A 4 by 6 = 24; :1 6 by 9 = 54, 54 − 24 = 30, not 42; :2 B border only; :3 D 8 × 12 = 96, whole new one; :4 E 54 × 2 = 108; :5 9 × 12 = 108, old length and new length marked.
- variant:0 +3 up, +5 across (off-scale again); :1 "same shape"; :2 "75 larger", "area = ?".
- variant-answer:0 block 3 by 5, area 15, 75 is 5 blocks; :1 corner off, 2 and 2; :2 2 by 2 grid, 6 by 10; :3 6 × 10 = ?; :4 reveal 60.
- recap:0 "ratio" + "extra area" cards; :1 `<SignOff text="See you at the next puzzle!" />`.
## Not on screen before
Ratio 2 : 3: sol1-ratio:2. 6 and 9 as sides: sol1-solve:1. 54: sol1-solve:3 (the choices row excepted). 3 by 3 grid: sol2:3. 2 by 2 grid: variant-answer:1. 60: variant-answer:4.
## Traps
A 24 right shape, but grows by only 30. B 42 the extra area. D 96 the new area. E 108 double (or old length × new length, 9 × 12).
## Thumb
Chip "AMC 8 Practice", hook **"How Big Before?"**, off-scale rectangle with its border, tags "+2" and "+3". No blocks, no 54.
## As built (Composition.tsx)
- Pre-pause figure (`Pre`, off-scale, "not drawn to scale" tag): intro centred; question / asked / variant in the right column (x 1300-1880) beside a 1200 px card; try1 / try2 small at bottom left with +2/+3 beside it and the countdown on the right. Thumb "How Big Before?" (+2, +3, "?").
- asked: generic old/new pair ("× same number"), not the problem's numbers. sol1-ratio: two true 2:3 bars (each a third longer) + three equation rows. sol1-strips / sol1-solve: `TS` true scale 50 px/cm at x 160-760, strips coloured side violet / top blue / corner amber, strip texts vertical; solve rows at x 860, `6 × 9` and the answer badge at x 1390-1620.
- sol2:1 shows why rows = columns: a 2 × 2 grid "same shape ✓" and a 1-row strip "too long ✗" (true-scale blocks). Trap E: two 9 by 6 rectangles, 54 each.
- sol2: 150 × 100 px blocks (3 across, 2 tall), the 7-block L is drawn alone first, the 3 × 3 grid fills at "three by three". Variant answer: 200 × 120 px blocks, 3 × 3 new grid, 2 × 2 old.
- traps: choice row on top with the active chip red and struck when its trap is named; working area below (figure at x 140, equations at x 620).
