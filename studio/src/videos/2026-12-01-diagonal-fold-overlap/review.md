# Review: 2026-12-01-diagonal-fold-overlap

Verdict: **FIXES 1 MUST + 7 NICE**. The math is correct.

## Checked and OK
- **Math:** I re-solved it blind. The fold gives ∠CAE = ∠CAB = ∠ACE (alternate angles), so EA = EC. Then t² + 144 = (16 − t)² gives t = 7/2 and EC = 25/2, so the area is ½·25/2·12 = 75. This matches bank index 2.
  - Solution 2 is right: AC = 20, MC = 10, and △CME ~ △CDA gives ME = ¾·10 = 15/2, so ½·20·15/2 = 75.
  - The third way (96 − 21 = 75) is right.
  - The variant is right: t = 3, EC = 5, area 10.
  - `verify.py` passes. Every trap story is true as spoken (96 = △ACD; 84 means a corner of 12, so DE = 2; 72 means EC = 12, but EC is the hypotenuse of △CB′E; 48 means E at the middle).
- **Leaks:** the result slots stay empty until the answer is spoken (end-of-line frames checked: 112, MC = 10, = 72).
  - The 75 chip, ✓ and 75 appear only on sol1-area L3, and the variant's 3, 5 and 10 only after try2.
  - Off-scale: verify.py §6 says the drawn figure measures about 63, so the nearest choice is 72, not 75. The figure carries a "not to scale" note.
- **Packaging:**
  - Intro is 7.5 s, and the full question card and chips are up at 7.5 s. Duration is 6:34.
  - Chapters 0:00, 1:12, 3:06, 4:08, 5:07, 5:31 and 6:11 match the timeline, and each is at least 10 s long.
  - Title is 54 characters, puts the hook first, ends "| AMC 8 Geometry" and has no answer. The thumb hook "Two Layers Thick?" shares no key word with the title and has no answer.
  - Description has "(Level 5 of 5)" and passes the query test. `pinned_comment` is present.
  - No caption is over 2 lines, and nothing sits below y ≈ 860.

## Fixes

1. **MUST: sol1-angles (whole scene), `Angles` in Composition.tsx.** The figure is drawn without the "before" triangle, so side AB is not there (only the labels A, B and 16 float). On L1 ("The fold copies angle C A B onto angle C A E") the arc for ∠CAB hangs off an invisible side. The kid can't see which angle is being copied, and that is the key step of Solution 1. The brief asked for the arc "on the ghost B side".
   - Fix: pass `ghost` to the `<Fig g={G} … />` in `Angles`, so the dashed A–B–C outline from the question scene shows again. The amber AB highlight on L2 then lies on a visible side.
2. **NICE: same figure issue in sol1-pyth, sol1-area and sol2.** The labels "16" and "12" float beside empty space, because AB and BC are not drawn.
   - Fix: add `ghost` to those `<Fig>`s too. If the dashed lines clash with the height line in sol1-area, use the ghost at lower opacity (e.g. 0.5).
3. **NICE: traps L4 (84), kid jump.** "That needs D E to be two" has no "where from": the corner is ½·DE·12 = 6·DE.
   - Fix: reword L4 into two lines (TTS re-run, then recopy the chapter times):
     - "Eighty-four would leave a one-layer corner of only twelve."
     - "One over two, times D E, times twelve, is twelve only if D E is two. But D E is seven over two."
   - Show the row `\dfrac12 \times DE \times 12 = 12` on the second line's "one", above the struck `DE = 2` row.
4. **NICE: traps L4, strike line.** The red strike through `DE = 2` runs exactly along the "=" sign, so the struck row reads "DE − 2".
   - Fix: raise the strike to the vertical middle of the letters (about 8–10 px higher at full scale). Or draw it diagonally across the row, so the "=" stays readable under it.
5. **NICE: sol2 L2 and L5, two small jumps.**
   - (a) L2 says EM meets AC at a right angle but doesn't say why. Reword (TTS): "Since E A equals E C, the line from E to M meets A C at a right angle. So E M is the height on base A C."
   - (b) On L5 the kid isn't shown which sides match. With no narration change, add a first row `\dfrac{ME}{MC} = \dfrac{DA}{DC}` at L5 start (no new numbers). Then move the current `DA/DC = 12/16 = 3/4` and `ME = …` rows down one slot.
6. **NICE: traps L5–L6, mini figure.**
   - The purple "12" on B′C sits on the edge line and touches the right-angle mark at B′. Move it about 22 px outward along the normal of B′C (up and right).
   - The red "12?" overlaps the EC line. Move it about 20 px below EC.
7. **NICE: variant-answer L4–L5.** The green "5" label sits on top of the EC tick mark and the thick green base line. Move it about 24 px above EC, or slide it along EC away from the tick.
8. **NICE: packaging, publishing note (no code change).** Same-batch near-twin `2026-12-01-corners-meet-crease` is also a 16×12 sheet, and its title also says "16×12". Its sol2 solves the same equation, (16 − x)² + 144 = x² → 25/2.
   - Don't publish the two next to each other (keep them at least a few days apart).
   - The hook pattern "<Name> folds …" is also used by `corners-meet-crease` ("Lionel folds his paper…") and `z-fold-strip` ("Malik folds a strip… three-layer part?"), which also asks about layers. An optional distinct hook that doesn't leak: "One diagonal fold, and part of the paper doubles up. How much of it?" (update the hooks.txt row and the narration intro). The thumb "16" label also sits on the dashed AB line; move it about 20 px lower.

## Fixed
1. done: ghost outline added to sol1-angles.
2. done: ghost added to sol1-pyth, sol1-area, sol2.
3. done: traps L4 split into two lines (84 corner / D E over two), row 1/2 x DE x 12 = 12 shown on "one"; chapters recopied (4:09, 5:15, 5:39, 6:19).
4. done: strike raised ~10 px, rows moved apart so it no longer sits on the "=".
5. done: sol2 L2 reworded; ME/MC = DA/DC row added at L5 start, other rows moved down.
6. done: mini-figure "12" moved up-right, "12?" moved ~20 px below EC.
7. done: variant "5" moved ~56 px above EC.
8. skipped: publishing note and optional hook rewrite (no code change asked).
