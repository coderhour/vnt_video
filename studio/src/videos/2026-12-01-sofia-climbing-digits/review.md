# Review: 2026-12-01-sofia-climbing-digits

Verdict: **FIXES: 10 MUST + 3 NICE.** The math is correct: `verify.py` passes (14, choice C; variant 10). I re-solved it
blind and got 11 sets for total 18 + 3 for total 27 = 14, and for the variant 3 + 7 = 10. Duration 6:14 (≤ 7:00).
Title is 59 chars. Chapters are 54 s / 147 s / 49 s / 41 s / 19 s / 43 s / 20 s (all ≥ 10 s). "(Level 5 of 5)" and
pinned_comment are present. No answer leak found: 14 first shows on sol1-27 L6, the ✓ on C appears with it, and 10 first
shows on variant-answer L6.

Most MUST items come from the near-twin `2026-11-18-multiples-9-increasing`: whole scenes and lines were copied from it.

## MUST

1. **sol1-key copies the twin's `sets` scene in both visual and wording.** Copied visuals: four loose tiles slide into a
   staircase with a "1 set → 1 number" tag, then 1+2+3+4 = 10 / 6+7+8+9 = 30 rows, then a 10–30 number line with 18 / 27
   markers. Copied wording: "Welcome back! Here's the key. Pick any four different digits, say…", "The smallest total is
   one plus two plus three plus four, ten. The biggest is …", "From ten to thirty, the only multiples of nine are…".
   Fix: new lines and visuals.
   - L1 "Welcome back! Try four different digits: eight, two, five, one. How many ways can they climb?"
     Visual: chips 8 2 5 1 in one row (x 700–1220, y 300). Below them, two dim example orders "2 1 5 8" and "5 8 1 2", each
     with a red ✗ on its first downward step.
   - L2 "Just one: one two five eight. Any other order steps down somewhere. One set, one number."
     Visual: the chips re-order in place into the row 1 2 5 8 (flat row, green outline, not the staircase slide). Then a
     green pill "1 set → 1 number".
   - L3 "So we count digit sets instead. The four smallest digits, one two three four, add to ten."
     Visual: a 1–9 digit strip (9 tiles, x 300–1620, y 330). Tiles 1–4 light violet, then "= 10" appears at their right end
     on "ten".
   - L4 "The four biggest, six seven eight nine, add to thirty."
     Visual: tiles 6–9 light amber, with "= 30" on "thirty".
   - L5 "Multiples of nine go nine, eighteen, twenty-seven, thirty-six. Only eighteen and twenty-seven fit in between."
     Visual: replace the number line with a "×9" row of four pills, 9 · 18 · 27 · 36 (y 560, each popping in as it is said).
     A green bracket "10 to 30" closes around 18 and 27. 9 and 36 grey out on "only". Then the two "total 18" /
     "total 27" pills.
   Keep the "?" staircase badge (it is this video's own).
2. **sol1-18 L1 copies the twin** ("Sum eighteen first. Let's make an organized list, by the biggest digit.").
   New L1: "Start with eighteen. We'll sort the sets by their smallest digit."
   L7 copies the twin's "…? … is only fourteen. Too small!" structure. New L7: "Could the smallest digit be four? Then
   four, five, six, seven already make twenty-two. Too big!" (same on-screen row and tag).
3. **sol1-27 L1 is near the twin's** "Now twenty-seven. Without a nine, the best is only twenty-six."
   New L1: "On to twenty-seven. If the smallest digit is two or less, the most we can reach is two plus seven plus eight
   plus nine: twenty-six." If the caption wraps to 3 lines, split it after "two or less," into two lines.
4. **traps L1 (A) and L3 (D) copy the twin's trap stories.** A is the twin's "…is a multiple of nine too!" mirrored. D uses
   the same 5 5 8 9 example with "doesn't rise/climb".
   - New L1: "Choice A, eleven, is the total-eighteen list alone. The three sets with total twenty-seven got left behind."
     Visual: same card. Change the tag "Total 27 forgotten!" → "Total 27: 3 sets left out" and drop the grey
     "27 is a multiple of 9 too" line.
   - New L3: "Choice D, fifteen, is what you'd get with one repeat sneaking in, like two two five nine. Flat steps don't
     climb!" Visual: row `14 + 1 = 15`, set chips {2, 2, 5, 9} with the second 2 red-outlined, tag "2 → 2: flat step".
     The sum is 18, so it is a believable sneak-in.
5. **traps L4–L5 (E): the trap story is not true as spoken.** "if you let zero go first and added the total nine" gives
   24, not 17. Letting zero lead would also add 7 total-18 sets with a zero: {0,1,8,9}, {0,2,7,9}, {0,3,6,9}, {0,3,7,8},
   {0,4,5,9}, {0,4,6,8}, {0,5,6,7}.
   New L4: "Choice E, seventeen, is what you'd get if you also counted total nine. Every set for nine needs a zero."
   Keep L5.
   Visual: change "0 allowed first" + "+ the total 9" to "+ total 9" with a small "needs a 0" tag. Numbers on L4: 17, 9, 0.
6. **variant-answer L2–L4 are near-verbatim from the twin's variant-answer.** Twin: "So the other three digits add to nine
   or eighteen. Nine: one two six, one three five, two three four. Three sets." / "Eighteen: one eight nine, two seven
   nine, …". Fix: reuse this video's own method (group by smallest digit) and reword.
   - L2 "Three digits can total nine or eighteen. Total nine first: one two six, one three five, two three four. Three
     sets."
   - L3 "For eighteen, go by the smallest digit. One or two: one eight nine, two seven nine."
   - L4 "Three: three six nine, three seven eight. Four: four five nine, four six eight. Five: five six seven."
   - New L5 "Two, two, two, one. That makes seven sets."
   - Old L5/L6 become L6/L7.
   Visual: in the total-18 column, colour the groups by smallest digit (violet 1–2, green 3, amber 4, teal 5) with a small
   count bracket per group (2, 2, 2, 1). On the new L5, show `2 + 2 + 2 + 1 = 7`. Update the `<short pause>` / chime
   indices (`variant-answer` reveal moves to line index 6).
7. **recap L1 is near-verbatim from the twin's recap** ("The big idea: when digits must rise, each set makes exactly one
   number.").
   New L1: "Remember: climbing digits leave no choice about order. Pick the set, and the number builds itself." Same card.
   L3 is also confusing: sorting a house number's digits has nothing to do with the nine test, and the "nine" it says is
   not on the SignOff card. New L3: "Next time you spot a climbing number, add its digits and test it for nine. Catch you
   on the next climb!" (SignOff text unchanged.)
8. **asked L1 paraphrases the twin's asked L1** ("Rising digits means no repeats. And no zero, because a zero could only sit
   in front."). New L1: "Climbing means every step goes up, so no digit repeats. Zero can't join: it would have to lead."
   Keep the same chips, but change the row text "No 0: it could only go first" → "No 0: it would have to lead".
9. **intro is 261 frames = 8.7 s (> 8 s)**, so the question card and choices only appear at 8.7 s.
   New intro line: "Sophia's digits climb, like one three five seven. How many are multiples of nine?" Set intro `hold`
   0.3 → 0. Update the `captions` override: "Sophia's digits climb, like 1357. How many are multiples of 9?". Recheck that
   the scene is ≤ 240 frames.
10. **sol2 L5: the left column header still reads "Total 13"** after its chips have flipped to 9 8 7 3 / 9 8 6 4 / 9 7 6 5
    (whose totals are 27). On the "Flip them back" word, cross-fade the header label to "flipped back" (violet, same
    x/y, no number) so the header never labels a 27-total row as 13.

## NICE

11. **Captions mix number words and digits:**
    - sol1-key L3 "one plus 2 plus 3 plus 4, 10"
    - sol1-18 L2 "Smallest digit one: the other 3 add to 17"
    - sol1-18 L8 "6 plus 4 plus one makes 11"
    - sol2 L2 "One becomes 9, 2 becomes 8"

    Add `captions` overrides that use digits: "1 plus 2 plus 3 plus 4, 10" / "Smallest digit 1: the other 3 add to 17. …" /
    "6 plus 4 plus 1 makes 11, …" / "1 becomes 9, 2 becomes 8, …". After the MUST rewrites, re-check every new line for the
    same issue.
12. **Thumb:** "÷ 9" appears twice (in the hook and in the orange badge), and "9" also appears in the title ("Divisible by
    9"). Change the hook to "Up, Up, Up… How Many?" and keep the ÷ 9 badge. It already reads well at phone size, with no
    answer.
13. **hooks.txt row 103** still says "Sofia" and has the old sign-off. Update it to the new intro line (#9) and the new
    recap L3 (#7).

## Fixed
1. done: sol1-key rebuilt (chips 8 2 5 1 reorder in place, dim 2158 / 5812 examples with red ✗, 1-9 digit strip with 1-4 / 6-9 sums, x9 row 9 / 18 / 27 / 36 with "10 to 30" bracket) with the review's new lines L1-L5.
2. done: sol1-18 L1 and L7 reworded (Total 18 row/tag unchanged; L7 cue now keyed to "four five six seven").
3. done: sol1-27 L1 reworded (caption wraps to 2 lines, no split needed).
4. done: traps A ("Total 27: 3 sets left out", grey line dropped) and D (2 2 5 9, "2 → 2: flat step").
5. done: trap E story now "also counted the sets that total nine. Each one needs a zero." (tiny rewording of the review's line: TTS kept hearing "nines"); visual "+ total 9" + "needs a 0"; verify.py now checks the story as spoken (no zero-free total-9 set, 14 + 3 = 17) and passes.
6. done: variant-answer split into 7 lines, groups coloured by smallest digit with count brackets 2/2/2/1 and 2+2+2+1 = 7; chime/answer moved to line 6.
7. done: recap L1 and L3 reworded.
8. done: asked L1 reworded, row text "No 0: it would have to lead".
9. done: intro reworded, hold 0, scene is 227 frames (7.6 s).
10. done: sol2 header cross-fades to "flipped back" at the first flip.
11. done: captions overrides in digits for new and flagged lines.
12. done: thumb hook "Up, Up, Up… How Many?" (wraps to 4 lines, still fits).
13. done: hooks.txt row updated.
Chapters re-copied into meta.json (Recap now 6:06, total about 6:30). verify.py passes.
