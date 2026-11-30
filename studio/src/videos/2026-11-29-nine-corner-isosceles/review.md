# Review: 2026-11-29-nine-corner-isosceles (independent, Opus)

**Verdict: FIXES, 2 MUST + 7 NICE.** The math is correct: I solved it blind and got 30 (9 × 4 = 36, then 3 equilateral × 2
extra = 6, so 30). The gaps method also gives 30: (1,1,7), (2,2,5), (4,4,1) × 9 + (3,3,3) × 3. The variant is right:
12 × 5 = 60, then 4 equilateral × 2 = 8, so 52. `verify.py` passes ("Main: 30 variant: 52"). Every trap story is true as spoken (27 = 36 − 9, 33 = 36 − 3,
39 = 36 + 3). Nothing leaks the answer. The 30 / ✓ B shows only on sol1-repeats L7, and 52 only on variant-answer L6. The
`36 − 6 =` and `60 − 8 =` rows have no result before the pause. The figure is a true regular 9-gon with no lengths, so the
off-scale rule doesn't apply.
Packaging is fine. The intro is 6.9 s, and the question card and chips are up at 6.9 s. The title is 57 chars and the hook comes first. The thumb hook "Two Equal Sides?"
shares no word with the title, reads at phone size and shows no answer. The description has "(Level 5 of 5)", and every chapter is
≥ 10 s (the shortest is 4:06 → 4:26, 20 s). `pinned_comment` is present. The duration is 5:22. No text in the code is < 48 px (I grepped every
`size`/`fontSize`; the smallest is 48 in `SText`, `Tag2` and "lands on itself"). Captions are ≤ 2 lines.

Frames checked: one still near the end of every line, the thumb, and mid-line frames 60, 240, 2130 (axis), 2951 (top rotation),
3600/3620/3650 (+3 hops), 5441 (1,1,7 spin), 5668 (3,3,3 spin), 8550/8630 (variant L4) and 8842 (variant L5).

## MUST

1. **sol1-apex L3–L6 and variant-answer L1–L2: the dashed mirror axis never renders.** `<Win>` renders a `<div>`, and here
   it is placed *inside* `<Svg>` (Composition.tsx line 421 and line 715). A div inside an `<svg>` is dropped, so the line from the top
   through the center is never drawn. The voice says "across the line from the top through the center" and "one of them sits
   straight across", but nothing appears (frame 2130 and the variant L2 still have no axis). Fix: replace both `Win`s with an SVG group:
   ```tsx
   // line 421
   {f >= wf(scene, 2, 'across the line') && f < rot && (
     <g opacity={ease(f, wf(scene, 2, 'across the line'), 10) * (1 - ease(f, rot - 8, 8))}>
       <line … />  {/* unchanged */}
     </g>
   )}
   // line 715: same pattern with from = w(1, 'straight'), to = L(2)
   ```
   Then re-render frame 2130 and variant-answer L2 (frame ≈ 8300) to confirm the green dashed vertical line shows.

2. **variant-answer: the local helper `w` drops the `nth` argument, which breaks L4 and L5.** Line 692 is
   `const w = (i, p, sk = 0, off = 0) => wf(scene, i, p, sk, off)`, but lines 698, 742 and 744 call it with 5 args (`…, 0, 0, 1`) to
   get the 2nd occurrence. The `1` is ignored, so:
   - `f4` = the *first* "four" (the start of L4, "Four steps"), which gives `eqT = [590, 537, 543, 549]` (scene-relative). The equilateral triangles 1-5-9,
     2-6-10 and 3-7-11 pop in at the first word, *before* 0-4-8, the one being described (frame 8550 shows three on screen).
   - The "+4" hop arcs and labels never render, because their `end = eqT[1] − 4` comes before their `start = eqT[0] + 12` (frame 8630 has no arcs).
   - The row "4 equilateral," appears at "Four steps", 3.9 s before "four of them".
   - In L5, "8 =" in `60 − 8 =` fades in with "60 −" at "sixty", ~0.9 s before "minus eight".

   Fix (one line): `const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);`.
   After it, `eqT ≈ [590, 654, 660, 666]`: 0-4-8 is drawn at "equilateral", its three "+4" hops run during "triangles",
   and the other three appear at "four of them". Re-render a still at about frame 8610 (hops: labels at (748, 285), (480, 750),
   (212, 285), clear of the "×12" label, which ends at L(3)) and one at about frame 8670.

