# Review: 2026-12-15-three-tower-last-digits (Opus reviewer)

Math: re-solved blind. Ladder 3, 9, 81, 561, 721, 841, 281, 961, 521, 441, 481 correct; 3^20 → 401, (1+400)^5 → 001,
401 × 81 = 32,481; variant 13^4 ≡ 3^8 (561), so 13^(2^10) ≡ 3^(2^11) = 481² → 361. verify.py passes (481 / C, variant 361).
Trap stories E (3^32), B (3^64), D (3^256 = 3^(4^4)), A (…41 vs …81 two-digit loop) are all true as spoken.
No leaks: 481 / ✓ only at sol1-square L8, 361 only at variant-answer L5, pause scenes clean, thumb clean.
Layout: everything above y ≈ 860, no clipping, captions ≤ 2 lines, text ≥ 48 px. Items keyed to the last word of a line
(sol1-check L1's 5th "81", L2's "rung 10" + ✓, sol2-laps L6's "= …401 × 81") appear right on that word (checked at
frames 3912 / 4170 / 6738). Packaging: question + choices at 5.4 s, intro 5.4 s, title 48 chars, chapters all ≥ 10 s,
"(Level 5 of 5)", pinned comment, duration ≈ 5:41. No wording copied from 2026-12-15-cube-last-three-digits.

## Fixes

1. **MUST: intro L1 (hook shape repeats a hook that was already corrected).** "Gita dares you to find … Can you?" has the same
   dare + "Can you?" shape as balance-tips-left's "Odette bets you can't … Can you?", which was rewritten for exactly
   that reason (hooks.txt). "Can you …" is also already used by Nestor, Elsa and Gwen. New line (11 words, no method, no size of the answer):
   **"Gita's number has four hundred eighty-nine digits. Name its last three!"**
   (3^1024 has ⌊1024·log10 3⌋ + 1 = 489 digits; add that check to verify.py.) Shown == said: put a small grey
   "489 digits" label under the grey "…" tiles, timed to "four hundred eighty-nine". Move the `?` pulse to "last three".
   Update the hooks.txt row. If you'd rather not add a number: "Gita wrote down a monster number. What are its last three digits?" (12 words).

2. **MUST: sol2-laps L1 (unexplained jump).** "So each four hundred one adds four hundred" skips the step that times 401 = the number
   plus 400 times it. Kids will miss why "×401" becomes "+400". Split into two lines:
   L1a "Times four hundred one is the number, plus four hundred times the number."
   L1b "If it ends in zero one, that extra part ends in four hundred. So each four hundred one adds four hundred."
   Visual: before the current `…01 × 400 = …400` row, add the row `N \times 401 = N + N \times 400` (KaTeX 72 px, y ≈ 120,
   then push the existing two rows down 110 px). They still end above y 500.

3. **NICE: sol2-laps (L2, L4, L7, L8) "zero, then zero, then one" respelling.** It reads oddly 4 times in a row ("zero, then
   four, then nine" once). sol2-find L1/L2 already say "zero, zero, one" with commas. If that version passed the TTS check,
   use it everywhere. Otherwise keep it only in sol2-laps L3 (the reveal) and say "ends in double zero one" in L4 and L8.

4. **NICE: sol1-square L2, L3, L5: counter label reads "squarings:" with nothing after it.** It looks broken next to "5 / 10"
   and "9 / 10". When `cur` is empty, hide the "squarings:" text and show only the dots, or start the label at the first spoken count.

5. **NICE: sol1-check L2: "eight more" is spoken but not shown, and the strip is not linked to the ladder.** Under the
   two braces, add one label "+8 = 2 loops" (56 px, violet, y = CY + 165 + 70) at "eight more". Optional: small grey
   rung numbers 2…10 under each chip (52 px).

6. **NICE: sol2-laps L4–L5: odometer is still labelled `3^{100}` while the lines talk about `3^{1000}`.** At "three to the
   thousandth" (L4), change the label to `3^{1000}`.

7. **NICE: variant-answer L5: the green ladder's rung 11 stays a dashed "?" after 361 shows on the purple rung 10.** They are the
   same number: at the end of L5, fill the green rung 11 with 361 too (same pop, at the chime).

## Fixed
1. done: intro L1 now "Gita's number has four hundred eighty-nine digits. Name its last three!" (5.1 s); grey "489 digits" label under the tiles at the spoken number, "?" pulse on "last three"; verify.py checks 489 digits via floor(1024 log10 3)+1; hooks.txt row appended.
2. done: sol2-laps L1 split into two lines; new row N x 401 = N + N x 400 on top, other rows pushed down; all later cues in Laps re-indexed.
3. done: "zero, zero, one" in L4 and L8 (the reveal L3 keeps "zero, then zero, then one"; "thousandth" line with the commas failed the voice check, so it was kept as before).
4. done: "squarings:" label hidden until the first count shows.
5. done: "+8 = 2 loops" label at "eight more" in sol1-check (rung numbers skipped).
6. done: odometer label switches to 3^1000 at "thousandth".
7. done: green rung 11 fills with 361 at the chime.
Voice check all lines match, name_check ok, words.json rebuilt, meta chapters updated; duration 5:47.6.
