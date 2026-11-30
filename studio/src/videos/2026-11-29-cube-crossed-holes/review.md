# Review: 2026-11-29-cube-crossed-holes (independent, fresh context)

Math: re-solved blind. Outside 96 − 16 = 80; 4 arms × 8 = 32; room floor + ceiling 8; total **120** (C). Slab check
16 + 16 + 12 + 12 + 32 + 32 = 120. Variant 6³: 216 − 16 = 200, arms 2 long → 4 × 16 = 64, + 8 = **272**. `verify.py`: OK.
Trap arithmetic (144 − 16 − 8 = 120) is right. No answer leak before either pause; figure numbers before the pause are only 4
and 2 (area answer, no length ruler). Packaging passes: card + choices up at 8.07 s, intro 8.07 s, title 56 chars ending
"| AMC 8 Geometry", thumb "Grow or Shrink?" shares no word with the title and reads at phone size, description has
"(Level 5 of 5)" and 7 chapters (all ≥ 10 s, times match timeline), pinned_comment present, 5:33. No wording copied from
`2026-11-18-cube-tunnel` except the two variant chapter names (item 9).

## Fixes

1. **MUST: traps L3 states a false fact.** "All the way through, each tunnel has 32 squares of wall." In this solid a
   tunnel does not have 32 squares of wall (its middle part is open on two sides; that is the whole point of the trap).
   Trap stories must be "what you'd get if…". It also shows `4 × 8 = 32` while the voice never says "four times eight".
   New line (re-voice this one line): "On its own, a tunnel four long would have four times eight, thirty-two squares of wall. Both: sixty-four."
   (caption ≈ 85 chars, 2 lines). Retime the `4 \times 8 =` part to `wf(scene, 2, 'four', 0, 0, 1)` and `32` to
   `'thirty-two'`; the `2 × 32 = 64` row stays on "both" / "sixty-four". Also change the head chip from "Both tunnels" to
   "Each tunnel alone" if it fits (it does at 64 px, ~520 px wide).
2. **MUST: try1 pause card text under 48 px.** `Pause1`: QCard `sz={44}` and ChoiceRow `size={42}` (answer choices are
   maths, ≥ 48 px). Fix: `<QCard x={460} y={120} w={940} sz={48} />`, `<ChoiceRow x={460} y={680} size={48} />`. Check: card
   ≈ 7 lines → ends ≈ y 650; chips ≈ 990 px wide → end x ≈ 1450, clear of the countdown ring (its left edge at y 700 is
   x ≈ 1530); the card's right edge (x 1400) stays left of "Pause & try it!" (x ≈ 1420–1860, y ≈ 250–320). The cube
   (GT, ox 90, u 50) ends at x ≈ 436, so x 460 clears it. Re-check one still of try1.
3. NICE: traps L2 (B 112) uses "32" for one full tunnel before L3 explains where a full tunnel's 32 comes from (the kid
   last heard 32 as "the four arms"). With item 1 the explanation lands one line later; acceptable. If you re-voice L2
   anyway: "One hundred twelve is what you'd get adding one whole tunnel's walls: eighty plus thirty-two." — keeps
   "what you'd get" and says it's the whole tunnel.
4. NICE: variant-answer L1 shows `4 × 4 = 16` and `216 − 16 =`, but "sixteen" is never spoken ("Take away four openings
   of four: two hundred."). Either re-voice: "Outside: six faces of thirty-six make two hundred sixteen. Take away four
   openings of four, sixteen: two hundred." (caption ≈ 80 chars), retiming the `16` parts to that word; or drop the
   `4 × 4 = 16` row and show `216 - 4 \times 4 = 200` with `4 \times 4` on the second "four". Also the `216 −` part fades
   in on "take" (frame 125) before the `4 × 4` row (168): start it on `wf(scene, 0, 'four', 0, 0, 1)` so rows build top-down.
5. NICE: traps L5 label "4 open sides, 2 × 2 each" — "2 × 2" is not spoken (the line says "16 squares"). Change the label
   to "4 open sides: 16 squares".
6. NICE: sol1-tunnels — the four purple "2" labels from L1 stay through L3–L5 and sit on the room's dashed outlines and
   the black "lead into the arms" arrows (L4 still: the left "2" overlaps an arrow tip). Give the labels an end:
   wrap the `<Svg>` of `lb(...)` labels in `<Win from={0} to={L(2)}>`.
7. NICE: sol1-total L4 — the "96 ⤴ 120 it grew" arrow is an L-shaped path that reads as a stray glyph, and the row sits
   ~20 px under "= 120". Use a plain right arrow plus a small up-arrow ("96 → 120 ↑ it grew") and move the Label to
   `y={670}` (ChoiceRow at 740 still clears it).
8. NICE: traps ChoiceRow `size={46}` → `48` (answer choices ≥ 48 px; the row still fits above the card at y 230).
9. NICE: chapter names "Your turn: a bigger cube" / "Bigger cube: the answer" are exactly the ones in
   `2026-11-18-cube-tunnel` (also a cube-with-tunnel video). Rename to "Your turn: a 6 by 6 by 6 cube" / "The 6-cube
   answer" (narration.json `chapter`, then regenerate the description's chapter lines).
10. NICE (kid test): variant-answer L2 "Each arm is now 2 units long" has no "where from" (6 − 2 = 4, split in half). Add
    a small muted label under the chip, shown on "two": `(6 − 2) ÷ 2` is unspoken, so prefer a figure cue instead: light
    the arm and put a "2" length label along it (`I(5, 0, 5)`-ish, outside the cube, 52 px).
11. NICE (packaging): the hook "Does the surface grow or shrink?" quietly presumes the surface changes, which nudges away
    from A 96 (unchanged). Low risk (96 is a trap, and the question is answered in sol1-total L4); leave as is unless the
    hook is re-voiced for another reason.

## Fixed

1. done: traps L3 re-voiced ("On its own, a tunnel four long would have four times eight, thirty-two squares of wall. Two tunnels: sixty-four." "Both:" was misheard as "But", so "Two tunnels:"); rows retimed to 'four' / 'thirty-two' / 'two'; head chip "Each tunnel alone".
2. done: try1 QCard sz 48 at (460,120) w940, ChoiceRow size 48 at (460,680); clear of cube and countdown on the still.
3. done: traps L2 re-voiced ("...what you'd get from adding one whole tunnel's walls: eighty plus thirty-two."); cues moved to 'whole' / 'adding'; label "one whole tunnel".
4. done: variant-answer L1 re-voiced (says "sixteen"); rows retimed top-down (4x4 on 'take', 216 - on 2nd 'sixteen').
5. done: label "4 open sides: 16 squares".
6. done: sol1-tunnels "2" labels wrapped in Win to L(2).
7. done: plain "96 -> 120 ↑ it grew", Label y 650 (not 670: 670 touched the choice chips).
8. done: traps ChoiceRow size 48.
9. done: chapters "Your turn: a 6 by 6 by 6 cube" / "The 6-cube answer"; meta.json description chapter lines regenerated.
10. done: "2" length label on the lit arm in variant-answer L2 (shown on 'two').
11. skipped: hook left as is (per review).
Voice check: all lines match; name_check ok; words.json regenerated; verify.py OK. Duration 336.4 s (5:36).
