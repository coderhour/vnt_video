# Build brief: 2026-11-17-goat-rope-shed

AMC 8-style practice explainer (skill `.claude/skills/math-explainer/SKILL.md`, steps 4–8).
Question: `amc_practice_amc8_mock_test_template:c2-534` (`python3 .claude/skills/math-explainer/scripts/pick_question.py --show amc_practice_amc8_mock_test_template:c2-534`).
Answer: **D, 53π**. `narration.json` (54 lines) and `verify.py` are the contract: do not change maths or meaning
(reword only when TTS mishears, and list every reworded line). Line numbers below are 1-based within each scene.
Reference builds: `2026-11-16-square-in-semicircle` (geometry figure left + KaTeX rows right), `2026-10-29-triangle-in-square`.
Hook pattern: real-world setup (one line of story, then the question).

Likely TTS reword spots: "pi" heard as "pie" (if flagged, reword the line around it; keep the word "pi");
"six by four meter" (question L2); "the top wall's six" / "the right wall's four" (check L1–L2) — OK reword: "less than the six meters of the top wall".

## Colours (one per quantity, whole video, figure AND KaTeX)
- **big three-quarter region / 48π** = primary green `C.primary` #0cc281 (fill at ~25% opacity, outline full).
- **top piece, radius 4 / 4π** = violet `C.violet` #7b61ff.
- **right piece, radius 2 / π** = amber #f59f0a.
- **rope** = brown-ish ink #8a5a2b (3–4 px; dashed when slack/idle as in the bank, solid when pulled tight and sweeping).
- **shed** = bank grey #e6e6e6 fill, ink outline 3 px (dark-mode token for the fill).
- **lost quarter (Solution 2) / 16π** = red `C.error` #ef4343, dashed outline + light red hatch/tint.
- Traps red; correct answer success green #21c45d.

## Figure G: goat, rope, shed (base = bank SVG; maths coords, y up, 1 m = 46 px)
Maths: tie point O = (0, 0) = the shed's bottom-left corner. Shed = rectangle [0, 6] × [0, 4]. A = (0, 4) top-left,
B = (6, 0) bottom-right, C = (6, 4) far (top-right) corner. Rope 8.
Screen: sx = 480 + 46·x, sy = 440 − 46·y. Stage left (x 100–860, y 60–820); right panel x 920–1880 for the question card / KaTeX rows
(KaTeX ≥ 56 px, rows from y 200, ~110 px apart; longest row must end before x 1880).
- O (480, 440), A (480, 256), B (756, 440), C (756, 256). Shed rect x 480–756, y 256–440.
- Wall labels (48 px) INSIDE the shed so they never sit on a coloured piece: "6" at (618, 420) just above the bottom wall,
  "4" at (505, 348) just right of the left wall, "shed" (40 px, grey ink) at (640, 330). Optional "m" units in small text.
- Tie point: black dot r 7 at O. Rope (idle pose, as the bank): dashed from O to the lower left, to maths (−5.657, −5.657) =
  screen (219.8, 700.2), label "8" (48 px) at about (330, 590), up-left of the rope's middle. A simple drawn goat (small SVG: white body,
  dark legs/horns, no emoji) at the rope's end.
- **Big region** (3/4 circle, r = 8 → 368 px) path: `M 480 440 L 480 72 A 368 368 0 1 0 848 440 Z`
  (from straight up, counter-clockwise through left (112, 440) and down (480, 808), to the right (848, 440)).
