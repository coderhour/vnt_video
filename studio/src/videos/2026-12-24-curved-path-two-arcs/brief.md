# Build brief: 2026-12-24-curved-path-two-arcs

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_geometry_template:c1-697`. Answer **90** (index 2, C).
Variant (arcs 5 pi and 7 pi, width 6): **60**. Written new (NEAR); no parent scenes needed. No bank figure. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): "A curved path has two edges that are arcs with the same center and the same angle. The inner edge is \(6\pi\) m long, the outer edge is
\(10\pi\) m long, and the path is 8 m wide. What is the angle of the arcs, in degrees?"
Choices in order: A 45, B 60, C 90, D 120, E 180.

## Rules for every scene
- Question card + A–E chips on screen by the end of `question`; chips stay for asked and try1.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
Path = ring piece (light green fill, dark edges), straight ends. Inner edge purple, outer edge green, width bracket orange.
- **Before the pause: OFF-scale, tag "not to scale".** Drawn angle 140 degrees, radii 460 px (inner) and 660 px (outer), opening upward like a rainbow, centre below it.
  Labels only `6\pi`, `10\pi`, `8`. No radius numbers, no right-angle mark, no full circles.
- **From sol1-radii on: true shape, tag "to scale":** 90 degrees, radii 312 px and 520 px (26 px per metre), centre O at the lower left, straight ends along the axes.
  Do the morph under "Welcome back!" WITHOUT any angle label or right-angle square until sol1-angle L4.

- Whole circles (sol1-angle, sol2) don't fit at 26 px per metre: shrink the figure to 16 px per metre there (radii 192 px and 320 px, both circles fully visible).

## Scenes
- intro (1): the off-scale path from frame 0, three label pills without values, "?" at the angle. No numbers.
- question (5): card + figure. L2 both edges trace, "same center, same angle". L3 labels 6 pi and 10 pi. L4 width 8, then underline the ask. L5 chips.
- asked (2): L1 pizza slice icon in a side panel, tip bitten off, crust = outer, bite = inner (drawn about 40 degrees wide, unlabelled). L2 dotted sides extend from the path to the centre, "?" there.
- try1: countdown.
- sol1-radii (5): L1 two arcs with one angle, radius x2 gives arc x2 (small demo). L2 `6\pi : 10\pi = 3 : 5`. L3 one side of the sector cut in 5 equal blocks, 3 reach the inner edge.
  L4 the 2 outer blocks = 8 m, `8 / 2 = 4`. L5 `3 x 4 = 12`, `5 x 4 = 20` on the radii.
- sol1-angle (5): L1 full inner circle dashed, `2 x \pi x 12 = 24\pi`. L2 `\dfrac{6}{24} = \dfrac{1}{4}`. L3 the circle splits in 4 quarters, `360 / 4 = ?`. L4 big "90 degrees", right-angle
  mark, chip C ticks. L5 `2 x \pi x 20 = 40\pi`, `\dfrac{1}{4} x 40\pi = 10\pi`.
- sol2 (6): L1 both full circles. L2 "outer is 2 pi x 8 = 16 pi longer". L3 `10\pi - 6\pi = 4\pi`. L4 both circles as straight bars with a quarter shaded, and the extra piece with a
  quarter shaded. L5 `\dfrac{4}{16} = \dfrac{1}{4}`, 90. L6 note.
- traps (6): chips row, each turns red in turn. E 180 (L1-L2): small circle of diameter 8, `8\pi`, half = `4\pi`, crossed. L3 target tag "must be 4 pi longer". A 45: `\dfrac{1}{8} x 16\pi = 2\pi`.
  B 60: `\dfrac{1}{6} x 16\pi < 3\pi`. D 120: `\dfrac{1}{3} x 16\pi > 5\pi`.
- variant (3) / try2: a new path, OFF-scale (drawn at 100 degrees, "not to scale"), labels `5\pi`, `7\pi`, 6. No choices.
- variant-answer (5): true shape (60 degrees, radii 15 : 21). L1 `7\pi - 5\pi = 2\pi`. L2 `2 x \pi x 6 = 12\pi`. L3 `\dfrac{2}{12} = \dfrac{1}{6}`, `360 / 6 = ?`. L4 big "60 degrees". L5 radii 15 and 21.
- recap (3): L1 two arcs, two shaded shares. L2 "extra = 2 x pi x width". L3 `<SignOff start={at('recap', 2, 0.1)} text="Stay curious!" />`.

## Must not be on screen early
90, a right-angle mark, "quarter": before sol1-angle (choice chip only). Radii 12 and 20: before sol1-radii L5. 60 as a result, 15, 21: before variant-answer.

## Thumb
Chip "AMC 8 Practice", hook **"How Big a Turn?"**. Figure: the off-scale path (140 degrees) with labels 6 pi, 10 pi, 8 and a "?" at the centre. No right angle, no radii, no choices.
