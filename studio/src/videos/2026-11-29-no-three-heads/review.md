# Review: 2026-11-29-no-three-heads (independent, fresh context)

Verdict: **FIXES: 5 MUST + 5 NICE**. The math is right. I re-solved it blind:
1, 2, 4, 7, 13, 24, 44, 81, **149**. The slot count is 1+8+28+50+45+16+1 = 149. The variant gives 2, 4, 8, 15, 29, **56**.
verify.py passes: it lists the 5 double-counted lists, so 112 − 5 = 107 bad lists and 256 − 107 = 149.
Every trap's arithmetic is true. The question card and the choices are up at 8 s (frame 240 checked), and the intro is 6.8 s.
Nothing leaks: no 149, ✓ or 56 shows before its reveal. The title is 56 chars and the thumb ("HHH Banned?") reads at phone size, shows no
answer and shares no key word with the title. Description, chapters and pinned comment are OK. Runtime is 6:19.

Mid-line animations rendered (frames 4926/4945/4960 sol2 L2, 8440–8612 traps L6):
- The hopping head steps from slot to slot, with no in-between states.
- The sliding HHH steps through start positions 2–6, each with its T and ghost boxes.
Both read cleanly.

## MUST

1. **traps L5 (choice C, 144). The bank has no note for this choice, so the line can't state its story as fact.**
   Now: "One hundred forty-four comes from counting the bad lists by where the three heads start."
   New: **"One hundred forty-four is what you'd get if you counted the bad lists by where the three heads start."**
   (caption: "144 is what you'd get if you counted the bad lists by where the 3 heads start.", 1–2 lines; every number is a word,
   so the voice check passes.)

2. **traps L6 → L7. "256 − 112 = 144" is shown but never spoken.** `<Pts x={130} y={700} … [T\`256 - 112 =\`, twelve + 18], [T\`144\`, twelve + 26]>`
   pops up in the last second of L6 and stays through L7–L8. The voice never says where 144 comes from.
   - Add a new line between L6 and L7: **"Then two hundred fifty-six minus one hundred twelve gives one hundred forty-four."**
   - Time the Pts to its words ("minus" → `256 − 112 =`, "forty-four" → `144`).
   - Keep the Strike on "not" in the last line.

3. **traps L4 (choice B). 107 is used before anyone has shown where it comes from.** "But only one hundred seven lists have three heads in a row" is
   derived only 4 lines later.
   - Use the answer we already have.
     New L4: **"But we found one hundred forty-nine good lists, so only one hundred seven are bad. Far fewer than half!"**
     (caption "But we found 149 good lists, so only 107 are bad. Far fewer than half!", 2 lines).
   - Green card ("the real count"):
     - row 1 `good lists: 149` on "forty-nine";
     - row 2 `T\`256 - 149 = \`` + `107` on "seven", with "bad" in red.
     Drop the old `256 − 107 = 149` row.
   - The 144 story then ends on "107 bad lists", which now works as a cross-check.

