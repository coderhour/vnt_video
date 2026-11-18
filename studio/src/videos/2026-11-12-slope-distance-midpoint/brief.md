# Build brief: 2026-11-12-slope-distance-midpoint

**AMC 10 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-pythagorean-theorem`, `2026-11-11-mean-sum`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-lines"` (already written; add the chapter list from `tts.py`). Badge (Explainer `badge` prop):
`AMC 10 Core Formula`. `narration.json` (64 lines) and `verify.py` are the contract: do not change maths or meaning (reword only
for TTS, and list it). Line numbers below are 1-based within each scene. Every row's result appears on the word where it is
spoken (not at the row start).

## Colours (one per quantity, whole video, figure AND KaTeX)
- **run / Δx** = violet `C.violet` #7b61ff (horizontal staircase leg, arrow head shows direction).
- **rise / Δy** = amber `C.amber` #f59f0a (vertical staircase leg).
- **distance d** (the slanted side when it is being measured) = primary green `C.primary` #0cc281.
- **slope m**, and the lines whose slope we talk about = blue `C.blue` #3c83f6 (first line solid, its perpendicular dashed blue).
- **midpoint M** = magenta `#d946ef` (local constant `MID`), dot r = 12 px with a soft halo.
- Points: ink dots r = 10 px, labels ≥ 44 px. Grid: 1-unit light lines `C.line`, axes ink 3 px when drawn.
- Traps red `C.red`, correct answers success green `C.green`.
- KaTeX: `m = \dfrac{{\color{#f59f0a}\Delta y}}{{\color{#7b61ff}\Delta x}}`,
  `{\color{#0cc281}d} = \sqrt{{\color{#7b61ff}\Delta x}^2 + {\color{#f59f0a}\Delta y}^2}`,
  `{\color{#d946ef}M} = \left(\dfrac{x_1 + x_2}{2}, \dfrac{y_1 + y_2}{2}\right)`, `m_1 \times m_2 = -1`.
- In the proof the two staircase legs KEEP their colour while they turn (violet stays violet when it becomes vertical): that
  is the visual of "rise and run swap". Only their labels change.

## Figure R: the quarter turn (intro, proof, Thumb, short) — THE key visual, build it exactly
Grid x 0..8, y 0..6 (maths coords, y up), 80 px/unit (640 × 480), centre-left of the stage, top below the header.
Pivot S = (3, 1) (ink dot, pulses when named). Staircase: run S → R = (6, 1) violet, rise R → T = (6, 3) amber, triangle S R T
pale blue tint. Line ℓ1 (blue solid) through S and T, slope 2/3, clipped to the grid: (1.5, 0) → (8, 13/3).
Quarter turn = rotation 90° COUNTERCLOCKWISE about S, as ONE rigid tween (~45 frames, ease in-out; it is a single rigid motion,
so the in-between frames are valid): R → R' = (3, 4), T → T' = (1, 4). After the turn: violet leg S → R' points straight up
(length 3), amber leg R' → T' points LEFT (length 2). Leave a 30 % ghost of the original staircase. Line ℓ2 (blue dashed)
through S and T', slope −3/2, clipped: (11/3, 0) → (0, 5.5). Right-angle mark at S between ℓ1 and ℓ2. A curved arrow (90° arc
around S, radius ~1.2 units) shows the turn while it plays.
- **intro L1** (frame 0: grid, ℓ1 and ℓ2 and the right-angle mark already on screen, NO staircase, no numbers): chips `m₁` on ℓ1
  and `m₂` on ℓ2 (blue); on "Multiply" the row `m_1 \times m_2` appears top-right, `= -1` lands on "negative one", "ALWAYS"
  pulses the row. L2: title card "Slope · Distance · Midpoint" (≥ 96 px) top-left; the figure stays.
