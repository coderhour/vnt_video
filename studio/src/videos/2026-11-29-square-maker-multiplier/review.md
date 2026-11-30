# Review: 2026-11-29-square-maker-multiplier (independent, SKILL §8)

Verdict: **FIXES 3 MUST + 5 NICE**. No math error.

## Verified
- Math: re-solved blind. Square-free k ≤ 100: 100 − 25 − 11 − 4 − 2 + 2 + 1 = **61** (C). Variant 1..50: 50 − 12 − 5 − 2 − 1 + 1 = **31**.
  `verify.py` OK. "Every other pair lands past 100" holds (next smallest overlap 4·49 = 196). Trap stories hold as spoken:
  A 39 = the complement; B 58 = no add-back; D 63 = 61 + 2 (49, 98); E 66 = 100 − 25 − 11 + 2.
- No answer leak before either pause (no 4/9/25/49, no grid, no 61 before try1; variant shows only the prompt before try2).
  "= 61", the C ✓ and the badge appear on/after the spoken "Sixty-one". Same for 31.
- Packaging: intro 7.6 s; question card + choices on screen at 7.6 s; the hook doesn't leak and its wording differs from the other
  hooks in hooks.txt; "Ruby" is fine (step-lists-to-100 uses Iris). Title 59 chars, the hook first (37), ends "| AMC 8 Number Theory", no answer.
  Thumb "Its Own Multiplier?" shares no key word with the title, reads at phone size, no answer. The description follows §7 and ends
  "(Level 5 of 5)". Chapters 0:00 / 1:17 / 3:18 / 4:12 / 4:59 / 5:21 / 5:50 match the scene starts, and the shortest runs 21 s. pinned_comment is present and matches the pause
  card. Duration 6:11.
- Nothing below y ≈ 860. Every caption fits in 2 lines.

## Fixes

1. **MUST: traps, card E: two labels on one line make a false sentence.** `"only 4 and 9"` (x 28, y 168) and `"sneak through"`
   (x 420, y 168) share a baseline, so the card reads "only 4 and 9 … sneak through", the opposite of the point.
   Fix: put the condition in the head, `head="E · 66 · only 4 and 9"` (fits at 60 px in 880), delete the separate
   "only 4 and 9" Label, and move `"sneak through"` to (x 28, y 168) (start unchanged, `w(5,'sneak')`) so it heads the chip row.
   Re-space the chips (item 2). Check with one `traps` still.

2. **MUST: traps, card B: "taken away twice" runs into the card's right border** (Label at x 465, y 241 ends at about x 880 = the border).
   Also the chips in B, D and E touch each other (step 132 for chips about 126 px wide, "100" about 158 px wide, so it overlaps).
   Fix: B: chips at x 28 / 178 / 348 ("100" is wider), and move the "taken away twice" Label to (x 330, y 168), next to "no add-back".
   D: 98 chip at x 178, "slip through" at x 340. E: chips at x 28 / 178 / 328 / 478 / 628 (the last ends at about 754 < 880).

3. **MUST: sol1-why L7: the rule a kid will remember isn't the whole truth.** "Squares like 16 or 36 don't need their own check.
   Anything they divide, 4 divides too." 81 ≤ 100 is a square that 4 doesn't divide. The count is fine (9 catches it), but the
   reason taught generalizes wrongly, and L6 jumps from 49 to 11² without saying why 64, 81 and 100 are skipped.
   New L7 line: "Squares like sixteen or eighty-one need no check of their own. Sixteen hides a four, and eighty-one hides a nine."
   (caption: "Squares like 16 or 81 need no check of their own. 16 hides a 4, and 81 hides a 9.")
   Screen: change the L7 pairs to `16 → 4` and `81 → 9` (keyed to 'sixteen' / 'eighty-one'). Replace the two labels with one 56 px
   label at (640, 650): "every square hides 4, 9, 25 or 49" (start at 'hides'). Re-voice `sol1-why` line 7 and refresh words.json
   (`sol1-why:6`), then re-time the scene.

4. **NICE: decision on the 1–100 grid numbers (30 px): keep them, slightly bigger.** No sieve line needs the kid to *read* a cell.
   Every count (25, 11, +9, +3, +2, 39, 61) is ≥ 56 px in the right column, and the cells the narration names (36, 72, 25/50/75/100, 49/98)
   are found by the amber pulse and the 1.16× scale. 48 px can't fit: 100 cells inside the stage above 860 force cells of about 66 px, and
   "100" at 48 px is about 80 px wide. Taking the numbers out would make "36 and 72 are already crossed out" impossible to check.
   Fix: `fontSize: 34` in `Grid` (the largest at which "100" stays inside the 62 px cell; check one `sol1-sieve` still).
   Optional: a 48 px chip "36, 72 already out" at (x 1330, y 315), shown at 'thirty-six' in sieve L3 (it sits to the right of
   "multiples of 9: 11", so nothing has to move).

5. **NICE: sol1-sieve: the header stays "Cross out multiples of 4"** while the 9, 25 and 49 multiples are struck.
   Fix: Label text "Cross out multiples of 4, 9, 25, 49" (56 px from x 900 ends about x 1800, clear of the 61 badge at y ≥ 260), or swap the text
   at `w(2,'nine')`.

6. **NICE: sol2 L8: the "When to use it" label (y 665) sits right under the choice row (y 570, bottom about 660).**
   Fix: `end={at(scene, 7)}` on that `ChoiceRow` (the "= 61" stays), or move the label and chip to y 690 / 760.

7. **NICE: sol2: `+ 2` / `+ 1` both pop in at 'back' in L4**, before "plus two plus one" is spoken in L6. Low priority, as the voice says "add those
   three back". Optional: `+ 2` start `w(2,'twice')` … or leave it.

8. **NICE: sol1-why L2 row reads "3× 3 = 9"** (the `3 \times` and `3` parts sit in separate spans with a 12 px gap, so the spacing is uneven). Fix: first part
   `T\`3 \\times\\,\`` or merge into one tex `3 \times ${vc(3)}` with the `= 9` part separate.

## Fixed
1. done: E card head "E · 66 · only 4 and 9", "sneak through" now heads the chip row (x 28, y 168).
2. done: B chips at 28/178/348, "taken away twice" at (370, 168); D 98 chip x 178, "slip through" x 340; E chips 28/178/328/478/628. Trap cards 342 px tall so chips clear the bottom border.
3. done: sol1-why L7 re-voiced ("Squares like sixteen or eighty-one need no check of their own. Sixteen hides a four, and eighty-one hides a nine."), caption updated, pairs 16 -> 4 and 81 -> 9, one 56 px label "every square hides 4, 9, 25 or 49"; tts check + name_check OK, words.json refreshed (also re-run first), chapters in meta.json description re-copied (3:19 / 4:14 / 5:01 / 5:23 / 5:52; duration 6:12.7).
4. done: Grid font 34 px (accepted exception to the 48 px rule). The optional "36, 72 already out" chip skipped.
5. done: sieve header "Cross out multiples of 4, 9, 25, 49".
6. done: sol2 ChoiceRow ends at line 8 (`end={at(scene, 7)}`).
7. skipped: low priority, narration says "add those three back".
8. done: L2 row merged into one tex `3 \times\, 3` + separate `= 9`.
