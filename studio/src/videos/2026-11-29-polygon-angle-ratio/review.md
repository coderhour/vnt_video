# Review: 2026-11-29-polygon-angle-ratio (5:56, 47 lines)

Verdict: **FIXES 2 MUST + 8 NICE**. Math is correct.

## What was checked
- **Math**: solved blind: 4(180 − 360/a) = 3(180 − 360/b) → 1 = 8/a − 6/b → (8 − a)(b + 6) = 48, with a ≤ 7 →
  pairs (4,6), (5,10), (6,18), (7,42); the answer is **42 (D)**. `verify.py` passes. Every spoken step holds (table rows 60/80/100,
  90/120/60/6, 108/144/36/10, 120/160/20/18; 900/7, 1200/7, 60/7; 360 ÷ 60 × 7 = 42). Variant 2 : 3: small corner < 120 → a ≤ 5,
  pentagon 108 → 162 → turn 18 → **20**, and pairs (3,4), (4,8), (5,20) confirm it. The trap stories hold as spoken (48 = b + 6 in
  the 1 × 48 pair; 24 = b + 6 in the 2 × 24 pair; 18 and 10 are real partners; the octagon's partner is 4/3 × 135 = 180).
- **Leaks**: before the pause there is no 7-, 10-, 18-, 24-, 42- or 48-gon, no 135 and no table. The choice chips only pulse.
  sol1-seven L4 shows `360 ÷ 60/7 = ?`, and 42 + ✓D land on L5. The variant and try2 cards carry no choices. 162, 18 and 20 appear
  only on variant-answer L3/L4, and `20` appears at the L4 line end (frame 9994 checked). The figures carry no lengths, so there
  is nothing off-scale.
- **Query test**: "AMC 8 polygon interior angles ratio", "regular polygons angles 3:4 most sides" and "AMC 8 polygon angles" all
  pass. "polygon", "angles", "ratio" and "sides" are in the title, and "interior angles of regular polygons in a ratio" is the search line
  after the link and the blank line.
- **Packaging**: the intro is 7.2 s. The question card + choices are up at 7.4 s. The hook names no method and rules out no
  choice, and its wording is distinct in hooks.txt. Title 57 chars, hook first, ends "| AMC 8 Polygon Angles", no answer. The
  thumb hook "Biggest Partner?" shares no word with the title and shows no answer. Description per §7, "(Level 5 of 5)", 7
  chapters each ≥ 21 s. pinned_comment is present. 5:56 ≤ 7:00.
- I rendered single frames at the line ends for traps L1–L5, sol1-turn L1/L3, sol1-seven L4–L6, sol2 L4/L7 and variant-answer
  L4. The trap-L1 `b = 48 − 6 = 42` shows from frame 7648 (word "six") to 7680, about 1 s. That is enough, because 42 is
  already known by then.

## Fixes

1. **MUST: sol1-seven L1, the black (sides) arrow overlaps the triangle row's "360 ÷ 100" cell** (`Composition.tsx` line 652,
   `x={COLX[4] - 165}` = 1495). Move it to `x={1450}`.

2. **MUST: sol1-seven L2–L6, the heptagon-row fractions overflow their row** (`ROWS[4]` cells, `ROWH(4) = 130`).
   The `\dfrac{900}{7}`, `\dfrac{1200}{7}` and `\dfrac{60}{7}` numerators sit on the amber row border, and the denominators sit on the
   bottom border. The `60` numerator nearly touches the `20` in the hexagon row above (frames 5468, 5689). The table stays up
   about 40 s. **Take this fix:** write the three table cells as inline fractions at the row's normal size:
   `c: T\`900/7\``, `b: T\`1200/7\``, `t: T\`60/7\`` (keep the `\dfrac` forms in the working rows under the table, which have room).
   (The alternative, `ROWH(4)` 170 + `TEND` 677 + working rows moved to y=700, pushes the L6 rows down to about 770. The choice
   row in item 7 then can't go above about 775, so don't combine the two.)

3. **NICE: sol1-seven L1, the column arrows have no labels.** The brief's ↑/↓ means "goes up / goes down", but the rows grow
   DOWNWARD (3 → 7), so an up-pointing green arrow beside corners that get bigger going down can be read either way. Add a 48 px
   label under each arrow at `y = TEND + 20` (empty until L2), with the arrow's `start` and `end={L2}`: green "bigger" at
   x = COLX[1] − 95, purple "smaller" at x = COLX[3] − 95, ink "more" at x = 1450. Once they're labelled, pointing all three down
   (the direction of travel) reads best.

