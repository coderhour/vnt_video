# Review: 2026-11-29-longest-grid-outline (5:12, app-first)

Verdict: **FIXES: 1 MUST + 7 NICE.** One proof line is false as spoken (sol2 L4). The answer is not affected. The answer is right: I re-solved it blind and got 24 (D), and verify.py passes
(it brute-forces every piece: 24 is the most without holes and 26 the most with them; the 4×5 variant gives 30). The trap
numbers 16 / 22 / 20 / 26 and the variant comb (14 squares, 4 + 13 × 2 = 30, a 15/15 dot split, all 30 dots used) check
out. No answer leaks: the counter stays "?" through sol1-comb L7, the 24 chip only gets an amber ring at L8 and a ✓ at
sol2 L8, and nothing about 30 shows before variant-answer L4. The packaging passes: card + chips are up at 6.7 s, the
intro is 6.7 s, the title is 58 chars, the thumb hook "Longest Outline?" shares no word with the title, every chapter
is at least 10 s, "(Level 5 of 5)" and pinned_comment are there, and the hook is unlike the ones in hooks.txt.
The builder's last two edits look fine in fresh stills: the sol2 L4 sketch label "corner touch → hole" sits clear of the
"25 dots" row and the chips, and the variant L1 → L2 layout keeps the grid in place with no overlap with the
"One piece, no holes" card.

## Fixes

1. **MUST: sol2 L3–L4, the proof that the fence never visits a dot twice is false as spoken.**
   L4 says "Two squares meeting only at a corner would make the piece wrap around and box in a hole." That is untrue. In
   the L of 3 squares that the asked scene shades ((0,0), (1,0), (1,1)), squares (0,0) and (1,1) meet only at a corner,
   and there is no hole. The comb itself has the same thing: (0,1) and (1,0) meet only at a corner. A kid who looks at
   the screen can see the rule fail. The true condition is a *criss-cross* dot: two shaded squares sit corner to corner
   AND the other two squares at that dot are empty. Only that makes the fence pass the dot twice. Since the piece is one
   piece, the two shaded squares are also joined some other way, and that loop boxes in one of the two empty squares,
   which is a hole. L3's "That needs a corner touch." is also ambiguous: "that" seems to refer to "never visits a dot
   twice". Fix: replace L3 + L4 with three lines (adds about 5 s, giving about 5:17):
   - L3: "The fence visits a dot twice only at a criss-cross: shaded, empty, shaded, empty around it."
     Visual: the side sketch (trap-26 piece) appears here. Circle the dot (x = 3, y = 2) in red, give its two shaded
     cells a green outline and its two empty cells a small red ✗. Add a label under the sketch: "criss-cross dot".
   - L4: "One piece means those two shaded squares connect some other way. That loop boxes in a hole!"
     Visual: hatch the hole cells (1,1), (1,2), (2,1) in red now (not on L3), and swap the label to the existing
     "corner touch → hole".
   - L5 (new): "So with one piece and no holes, the fence never visits a dot twice."
     Visual: the "each dot at most once" pill (move it here from L3).
   No captions override is needed (no digits). Line indices after this point in `sol2` shift by +1 in Composition.tsx:
   `at(scene, n)` / `wf(scene, n, …)` for the colouring, the walker, the "12 + 12" rows, "unused" and "When to use it".
   Follow-on work after this edit: new TTS for the changed lines (run the voice check), regenerate `timeline.json` /
   `words.json`, re-still sol2, and update the chapter times in the meta.json description (traps, variant,
   variant-answer and recap each move about 5 s later; all chapters stay ≥ 10 s). The captions are 89 / 91 / 66
   chars, so each should fit in 2 lines; check L3 in a still.

2. **NICE: sol2, the jump from dots to steps.** L7 goes from "at most twelve green" to "twenty-four steps" without saying
   that a closed loop that visits each dot once takes one step per dot. Optional reword of L6:
   "Each step of the fence switches color, one step per dot. To close the loop, it needs as many green as purple."
   (101 chars, so check it stays at 2 caption lines; if not, drop "of the fence").

