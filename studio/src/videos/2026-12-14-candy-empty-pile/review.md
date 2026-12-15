# Review: 2026-12-14-candy-empty-pile (Opus, independent)

Math: re-solved blind. All splits C(12,2) = 66, all-positive C(9,2) = 36, 66 − 36 = 30 (B). Edges 3 × 11 − 3 corners = 30;
cases 3 × 9 + 3 = 30. Variant: 45 − 21 = 24, edges 3 × 9 − 3 = 24. `verify.py`: OK. Every trap story is true as spoken
(C is worded "what you'd get if…"). No answer leak: pre-pause scenes show only the choice chips; 30 / ✓ first appear on
sol1-answer L2; 45 / 21 / 24 only after try2; "45 − 21 = [ ]" blank on L3. Intro 6.9 s, question card + choices at 6.9 s,
chapters all ≥ 10 s and match the timeline, duration 5:14, title 54 chars, the thumb ("Who Goes Empty?") shares no key word
with the title and reads at phone size, pinned_comment present, meta.json valid. Near-twins: no copied wording or scenes
(the stars-and-bars card is small and on one line only).

Verdict: FIXES 1 MUST + 10 NICE

1. **MUST**, sol1-all L7–L8 (Composition ~ the sum / stars-and-bars / binom block): the stack is too crowded. The
   "= 66" row (bottom ≈ y 525) sits on the candy-and-divider row (y ≈ 540), so the "=" rests on the first candies. The
   `\dbinom{12}{2} = 66` block runs to y ≈ 865 (> 860). Fix: from L7 on, fade out the avatar row and names (the
   "(Dax, Fern, June)" legend stays), then move the sum row to y ≈ 170, "= 66" to y ≈ 260, the candy/divider card to
   y ≈ 430, "12 spots" to y ≈ 510, and centre the binomial at y ≈ 650 (bottom ≤ 780). Keep every size as it is.
2. NICE, sol1-all L8: "ten candies, two dividers" are spoken, but only icons show, and "choose 2" has no "where from". Add
   ≥ 48 px labels "10 candies" under the candy groups and "2 dividers" under the red sticks (same start as the icons). On
   L9 add a small "pick 2 spots for the dividers" line beside the binomial.
3. NICE, sol1-all L5 (line ~429, `color={RED}`): the "Dax = 10 → 1" row label is in the trap red. Use the purple of the
   "Dax = 1: 9 left → 10" label.
4. NICE, every `EqSplit` row ("11+ 10+ 9+ ⋯ + 1", "3× 11 = 33", "8+ 7+ 6+", "9+ 8+"): each part is a separate KaTeX
   piece, so the space before a binary operator is lost and the rows read "11+ 10+", "3× 11". Add a left space inside
   each part that starts with or ends on an operator (e.g. T`11 \,+`, T`3 \,\times`), or add a fixed gap between parts.
5. NICE, question / asked / try1 (avatars at scale 0.5): the bag's "10" is ≈ 30 px, and "Dax" and "none" are ≈ 22 px,
   under 48 px. Scale that group to ≈ 0.7 in the free space to the right of the bowls, or drop the "Dax" and "none" labels
   there (the question card carries the numbers).
6. NICE, variant-answer L6 ("…minus 3 corners"): the 8-candy triangle doesn't mark its corners. Ring the 3 corner dots on
   `w(5,'corners')`, as in sol2-edges L6.
7. NICE, variant-answer L5 (Confetti at line ~751): the brief keeps the one strong beat for sol1-answer L2. Drop this
   confetti and keep the green "24" and the chime.
8. NICE, recap L3 sign-off: "Next time you split a snack…" has almost the same opening as 2026-11-29-ann-gets-most ("Next
   time you split a snack, count the ways first."). Reword it (one TTS line): "Three kids and one snack to share? Sketch
   the triangle of dots. Happy sharing!"
9. NICE, recap L2: the left label wraps as "edge dots: an empty / pile", leaving "pile" alone on a line. Widen that label
   box to ≈ 420 px, or break it after "dots:".
10. NICE, sol2-edges L5 and traps L5 captions read "10, 0, zero" (`caption_digits` missed the last word). Override the
    captions to "(10, 0, 0)" so they match the on-screen tag.
11. NICE, sol2-cases L2 "The others split 10, 1 to 9." is terse for a kid. Reword it (one TTS line): "The other two
    share ten, and each gets at least one: one to nine." The on-screen "1 to 9" tag stays.

## Fixed
1. MUST sol1-all L7-8 crowding: done (avatars fade at L7, sum y170, = 66 y260, candy row y430, binomial top y580, bottom < 800).
2. done (10 candies / 2 dividers / 12 spots labels, "pick 2 spots for the dividers" on L9).
3. done (Dax = 10 row now purple).
4. done (left space before binary operators in every EqSplit part).
5. done (question scene art scaled to 0.7, bag label 72 px, Dax/none labels dropped; try1/try2/variant bag labels dropped or enlarged).
6. done (corners ringed on "corners" in variant-answer L6).
7. done (confetti removed, chime kept).
8. done (recap L3 reworded: "Three kids and one snack to share? Sketch the triangle of dots. Happy sharing!").
9. done (label broken after "dots:").
10. done (captions overridden to "(10, 0, 0)").
11. done (sol2-cases L2 reworded).
Voice check all match, name_check ok, words.json rebuilt, chapters re-copied (3:33 / 4:07 / 4:25 / 4:54), duration 315.8 s.
