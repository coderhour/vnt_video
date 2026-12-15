# Review: 2026-12-15-random-bug-far-corner (Opus, fresh)

**Verdict: FIXES 5 MUST + 3 NICE.** The math is correct: I re-solved it blind and `verify.py` prints ALL OK. E1 = 7, E2 = 9, E3 = 10.
Layer method: T = 2, S = 7, 1 + 2 + 7 = 10. The 12 trap model gives 12. The octahedron variant gives W = 5, so 6.
Every trap story is true as spoken. Nothing leaks before a pause, and nothing shows before it is spoken. Intro 6.4 s, question card + chips at ~7.3 s,
total 5:33, every chapter ≥ 10 s, meta.json is valid, title 54 chars, and the thumb ("Lost on a Cube?") shares no key word with the title.

Builder questions:
- (a) Intro stopwatch icon: OK to keep. The clash with squares-over-101 was the *spoken* "stopwatch is running", and that line is gone. The icon has no digits
  and illustrates "minutes" (it fits the new hook in fix 5 even better). No change.
- (b) Unspoken rows `E_1 = 3 + 4 = 7` and `3S = 3 + 2(2 + S)`: keep both. They are exactly the in-between rows SKILL §6 asks for, and they match what
  the voice does ("take two E one from both sides", "multiply by three").
- (c) sol2 `T = 2` with no in-between row: fix 4.

## Fixes

1. **MUST: sol1-eq, the fraction rows overlap.** Row `E_2 = 1 + 2/3 E_1 + 1/3 E_3` (y=605) has a \dfrac about 135 px tall. Its denominator "3"s
   land on the numerator "2" of row `E_1 = …` (y=715), so the end still of L4 reads as a stacked "3 over 2".
   Fix (Composition.tsx ~l.598–600): `E_3` row y 525 → **480**, `E_2` row y 605 → **555**, `E_1` row y 715 stays. The glyphs then span
   495–540 / 570–695 / 730–855. That stays clear of the ladder's lower labels (bottom ≈ 465) and above 860.

2. **MUST: sol1-solve, same overlap, plus cramped rows.** Row y=205 (`E_2 = …` with two \dfracs) collides with row y=335 (`E_1 = 1 + 2/3 E_2`).
   The "3" sits on the "2" in every still of L1–L3. Row y=450 `E_2 = E_1 + 2` also touches the numerator of row y=530.
   New y values (left column, x=60): 140 (keep) · **205** (keep) · **365** (was 335) · **515** (was 450) · **590** (was 530) · `yC` start **745** (was 650:
   `const yC = 745 + (140 - 745) * ease(...)`). Also move the second fly target from `[400, 334]` to `[400, 364]`.
   Re-check with `--frames` at the end of L1, L2 and L3 of sol1-solve.

3. **MUST: sol1-solve L1, skipped algebra (kid jump).** The voice goes from "swap one plus E two in for E three" straight to "shrinks to E two equals
   E one plus two". That hides two steps: the substituted equation and clearing the fractions. SKILL §6: never skip a step the voice skips
   over. Fix, with no new narration:
   - when the `1 + E_2` fly lands (`wf(scene,0,'in for') + 30`), cross-fade row y=205 into
     `E_2 = 1 + \dfrac{2}{3}E_1 + \dfrac{1}{3}(1 + E_2)`. The `(1 + E_2)` is in the orange `oc()` color, and it replaces `E_3`.
   - at "the middle equation" (`s1[10]`, frame ~106 of the line), show `3E_2 = 4 + 2E_1 + E_2` at y=515, x=60.
   - keep `E_2 = E_1 + 2` on its existing word timing, but put it on the same row: `x = 640`, y=515, prefixed with `\Rightarrow\;`.
     It ends before x ≈ 1060, and column 3 has no dot at y 515 while this row is up.

4. **MUST: sol2 L4, `T = 2` has no in-between row**, while S gets `3S = 3 + 2(2 + S)`. Make them consistent.
   - add `<EqSplit x={60} y={670} end={l7} parts={[[T`3T = 4 + T`, t4[12]]]} />` (t4[12] = "that", frame ~200, before "two" at 232).
   - move the `T = 2` row from y=670 to **y=770**, level with `S = 7`.

5. **MUST: intro hook is too close to two same-batch hooks.** "Ezekiel's bug wanders a cube at random. When does it reach the far corner?"
   has the same skeleton as tesseract-bug-chase ("Leon set two bugs loose on a four-dimensional cube. When do they finally meet?") and
   frog-hops-to-top ("Ingrid's frog hops a cube until it lands on top."): name's creature + verb + "a cube", then "When do…".
   tesseract's recap also uses "wander at random".
   New line (12 words, no size claim, no method, no neighbour choice):
   **"Ezekiel's bug picks edges blindly. How many minutes to the opposite corner?"**
   Re-voice intro L1 (name_check is not involved), keep the intro ≤ 8 s, and update the hooks.txt row.

6. **NICE: sol1-layers L1 copies ant-on-cube** almost word for word ("Welcome back! Let's sort the corners by how many edges they are from A.").
   Reword: **"Welcome back! For each of the eight corners, count the edges to G."** (on screen: the "8 corners" badge, unchanged).

7. **NICE: variant-answer L4, "multiply by four: four W equals five plus three W" skips the expansion.**
   Change the y=715 row to `4W = 4 + 2W + (1 + W)` (at `a4[2]`) followed by `{}= 5 + 3W` (at `a4[6]`, "five"), x=60. That ends ≈ x 900.
   Move `W = 5` to (60, 800), the "+ first minute" chip to (340, 800) and `1 + 5 = 6` to (1380, 790). Glyph bottoms stay ≤ 860.

8. **NICE: KaTeX spacing in split rows.** Parts like `E_3 =` | `1 +` | `E_2` (sol1-eq row 1), `T =` | `1` and `S =` | `1` render as "E₃ =1+E₂".
   A trailing "=" in its own span loses its right spacing. Write the first part as `E_3 ={}` (same for `T ={}`, `S ={}`, `E_2 ={}`, `E_1 ={}`,
   `3E_1 ={}`).

## Fixed
1. done: sol1-eq rows y 480 / 555 / 715.
2. done: sol1-solve rows 140 / 215 (205 nudged +10 for clearance) / 365 / 515 / 590, yC start 745, fly targets moved.
3. done: substituted equation cross-fade, `3E_2 = 4 + 2E_1 + E_2`, and `\Rightarrow E_2 = E_1 + 2` on the same row (x=730, \quad spacing).
4. done: sol2 `3T = 4 + T` row (y=700, moved down from the spec's 670 because the 1/3 fraction collided), `T = 2` at y=770; 3S row 695.
5. done: intro re-voiced ("Ezekiel's bug picks edges blindly. How many minutes to the opposite corner?"), 7.0 s; hooks.txt row appended.
6. done: sol1-layers L1 reworded ("For each of the eight corners, count the edges to G.").
7. done: variant-answer expansion row, W=5 / chip / 1+5=6 moved to y 800 / 790.
8. done: `={}` spacing on split rows.
Total 333.9 s; meta chapters re-timed.
