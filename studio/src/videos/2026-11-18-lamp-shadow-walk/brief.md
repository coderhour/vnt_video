# Builder brief: 2026-11-18-lamp-shadow-walk

Question `amc_practice_amc8_geometry_template:c1-615` (no bank figure: draw it from the coordinates below).
Answer **E = 20** (lamp 20 ft; Zoe starts d = 12 ft from the post). Variant (Sam) answer **36 ft** (starts 15 ft away).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 48 lines. Hook pattern: surprise
("Nobody tells Zoe how far the lamp is. Her shadows still give its exact height." True: d is never given).
`narration.json` has a `captions` map (digit forms for the burned-in captions), same as `2026-11-18-cupcake-price`.

Choices (letters fixed): A `9`, B `10`, C `12`, D `15`, E `20`.
Prompt on screen (bank text): "Zoe is 5 feet tall and stands near a lamp post on flat ground. Her shadow is 4 feet long.
She walks 6 feet straight away from the post, and her shadow is now 6 feet long. How tall is the lamp post, in feet?"

## Global rules
- Never show 20 / "E" as the answer before `sol1-second` L4 (after the short pause). Never show `d = 12` before
  `sol1-second` L5, `H − 5 = 15` before `sol2` L6, `1/3` before `sol2` L5. Variant: never show `1/5` before
  `variant-answer` L1, `30` before L2, `36` before L2 (after the short pause), `15` / `18` before L3 / L4.
- No ruler, slider or ticking readout that passes through 9, 10, 12, 15 or 20 (or 36 in the variant).
- **Off-scale figure** (below) everywhere from frame 0 until `sol1-second` L4. The lamp must NOT be drawn 4× Zoe and the
  walk must NOT match the labelled feet: verify.py checks that measuring the drawn lamp with any labelled length
  (Zoe 5, shadow 4, walk 6, shadow 6) gives none of the choices. Same for the variant figure until `variant-answer` L2.
  After the reveal you may morph to the to-scale figure (optional).
- Colors: lamp + light ray amber/yellow (`#f5b301`-ish, the ray a thin line with a soft glow); Zoe and her numbers primary
  `#0cc281`; the lamp's unknown H and anything "lamp" secondary `#7b61ff`; traps red `#ef4343`; answer success `#21c45d`.
- Shown == said: the numbers listed per line must be on screen during that line; nothing new that isn't said.
- Math ≥ 48 px; use `\times`, `\dfrac`. Equation rows on a right panel, figure on the left (like `2026-10-29-triangle-in-square`).
- **Parentheses**: the voice says "five times d plus four" / "five times d plus twelve"; the screen must show
  `5 × (d + 4)` and `5 × (d + 12)` with the brackets, so nobody reads 5d + 4.

## Figure (math coords, px, y UP, origin = foot of the post; flip y for the screen)
Lamp post: vertical line x = 0 from y = 0 to the lamp head; a lamp head (small amber bulb) at the top. Ground: y = 0,
x from −40 to ~600. Zoe: a simple stick/silhouette figure (or a green rounded bar with a head circle) whose head TOP is
at the given height. The ray: one straight line from the lamp top through the top of Zoe's head to the shadow tip.
Shadow: a dark grey bar on the ground from Zoe's feet to the tip.

