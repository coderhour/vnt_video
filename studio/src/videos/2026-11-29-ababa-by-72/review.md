# Review: 2026-11-29-ababa-by-72 (independent, Opus)

Verdict: **FIXES: 1 MUST + 5 NICE**. Math is correct. No answer leaks found. Packaging passes.

## Checked and OK
- **Math, solved blind:** A is even (last digit) and not 0, and 3A + 2B must be a multiple of 9. That leaves (2,6), (4,3), (6,0), (6,9), (8,6).
  Of the endings 262, 434, 606, 696 and 868, only 696 = 8 × 87 passes. So the number is 69696 = 72 × 968, and A + B = **15**.
  Sol2 has exactly ten ABA multiples of 8 with A even (232, 272, 424, 464, 616, 656, 696, 808, 848, 888). Their digit totals are
  12, 20, 16, 24, 20, 28, 36, 24, 32 and 40, so only 36 works. The variant AABAA gives the pairs (2,1), (4,2), (6,3), (8,4). Only 488 = 8 × 61 passes, so the number is 88488 and A + B = **12**.
  Every trap story holds as spoken: 27272 (272 passes the 8 test, digit total 20), 84848 (digit total 32), 99999 (odd),
  898 fails the 8 test, and 98989 is odd. `verify.py` passes: answer 15, variant 12, 49 lines.
- **Last-word reveals the builder never saw in stills** (I rendered frames 2597, 3392, 6386, 8014, 8320, 8640, 10634 and 11034). All of them land and sit cleanly:
  the `A = 8` chip, `= 42`, the 888 chip, `8+4+8+4+8 = 32` with `÷9 ✗` on the 12 trap, the red "odd" tile plus "last tile odd" on the 18 trap
  and on 98989, the `898 ÷ 8 ✗`, the variant strip flipping to 8 8 4 8 8 with the 88488 chip, and the "the ending" bracket in the recap.
  Nothing collides, and everything stays above y ≈ 860.
- **No leaks:** before the pause nothing appears except 72, the choices and the place numbers. 696, 69696 and 15 come in on their own lines. 15 comes in only on "Fifteen!".
  The variant shows no choices, and 488, 88488 and 12 come in on their own lines. There is no figure, so the off-scale check doesn't apply.
- **Choice chips hidden from sol2 on:** this is fine. Each trap card has its own red value pill (9 → 12 → 18 → 17), and the pills already voiced dim, so
  the viewer always sees which wrong choice is being explained. A chip row on top of that would only crowd the card. The row should stay hidden in the variant, because 12 is the variant's answer.
- **Packaging:** the intro is 7.6 s and the question card plus choices are up at 7.6 s. The hook ("Kenji's lock code…") is a real-world setup that
  matches no other hook in hooks.txt, names no method and rules out no choice. The title is 55 characters, puts the hook first, ends "| AMC 8 Divisibility" and has no answer.
  The thumb "Which Two Digits?" shares no key word with the title, reads at phone size and shows no answer. The description has the hook, the skill-check line and "(Level 5 of 5)".
  All chapter times match timeline.json (0:56 / 3:04 / 3:55 / 4:49 / 5:13 / 6:00), and every chapter is ≥ 10 s. The pinned comment is present. Duration is 6:23.
- **Near-twin consecutive-digits-by-36:** the overlap is acceptable. The structures are alike (split the divisor, digit-sum test plus ending test), but that is inherent.
  The wording differs: different hook pattern (story vs. question), different sign-off, and this video never says "Choice X". The only shared phrasing is the
  "share no factor" idea (item 3), and the two titles share only the search tail "AMC 8 Divisibility", which is fine.

## Fixes
1. **MUST — sol1-nine L1: the 9 rule is used but never stated.** Right now the line says "add up all five digits" but never what the total has to be. A kid who
   doesn't know the rule can't follow "an even multiple of nine" in L3. (The 8 test, by contrast, gets its reason: "1000 is a multiple of 8".)
   New line: **"Now the nine test: the digit total must be a multiple of nine. Here it's three A plus two B."**
   (Caption: "Now the 9 test: the digit total must be a multiple of 9. Here it's 3A plus 2B." This is 2 lines.) The screen already shows
   `A + B + A + B + A = 3A + 2B`, which keeps the "where from". Re-point the `wf`/`sq` cues for this line (the 3A + 2B slide now lands on "three A plus two B").
   Same line count, about the same length.
2. **NICE — sol2 L5 (the split line).** It leaks nothing: 69696 and 15 were already revealed in sol1. But "a multiple of nine, thirty-six" runs on
   (only about 0.25 s between "nine" and "thirty-six", so it can be heard as "nine thirty-six"). Also, the list on screen shows the three-digit *endings*, so a kid
   may add 6 + 9 + 6 = 21 and get confused. Suggested: **"Only one full number passes: six, nine, six, nine, six. Its digit total is thirty-six."**
   This matches the screen order: the 69696 chip at y 550 comes before `3A + 2B = 36` at y 650. Optionally, L4 could become "Now the nine test on all ten full numbers."
3. **NICE — sol1-split L2: "Eight and nine have no factor in common" isn't exactly true, because both have the factor 1.** Say "**Eight and nine share no factor bigger than one, so
   passing both tests means passing seventy-two.**" Change the label under `72 = 8 × 9` to "8 and 9 share no factor > 1".
4. **NICE — sol1-nine L5/L6: why the other A's drop out.** A = 8 is missing from the 18 list and A = 2, 4 from the 36 list, and the video never says why.
   For L6, if the caption still fits on 2 lines: "Thirty-six: A is six and B is nine, or A is eight and B is six. Smaller A's would need B over nine."
   Keep "That's five candidates!" in the scene by moving it into the badge's pop (or keep the current line if the caption would wrap to 3 lines).
5. **NICE — traps L4 (12):** colour `= 32` red, to match the red `= 20` in the 9 trap (it is the failing total).
6. **NICE — intro hook / thumb.** "zigzags between two digits" quietly assumes A ≠ B. The bank's question doesn't say so, but the claim is true of
   the answer, so it's harmless. On the thumb, the small orange "?" under the strip floats on its own. Either drop it or tuck it into the
   strip's bezel corner.

## Fixed
1. MUST sol1-nine L1: done (states the 9 rule; sum slide keyed to "must be", 3A + 2B to "three A plus two B").
2. sol2 L5 split line + L4 ("full numbers"): done.
3. sol1-split L2 "share no factor bigger than one" + label "8 and 9 share no factor > 1": done.
4. sol1-nine L6 "Smaller A's would need B over nine": done (5-candidates badge now pops on "smaller"); 18-list A = 8 left unexplained by this line.
5. traps L4 `= 32` red: done.
6. Thumb floating "?" dropped: done; the "zigzags between two digits" hook left as is (harmless).
Re-voiced, tts --check and name_check pass, words.json rerun, chapters re-copied (3:06 / 3:57 / 4:51 / 5:14 / 6:02), stills reviewed. Duration 6:24.
