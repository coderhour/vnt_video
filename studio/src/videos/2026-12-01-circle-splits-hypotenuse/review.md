# Review: 2026-12-01-circle-splits-hypotenuse

Verdict: **FIXES 0 MUST + 8 NICE**. Math is right; no answer leak found.

## Checks run
- Math, re-solved blind: the tangent pieces give legs r+3 and r+10, (r+3)^2+(r+10)^2=169, so r=2, the legs are 5 and 12, and the area is 30 (C).
  For a right triangle the area is always the product of the two hypotenuse pieces (3·10=30), so the sol2 / recap rule is exactly true.
  Variant: 2r^2+20r+52=100, so r=2, legs 6 and 8, area 24 = 4·6. The trap stories are all true as spoken: 15 = ½·3·10, 60 = 5·12, 39 = ½·6·13
  (r=3), 26 = 3+10+13. Every wrong choice is explained. `verify.py`: ALL CHECKS PASS. Off-scale rulers give 39 / 15 / 39 (main) and
  18.7 / 48.2 / 12.0 (variant), never the answer.
- Leaks: "30", the ✓ on C and the badge appear only on/after "Thirty!" (L1+2, chime at the line end). "24" appears only on variant-answer L4. Before the pause there's no r, no
  tangent marks and no corner square. The hook names no method and makes no size claim. The thumb shows no answer.
- Packaging: the card and choices are on screen by ~7.5 s (question L1 starts at 6.97 s). The intro is 6.97 s. The title has 57 chars, carries no answer and ends "| AMC 8 Geometry".
  The thumb hook "Think It's 15?" shares no key word with the title. The description follows §7 with "(Level 5 of 5)". The chapters are 0:00 / 0:57 /
  2:34 / 3:30 / 4:22 / 4:45 / 5:11, each ≥ 10 s. `pinned_comment` is present. Duration is 5:40. The hook wording is distinct in hooks.txt.
- Visual: no caption runs over 2 lines, nothing sits below y ≈ 860, and all text is ≥ 48 px (the ✓ icons are 40 px, which is fine).

## Fixes
1. **NICE**, sol2 L3 (kid jump): "Take away one hundred nine, then halve" skips the 60 (2r²+26r = 60) without showing it. The brief
   forbids a 60 here (it is choice E). If that stays, keep it, but consider the row `2r^2 + 26r = 60` in grey between the chips and the
   boxed `r^2 + 13r = 30`, with the line "Take away one hundred nine: that leaves sixty. Halve it: r squared plus thirteen r equals thirty."
   At this point the answer (30) is already revealed, so 60 leaks nothing.
2. **NICE**, sol1-tangents L4/L5: the rows `3 = 3` and `10 = 10` (x 960, y 290/420) read as empty identities. Replace them with
   `\text{top: } 3 = 3` and `\text{right: } 10 = 10`, or drop them (the ticks and the figure labels already say it).
3. **NICE**, sol1-legs: the table header "r" (Label x 965, y 310) sits right under the `(r + 3)^2…` row (y 235, 60 px) and reads as part of
   it. Move the equation row to y 205, or the headers to y 325 and every table row +15 px. The "too small" chip (y 445) touches the bottom of
   `16 + 121 = 137`, so move it to y 458.
4. **NICE**, sol2 L6: `30 =` and `3` are split parts, so the render shows "30 =3 × 10" with no space after "=". Give the first part `30 =\,`
   or add a gap to that EqSplit.
5. **NICE**, try1: `G_PAUSE` scales the figure to 0.65 (~340 px wide), much smaller than everywhere else. Use 0.8 (same as `G_ASK`) so the
   figure doesn't shrink twice between question → asked → try1.
6. **NICE**, thumb: "Area = ?" sits outside the triangle, crowding the "P" and the right edge, and the lower ~40% of the frame is empty.
   As the brief says, put "Area = ?" inside the triangle's empty right region (around the centroid of the area right of the circle), and scale
   the figure up ~1.2× and move it down so it fills the frame height.
7. **NICE**, sol1-reveal L2: the "30" badge (1700, 480, r ≈ 120) sits right on top of the D/E chips (y 620), and confetti covers D 39 / E 60.
   Move the badge to (1700, 400), or the ChoiceRow to y 660.
8. **NICE**, recap L4: the sign-off "Catch you next time!" is already used by 3 other videos in hooks.txt. Vary it, e.g. "Draw your own circle in a
   triangle, and hunt for the equal pieces. Happy circle hunting!" (update `SignOff text` to match).

## Fixed
1. done: sol2 L3 reworded ("that leaves sixty. Halve it: ..."), grey row `2r^2 + 26r = 60` added, chips/FactBox shifted.
2. done: `top: 3 = 3` / `right: 10 = 10`.
3. done: equation row y 205, chip y 458 (table headers now clear).
4. done: `30 =\,` gap.
5. done: G_PAUSE scale 0.8.
6. done: thumb figure scaled up ~1.2x and moved down, "Area = ?" (54 px) inside the triangle's right region; no overlaps.
7. done: badge/confetti at y 400.
8. done: sign-off "Happy circle hunting!" (narration + SignOff).
Voice check passes, name_check ok, words.json regenerated, meta chapters updated (3:31 / 4:23 / 4:46 / 5:12), verify.py passes, all stills checked.
