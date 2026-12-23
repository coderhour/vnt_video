# Review: 2026-12-21-smudged-card-72

Verdict: **FIXES 3 MUST + 7 NICE**. The maths is right: I re-solved it blind and got 10 (one A per B row, B = 0…9) and a
variant answer of 11 (row B7 has fixed part 18, so A = 0 or 9). `verify.py` passes. Every trap story is true as spoken
(11 = 5 real rows + 5 fake odd rows + the extra A in row B1; 5 = even rows only; 8 = totals 9 and 18 only; 12 would need
two double rows). No answer leaks: 10 shows only at sol1-nine L8, 11 only at variant-answer L5, and the variant/try2 cards
show no choices. Packaging is fine: intro 5.4 s, card and choices by 6.5 s, title 54 chars, thumb "Fill the Blanks?" shares
no word with the title and shows no answer, chapters all ≥ 10 s, "(Level 5 of 5)" present, pinned_comment present, 5:31.
Dorothy and the coffee/library-card hook are unique in hooks.txt.

Timing below: abs frames at 30 fps, from timeline.json + words.json.

## MUST

1. **sol2 L6→L7, both panels and the "5 numbers" / "5 more" pills vanish 0.8 s after "five more"** (this is the builder's
   note; it is real). "more" lands at abs 5935, and `<Win from={L(2)} to={L(6)}>` plus both `Chip … end={L(6)}` cut at 5960.
   The kid hears "five plus five" while both 5s are already gone (f5970 shows a lone "5" in an empty box).
   Fix in `Sol2`:
   - Both panel `Win`s and both count Chips (lines ~538, 542, 563, 564): change `to={L(6)}` / `end={L(6)}` to `w(6, 'gives')`
     (+59 frames, so "5 more" stays up 2.8 s). During L6, pulse the "5 numbers" chip on `w(6,'five')` and the "5 more" chip on
     `w(6,'five',1)`, so the spoken 5s point at the two pills.
   - The `Box` at y=380 and the `5 + 5 = 10` Parts (lines ~566–567): start them all at `w(6, 'gives')`, not on the
     individual words (the 5s were just shown in the pills). Keep `[gc(10), w(7,'ten')]`.
2. **variant-answer L1 and L2, the C rules show for under 1 s.** "even B → C = 6" lands at "six" (abs 8420) and `end={L(1)}`
   cuts it at 8439 (0.6 s). "odd B → C = 2" lands at 8622 and `end={L(2)}` cuts it at 8643 (0.7 s). Both rules are needed for
   L3 ("Row B seven, C two").
   Fix (lines ~680–684): keep the L1 rows at x=80 but set `end={L(2)}`. Move the L2 rows to **x=1000** (same y 340 / 450) with
   `end={L(3)}`. The right half is empty in L2/L3, the B/A chip rows start at y=600 and the "11 numbers" badge only appears at
   L5, so nothing collides.
3. **sol1-nine L4, the amber warning card's "A = 0 or A = 9" shows for 0.8 s.** The final "nine" lands at abs 3930 and
   `Box`/`Parts … end={L(4)}` (lines ~482–484) cut at 3954. Fix: change those three `end={L(4)}` to `end={L(5)}` (+150 frames).
   The L5 row "8 … 21" sits at y=430, size 90, so it ends by about y 530 and the box at y 620–830 doesn't touch it. The L6
   chips at y 430/540 also clear the box, and the L7 "B: 0 to 9" row at y 650 starts after L(6).

## NICE

4. **traps, the 12 card's "8 13 10 … 21" strip touches the bottom border** (builder's note, confirmed). The strip is at
   y 762 to about 822 and the card bottom is at 829. Also, "needs 2 rows where" starts at y=600, at the card's top edge
   (604). Fix: change the 12 `TCard` to `h={250}` (bottom 854, still < 860) and move its text Parts from `y={600}` to
   `y={618}`. Keep the strip at y=762.
5. **traps L3, the "5 fake odd rows" label sits on the tiles.** The label is at y=540 at 52 px, and the `OddTile`s start at
   y=600, so the descenders touch. Fix: label `y={528}`, tiles `y={612}`. The A = 0 / A = 9 chips at y=742 still clear the
   tiles' bottom at 736.
6. **Captions mix digits and words in the same line** (from caption_digits' lone "one"/"zero" rule). Examples:
   "For B 0, 6 plus zero plus 2 is 8. Only A equals one lifts it to 9.", "Row B one: 6 plus one plus 6 is 13.",
   "…number one, A, 2, B, 3, C." and "one plus 3 plus 5 is 9". Add a `"captions"` map in narration.json (keyed by the exact
   line text) and write all digits, e.g. "For B 0, 6 plus 0 plus 2 is 8. Only A = 1 lifts it to 9." Do the same for the
   question L2, sol1-nine L1–L3, sol2 L3, traps L3, variant L1 and variant-answer L3–L4. Captions only, no re-voice.
7. **Near-twin wording copied from `2026-11-29-ababa-by-72`** (reword at the next re-voice):
   - sol1-eight L1 is word for word ababa's "One thousand is a multiple of eight, so only the last three digits matter."
     New: "Eight first. One thousand divides by eight, so we only test the last three digits: B, three, C."
     (Same numbers. Change the on-screen row text "is a multiple of" to "divides by".)
   - sol1-split L2 echoes ababa's "passing both tests means passing seventy-two".
     New: "Pass both tests, and seventy-two divides the number too."
   - recap L3 "test it for eight and nine" echoes ababa's sign-off "test it with eight and nine". The SignOff card also
     covers the screen, so 8 and 9 are spoken but not shown. New: "Next time you see a long card number, split the test in
     two. Have a sweet week!"
8. **Near-twin with this batch's `2026-12-21-palindromes-by-nine`:** both have a variant answer of 11, the same "zero or
   nine, two choices" twist and the same tease ("The count is… Eleven!"). variant-answer L4 here: change "…so the count is…"
   to "…Add up the rows…". Space the two videos apart when publishing.
9. **sol1-nine L1, the "+ C" term shows for 0.7 s** (spoken at abs 3203, `end={L(1)}` at 3225). Fix: `end={L(1) + 45}` on
   line ~474. The L2 rows start at y 430 and fill word by word from "six" (+53), so the y=530 row doesn't collide until
   "only" (+160).
10. **Thumb: the C blot spills past the card's right border.** Either shrink the C blot radius by about 10% in the thumb or
    widen the card by about 30 px. Cosmetic.

Checked and fine: the card/table visuals differ from ababa's strip and lock and from 2a3b4c's digit-set columns. No lettered
choices anywhere (the letter-collision rule holds). sol1-eight C=2 / C=6 results stay +75 frames. The "10!" result holds
2.8 s and the "11!" result 2.3 s (the scene padding counts). Nothing is drawn below y 860. Text is ≥ 48 px. No 3-line
captions.

## Fixed
1. done (panels/chips held to "gives"; 5+5 box starts at "gives"; chip pulses skipped, no API)
2. done (C rules: L1 held to L2, L2 rows moved to x=1000 until L3)
3. done (amber warning ends L5)
4. done (12 card h=250, text y=618)
5. done (label y=528, tiles y=612)
6. done (captions map, all-digit captions)
7. done (sol1-eight L1, sol1-split L2, recap L3 reworded; "divides by" on screen; "test" -> "check" since TTS heard "task")
8. done (variant-answer L4 "Add up the rows…")
9. done (sol1-nine L1 "+ C" end L(1)+45)
10. done (thumb blots shrunk to 116 px)
Duration now 5:30 (330 s); chapters in meta.json updated; words.json regenerated.