- **proof** (figure starts with ℓ1 only; ℓ2 and the mark appear only after the turn):
  - L1 row `m_1 \times m_2 = -1\ ?` top-right.
  - L2 staircase draws: violet leg with label `run 3`, amber leg `rise 2`, chip `m_1 = \tfrac{2}{3}` (blue).
  - L3 S pulses on "this point"; the turn plays (curved arrow), ghost stays; on "perpendicular" ℓ2 draws through S and T' and
    the right-angle mark pops at S.
  - L4 violet leg (now vertical) glows, label changes to `new rise 3`.
  - L5 amber leg (now pointing left) glows with a left arrow head, label `new run −2` (the −2 on "negative two").
  - L6 chip `m_2 = \dfrac{3}{-2} = -\dfrac{3}{2}` (the result on "negative three halves").
  - L7 row `\tfrac{2}{3} \times \left(-\tfrac{3}{2}\right)`: the two 3s strike through on "threes cancel", the two 2s on "twos
    cancel", `= -1` on "negative one" (soft chime).
  - L8 the figure's numbers fade to letters: ghost staircase `a` (violet run), `b` (amber rise); turned staircase `a` (violet,
    vertical: "rise a"), `−b` (amber, left: "run −b").
  - L9 rows: `m_1 = \dfrac{b}{a}`, `m_2 = \dfrac{a}{-b} = -\dfrac{a}{b}`, then `\dfrac{b}{a} \times \left(-\dfrac{a}{b}\right) = -1`
    (−1 on "negative one").
  - L10 tie-back card, big, centred: "flip it + change the sign = one quarter turn" — the strong motion beat of the proof. Hold 1.5 s.

