# Review: 2026-12-15-balance-tips-left (Opus, independent)

Verdict: **FIXES 2 MUST + 5 NICE**. Math is right: I re-solved it blind and got 223 (ties t_k = 1, 1, 3, 7, 19, 51; (364 + 82)/2).
I also re-checked the variant (40 − 5 = 35), and `verify.py` passes. Every trap story is true as spoken (A = (364−82)/2, B = 364/2,
D = (364+164)/2, E = 364). The reworded TTS lines keep their meaning: sol1-swap L2 is the pan-swap pairing of the six non-ties, and
sol1-table L3 is "(243+51)/2 = 147", with the \dfrac on screen. Nothing leaks before the pause: the choice chips stay neutral, the
balance is not to scale, the variant card has no numbers, and 223 / ✓ C first appear on sol1-table L5 with the chime at the end
of the line. The question card and choices are up by ~6 s, the intro is 6 s, the total runs 5:55, the chapters match timeline.json
(each ≥ 10 s), the title is 58 chars, the thumb hook shares no word with the title, and meta.json is valid.

1. **MUST: intro L1 hook is a near copy of another batch hook.** "Odette bets you can't crack her six-weight balance puzzle.
   Can you?" uses the same template as three-tower-last-digits ("Gita dares you to find … Can you?"), and keep-flip-or-reroll
   also ends "Can you outsmart Bob?". Replace it with (11 words, no size claim, no method):
   `"Odette has six weights and one balance. How many ways tip left?"`
   In `Composition.tsx`, change the intro's "Can you?" pill to "Tip left?" and cue it on "tip left". Re-voice the intro and
   update the hooks.txt row, meta (pinned comment unchanged), and script.md.
2. **MUST: sol2 L2 says the ties of the 1 g and 3 g rows "were one, one", but no line ever showed them.** sol1-small only gave
   their *good* counts, and sol1-ties starts at "3 small weights". The brief asked for this note on screen and it wasn't built.
   No narration change is needed. In `Sol2`, add two muted 48 px labels on the free left side, each shown as its tie value
   appears: "1 g row: nothing to place (0 vs 0)" at (60, 300), start `T1[0]`, and "3 g row: the 1 g stays off" at (60, 360),
   start `T1[1]`. Hide both at `g(2, 'take', 0, -4)`, before the bar (y 380+) and the rows at y 530+ come in.
3. NICE: mixed captions "one" / "1" (`caption_digits` leaves "one"). Add `captions` overrides so each line reads the same way:
   sol1-key L1 "…below 81: 1 + 3 + 9 + 27 is 40." · sol2 L2 "The ties, row by row, were 1, 1, 3, 7, 19 and 51. That's 82." ·
   variant-answer L1 "8 beats 1 + 2 + 4, which is 7. …" · variant-answer L2 "The left pan is heavier in 1 + 3 + 9 + 27
   placements. That's 40." Keep "one way" / "one weight" as words.
4. NICE: variant-answer L2, "one plus three plus nine plus twenty-seven placements": the kid has to remember sol2's "row totals"
   to see why. Add a muted 48 px label under the row at (480, 830): "heaviest 1, 2, 4, 8 g: 1, 3, 9, 27 placements",
   shown on "placements". No narration change.
5. NICE: sol1-swap chips "left ahead" / "right ahead". Here "ahead" means *more small weights*, but a kid can read it as
   "heavier", which is the other condition. Rename the chips "left has more" / "right has more" (same slots, 48 px). The voice
   can stay.
6. NICE: sol1-small L2, the table's placements cell "3" for the 3 g row is never said. Either show the cell at L3, together with
   the 9 g row's "9 placements", or leave it. It is harmless but breaks shown == said.
7. NICE: the thumb's balance has no stand: the beam floats, and the "3 g" floats under the left pan with no shelf. Draw the post
   from the pivot (x ≈ 920) down to a base at y ≈ 600, and set the 3 g on that base, as the intro does. The hook "Heavier AND
   More?" reads well at phone size and shows no answer.

## Fixed
1. done: intro re-voiced "Odette has six weights on a balance. In how many ways does it tip left?" ("ways" first heard as "weights" in the brief's wording, so reworded); pill "Tip left?" cued on "tip left"; hooks.txt row appended; intro 5.7 s.
2. done: two muted 48 px tie labels in Sol2 (1 g row, 3 g row), hidden before the bar.
3. done: caption overrides for sol1-key L1, sol2 L2, variant-answer L1/L2.
4. done: muted label "heaviest 1, 2, 4, 8 g: 1, 3, 9, 27 placements" on "placements" (at x 900, y 600 so it clears the captions).
5. done: chips renamed "left has more" / "right has more".
6. done: the 3 g row's "3" placements cell now appears with the 9 g row's "9" (L3).
7. done: thumb balance has a post and base, 3 g sits on it.