- **Top piece** (centre A, r = 4 → 184 px): `M 480 256 L 480 72 A 184 184 0 0 1 664 256 Z` (from straight up, swinging right to lie along the top wall; it ends at x 664, short of C at 756).
- **Right piece** (centre B, r = 2 → 92 px): `M 756 440 L 848 440 A 92 92 0 0 0 756 348 Z` (from pointing right, swinging up along the right wall; it ends at y 348, short of C at 256).
- **Lost quarter** (Solution 2; centre O, r 368, the shed's quarter): `M 480 440 L 848 440 A 368 368 0 0 0 480 72 Z`.
  Both corner pieces lie inside it (verify.py: they're within 8 of O).
- Note the joins: the big region's top end (480, 72) is where the top piece starts, and its right end (848, 440) is where the right
  piece starts, so the reachable ground is one connected region. Keep the pieces as separate fills (different colours).
- Rope animations must never pass through the shed: the straight sweep goes only through the 270° outside the shed's quarter
  (from up, counter-clockwise, to right). Bending rope = polyline O→A→end (top) or O→B→end (right), end on the small arc.

## Scenes (what's on screen, per line; "shows" = the numbers that must be visible while it's said)

- **intro** L1 (frame 0: Figure G already drawn, idle dashed rope, goat, labels 8 / 6 / 4): the goat bobs once on "hungry goat";
  the rope pulses on "eight-meter rope" (shows 8); the shed outline pulses on "shed". No regions yet.
- **question** L1–L3: question card on the right panel (the bank prompt as plain text, 44–48 px: "A goat is tied with an 8-meter rope to one
  corner of a shed, as shown. The shed is a 6 by 4 meter rectangle, and the goat cannot go inside it. What is the area of the
  ground the goat can reach, in square meters?"). L1 the tie dot pulses. L2 the "6" and "4" labels pulse. The choices row comes up WITH the card on L1 (L3 "Here are the choices" just pulses it)
  (KaTeX chips, ≥ 48 px): A `48\pi`, B `49\pi`, C `52\pi`, D `53\pi`, E `64\pi`. Full question + choices on screen by ~8 s.
  L4 name line: nothing new.
- **asked** L1 a soft green "?" haze around the shed (no exact shape!) — reads "everywhere the goat can get to". L2 chips "rope 8",
  "walls 6 and 4" (shows 8, 6, 4). L3 the shed outline pulses (no hint of how the rope bends: that's for after the pause).
- **try1** pause card `<Countdown seconds={5}>`, figure + choices still visible.

### Solution 1: follow the rope (scenes big, top, right, check)
- **big** L1 rope turns solid. L2 the rope pulls straight from O and sweeps from straight up, counter-clockwise, round to pointing right; the
  green big region fills behind it (shows 8 on the rope). L3 the shed's corner at O gets a right-angle mark; three short arrows from O into
  the shed's quarter each stop at a wall with a tiny red bump. L4 a faint dashed outline of the lost quarter (no number) appears, then
  fades; label "3/4" in the green region. Rows: L5 `\pi \times 8 \times 8 = 64\pi`. L6 `\tfrac{3}{4} \times 64\pi = 48\pi` (use `\dfrac{3}{4}`), green;
  keep a green chip `48\pi` at the top of the panel for the rest of Solution 1.
- **top** L1 the goat walks up along the left wall (rope hugging the wall). L2 left wall highlights violet with its "4"; row `8 - 4 = 4` (violet).
  L3 rope = O→A along the wall + a 4 m tail from A; the tail swings from straight up (480, 72) to lying on the top wall (664, 256);
  a right-angle mark at A. L4 the violet top piece fills behind the swing; label "r = 4" on its radius. L5 row
  `\dfrac{1}{4} \times \pi \times 4 \times 4 = \dfrac{16\pi}{4} = 4\pi`; violet chip `4\pi` joins the green one.
- **right** L1 the goat walks along the bottom wall to B; bottom wall highlights amber with its "6"; row `8 - 6 = 2` (amber).
  L2 the 2 m tail at B swings from pointing right (848, 440) up to lying on the right wall (756, 348); right-angle mark at B.
  L3 amber right piece fills; label "r = 2". L4 row `\dfrac{1}{4} \times \pi \times 2 \times 2 = \dfrac{4\pi}{4} = \pi`; amber chip `\pi`.
- **check** L1 the top piece's arc end (664, 256) and the top wall: a bracket "4 < 6" (violet 4, ink 6) along the top wall, the gap 664→756
  marked. L2 bracket "2 < 4" along the right wall (gap 348→256); far corner C gets a small grey "not reached" ring. L3 the two
  pieces pulse one after the other (separate places). L4 row `48\pi + 4\pi + \pi = 53\pi` (each term in its colour); answer reveal
  `<Answer>` "D · 53π" with the chime at the END of the line; choice D chip turns green.

### Solution 2: fix the full circle (scene fix)
- L1 the shed fades to a ghost outline; full dashed circle r 368 around O; row `\pi \times 8 \times 8 = 64\pi` (tag "no shed").
- L2 shed comes back; the lost quarter (path above) fills red-hatched.
- L3 row `64\pi \div 4 = 16\pi` (red, or `\dfrac{64\pi}{4} = 16\pi`). L4 row `64\pi - 16\pi = 48\pi`.
- L5 inside the red quarter, the violet top piece and the amber right piece fill in (tags `4\pi` and `\pi`).
- L6 row `64\pi - 16\pi + 4\pi + \pi = 53\pi`. L7 a "quick check" tag. L8 row `4\pi + \pi = 5\pi < 16\pi` with a green check.

### Common traps (scene traps) — each line: a red trap card on the right with the sum, the figure shows what was missed
- L1 card `A: 48\pi` = `\tfrac{3}{4} \text{ circle only}`; on the figure only green, both corner pieces shown as red dashed outlines "missed".
- L2 card `B: 48\pi + \pi = 49\pi`; the top (violet) piece outlined red dashed "missed". (shows 48π, π, 49π; "the top piece" = violet one.)
- L3 card `C: 48\pi + 4\pi = 52\pi`; the right (amber) piece outlined red dashed "missed".
- L4 card `E: 64\pi`; full circle drawn straight through the shed, red ✗ on the shed.
- L5 habit card: "At each corner: how much rope is left? Sweep a new circle piece." (no numbers).

### Your turn (variant, try2, variant-answer) — Figure V
Same layout, new numbers: shed 8 wide × 6 tall, rope 12, tied at the bottom-left corner. Scale 1 m = 30 px, O at (480, 440):
sx = 480 + 30·x, sy = 440 − 30·y. Shed x 480–720, y 260–440 (labels inside: "8" at (600, 420), "6" at (505, 350)); far corner (720, 260).
Rope idle dashed to the lower left, label "12". Big region `M 480 440 L 480 80 A 360 360 0 1 0 840 440 Z`;
top piece (centre (480, 260), r 180) `M 480 260 L 480 80 A 180 180 0 0 1 660 260 Z` (ends at x 660 < 720);
right piece (centre (720, 440), r 120) `M 720 440 L 840 440 A 120 120 0 0 0 720 320 Z` (ends at y 320 > 260).
- **variant** L1 Figure V appears (shed, goat, rope, labels 8, 6, 12 only; NO regions, no areas). Card: "Shed 8 by 6 m, rope 12 m, same corner.
  Area the goat can reach?" L2 tie dot pulses.
- **try2** pause card `<Countdown seconds={5}>`, Figure V visible. Nothing that hints at the answer.
- **variant-answer** L1 row `\pi \times 12 \times 12 = 144\pi`. L2 green region fills; row `144\pi \div 4 = 36\pi`.
  L3 row `3 \times 36\pi = 108\pi`. L4 violet: row `12 - 6 = 6`, then `\dfrac{1}{4} \times \pi \times 6 \times 6 = 9\pi`; top piece fills.
  L5 amber: row `12 - 8 = 4`, then `\dfrac{1}{4} \times 4 \times 4\pi = 4\pi` (spoken "a quarter of four times four pi"); right piece fills.
  L6 brackets "6 < 8" along the top wall, "4 < 6" along the right wall. L7 row `108\pi + 9\pi + 4\pi = 121\pi`; answer badge `121\pi`
  with the chime at the END of the line. Never show 121π (or 108/9/4 sums) before L1 of variant-answer.

### Recap
- L1 Figure G with the three coloured pieces, tags "3/4 circle", "corner piece", "corner piece". L2 the rope bends at A and at B once more,
  small arrow "leftover rope". L3 `<SignOff start={at(scene, 2, 0.1)} text="Say hi to the goat!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook (96 px) **"How Much Grass?"**; Figure G big: shed with 6 / 4, goat, rope with "8", the big green
region only as a faint dashed outline with a large "?" in it. No 53π, no corner pieces' areas, no choices, no captions.

## meta.json text
- **title** (68 chars): `AMC 8 Practice: Goat on a Rope, Circle Sector Area — How Much Grass?`
- **description**:
  ```
  AMC 8 practice problem on the area a goat tied to a shed can reach, solved with circle sectors, two ways (Level 5 of 5).
  A goat on an 8-meter rope is tied to the corner of a 6 by 4 meter shed. How much ground can it graze?
  Follow the rope piece by piece, then check it by starting from the full circle. Plus the common traps and a bigger-shed challenge.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A goat on an 8-meter rope is tied to one corner of a 6 by 4 meter shed and can't go inside. How much ground can it reach? Comment your answer before you watch the solution!`
- `"created": "2026-11-17"`, `"question_id": "amc_practice_amc8_mock_test_template:c2-534"`, `"posts": []`.
