# Review: 2026-12-14-square-tip-line (Opus, independent)

Verdict: **FIXES 2 MUST + 7 NICE**. Math correct (re-solved blind: E = (2, 2√3), the line drops 4 − 2√3 per 2 across, F at
height 4 − 2(4 − 2√3) = 4√3 − 4 ≈ 2.93, choice D; Solution 2 fan of triangles ADE + ABE + BFE tiles ABFD, 8 + 2x = 4 + 4√3 + x
is right; variant CF = 12 − 6√3 ≈ 1.61 is right; verify.py ALL CHECKS PASS). No answer leak: the BF row and ✓ on D start with
sol1-answer L3 (frame 4212 checked), the variant answer only in variant-answer L4 (frame 9650 checked), and the off-scale figure
reads nearest E / A, never D. Staircase slide (sol1-drop L3, frames 3440/3500) moves cleanly from E to BC; both steps have
the same shape. Marco is unique in hooks.txt. Packaging OK: card + chips at 5.9 s, intro 5.9 s, title 58 chars, chapters
match timeline.json (all ≥ 10 s), "(Level 5 of 5)", pinned_comment, 5:47 total.

## Fixes

1. **MUST: traps L6 (choice C story has a gap, and "the drop" means two things).** The video never says BF = (height of E)
   − (drop from E to F), so "From the height of E, you'd take away the two steps across, not the drop" is an unexplained jump.
   Also, two lines earlier "the drop" was CF (8 − 4√3), but here it means the one-step drop 4 − 2√3. Replace L6 with:
   "F sits one more step below E, so B F is E's height minus that step's drop. Take away the two across instead, and you get
   choice C. But that drop isn't two."
   Re-voice the line; keep the card rows `drop = 4 − 2√3` and `4 − 2√3 ≠ 2` (retime to the new "drop" / "two" words), and
   change the card text "took away the 2 across" to "took away 2, not the drop".
2. **MUST: traps, all TrapCards: the tag text is clipped by the card's bottom border.** "wrong piece", "drop to E, not F",
   "height of E" and "across vs down" sit on the bottom border line (sheet traps L1–L5). Raise the card height by ~24 px
   (or move the tag up 20 px) in `TrapCard`, and grow the stack spacing (y 205/363/521/679 → step 170 instead of 158), so the last
   card still ends above y ≈ 860.
3. NICE: traps L6: the big C card is drawn over the small C card: a second red border shows at its top edge (y ≈ 645 / 1290 in
   frame coordinates, i.e. just above "(C)"). Hide the small C card (`end={s6}` already exists: make it fade fully out by s6,
   or start the big card 10 px higher so both tops line up).
4. NICE: sol1-height L4 and variant-answer L1: the purple height label "2√3" / "3√3" at (≈ 470–530, 520) crosses side BE.
   Move it down to y ≈ 640 (the side is further right there), still `align="l"` at x = 478.
5. NICE: sol1-height L2–L4 and variant-answer L1: the side label "4" / "6" sits right at M, next to the half-base label
   "2" / "3", which reads as "2 4". Hide the side label from sol1-height L2 until the scene ends (`sideAt` → fade out at
   `at(scene, 1)`), or move "2" to (310, 850) and keep "4" at 460.
6. NICE: question L4–L5: the brief asks for chips A/B and C/D/E to light up as each is read; in the stills no chip is highlighted.
   Add the chip highlight timed to "Choice A" … "Choice E" words.
7. NICE: sol2 L5–L7 rows mix Nunito ("ADE: ½ × 4") with KaTeX ("× 2 = 4"), and "8 +2x" has a squeezed space. Render
   each row fully in KaTeX: `\text{ADE: } \dfrac{1}{2} \times 4 \times 2 = 4` (≥ 56 px), and `8 + 2x = 4 + 4\sqrt{3} + x`.
8. NICE: sol1-drop / traps / variant-answer bracket labels "4 − 2 √3", "8 − 4 √3", "6 − 3 √3", "12 − 6 √3" have a gap
   between the coefficient and the root (Parts pieces). Join coefficient and root into one part: `T\`2\sqrt{3}\``.
9. NICE: near-twin `2026-11-18-square-two-equilateral` uses nearly the same height lines ("Cut the triangle in half…",
   "Pythagoras: … is … minus …", "That's root … times root three") and a near-identical title stem ("Equilateral Triangle(s) in
   a Square"). Reword sol1-height L2 to e.g. "Drop a line from E to the middle. Each half is a right triangle: slant side four,
   bottom two." Also hooks.txt line 287 says "(renamed Calla to Jonas)" but the video uses Marco: correct the note to Marco.
   Thumb: the D and C labels touch the top edge (y ≈ 10 of 720): shift the figure down ~20 px.

## Fixed
1. done: traps L6 split into two lines (L6 "F sits one more step below E, so B F is E's height minus that step's drop." / L7 "Take away the two across instead, and you get choice C. But that drop isn't two."); card text "took away 2, not the drop", rows retimed to the new words.
2. done: TrapCard height 158, tag top 86, stack y 185/345/505/665 (last ends y 823).
3. done: big C card top 185 (aligned with the stack), appears 6 frames after the small C card is gone; no double border.
4. done: purple "2√3" / "3√3" label moved to y 640.
5. done: side label "4" hidden from sol1-height L2; variant-answer side label "6" shown only from L2.
6. done: chip highlight now stays on the chip being read (A/B, then C/D/E) until the next one starts.
7. done: sol2 rows fully KaTeX (dfrac, size 56-60, spacing 150), "{}+2x" spacing fixed.
8. done: coefficient + root joined in one part in every bracket/row label.
9. done: sol1-height L2 reworded ("Drop a line from E to the middle. Each half is a right triangle: slant side four, bottom two."); thumb figure shifted down 20 px; hooks.txt corrected row appended (Marco).
