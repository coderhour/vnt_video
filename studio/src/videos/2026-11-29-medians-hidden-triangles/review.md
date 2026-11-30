# Review: 2026-11-29-medians-hidden-triangles (independent, SKILL §8)

Verdict: **FIXES 3 MUST + 5 NICE**. The math is right.

Checked: I re-solved it without looking at the solution: 6 one-piece + 3 two-piece (BGC, CGA, AGB) + 6 three-piece halves + 1 whole = **16** (choice 4).
The line-triple method gives 1 + 0 + 6 + 9 = 16. Each "1 side + 2 medians" triple meets at three different points, because the two
medians hit a side at different points and meet each other at G. I hand-checked the variant (AD, BE only): pieces ABG, AGE, BGD and
GDCE. That gives 3 one-piece, 4 two-piece (ABD, ABE, ADC, BEC), no three-piece unions that form a triangle, and ABC, so **8**. `verify.py` passes. Trap stories match
what is spoken: 6 = smallest only; 10 = 6 + 3 + 1; 13 = 6 + 6 + 1; 18 = 9 + 6 + 3, told as "what you'd get if". Chips carry no
letters, and the narration never says "choice". There is no early 16, ✓ or running total before sol1-total L4, and no 8 before variant-answer L5.
Captions are all ≤ 2 lines. The intro is 6.6 s, and the card and chips are up at 6.6 s. Total 5:40. Title 58 chars. Chapters are each ≥ 10 s and match timeline.json.
The description has "(Level 5 of 5)" and the pinned comment is present. The try2 pause card was viewed: card x 760–1350, y 250–575, and it clears the figure's E/C labels and the
countdown. Text is 52 px. It is fine.

## Fix list

1. **MUST — asked (both lines), label C (and B) clipped by the caption box.** `G_ASK = mkG(0.5, 100, 480)` puts BC at y = 810,
   so the B/C labels sit at about y 830–850 and the caption box (top ≈ 850) cuts off the C. Change to
   `const G_ASK = mkG(0.46, 100, 450);` (BC at y ≈ 754, labels end before y ≈ 800; the A label stays below the chip row at y ≈ 400).
   Re-check the asked L1/L2 stills.

2. **MUST — asked L1 is copied word for word from the same-batch `2026-11-29-cevians-two-corners` (asked L1):**
   "A triangle counts if all three of its sides are drawn in the picture, big or small." Reword, for example:
   "Tiny or huge, a shape counts as long as its three sides all lie along lines in the drawing."
   (Re-voice only this line. The on-screen row "all 3 sides drawn, any size" can stay, or become "sides along drawn lines, any size".)

3. **MUST — thumb hook "Spot Them All?" repeats the pattern of the two same-batch triangle-counting thumbs** ("Find Them All?"
   eight-dot-right-triangles, "Got Them All?" cevians-two-corners). The three videos will sit side by side in the feed. Change the `Thumb` lines to
   `['Hidden Ones', <span key="u" style={{ color: RED }}>Too?</span>]`. It shares no key word with the title ("Corners to Midpoints: How Many
   Triangles?") and gives no answer.

4. **NICE — Thumb: the colored outlines are hidden under the black base lines.** `<Base g={g} lw={6} />` is drawn after the three
   `Poly`s, so AFG / BGC / ABD read as tinted fills, and ABD + BGC blend into one mauve patch. Move `<Base g={g} lw={6} />` above the three
   `Poly` lines (draw it first) so the 10-px teal/purple/amber outlines sit on top and the overlapping triangles read as separate shapes.

5. **NICE — traps L2: the red "= 10" shows for only ~0.7 s** (it appears at 'one'+12 ≈ frame 374 of the scene, and `end={L2}` is frame 394).
   The 13 row only starts on L3's "six plus six", so the 10 row can stay through the start of L3: set the 10 `EqSplit`'s
   `end={L2 + 45}` (1.5 s more). The "6 halves left out" chip can stay the same. "= 18" on L6 (≈ 1.2 s) is acceptable.

6. **NICE — sol1-total L1, kid test: "However you group them, you never get a triangle" has no reason.** Suggested reword (true
   for every 4- or 5-piece group): "Four pieces or five pieces? Some piece is always missing, and its gap dents the outline. No triangle."
   The dart example already on screen backs this up.

7. **NICE — sol1-two: the rule for which neighbor pairs work is left implicit.** L4 could say which pairs work: "The pairs that share a
   line to a midpoint work: B G C, C G A and A G B. That's three." (Keep the caption override: "…: BGC, CGA and AGB. That's 3.")

8. **NICE — question L2 opens like cevians-two-corners** ("In this AMC 8-style puzzle, …" in both). Vary it:
   "Here's our AMC 8-style puzzle. In triangle A B C, each corner is joined to the opposite side's midpoint."
   (Update its `captions` override to "…triangle ABC…".)

Not issues: in sol2 L1 the 6th line chip (CF) pops ~1 s after "six" is spoken. This is acceptable (the "6 lines" header is already up).
The sol1-one counter reaches ×6 on "six" (frame 271). The 90% still just catches it before that.

## Fixed
1. done: G_ASK = mkG(0.46, 100, 450); asked stills show B/C labels clear of the caption.
2. done: asked L1 re-voiced ("Tiny or huge, a shape counts as long as its three sides all lie along lines in the drawing."); cue 'big' -> 'huge'; on-screen row kept.
3. done: Thumb hook "Hidden Ones / Too?"; hooks.txt line updated.
4. done: Thumb Base drawn first, colored outlines on top.
5. done: "= 10" EqSplit end = L2 + 45.
6. done: sol1-total L1 reworded ("Some piece is always missing, and its gap dents the outline. No triangle."); cue 'never' -> 'no triangle'.
7. done: sol1-two L4 now "The pairs that share a line to a midpoint work: ..." (caption override updated).
8. done: question L2 now "Here's our AMC 8-style puzzle. In triangle A B C, ..." (caption override updated).
Voice check all match, name_check ok, words.json rerun, meta description chapters re-timed (5:48 total), no sizes < 48.