## NICE

3. **variant-answer L4–L6: the 12-gon becomes a mesh of 4 overlapping equilateral triangles at full strength.** That is the
   "mesh of overlapping outlines" the skill warns about. Do what sol1-repeats does: from `L(4)` on, give the triangles with `j > 0`
   `op={0.18}` so only 0-4-8 stays bold (it carries the "counted 3 times" idea).
4. **sol2 L5–L6: the gap bands from L1 stay on the big figure while the triangle spins.** The green/purple arcs still mark the
   original 0-1-8 position after the triangle has moved, so the bands and the triangle disagree. Fix: give the three band `Arc`s
   `end={L(4)}` (line ~563).
5. **sol2 L6: the big "×3" counter reaches 3 at about 0.8 s before "after three steps".** `spin3[2]` (scene-relative 1059+109) is earlier than
   "three" (1059+133). Fix: `const spin3 = [e0, e0 + 20, wf(scene, 5, 'three'), wf(scene, 5, 'three') + 14];`.
6. **Shown == said gaps:** sol1-repeats L3 says "on our 9 corners" and sol2 L1 says "split the 9 edges", but no 9 is on screen in either.
   Fix: in sol2 L1 change the chip to `3 gaps · 9 edges` (Chip at (900, 190), same end), and in sol1-repeats L3 change the row to
   `3\ \text{equilateral triangles on 9 corners}` at size 56 (it ends before x ≈ 1700).
7. **Recap L2 card: "3!" wraps onto a line of its own** (the magenta card at line 783). Fix: shorten the text to
   `Fix shapes with more than one top: equilateral has 3!`, or set the card's `fontSize: 56`.
8. **sol2 L2, kid test:** "two sides are equal exactly when two gaps are equal" is true, but it comes with no reason. Add a
   small muted note under the row at (900, 360), size 48: `equal arcs ⟹ equal chords`. No narration change is needed.
9. **Overlap with same-batch `2026-11-29-ten-dot-sharp-triangles`.** Both count triangles on equally spaced circle points, both have a
   Solution 2 built on "walk around the circle, the three gaps add up to n", both have a 12-point variant, and both titles follow
   "…How Many … Triangles? | AMC 8 Counting". The questions differ (isosceles vs acute), so this is not a duplicate. Still:
   (a) publish them at least a week apart and not on the same channel day;
   (b) to make sol2 L1 sound different, change "Walk around the circle: the three corners split the nine edges into three gaps." to
   "Here's another way. Start at one corner and go around: the three corners cut the nine edges into three gaps."
   (re-voice that one line and re-run the voice check).

## Fixed
1. MUST axis never rendered: done (both `Win`s inside `<Svg>` replaced by SVG `<g>` with fades; axis now visible on sol1-apex L3-L6 and variant-answer L2).
2. MUST variant-answer `w` dropped `nth`: done (`nth` passed through); +4 hops now draw during "triangles", the other 3 triangles appear at "four of them", "4 equilateral," and "8 =" are keyed to their words (checked on stills at frames 8622-8700).
3. variant 12-gon mesh: done (triangles with j > 0 go to op 0.18 from L(4)).
4. sol2 gap bands: done (`end={L(4)}`).
5. sol2 "x3" counter: done (spin3 keyed to the word "three" via words.json).
6. Shown == said 9s: done (chip "3 gaps · 9 edges"; row "3 equilateral triangles on 9 corners" at size 52 so it fits).
7. Recap "3!" wrap: done (shortened to "equilateral has 3!").
8. sol2 L2 kid-test note: done ("equal arcs => equal chords", size 48 at y=384; the next row moved to y=480).
9. Overlap: (b) done, sol2 L1 re-voiced ("Start at one corner and go around: ..."), voice check and name check pass, words.json regenerated, `walk` cue changed to `go around`, chapter 5:03 copied to meta.json. (a) publish at least a week apart from ten-dot-sharp-triangles: left for the publisher.
Duration 5:22 (322.2 s).
