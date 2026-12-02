# Review: 2026-12-01-heads-two-ahead

Verdict: **FIXES 1 MUST + 4 NICE**. Math is correct.

Checked:
- **Math:** solved it blind and got 6/16 = 3/8 (D). The variant is 29/64. verify.py passes. Every trap story is true as spoken.
  B and C come from choice_notes; A and E use "what you'd get if…" wording.
- **Line counts agree:** narration.json, timeline.json and words.json all have 48 lines (words.json has 96 keys, a line
  key plus a `:segs` key for each line). The 45/46/48 count in the build report was a miscount.
- **Packaging:**
  - The intro runs 4.9 s. The question card and all five choices are on screen at 4.9 s.
  - Title: 58 characters, hook first, ends "| AMC 8 Probability", no answer.
  - Thumb: "Pull Ahead?" shares no key word with the title and reads at phone size. Its HTHT path never touches +2, so it gives
    nothing away.
  - Description: chapters at 0:00 / 0:51 / 2:18 / 3:14 / 4:04 / 4:25 / 5:16, each at least 10 s, plus "(Level 5 of 5)".
  - pinned_comment is present. Duration is 5:33.
- **No early answers:** nothing leaks before a pause. 6 and 6/16 first appear on sol1-total L1, 3/8 and the ✓ on L2, and
  29/64 on variant-answer L6–L7. There is no drawn length, so off-scale doesn't apply.
- **Hook:** distinct from every row in hooks.txt.

## Fixes

1. **MUST — sol2 L4, the "1/2" edge label sits where the branches fork.** `<EL x={470} y={470} …\dfrac{1}{2}>` is centred
   90 px right of the start node, where the top and bottom edges leave the node. The top edge (380,450)→(675,250) runs
   through the "1", so it reads as crowded and tangled.
   Fix: in `Sol2`, change it to `<EL x={530} y={470} tex={T\`\dfrac{1}{2}\`} …/>`. At x 500–560 the top edge is at y ≈ 330–370
   and the bottom edge at y ≈ 570–610, so the label (y ≈ 410–530) is clear of both. Leave the other EL labels as they are.

2. **NICE — recap L3, the SignOff text is nearly edge to edge.** At 54 px it runs from x ≈ 50 to 1870 on one line. It also
   opens "Grab a coin…", the same as street-coin-walk's sign-off in this batch.
   Fix: change only the prop in Composition.tsx, not the spoken line:
   `<SignOff start={at(scene, 2, 0.1)} text="Track the lead, flip by flip. Enjoy the ride!" />`.

3. **NICE — sol1-flip4 L4, a leftover green dot at (flip 2, +2).** The chart still shows the flip-2 tab from sol1-setup.
   The line says these two paths reach +2 "for the first time after flip four", so a dot at flip 2 that neither path
   touches distracts.
   Fix: in the L4 `<Chart … tabs={[[2, 0], [4, 0]]}>`, change `tabs` to `[[4, 0]]`.

4. **NICE — KaTeX spacing in the split rows.** "2× 4 = 8" (variant-answer L3) and "16 +8 +5 = 29" (variant-answer L6)
   render with lopsided spacing. Each piece is typeset on its own, so a trailing or leading operator loses its
   binary-operator spacing.
   Fix:
   - line ~637: `T\`2 \times {}\``
   - line ~657: `T\`{} + 8\``, `T\`{} + 5\``, `T\`{} = 29\``

5. **NICE — traps L6, the strike on `8/16 = 1/2` overshoots.** It is 360 px long, but the row ends at x ≈ 1260.
   Fix: change `<Strike x={1005} y={585} w={360} …/>` to `w={260}`.

Checked and fine: no caption runs over 2 lines; no text is under 48 px except the mini-chart tick labels in trap C
(about 44 px, acceptable); nothing on stage goes below y ≈ 860; the pause cards keep the question and choices; spoken
and shown numbers match on every line. The traps L6 "6" and the variant L1 "16 orders" pill land on their words; they
only look late in the 90% stills.

## Fixed
1. done: sol2 L4 "1/2" EL moved to x=530.
2. done: SignOff text changed to "Track the lead, flip by flip. Enjoy the ride!".
3. done: sol1-flip4 L4 Chart tabs -> [[4, 0]].
4. done: KaTeX `{}` spacing on "2 \times {}" and "{} + 8", "{} + 5", "{} = 29".
5. done: traps L6 Strike w 360 -> 260.
words.py re-run first (48/48 lines); no narration change; no sizes under 48 text added; all 12 stills sheets read, no FAILED.