## Figure G: P and Q (slope, distance, midpoint, traps L1/L3, summary)
Grid x 0..10, y 0..10, 56 px/unit (560 × 560), left half; equation rows on the right panel. P = (1, 1), Q = (7, 9) ink dots
with labels `P(1, 1)`, `Q(7, 9)`. Staircase corner K = (7, 1).
- **slope** L1 points pop with their labels. L2 violet P → K, label `run 6` (on "six across"); amber K → Q, `rise 8` (on "eight
  up"). L3 segment PQ blue, row `m = \dfrac{8}{6} = \dfrac{4}{3}` (4/3 on "four thirds"). L4 general row
  `m = \dfrac{\Delta y}{\Delta x} = \dfrac{y_2 - y_1}{x_2 - x_1}` (coloured). L5 a faint second line from (1, 9) down to (7, 1) with
  an amber DOWN arrow, text "rise < 0 ⇒ m < 0" (no numbers). L6 a dashed vertical line x = 9 from y = 1 to 9, violet tag `run 0`,
  red `\dfrac{\text{rise}}{0}` ✗ and pill "no slope".
- **distance** L1 the triangle P K Q tints, PQ turns green (it is d), right-angle mark at K. L2 row `d = \sqrt{6^2 + 8^2}` and the
  general `d = \sqrt{\Delta x^2 + \Delta y^2}` small above it. L3 row `= \sqrt{36 + 64} = \sqrt{100} = 10` (36, 64 on their
  words, 10 on "ten"); label `10` on PQ.
- **midpoint** L1 a half-size dashed staircase P → (4, 1) → (4, 5): violet `3`, amber `4` are NOT shown yet; just the dashed
  half legs glow ("half the run, half the rise"). L2 labels `3` (violet) and `4` (amber) appear on the half legs, magenta M pops
  at (4, 5), label `M(4, 5)`. L3 row `M = \left(\dfrac{1 + 7}{2}, \dfrac{1 + 9}{2}\right) = (4, 5)` (4 on "is four", 5 on "is five").

## Figure E1: the midpoint (ex1, ex1-solve, short `use`)
Grid x −4..8, y −3..9 with axes, 44 px/unit (528 × 528), left half. A1 = (−3, 8), B1 = (7, −2) ink dots, labels `(−3, 8)`,
`(7, −2)`, segment between them grey. Origin O labelled `O`.
- ex1 L1 points + segment, magenta "M ?" tag hovering at the segment's middle (NO coordinates). L2 dashed green O → middle with "?".
- ex1-solve L1 pill "midpoint first: average". L2 row `\dfrac{-3 + 7}{2} = \dfrac{4}{2} = 2` (4 on "is four", 2 on "is two").
  L3 row `\dfrac{8 + (-2)}{2} = \dfrac{6}{2} = 3`, then `M = (2, 3)`; M pops at (2, 3) with its label. L4 staircase O → (2, 0)
  violet `2`, (2, 0) → M amber `3`. L5 row `d = \sqrt{2^2 + 3^2} = \sqrt{4 + 9} = \sqrt{13}` — answer reveal: √13 on "root
  thirteen", label on OM, chime at END of line. L6 red card: ghost red dot at (4, 6) `(4, 6)` ✗ "not halved",
  `\sqrt{4^2 + 6^2} = 2\sqrt{13}` ✗.
- Do NOT show (2, 3) before ex1-solve L3 or √13 before L5.

## Figure E2: the altitudes (ex2, try2, ex2-solve)
Axes, x −1..11, y −1..7, 60 px/unit (720 × 480). A = (0, 0), B = (10, 0), C = (4, 6), labels with coordinates. Triangle ink
outline, pale fill.
- ex2 L1 triangle draws, labels. L2 a SMALL separate inset (not this triangle): a generic triangle with one dashed altitude and a
  right-angle mark, caption "altitude". L3 text `\text{Area of } \triangle ABH = ?` and "H = where the 3 altitudes meet".
  The question and pause scenes show NO altitude of the main triangle, no H, no line x = 4.
- ex2-solve L1 dashed blue altitude from C straight down to (4, 0), right-angle mark at (4, 0), label `x = 4` (on "x equals four").
  L2 BC glows blue. L3 staircase B → (4, 0) violet arrow LEFT `−6`, (4, 0) → C amber `6`; row `m_{BC} = \dfrac{6}{-6} = -1`
  (−1 on "negative one"). L4 row `m = 1` with small `-1 \times 1 = -1` ✓. L5 blue line from A with slope 1 draws with tiny
  1-right-1-up steps, label `y = x`. L6 H pops at (4, 4), label `H(4, 4)` on "That's H" (never earlier). L7 triangle A B H tints,
  base brace `10`, height bracket H → (4, 0) `4`; row `\tfrac12 \times 10 \times 4 = 20` — answer reveal: 20 on "twenty", strong
  motion beat, chime at END of line. L8 red card: C's height bracket `6`, `\tfrac12 \times 10 \times 6 = 30` ✗ "whole △ABC".
- Do NOT show H, (4, 4) or 20 before their lines.

## Figure E3: the crease (ex3, try3, ex3-solve)
Rectangle A = (0, 0), B = (8, 0), C = (8, 4), D = (0, 4); label only A and C (corner letters), sides `8` (bottom) and `4` (left).
70 px/unit; frame y −0.5..7 because the folded flap pokes out above (560 × 525), left half.
- ex3 L1 rectangle draws, labels. L2 the fold: the flap A(0,0), (5,0), (3,4), D(0,4) reflects over the crease (a rigid reflection
  tween, fine) onto C(8,4), (5,0), (3,4), D'(4.8, 6.4); A lands on C (pop). Crease drawn dashed ink with "?". Then unfold back
  (leave the crease dashed). No coordinates, no lengths on the crease.
- ex3-solve L1 axes appear under the rectangle, labels `A(0, 0)`, `C(8, 4)`. L2 a small dot on the crease at (4.5, 1) with two
  dashed segments to A and C, the same tick mark on both (no numbers). L3 AC drawn grey, right-angle mark where the crease
  crosses it, equal tick marks on the two halves of AC. L4 row `\left(\dfrac{0 + 8}{2}, \dfrac{0 + 4}{2}\right) = (4, 2)` (4 on
  "is four", 2 on "is two"), magenta M at (4, 2). L5 rows `m_{AC} = \dfrac{4}{8} = \dfrac12`, `m = -2` (on "negative two"). L6 first a tag `-2 = \dfrac{-2}{1}` (on "one right, two down"),
  then from M: violet `1` right, amber `2` down → dot `(5, 0)`. L7 violet `1` left, amber `2` up → dot `(3, 4)`. L8 segment
  (5, 0) → A labelled `5`; then a staircase (5, 0) → (8, 0) violet `3`, (8, 0) → C amber `4`, segment (5, 0) → C labelled `5` (green ✓). L9 crease staircase (5, 0) → (3, 0) violet `2`, (3, 0) → (3, 4) amber `4`,
  crease turns green. L10 row `\sqrt{2^2 + 4^2} = \sqrt{20} = 2\sqrt{5}` — answer reveal: 2√5 on "two root five", strong beat,
  chime at END of line. Hold 2 s.
- Do NOT show (4, 2), −2, (5, 0), (3, 4) or 2√5 before their lines.

## Traps, summary
- **traps** (Figure G small, right): L1 red `\dfrac{6}{8}` ✗ next to green `\dfrac{8}{6}` ✓ "rise on top". L2 chip `m = 2`, red
  `-2` ✗, green `-\tfrac12` ✓, small `2 \times \left(-\tfrac12\right) = -1`. L3 red `\dfrac{9 - 1}{1 - 7} = -\dfrac{4}{3}` ✗, green
  `\dfrac{9 - 1}{7 - 1} = \dfrac{4}{3}` ✓ (the two "Q minus P" pieces highlighted the same colour). L4 a flat line and a vertical
  line crossing with a right-angle mark, tag "no slope" on the vertical one, red `m_1 \times m_2 = -1` struck through.
- **summary** (the screenshot frame): card with Figure G small (staircase, M) + the four formulas big:
  `m = \dfrac{y_2 - y_1}{x_2 - x_1}`, `d = \sqrt{\Delta x^2 + \Delta y^2}`, `M = \left(\tfrac{x_1 + x_2}{2}, \tfrac{y_1 + y_2}{2}\right)`,
  `m_1 \times m_2 = -1` (L1 the first three, L2 the fourth). Last line =
  `<SignOff start={at(scene, 2, 0.6)} text="Happy graphing!" />` (`at` is 0-based: line 3).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Why` / `m₁ × m₂ = −1?` (96 px, blue m's; check the 560 px column, 2 lines if
needed). Figure R big after the turn: ghost staircase, turned violet/amber staircase, ℓ1 solid, ℓ2 dashed, curved arrow,
right-angle mark; no numbers. Never an example answer (no √13, 20, 2√5).

## Meta
Already in `videos/2026-11-12-slope-distance-midpoint/meta.json`: replace `<chapters from tts.py>` with the chapter list.
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-slope-distance-midpoint <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number), 30–40 s
Suggested lines (keep the meaning; numbers only from the long video):
- **hook** (~3 s): "AMC ten formula! Why do perpendicular slopes multiply to negative one?" Frame 0 = Figure R (ℓ1 + staircase
  `run 3`/`rise 2`) centred big (≈ 110 px/unit), card `m_1 \times m_2 = -1` above (96 px) at y ≈ 385. No fade-in.
- **proof** (15–18 s): "Take a line with slope two thirds: run three, rise two." / "Give the staircase a quarter turn. That's a
  right angle." / "The run of three now points up, and the rise of two points left: negative two." / "New slope: three over
  negative two. Times two thirds? Negative one!" / "Flip it and change the sign, every time." Visuals = proof L2–L7 re-laid
  out big (the turn on line 2 with whoosh; labels swap on 3; the cancel row on 4; the card on 5).
- **use** (~8 s) = Example 1 (Figure E1): "Midpoint of negative three, eight and seven, negative two? Average: two, three." /
  "Two squared plus three squared is thirteen. Root thirteen from the origin!" Answer chip `√13` pops on "root thirteen" (riser
  31 frames before, chime at line end).
- **reveal** (~5 s): "Save this for the AMC 10! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`. The last frame returns to frame 0's figure (same place) for a clean loop.
Meta `short` block is already in meta.json (title "Why do perpendicular slopes multiply to −1? #Shorts").
