# Review: 2026-12-21-square-on-tangent

Verdict: **FIXES 2 MUST + 5 NICE**. Math is correct.

Math, re-solved blind: half side h, the corner is (h, 2h − 5) from O, so h² + (2h − 5)² = 25, which gives 5h² = 20h, h = 4, side 8, area 64.
verify.py passes. Variant: x² + (4x − 17)² = 289, so 17x² = 136x, x = 8, rectangle 16 × 32 = 512, and 8-15-17 checks.
Every trap holds as spoken: 25 (5 × 5 square, corners at distance √6.25 < 5, inside), 100 (legs 5, 5, 50 > 25, outside),
50 (inscribed square, diagonal 10), 80 (h² + (2h)² = 100 from T, which gives s² = 80; TP is a chord of length √80 < 10).

Packaging is fine. Intro 4.7 s. Question card and choices on screen at 7.2 s. Duration 5:26. Chapters 0:00 / 0:52 / 2:23 / 3:05 / 3:59 / 4:22 / 5:08, all
≥ 10 s and matching timeline.json. Title 58 chars. Description has "(Level 5 of 5)". pinned_comment is present. The hook does not leak, and the name Tessa is unique in hooks.txt.
Results on screen ≥ 2 s: the 64 badge shows for 3.3 s and the 512 badge for 3.2 s. The only failure is item 1.

## Off-scale (judged, no fix)
The pre-pause figure is to scale. The radius is drawn 250 px with the label 5, and the square side is 400 px, which measures 8 and gives 64. Even by eye, the side is about
1.6 radii. Side lengths for the other choices: 50 → 1.41 r, 64 → 1.6 r, 80 → 1.79 r, 100 → 2 r. So a careful eyeball lands nearest 64.
This can't be avoided. Base on the tangent plus top corners on the circle fixes side/r = 8/5. Any distortion would break the prompt and
mislead more than it hides. The 112° radius is a good choice: it doesn't point at a corner or at T. The variant has the same issue (width ≈ 0.94 r) and
the same verdict. **Accept, as with the three-arcs-leaves precedent.** Nothing on screen invites measuring (no ticks, no grid), and nothing more is needed.

## Fixes

1. **MUST: sol1-test L6 → L7, "area = 8 × 8" is on screen for only 0.8 s.**
   `× 8` appears at the 2nd "eight" (scene frame 1271). The whole table sits inside `<Win from={-99} to={end5}>` (end5 = Ls(6) = 1295),
   so the spoken product disappears 24 frames later, when the 64 badge comes in.
   Fix: move the area row `<Eq x={940} y={ROW.area} … />` out of that `<Win>`, so it stays visible through L7 and the scene hold.
   The badge at (1400, 400) does not reach y = 690. The rest of the table can still close at end5.

2. **MUST: traps L6 (B card), stray red dots.** The `Dt`s at (±4, −5) sit on the line under the inscribed square, but nothing
   connects them to any drawn square. A kid sees two loose red dots ("on the line, not on the circle" of what?).
   Fix: at `w(scene, 5, 'bottom')`, also draw the real square in the B mini figure:
   `<Rc g={gB} x0={-4} y0={-5} x1={4} y1={3} start={w(scene, 5, 'bottom')} stroke={VIO} fill={VIO} fillOp={0.08} dash="8 7" />`
   (draw it before the dots). The dots then read as that square's bottom corners on the line.

3. **NICE: traps L7–L9 (D card), the mini figure has no square.** The labels "½ side" and "side" and the dashed legs refer to a square that
   is never drawn. Fix: add the same dashed violet outline `<Rc g={gD} x0={-4} y0={-5} x1={4} y1={3} … dash="8 7" />` at
   `w(scene, 6, 'touch')`, so the red T→corner line visibly ends at the square's top-right corner.

4. **NICE: Thumb hook "One Clue Only" is too close to another video.** Lydia's hook in hooks.txt reads "Lydia's whiteboard has one clue…" and her thumb is
   "Lydia's Clue". Fix: use the brief's option 4, **"One Number Given"**. It shares no word with the title and still gives no answer.

5. **NICE: sol1-center L3 has a small "why".** "A line from the center, at a right angle to a chord" never says why the upright line is
   at a right angle to the top side. The parallel marks from the brief aren't drawn either.
   Fix (re-voice L3): "The top side is a chord, parallel to the line. A line from the center, at a right angle to a chord, cuts it in half."
   Alternatively, keep the line and draw the brief's parallel marks on the top side and the tangent line at `w(scene, 2, 'chord')`.

6. **NICE: variant-answer L1, the triangle shading shows up before its hypotenuse.** At the end of L1 a pale green wedge shows
   with no slanted side, because the 17 radius is drawn in L2. Fix: start the triangle's shade at the same frame as the O→corner radius in L2
   (`w(scene, 1, 'seventeen')` or wherever that Seg starts).

7. **NICE: sol1-test, the header row crowds the target pill.** The tops of "half side / side / upright leg" (y = ROW.hdr + 30 = 252,
   48 px) touch the bottom border of the "legs² added = 25" pill (y = 146, 52 px). Fix: move the pill to `y={126}`. Don't shrink the text.

## Fixed
1. done: area row moved out of the end5 Win (visible through L7).
2. done: dashed violet real square drawn in B card at 'bottom'.
3. done: same dashed square in D card at 'touch'.
4. done: Thumb hook is now "One Number / Given" (hooks.txt corrected row appended).
5. done: no re-voice; amber parallel chevrons drawn on the top side and the tangent at 'chord' (sol1-center).
6. done: triangle shade now starts with the O->corner radius (w(scene,1,'plus')).
7. done: pill moved to y=126.
