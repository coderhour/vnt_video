# Review: 2026-12-01-rhombus-diagonal-sum

Verdict: **FIXES 1 MUST + 6 NICE**. The maths is correct.

## Checks that passed
- **Math**: re-solved blind. With half-diagonals a and b: a + b = 31 and a² + b² = 625, so 2ab = 961 − 625 = 336 = area (4 · ab/2).
  The only whole-number triples with hypotenuse 25 are (15, 20, 25) and (7, 24, 25), so "There are two" is true.
  Variant: 23² − 17² = 529 − 289 = 240, and 8 + 15 = 23 with 16 · 30 / 2 = 240. `verify.py` passes (off-scale checks included).
  Every trap story is true as spoken: 672 = 14·48 unhalved, 168 = two triangles, 625 = side², 961 = 31² with x² + y² still in it.
  The recap rule "square half the diagonal total, take away side²" is exactly true.
- **No answer leak**: the pre-pause figures keep ratio 0.158–0.164 (intro, question, asked, try1, thumb). There is no right-angle
  mark, no half ticks and no 31 before the pause. 336 first appears at sol1-area L4. The variant figure is 0.2 with no choices,
  and 240 first appears at variant-answer L3. The chimes sit at the line end.
- **Packaging**: intro is 241 frames (8.03 s; fine). The question card and all five choice chips show at frame 241 (8.0 s). The
  title is 51 chars, puts the hook first, ends "| AMC 8 Geometry" and contains no answer. The thumb hook "How Much Space?" shares
  no word with the title, reads at phone size and shows no answer. The description has the question, the link, the search line
  with "(Level 5 of 5)", and chapters that match timeline.json (0:57, 2:26, 3:21, 4:14, 4:33, 5:03; each ≥ 10 s). The
  pinned_comment is present. The duration is 5:24. The hook wording is distinct in hooks.txt.
- Captions are all ≤ 2 lines, and every caption number is on screen.

## Fixes
1. **MUST** — `variant` and `try2`: the "side 17" chip sits on the rhombus's top vertex and hides the "?" of the vertical
   diagonal. The chip spans y 240 to ~323, the top vertex is at y 320 and the "?" baseline at y 300.
   - `Variant`: move the chip `<Chip x={960} y={240} …>side 17</Chip>` → `y={165}`, and move the figure down 30:
     `<Rh cx={960} cy={430} …/>`, the `? + ? = 46` EqSplit `y={590}`, and the "Area = ?" chip `y={720}` (bottom ≈ 835 < 860).
   - `Pause2`: change the "side 17" chip `y={250}` → `y={180}` (centered at x 600, so it clears the "Your turn!" chip, which
     ends at x ≈ 390).
2. **NICE** — `traps` L1: the row `14 × 48 = 672` shows "48" at "fourteen" (frame 130), 0.6 s before "forty-eight" (148). Split the parts:
   `[[T\`14 \\times\`, wd(scene,0,'fourteen')], [T\`48 =\`, wd(scene,0,'forty-eight')], [T\`672\`, wd(scene,0,'forty-eight',0,4)]]`.
3. **NICE** — `sol1-area` L2–L4: the four "84" pills overlap the rhombus's side tick marks (top-right and bottom-right most
   visibly). Pass `sideTicks={false}` to that scene's `<Rh>`: the equal sides are already established, and the diagonal half-ticks stay.
4. **NICE** — `sol2` L1 on: the "x" pill sits exactly on the double half-tick of the vertical diagonal, and the "y" pill on the
   single half-tick of the horizontal one, so both ticks are hidden. Move them: x → `x={cx - 40}` (left of the vertical
   half-diagonal, clear of the right-angle mark), y → `y={cy + 40}` (just under the horizontal half-diagonal).
5. **NICE** — `variant-answer` L5: the `\dfrac{16 × 30}{2} = 240 ✓` row at `y={720}` has its denominator ending at y ≈ 870, past the
   860 stage line. Use `y={690}`. Nothing is beside it at x 900, because the "Area = 240" chip ends at x ≈ 640.
6. **NICE** — `sol1-cut` L3: the amber outline of the highlighted top-right triangle (`hot`) is barely visible against the
   coloured quadrants. Raise its weight (`strokeWidth={12}`) or dim the other three quadrants to `a = 0.18` from `hotAt`, so
   "this triangle" is clear before it's pulled out at right.
7. **NICE** — `sol1-cut` L3 wording (needs one TTS line): "Each triangle's legs are half of each diagonal." is a little
   fuzzy for a kid. Suggest: "Each leg is half of one diagonal. Half of sixty-two is thirty-one, so the legs add to
   thirty-one." (~90-char caption, 2 lines; no answer content; same numbers on screen.) Re-copy chapter times if it shifts.

## Fixed
1. MUST variant/try2 "side 17" chip moved up, figure/EqSplit/Area chip shifted: done.
2. traps L1 row split so 48 and 672 follow their words: done.
3. sol1-area Rh sideTicks={false}: done.
4. sol2 x/y pills moved off the half-ticks: done.
5. variant-answer L5 row y=690: done.
6. sol1-cut hot outline strokeWidth 12 (new hotW prop): done.
7. sol1-cut L3 reworded ("Each leg is half of one diagonal..."), cues re-keyed to 'leg'/'legs'; tts check, words.json rerun; chapters unchanged: done.