4. **NICE: sol1-turn L1, the visual and the wording echo the same-batch `2026-11-29-two-size-corners`.** That video's sol1-turns L5
   also slides its turn arcs to one centre point and fans them into a circle labelled `360°`, with a walker dot. Its line is
   "Welcome back! Picture walking around the edge of the shape. At each corner, you turn." (`angles-from-160-down` walks the
   outside with a spinning compass, so it's distinct.) To set this one apart without new audio: replace the fly-to-centre fan
   with a **shrink**. Keep the 5 purple turn wedges attached at the vertices while the pentagon scales toward its centre (scale
   1 → 0 over ~30 frames from the word "add"). The wedges meet at one point and close into the full disc, then `360°` appears.

5. **NICE: publish spacing with `two-size-corners`.** This video's variant runs pentagon 108° → 162° → turn 18° → **20 sides**. That
   is the same number chain as two-size-corners ("Every turn is eighteen degrees … It has twenty sides"). Nothing leaks within
   this video, but publish the two at least a week apart (add them to the space-apart list).

6. **NICE: recap L3, the sign-off repeats another video's.** "Grab a protractor and …" is also the sign-off of
   `2026-11-29-triangle-angles-by-tens`. New line (and `SignOff` `text`): "Sketch a square and a hexagon, then hunt for another
   three-to-four pair. Have a great day!" (It's true: pentagon/10-gon and hexagon/18-gon exist.) That's one TTS re-roll.

7. **NICE: sol1-seven L5–L6, the choice row bottom is about y 870** (`<ChoiceRow x={100} y={790} size={48}>`), past the
   y ≈ 860 line. Move it to `y={760}`. It still clears the `y=664` working rows, which end at about 735 (with the item-2 fix as
   taken).

8. **NICE: traps L1, "in that row" has nothing on screen to point at.** It means the 1 × 48 pair from sol2. Add the same orange
   `1 × 48` chip sol2 L6 used to the trap-L1 card: at x=560, y=430, right of `b + 6 = 48`, with `start={0}` and `end={L2}`. No
   re-voice.

9. **NICE: frame 0 is blank** (intro). `Poly` and the chapter pill fade in over 10 frames, so frame 0 shows only the watermark.
   The figure is fully up by 0.33 s, so a viewer won't notice, and that's why this is NICE, not MUST. SKILL §3 does say "from
   frame 0", though, and frame 0 is the Player's first paint in the app. Fix: in `Intro`, pass `start={-10}` through `Figs` to the
   square and hexagon `Poly`s (intro only).

10. **NICE: asked L2, the "big corner" bar is purple.** sol1-turn then defines purple as *turn*, and the table paints big corners
    green. Make both bars green: the small one `#0cc281`, the big one a darker green such as `#08a56c`. The labels already tell
    them apart.

## Fixed
1. done: sol1-seven black arrow moved to x=1450 (no overlap with the "360 ÷ 100" cell).
2. done: heptagon row cells are inline `900/7`, `1200/7`, `60/7` (working rows keep `\dfrac`).
3. done: all three column arrows point down, with 48 px labels "bigger" / "smaller" / "more" under them (end at L2).
4. done: sol1-turn L1 now shrinks the pentagon to its centre with the turn wedges staying on the corners, closing into a 360° disc; L1 reworded to "Imagine you walk around a regular polygon..." (no "Welcome back"), re-voiced.
5. skipped: publish-spacing note (not a code change); keep this video at least a week from two-size-corners.
6. done: new sign-off line ("Sketch a square and a hexagon, then hunt for another three-to-four pair. Have a great day!"), SignOff text shortened to "Hunt for another 3 : 4 pair. Have a great day!" so it fits one line; caption mapped to "3 to 4".
7. done: sol1-seven choice row at y=760.
8. done: orange `1 × 48` chip on trap L1 (x=560, y=430, ends at L2).
9. done: Intro `Poly`s start at -10 (figures up at frame 0; chapter pill is lib-owned, untouched).
10. done: asked bars both green (#0cc281 small, #08a56c big).
Also reworded two TTS mismatches: sol1-seven L1 ("A bigger small corner means a smaller turn and more sides...") and L2 ("The heptagon's corner is..."). Voice check all match; words.json re-run; meta.json chapters re-copied; duration 5:59. name_check flags only the shared name clip (question[0], en-hi-im-vantee.wav), not touched.