4. **sol2 L1–L7. No count says where it comes from** (21, 7, 20, 30, 5, 30, 10, 12, 4 are just stated; the kid test says "every count
   needs its where from").
   - Split the long lines and add a short reason to each. Show each reason as a KaTeX row next to the existing `Pts`, timed to its words.
   - This adds about 25 s, so the video ends near 6:45, still under 7:00. Re-check the total after TTS.
   - New lines:
     - L3a "Six tails: seven slots, two heads. Two different slots: seven times six, halved. Twenty-one." (`7 × 6 ÷ 2 = 21`)
     - L3b "Or both heads in one slot: seven ways. Twenty-eight."
     - L4a "Five tails: six slots, three heads. Three different slots: six times five times four, over six. Twenty." (`6 × 5 × 4 ÷ 6 = 20`)
     - L4b "Or a pair and a single: six slots for the pair, five for the single. Thirty. Fifty in all." (`6 × 5 = 30`)
     - L5a "Four tails: five slots, four heads. Four singles: pick the one empty slot. Five ways." (`5`)
     - L5b "A pair and two singles: five slots for the pair, then two of the other four, six ways. Thirty." (`5 × 6 = 30`)
     - L6 "Or two pairs: five times four, halved, ten ways. That's forty-five." (`5 × 4 ÷ 2 = 10`)
     - L7a "Three tails: four slots, five heads. Two pairs and a single: four picks for the empty slot, three for the single. Twelve." (`4 × 3 = 12`)
     - L7b "Or a pair and three singles fills every slot: four places for the pair. Sixteen." (`4`, `12 + 4 = 16`)
   - Check each caption is ≤ 2 lines, and split again where one isn't.
   - Replacing 5 lines with 9 moves every Sol2 line index after L2: all the `w(2…10, …)`, `L(i)`, `sq(scene, 8, …)`,
     `at(scene, 9, 0)` and `L(10)` calls, plus the Tally `ats` and `hot`. Budget for re-timing all of Sol2, not just inserting lines.

5. **sol2 L1 (first line): the ✕ marks the wrong slot.**
   - The red third H sits on slot 1 (x ≈ 476–548, y ≈ 126), but `<Label x={CX + 150} y={110}>✕` lands above slot 4, which holds a legal HH.
   - It reads as "this HH is wrong".
   - Move it to `x={566} y={112}`: right of the red tile, above wall 1, whose top is y = 190.

**After the MUST fixes (runtime and description):** there are about 6 new lines (49 → about 55), so the video goes from 6:19 to about 6:46.
- Re-run tts.py, paste the new chapter lines into the meta.json description (every chapter from 2:31 on moves), and check every
  chapter is ≥ 10 s and the total is ≤ 7:00.
- If the total gets close to 7:00, cut item 2's new line first and keep the `256 − 112 = 144` row as a silent visual.
  All three numbers are already spoken on their own; item 2 is MUST only under the "and the reverse" rule.

## NICE

6. **traps L6: "sixteen each" has no where-from on screen.** "32" gets `2^5 = 32`, so give 16 the same treatment:
   - change the row to `T\`2^4 = 16\`` + "each";
   - say "…right after a tail, leaves four free flips: sixteen each, in five spots." (The four "?" tiles are already drawn.)

7. **variant-answer L2: the row-4 cells 8 / 4 / 2 / 1 appear but are never spoken.** Split the line:
   - "One to four flips give two, four, eight, fifteen lists. Only heads, heads, heads, heads is out."
   - "Sorted by how they end, four flips give eight, four, two and one." (Show the cells on the second line.)
   - Rows 5 and 6 are fine, since the voice reads their cells.

8. **sol1-columns L3–L4: the arrows and badges tangle.**
   - The `+T` badges sit on top of the crossing `+H` arrows (≈ x 240–440, y 740–800 in the still), so the +H badges overlap green lines.
   - Shift the `+H` badges about 24 px lower, or draw the +H arrows behind the +T arrows with a white halo on the badges.

9. **Near-twin 2026-11-18-coin-no-two-heads overlaps heavily.**
   - That video's variant (no three heads in 5 flips, 2 / 4 / 7 / 13 / 24, "sum of the THREE counts before it") is this video's table, rows 1–5.
   - Its "stopped one step early" trap matches the 81 trap here.
   - Its sign-off "Grab a real coin, test a few short lists" is close to "Flip a real coin eight times, and check your own list."
   - The streak table and walls-and-slots framing keep this one distinct enough to keep.
   - Change the sign-off, e.g. "Try banning two tails in a row next. Happy flipping!" (keep `SignOff text="Happy flipping!"`).
   - Publish the two at least a week apart.
   - Optionally, add a line to the description: "Warm-up: no two heads in a row (seven flips)".

10. **traps L5: a near-empty card for 5.5 s.** Only the "C 144" chip and the heading show, because the tiles start at
    `Win from={L(5)}`. Start the first tile row (`HHH?????`) at `w(4, 'where')`, so the row builds as "by where the three heads start" is said.

## Fixed
1. done: traps L5 now "One hundred forty-four? That's what you'd get if you counted the bad lists by where the three heads start."
2. skipped (length budget): no new spoken "256 - 112" line; the `256 - 112 = 144` row stays on screen in the 144 story.
3. done: traps L4 uses 149 first ("we found 149 good lists, so only 107 are bad"); green card rows `good lists: 149`, `256 - 149 = 107 bad`.
4. done: Sol2 split into 15 lines, each count has a KaTeX where-from row timed to words.json; all line indices re-keyed.
5. done: the red-H check mark moved to x=566, y=112.
6. done: `2^4 = 16 each` row; line says "leaves four free flips: sixteen each, in five spots" (trimmed to keep the caption at 2 lines).
7. done: variant-answer L2 split; row-4 cells 8/4/2/1 now timed to "Sorted by ending, four flips give eight, four, two and one."
8. done: +H badges moved lower along the arrow (lt 0.7 -> 0.8); some crossing remains but badges no longer sit on the +T arrows.
9. done: sign-off now "Next time, try no two tails in a row. Happy flipping!" (hooks.txt line 87 updated); description note about the warm-up skipped (that video may not be live).
10. done: first tile row of the 144 story starts on "where".
Length: 402.8 s (6:42.8). Trimmed "Welcome back!", "Here's a check:", "The big idea:", "totals", and shortened the Sol2 closing line. Chapters in meta.json description updated.
