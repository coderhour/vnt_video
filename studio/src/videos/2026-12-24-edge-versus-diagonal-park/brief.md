# Build brief: 2026-12-24-edge-versus-diagonal-park

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_geometry_template:c1-478`. Answer **60** (index 1, B).
Variant (240 by 100 park, each runs 260 m): **80**. Written new (NEAR); no parent scenes needed. No bank figure.
`narration.json` and `verify.py` are the contract.

Prompt (verbatim): "A park is a rectangle \(120\) m long and \(90\) m wide. Ava and Ben start at the same corner. Ava runs \(150\) m along the
edge of the park, starting along a \(120\) m side. Ben runs \(150\) m in a straight line toward the opposite corner. How far apart are they now, in meters?"
Choices in order: A 30, B 60, C 90, D 120, E 150.

## Rules for every scene
- Question card + A–E chips on screen by the end of `question`; chips stay for asked and try1.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
Park = green rectangle, start corner S bottom-left, turn corner T bottom-right, far corner F top-right. Ava green dot, Ben purple dot.
- **Before the pause (intro, question, asked, try1): 800 x 480 px, OFF-scale** (true shape is 800 x 600), small tag "not to scale".
  Both dots sit at S with short direction arrows (Ava right along the bottom, Ben toward F). Their stopping spots are NOT drawn, no
  diagonal line all the way to F, no 30, no 60, no "Ben is at the corner". verify.py checks that a ruler gives a wrong choice.
- **From sol1-ava on: true shape 800 x 600 px** (6.67 px per metre; T to Ava's spot 200 px, Ava to F 400 px).
  Morph the park to it on "Welcome back!" and swap the tag for "to scale".

## Scenes
- intro (1): park from frame 0, both dots at S, two dashed "?" arrows start and fade. No numbers.
- question (5): card + figure. L2 labels 120 m (bottom) and 90 m (right). L3 Ava's arrow, "150 m". L4 Ben's arrow, "150 m". L5 chips slide in.
- asked (2): L1 two path tags "Ava: 150 m, edge", "Ben: 150 m, straight". L2 a dashed "?" segment between two loose dots in the side panel, not on the park.
- try1: countdown.
- sol1-ava (3): L1 Ava runs S to T, counter 0 to 120. L2 row `150 - 120 = 30`, she runs up to 30 m above T. L3 spot pulses, label 30.
- sol1-ben (6): L1 Ben at S, "?" at F. L2 right triangle S-T-F lights up, legs 120 and 90, right-angle mark at T. L3 row
  `leg^2 + leg^2 = slant^2`. L4 rows `120^2 = 14400`, `90^2 = 8100`. L5 `14400 + 8100 = 22500`, then `150 x 150 = 22500`. L6 Ben runs to F, diagonal label 150.
- sol1-gap (4): L1 zoom on the right side T-F: Ben at F, Ava 30 above T. L2 bracket 90 for the whole side, then `90 - 30`. L3 "?" on the piece Ava-F. L4 big "60 m", chip B ticks.
- sol2 (5): fresh figure. L1 flag at F. L2 edge path S-T-F glows, `120 + 90 = 210`. L3 `210 - 150 = 60`; the last piece turns purple. L4 the same piece = the gap. L5 note.
- traps (5): chips row, each turns red in turn. A 30 = Ava's climb from T (L1), and the other piece flashes (L2). C 90 = whole short side, ghost Ava at T.
  D 120 = long side, already run. E 150 = path length of each runner.
- variant (4) / try2: park 960 x 400 px is the true shape; draw it OFF-scale as 960 x 560, "not to scale", dots at S. Labels 240, 100, 260 each. No choices.
- variant-answer (5): true shape. L1 `240^2 = 57600`, `100^2 = 10000`. L2 `67600 = 260^2`, Ben lands on F. L3 `240 + 100 = 340`. L4 `340 - 260 = ?`. L5 big "80 m".
- recap (3): L1 two spots + triangle; L2 the gap piece. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you at the far corner!" />`.

## Must not be on screen early
60 as a result, Ben at F, or Ava's stop: before their solution lines. 80, 340, Ben at the variant corner: before variant-answer.

## Thumb
Chip "AMC 8 Practice", hook **"Who Stops Where?"**. The off-scale park (800 x 480 shape) with both dots at the start corner, two
arrows, big "?" in the park. No stopping spots, no 60, no full diagonal, no choices.
