# Review: 2026-12-01-cube-neighbor-colors

Verdict: **3 MUST + 6 NICE**. Math is correct.

Math, re-solved blind: the face graph is the octahedron, P(k) = k(k-1)(k-2)(k³-9k²+29k-32). P(4) = 24·4 = 96 (B) and
P(5) = 60·13 = 780 (variant). verify.py prints `OK: 96 (choice B); traps 72, 144, 192, 216; variant 5 colors = 780`.
Each spoken step checks out: pairs never share a color; 6 and 5 colors are over budget; case 1 = 24; case 2 = 3·24 = 72;
in the corner method each far face gets its opposite or the spare, at most one spare, 4 ways. The trap stories hold as
spoken: 72 = case 2 only (matches the bank's choice_note); 192 = 24·2³ ("what you'd get if"); 144 = 72 + 72, and the
extra 72 are case-1 cubes counted again; 216 > 192. The variant's 60 + 360 + 360 = 780 is right.
There are no answer leaks: 96 first appears at sol1-total L2, 780 at variant-answer L6, and the pre-pause scenes show
only the cube, swatches and rule. There are no lengths, so there is no off-scale risk.
Packaging is OK: the card and choices are up at 6.5 s, the intro is about 5.8 s, and the video runs 5:45. Every chapter
is at least 10 s (the shortest, "Your turn", is 19.6 s). The title has 57 characters, ends "| AMC 8 Counting" and has no
answer. The description has "(Level 5 of 5)" and the pinned_comment is present. The thumb reads at phone size, has no
answer, and shares no word with the title.

## Fixes

1. **MUST: batch rename Arjun → Tamsin.**
   - Where: `narration.json` intro line, `videos/<slug>/script.md` line 5, and the hooks.txt row for this slug
     (the bank prompt has no name, so rename rather than drop).
   - Fix: change the line to "Tamsin paints a cube, and no two touching faces match. How many ways?", then re-voice the
     intro line only and re-run the timeline.
   - Also fix: the brief.md mentions on lines 14 and 148 (doc only).

2. **MUST: sol1-cases L5, the "last one" label marks the wrong face.**
   - Where: `Composition.tsx` line 502, `<Label x={975} y={372} center …>last one</Label>`.
   - What's wrong: x = 975 is the centre of the **back** face (yellow, x 910–1040). The right face, which takes the last
     color (orange), is at x 780–910. A kid reads "last one" as the back face.
   - Fix: put the label under the right face, clear of the bottom face (x 650–780): `<Label x={790} y={580} …>last one</Label>`
     (left-aligned, so it spans about 790–980).
   - Also fix: move "2 left" under the left face to match: `<Label x={585} y={580} center …>2 left</Label>`.
   - The "left and right split" label (y 745) ends at L5, so it doesn't clash.

3. **MUST: sol2 L3–L7, the far-corner dot looks like a spot on the front face.**
   - Where: `Composition.tsx` lines 558–559, `<circle cx={far[0]} … fill={AMB}>`.
   - What's wrong: H = (810,610) projects inside the opaque yellow front face. On "Now the far corner" the dot looks like
     a point on the front face, with no hidden edges to show it's behind. It is also orange, the same as the "spare" P4
     color used in L4.
   - Fix:
     - From `farOn` to `L8 - 7`, draw H's three hidden edges dashed *over* the painted faces: `far → cpt(660,720)`,
       `far → cpt(1110,610)`, `far → cpt(810,310)`, with stroke INK, width 5, `strokeDasharray="12 8"`, opacity 0.85.
     - Over the same window, fade the front face fill to about 0.55 so the dashed corner reads as behind it.
     - Make the dot `fill={VIO}` (not AMB).

4. **NICE: asked L1, "different!" is drawn in error red.**
   - Where: line 355, `color={RED}`.
   - What's wrong: red means a trap, and nothing is wrong here.
   - Fix: change it to `color={VIO}`.

5. **NICE: the thumb hook "No Neighbors Match!" nearly repeats round-table-hats' title** ("Round Table Hats: No Two
   Neighbors Match") from this same batch.
   - Fix: change it to **"Touching Faces Differ!"**. It shares no key word with the title and leaks no answer.
   - Update brief/hooks.txt to match.

6. **NICE: sol2 L4, the option tags are inconsistent.**
   - What's wrong: the bottom row is tagged "spare", the back row "4th color" (muted), and the left row has nothing.
   - Fix: tag all three orange dots the same way. Make line 590 `<Label x={1530} y={570} … color={AMBR}>spare</Label>` and
     add `<Label x={1530} y={670} start={wf(scene, 3, 'spare')} size={52} color={AMBR}>spare</Label>`.

7. **NICE: traps L2, the `24 ×2 ×2 ×2 = 192` row has broken spacing.**
   - Where: line 651.
   - What's wrong: each `T\`\times 2\`` fragment is its own KaTeX piece, so × loses its left space ("24 ×2 ×2").
   - Fix: use `T\`{}\times 2\`` (and `T\`{}\times 2 =\``) for the pieces.

8. **NICE: variant-answer L3/L4, the factors have no "where from" on screen.**
   - Fix: add a muted 48 px note to the right of each row, in the card's empty space (x ≈ 1500 in the full frame):
     - L3: "pairs: 5, 4 · split faces: 3, 2", start at `wf(scene, 2, 'times')`.
     - L4: "matched pair: 5 · other four faces: 4, 3, 2, 1", start at `wf(scene, 3, 'times')`.
   - Every number in them is already spoken in that line.

9. **NICE: sol2 L3, the "opposite" label floats away from its dashed link.**
   - What's wrong: the label sits at (815,560), while the curve ends at the top-right corner of the top face.
   - Fix: end the curve at the top face centre (`cTop[0], cTop[1]`) and move the label beside the curve's midpoint,
     about `x={770} y={640}`.

## Fixed
1. done: Arjun -> Tamsin (narration intro re-voiced, script.md, brief.md, hooks.txt); tts check and name_check pass.
2. done: "last one" now under the right face, "2 left" under the left face (y 580).
3. done: far corner dot is VIO, hidden dashed edges drawn over a faded (0.45 white) front face during the far-corner window.
4. done: "different!" is VIO.
5. done: thumb hook now "Touching Faces Differ!" (Thumb, brief, hooks.txt).
6. done: all three orange options tagged "spare" (AMBR).
7. done: `{}\times 2` pieces, spacing fixed.
8. done: variant-answer notes added (48 px muted), placed on each band's header line (x 620, right of the title) because the card's right side has no room.
9. done: opposite curve ends at top-face centre, label moved to (770, 640).
words.py re-run; all 12 sheets and the thumb re-checked.