3. **NICE: sol2 L1, the fence being one loop.** The "To close the loop" step in L6 assumes one loop. With a hole, the
   outline is two loops, which is exactly how 26 escapes the cap. Optional L1: "Picture the outline as a fence: one
   closed loop along the grid lines, from dot to dot."

4. **NICE: recap L2 rule is only true without holes.** "The fence gets at most two steps for each dot of the rarer color"
   fails for the holey piece (26 > 24), which the traps scene just showed. Reword: "No holes? Then color the dots: the
   fence gets at most two steps per dot of the rarer color." Change the card row to "no holes → at most 2 fence steps
   per dot of the rarer color".

5. **NICE: sol1-cost L2–L3, the "4 sides" label stays over the domino.** "4 sides" (Label at x 780, y 290) is still on
   screen while two squares are shown, and the domino's outline is 6. End that Label at `sq2` (the second square's
   entrance) instead of `L4`.

6. **NICE: question L1 entrance (frames ~205–220).** For about half a second, the shrinking intro grid and its dashed
   amber outline slide under the question card as the card fades in (frame 212: the grid sits behind the card text and
   the A chip). Start the card's fadeUp about 10 frames later, or finish the grid move first.

7. **NICE: traps L2 caption "4 plus nine 2s"** reads oddly. Override to "10 squares: 4 plus 9 twos." or keep the words and
   show "4 + 9 × 2" (already on the card). Also variant-answer L5: the row reads `2 × 15`. Add `= 30` to match the
   spoken "is thirty" (the badge already shows 30, so this is polish).

8. **NICE: sol1-comb L9, the "3" badge is never spoken.** The ghost at (1,1) shows 3, but the voice says only "at least
   two". Either change that badge to "2+" or reword: "Every empty spot touches two or even three shaded squares. No gain."

## Checked and OK
- Every new number on screen matches the narration (sol1-cost 4/2/16/64/48, sol1-comb +4 − 2 = +2, 11 / first 4 / 10 × 2,
  4 + 20 = ?, 12th / badges 3, 2, 2, 2, 2; sol2 4 × 4, 5 × 5 = 25, 13/12, 12 + 12 = 24; traps; variant).
- The comb grows one square at a time in the brief's order (each new square touches one earlier square). Its fence misses
  only dot (4, 2), and the "unused" tag is on it. The dot colours match (x + y) parity. The sol2 L6 walker alternates
  purple and green along real fence edges.
- No pre-pause scene shows a comb, a dot colouring or a perimeter value.
- Text ≥ 48 px, nothing over y ≈ 860, captions ≤ 2 lines. The trap row's 4th card ends at x ≈ 1870.
- The thumb uses a non-comb blob with no answer and reads at phone size.

## Fixed
1. MUST sol2 L3-L5: done. New lines (criss-cross dot, "those two shaded squares connect some other way. That loop boxes in a hole!", "So with one piece and no holes, the fence never visits a dot twice."). Sketch: red circle on the dot, green outlines + red x on the cells, "criss-cross dot" label, holes hatched and "corner touch → hole" on L4, pill moved to L5. Composition line indices shifted +1.
2. NICE sol2 L6 "one step per dot": done (reworded "Each fence step switches color, one step per dot. A closed loop needs as many green as purple." to stay at 2 caption lines).
3. NICE sol2 L1 one closed loop: done.
4. NICE recap "no holes": done (voice line and card row).
5. NICE "4 sides" label ends at the second square: done.
6. NICE question entrance overlap: skipped (cosmetic, ~0.5 s).
7. NICE traps caption / "= 30": skipped.
8. NICE comb "3" badge: skipped.
Sketch moved right (x0 1400) so the pill clears it. Duration 5:21. verify.py passes (no spoken number changed).