**Off-scale (question … sol1-second L3):** lamp top (0, 540). Zoe height 150.
- Spot 1: feet (260, 0), head (260, 150), tip (360, 0). Shadow label `4` under the 100-px shadow.
- Spot 2: feet (390, 0), head (390, 150), tip (540, 0). Shadow label `6`. Walk arrow from 260 to 390 labelled `6`
  (above the ground, below the head height, so it doesn't collide with the shadow labels).
- Zoe's height label `5` beside her. Lamp label `?` (later `H`). Start distance (0 → 260) unlabelled until sol1 L0 (`d`).
- Spot 1 = Zoe faded (ghost, 40 %) once spot 2 appears; each spot keeps its own ray (spot-1 ray faded too).
- Both rays are exact lines through (0,540): ray 1 to (360,0) passes (260,150); ray 2 to (540,0) passes (390,150).

**To-scale (optional, from sol1-second L4 on; 30 px per ft):** lamp top (0, 600); Zoe 150; spot 1 feet x = 360,
tip 480; spot 2 feet x = 540, tip 720. Rays pass the heads exactly. Use this for the sol1 check and sol2.

**Variant, off-scale (variant … variant-answer L1):** lamp top (0, 570), Sam height 150.
Spot 1 feet (252, 0), tip (342, 0), label `3`; spot 2 feet (420, 0), tip (570, 0), label `5`; walk arrow 252 → 420
labelled `10`; Sam's height `6`; lamp `?`. Draw the variant lamp/person in a purple accent card so it isn't mistaken for Zoe's.

## intro (1 line, ≤ 8 s): off-scale figure on screen from frame 0, both spots, labels 5 / 4 / 6 / 6, lamp `?`.
- L0: the unlabelled start distance (0 → 260) flashes as a dashed amber bracket with a big `?`; the lamp `?` pulses.
  Shown: 5, 4, 6, 6 (figure labels), no other numbers. Chapter "The question" at 0:00.

## question (5 lines): figure stays left; question card + choices right.
- L0: prompt sentence 1; Zoe at spot 1 with `5`. Shown: 5.
- L1: shadow at spot 1 draws, label `4`. Shown: 4.
- L2: walk arrow `6` animates, Zoe slides to spot 2 (spot 1 ghosted), new shadow `6`. Shown: 6, 6.
- L3: question + choices row `A 9  B 10  C 12  D 15  E 20`. Shown: 9, 10, 12, 15, 20.
- L4: "Hi, I'm Vantee." (no new visual).

## asked (2 lines)
- L0: the ray from the lamp top, through Zoe's head, to the tip, glows (both spots); highlight head + tip dots.
- L1: dashed bracket for the start distance with `?` (no number); goal chip "lamp height = ?". No numbers.

## try1 (pause, hold 5, `<Countdown seconds={5}>`): full question + figure + choices visible.

## sol1 (6 lines): two pairs of similar triangles
- L0: labels `H` on the lamp, `d` on the 0 → 260 bracket. Shown: H, d.
- L1: spot 1 only (hide spot 2 for now): shade the BIG triangle (post foot, lamp top, tip 1) in light purple, the SMALL
  triangle (Zoe's feet, head, tip 1) in light green.
- L2: right-angle marks at the post foot and at Zoe's feet; one shared angle arc at tip 1 (both triangles).
- L3: small triangle labels `5` (height) and `4` (bottom); ratio chip `5 : 4`; then the same chip on the big
  triangle: `H : (d + 4) = 5 : 4`. Shown: 5, 4.
- L4: bottom bracket of the big triangle from the post to tip 1 labelled `d + 4`. Shown: d + 4.
- L5: row 1: `4H = 5 × (d + 4)` → `= 5d + 20`. Shown: 4, 5, d + 4, 5d + 20.

## sol1-second (7 lines)
- L0: spot 2 back (spot 1 ghosted); labels `d + 6` (post → Zoe's feet) and shadow `6`, then the bottom bracket
  `d + 12` (post → tip 2). Shown: d + 6, 6, d + 12.
- L1: shade the spot-2 pair; ratio `5 : 6`; row 2: `6H = 5 × (d + 12)` → `= 5d + 60`. Shown: 5, 6, d + 12, 5d + 60.
- L2: rows 1 and 2 stacked, aligned on `=`; highlight both `5d` (same color box). Shown: 5d.
- L3: a NEW row 3 under them (don't strike anything in rows 1–2, they stay true): `6H − 4H = 60 − 20` →
  `2H = 40`. Shown: 6H, 4H, 2H, 60, 20, 40.
- L4: `H = 20` in success green; answer badge "E  20"; chime at the END of the line. Shown: 20, E.
  From here the figure may morph to the to-scale version, lamp labelled `20`.
- L5: row: `4H = 80`, `80 = 5d + 20` → `d = 12`; `12` appears on the start-distance bracket. Shown: 4H, 80, 5d + 20, 12.
- L6: tip 1 bracket `12 + 4 = 16`; check chip `20 : 16 = 5 : 4 ✓`. Shown: 12, 4, 16, 20, 5, 4.

## sol2 (8 lines): the triangle above her head (use spot 1, then spot 2; to-scale figure is fine)
- L0: dashed horizontal line from the top of Zoe's head to the post (at y = Zoe's height).
- L1: shade the small top triangle (lamp top, post at head height, head) purple; label its tall side `H − 5`, flat side `d`.
  Shown: H − 5, d.
- L2: shade the shadow triangle (head, feet, tip) green; labels tall `5`, flat "shadow". Then a "same shape" tag linking
  them (the ray is the slanted side of both; it's one straight line). Shown: 5.
- L3: show spot 1 and spot 2 side by side (or toggle): the tall sides `H − 5` and `5` stay the same; a ratio tag
  `shadow : distance` with the same (unknown) value at both spots, e.g. "same ratio" chip. No numbers.
- L4: shadow 4 → 6 grows (the extra 2 ft piece highlighted), walk 6 highlighted; chip `+2 shadow` for `+6 walk`.
  Shown: 4, 6, 2, 6.
- L5: `2/6 = 1/3`, then `5 = 1/3 of (H − 5)` (or `\dfrac{5}{H-5} = \dfrac{1}{3}`). Shown: 2, 6, 1/3, 5, H − 5.
- L6: `H − 5 = 15` → `H = 15 + 5 = 20` (green). Shown: H − 5, 15, 5, 20.
- L7: "When to use it" card: "you know how much the shadow GREW, not where she stood". No numbers.

## traps (5 lines): red trap cards, each with its letter chip, pointing into the figure
- L0: card A `9`: `5 + 4` (Zoe's height + first shadow, both labels highlighted red). Shown: A, 9, 5, 4.
- L1: card B `10`: `4 + 6` (the two shadows highlighted). Shown: B, 10, 4, 6.
- L2: card C `12`: arrow to the start-distance bracket `d = 12` on the ground (a distance, not a height). Shown: C, 12.
- L3: card D `15`: the segment of the post ABOVE head height, `H − 5 = 15`, then the 5 below it highlighted green:
  `15 + 5`. (Don't show 20 again as an answer here; the post just glows whole.) Shown: D, 15, 5.
- L4: habit card: "Before you add two numbers, say what each one measures." No numbers.

## variant (3 lines): purple variant card + off-scale variant figure
- L0: Sam `6`, shadow `3`. Shown: 6, 3.  L1: walk arrow `10`, new shadow `5`. Shown: 10, 5.  L2: lamp `?`.

## try2 (pause, hold 5, `<Countdown seconds={5}>`): variant card + figure visible.

## variant-answer (5 lines)
- L0: shadow 3 → 5, extra piece `+2`; walk `+10`. Shown: 3, 5, 2, 10.
- L1: `2/10 = 1/5`; then the top triangle above Sam's head: `6 = 1/5 of (lamp above his head)`. Shown: 2, 10, 1/5, 6.
- L2: `5 × 6 = 30` on the post segment above his head, `30 + 6 =` then after the short pause `36` (green, chime at END
  of line). Shown: 5, 6, 30, 36.
- L3: `3 = 1/5 of distance` → `distance = 15` on his start bracket. Shown: 3, 1/5, 15.
- L4: `15 + 3 = 18` tip; check chip `36 : 18 = 6 : 3 ✓`. Shown: 15, 3, 18, 36, 6, 3.

## recap (4 lines)
- L0: rule card 1 with a mini figure: the ray drawn lamp top → head → shadow tip.
- L1: rule card 2: `shadow : distance = person's height : (lamp above the head)`.
- L2: rule card 3: "Two spots: extra shadow : extra walk = the same ratio. Then add the person's height back."
- L3: `<SignOff start={at(scene, 3, 0.1)} text="Measure it at night!" />`.
  (The method needs a lamp: sunlight gives the same shadow everywhere, so the sign-off says "street lamp at night".)

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook at 96 px: **"Two shadows. How tall?"** ("How tall?" in secondary purple).
- Figure: the off-scale scene big: tall lamp post with a glowing bulb and a big `?` on the post, Zoe at two spots
  (first ghosted) with shadows labelled `4` and `6`, walk arrow `6`, Zoe `5`. No 20, no 12, no choices, no captions.

## meta.json (videos/<slug>/meta.json, no `status`)
- `title`: `Two Shadows, No Distance: How Tall Is the Lamp? | AMC 8 Geometry` (64 chars)
- `description`:
  ```
  Zoe is 5 ft tall with a 4 ft shadow. She walks 6 ft away from a lamp post and her shadow grows to 6 ft. How tall is the lamp?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on shadows from a lamp post, solved with similar triangles and a pair of equations, plus a shadow-growth shortcut. (Level 5 of 5)
  See why a light ray past someone's head makes two triangles with the same shape.
  Then try the variant yourself: a new lamp, a new walk.

  <chapter lines from tts.py>
  ```
- `pinned_comment`: `Zoe is 5 feet tall and stands near a lamp post on flat ground. Her shadow is 4 feet long. She walks 6 feet straight away from the post, and her shadow is now 6 feet long. How tall is the lamp post, in feet? A) 9  B) 10  C) 12  D) 15  E) 20. Comment your answer before you watch the solution!`
- `created`: `2026-11-18`, `question_id`: `amc_practice_amc8_geometry_template:c1-615`, `posts`: [].
