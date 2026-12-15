# Review: 2026-12-15-hexagon-corner-hug (Opus, independent)

Verdict: FIXES 3 MUST + 7 NICE. Math is correct.

Math: blind re-solve gives AD = 12, r = (√3/2)(12 − r), so r = 12√3/(2 + √3) = 24√3 − 36 ≈ 5.569. Variant: the rhombus
with 120° at A splits along AC into equilateral ABC and ACD, so AC = 6 and r = 12√3 − 18 ≈ 2.785. verify.py: ALL CHECKS PASS.
The tangent points lie on the segments (AT = 3.22 < 6; variant 1.61 < 6). Every trap story checks out as spoken:
4 = half slip, 8 = 12 − 4, 48 − 24√3 = AP, 6 = side. The squeeze logic holds: (4, 6), the sum is 12, and (7/4)² > 3.
Builder note on the variant: shading ABC and ACD (not cutting along BD) is RIGHT. Cutting along BD gives two 120° triangles,
so the spoken "two equilateral triangles, so AC is 6" matches the screen.
Packaging: intro 6.8 s; card and chips are up during "Hi, I'm Vantee." (by about 9 s). Title is 57 chars; it shares no word
with the thumb. All chapters are ≥ 20 s (0:00 / 1:00 / 3:07 / 4:15 / 4:55 / 5:18 / 5:56, end 6:16) and match timeline.json.
"(Level 5 of 5)", pinned_comment and valid JSON are present. The thumb has no answer and reads at phone size; the "6" label
is clear of AB after the nudge.

## Fixes

1. **MUST: sol2 L4, the "= 12" result shows for under 1 s.** "twelve" is spoken at line frame 247 (abs ≈ 6748). The row
   `= 12` appears then, but every row clears when L5 starts (6767), so it is up for about 0.6 s. The rule is ≥ 2 s, and L5
   ("So one is under six and one is over") builds on that 12. Fix: keep the three L4 rows
   (`(48 − 24√3) + (24√3 − 36)`, `= 48 − 36`, `= 12`) on screen through the end of L5. Fade them on L6 instead.
   Lay out L5's number line and `(7/4)² = 49/16` row below them: number line at y ≈ 560, fraction row at y ≈ 700,
   "just over 3" tag to its right. Same rule for L6: the rows `√3 < 7/4`, `24√3 < 42`, `24√3 − 36 < 6` finish at about
   7395 and are gone by about 7440. Keep them through L7 and move L7's tag "messy choices → squeeze" below the rows
   (center about (1300, 800)) so it doesn't land on them.
2. **MUST: variant-answer L1–L2, the "120°" label is struck through by diagonal AC.** The solid AC line runs through the
   text (end stills of L1 and L2). Fix: give it the same white chip background as the 60° labels and move it into
   triangle ABC above AC, center about (290, 398) on the 1920×1080 frame (A is at about (130, 450)). In L2, also lift the
   upper "60°" chip about 30 px up/left: it currently covers most of the new radius PT, so the "r" segment the kid needs
   is hidden.
3. **MUST: traps L3, the √3/2 inside the green "60°" box is clipped.** The denominator 2 sits on the box's bottom border.
   Fix: make both comparison boxes (30° and 60°) about 40 px taller (bottom edge from about y 616 to about y 656) and push
   "our angle" down to about y 700. Or move both fractions up 30 px. Keep the fractions ≥ 56 px.
4. **NICE: thumb hook word clash.** "Snug Fit, Far Reach?" shares "Snug" with this batch's circle-wedged-at-c thumb
   ("How Snug Is It?") and tetrahedron-corner-balls ("Snug in Every Corner?"). Both are near-twin circle-in-a-corner
   videos. Suggested replacement: **"Two Sides, Then D?"** It shares no word with the title or with hooks.txt and has no
   answer.
5. **NICE: sol1-center L1 is copied word for word** from near-twin 2026-11-15-circle-through-rectangle (sol1-center):
   "A radius to a touching point always meets the side at a right angle." Reword (one TTS line):
   "Welcome back! Any radius to a touching point makes a right angle with that side."
6. **NICE: traps L1, "It's one step short of the radius."** This is vague, and AP (≈ 6.43) is actually longer than r.
   New line: "Forty-eight minus twenty-four root three is A P, the distance from A to the center. That's not the radius!"
   Also add the brief's green "r" label on PD (the figure shows only the red AP).
7. **NICE: sol1-solve L4 caption** breaks "by 2 / − √3" across its two lines. In the `captions` override, write
   `2 − √3` (non-breaking spaces), or end line 1 before "by".
8. **NICE: variant-answer L4 shows "/1" without saying it** (`r = 6√3(2 − √3)/1`). Either drop the denominator and show
   `r = 6√3\,(2 − \sqrt3)`, or change the line's end to "...Multiply by two minus root three: the bottom is one again."
   Only do the second if the caption stays at 2 lines.
9. **NICE (kid test): the true hexagon shows the circle crossing BC, EF, CD and DE**, right after asked L1 defined
   "touches" as "without crossing it". The figure is correct (r > apothem; verify.py asserts it), but a kid may think the
   picture breaks the rule. Cheapest fix, with no new number or line: at sol1-center L2 ("…equally far from both"),
   flash AB and AF green for 0.6 s so it is clear the touching rule is only about those two sides.
10. **NICE (off-scale, note only).** The pre-pause figure passes the brief's check (labelled side AB → 4.59, nearest 4;
    top side → 7.07). But because A keeps its true 120°, the circle's diameter against the unlabelled width AD gives
    r = 12 × 229.7 / 495 = 5.57 exactly, and the thumb has the same figure. This is built into the problem: any picture of a
    circle through D that is tangent at A's sides shows r "a bit under 6", and only a very pointed A (< 85°) would change
    that. AD is unlabelled, so no change is needed. Never add an AD label or a "12" before the pause.

## Fixed
1. MUST sol2 L4/L5/L6: rows kept (L4 to end of L5, L6 through L7), number line/fraction row/tag re-laid below, L7 tag moved to y 720: done
2. MUST variant-answer 120 chip above AC (white bg), upper 60 chip moved out of PT: done
3. MUST traps L3 boxes 40 px taller, fractions up 20, "our angle" down: done
4. Thumb hook "Two Sides, Then D?" + corrected hooks.txt row: done
5. sol1-center L1 reworded (new voice, words.json redone): done
6. traps L1 reworded + green r on PD from "that is": done
7. sol1-solve caption nbsp in 2 - sqrt3: done
8. variant-answer shows r = 6 sqrt3 (2 - sqrt3), no /1: done
9. AB and AF flash green at "equally far" in sol1-center: done (code, not separately still-checked)
10. note only: skipped (no AD label or 12 before the pause, verified)
