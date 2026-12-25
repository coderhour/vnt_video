# Builder brief: 2026-12-25-next-door-coins-45-gaps

Question `amc_practice_amc10_number_theory_template:c1-582` (AMC 10, level 4).
Prompt: Coins come in a cents and a+1 cents for some whole number a > 1. Exactly 45 positive amounts cannot be paid. What is the largest amount that cannot be paid? Choices A 45, B 79, C 89, D 90, E 109. **Answer 89 (C)**, with a = 10.
Core trick: k coins pay every amount from ka to k(a+1); the gaps between these blocks shrink a−1, a−2, …, 1, so the sum 45 gives a.
Variant: coins a, a+1, a+2 cents, exactly 16 amounts can't be paid → a = 8, largest **31**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **real-world setup** (as assigned): a gumball machine with 4¢ and 5¢ coins.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Two Coins, 45 Prices You Can't Pay | AMC 10 Number Theory". **Thumb hook: "Which Is Last?"**
Pairs considered: (1) the chosen one; (2) "45 Prices You Can't Pay: The Last One? | AMC 10 Coins" + "Think It's 45?"; (3) "A Gumball Machine That Hates 11¢ | AMC 10 Number Theory" + "Why Not 11?"; (4) "Next-Door Coins, 45 Gaps | AMC 10 Coin Problem" + "Where's It End?"; (5) "The Gaps Keep Shrinking | AMC 10 Number Theory" + "Which Is Last?".
(1) beat (2) because the thumb asks a new question instead of repeating the title's 45; (3) sells the small example, not the problem; (5) gives the method away.
Closest existing videos (not duplicates): `2026-12-22-mystery-coin-last-gap` (7¢ and b¢, remainder columns, a range for the last gap), `2026-11-19-coin-problems` (the general formula; its example 3 goes from a count plus a sum of the sizes). Here the method is shrinking gaps and two staircases, so do NOT reuse their remainder-column picture for Solution 1.

58 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Payable amounts = green tiles `#21c45d`. Amounts that can't be paid = red tiles `#ef4343` (with a small ✗, so colour is not the only cue). Coin a = purple `#7b61ff`, coin a + 1 = orange.
- Outside the choice row, **never show 89 or highlight C before `sol1-last[4]`**. In `sol1-last[2]`–`[3]` that tile shows "?" with a dashed outline.
- Never show a = 10, 10¢ or 11¢ before `sol1-solve[2]`. Until then label blocks with a, 2a, 3a, or use the 4¢/5¢ example.
- Never show 31 as the variant's answer before `variant-answer[6]`: that tile is "?" in line 5. Never show 8, 9, 10 as its coins before `variant-answer[4]`.
- In `asked` and `question` don't draw a strip for the real coins: only "a¢" and "a + 1¢" coins and a row of 45 small red dots (5 rows × 9).
- 0 is payable (no coins) but it is not a "positive amount": tile 0 appears only in Solution 2.
- Maths ≥ 48 px, stage above y ≈ 860, rows end before x ≈ 1880. In JS strings double the KaTeX backslashes.

## Figures
**Strip A (4¢ and 5¢)**: tiles 1–20 in one row, 84 px each (1680 px wide, x from 120). Green 4–5, 8–10, 12–15, 16–20. Red 1–3, 6–7, 11. 15 and 16 are neighbours with no gap: show a thin divider between the 3-coin block and the 4-coin block.
**Strip B (10¢ and 11¢, zoomed)**: tiles 78–101, 70 px each (1680 px), "…" at both ends. Red 78, 79, 89. Green 80–88 (8 coins), 90–99 (9 coins), 100–101 (10 coins, goes on). 48 px digits do not fit three-digit tiles: use about 34 px inside the tiles, and put the spoken ends (80, 88, 90, 99, 100) as ≥ 48 px labels above.
**Rectangle R4**: 3 rows × 4 columns: 0 1 2 3 / 4 5 6 7 / 8 9 10 11. Green 0 / 4 5 / 8 9 10. Red 1 2 3 / 6 7 / 11.
**Rectangle R10**: 9 rows × 10 columns, square tiles about 66 px (660 × 594). Row k (from 0): the first k + 1 tiles green, the other 9 − k red. Leave the tiles unnumbered; number only 0 (top left) and, when spoken, 89 (bottom right).
**Strip C (8¢, 9¢, 10¢)**: tiles 1–34, about 50 px each (1700 px). Red 1–7, 11–15, 21–23, 31. Green 8–10, 16–20, 24–30, 32–34 ("…" on the right). Number only the spoken tiles, as big labels above or below.

## Scenes
**intro** (≤ 8 s). Frame 0: a gumball machine with a coin slot, one 4¢ and one 5¢ coin beside it, a price tag "11¢".
- line 0: the two coins bounce. line 1: price tag 11¢ gets a red ✗. Small working under it: 4 + 4 = 8, 4 + 5 = 9, 5 + 5 = 10, 4 + 4 + 4 = 12.

**question**: the FULL question card is up from line 0 (two coins "a¢" and "a + 1¢", the text, the choice row). line 1 highlights "Exactly 45", line 2 highlights "largest", line 3 lights each choice as read, line 4 (name line) nothing new.

**asked**
- line 0: pairs of neighbour coins flick past: "4¢ 5¢", "6¢ 7¢", "? ?" (don't show 10 and 11).
- line 1: "as many as you like" with coin stacks; 45 red dots with the counter "45 can't be paid". line 2: the last dot gets a ring and "?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-small** (chapter): Strip A, all tiles grey at the start.
- line 0: 4¢ and 5¢ coins. line 1: tiles 4–5 turn green, bracket "1 coin".
- line 2: 8, 9, 10 green one at a time with 4 + 4, 4 + 5, 5 + 5 (one 4 flips into a 5 each time, "+1"). Bracket "2 coins".
- line 3: 12–15 "3 coins", then 16–20 "4 coins". line 4: 1 2 3, then 6 7, then 11 turn red on the words.
- line 5: gap labels 3, 2, 1 pop under the red runs.

**sol1-why**: general picture: green blocks on a number line, purple marks at a, 2a, 3a equally spaced (draw it with a = 6: blocks 6–7, 12–14, 18–21, 24–28, 30–35; red runs 5, 4, 3, 2, 1; no plain numbers, only a-labels).
- line 0: stack of k coins; "2 coins: 2 swaps → 3 amounts", "3 coins: 3 swaps → 4 amounts".
- line 1: equal arrows of length a between the block starts.
- line 2: one arrow split into block + gap: "block + gap = a"; block +1, gap −1.
- line 3: first red run labelled "1 … a − 1", count "a − 1". line 4: red runs labelled a − 1, a − 2, …, 1.

**sol1-solve**
- line 0: (a − 1) + (a − 2) + … + 1 = 45. Below it a running row: add 1, 2, 3, 4, 5 → totals 1, 3, 6, 10, 15.
- line 1: add 6, 7, 8, 9 → 21, 28, 36, 45; the added 9 is circled.
- line 2: a − 1 = 9 → a = 10; the mystery coins flip to 10¢ and 11¢.

**sol1-last**
- line 0: nine red bars of lengths 9, 8, …, 1 in a row, alternating with narrow green blocks "1 coin", "2 coins", … The first bar sits just before "1 coin".
- line 1: ring on the ninth bar, just before "9 coins". line 2: Strip B: "8 coins: 8 × 10 = 80 to 8 × 11 = 88", "9 coins: 9 × 10 = 90 to 9 × 11 = 99". The tile between them is "?".
- line 3: "10 coins: 100 to 110", and "11 coins: 110 to 121" to show the overlap.
- line 4: "?" turns into red **89**, answer chip **89 · C**, light confetti, chime at the END of the line.

**sol2-small** (chapter): R4.
- line 0: Strip A's amounts drop into rows of 4 (0–11), uncoloured. line 1: 4, 5, 8, 9, 10 turn green, then 0 with "0 coins".
- line 2: green outline, labels 1, 2, 3 on the left. line 3: the rest turn red, labels 3, 2, 1 on the right; a copy of the red staircase lifts, turns 180° and lands exactly on the green one, then goes back. (A half turn, not a flip.)
- line 4: "6 + 6 = 12 squares", "0 to 11"; tile 11 pulses.

**sol2-big**: R10, but show it only as "rows of a" at first (columns bracket labelled a, no 10).
- line 0: rows appear one by one: one more green, one less red. line 1: last row, one red tile, ring and "?".
- line 2: counters "45 red" and "45 green". line 3: "45 + 45 = 90 squares", "0, 1, 2, …, 89"; the ringed tile becomes 89, chip **89 · C**, chime at the END.
- line 4: small card: ab − a − b = 10 × 11 − 10 − 11 = 110 − 21 = 89 ("two coin sizes with no common factor").
- line 5: tip card: "Know the count, not the coins? Use the staircases."

**traps** (chapter): choice row on top from the first frame, C green. One card per line, order A, B, D, E.
- A: ✗ 45 = how many. ✓ the largest one. B: end of Strip B: 78, 79 red, then 80–88 green, then 89 red: "79 < 89".
- D: ✗ "squares 1 to 90". ✓ squares 0 to 89. 9 × 10 = 90 can be paid. E: ✗ 10 × 11 − 1 = 109. ✓ 9 × 11 + 10 = 99 + 10 = 109 can be paid.

**variant** (chapter): new card with three coins a¢, a + 1¢, a + 2¢; line 1: "exactly 16 can't be paid", "largest = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-answer**
- line 0: "1 coin: a, a + 1, a + 2 (3 amounts)", "2 coins: 2a to 2a + 4 (5 amounts)". line 1: gaps a − 1, a − 3, a − 5, …
- line 2: 2 = 2; 2 + 4 = 6; 2 + 4 + 6 = 12; 2 + 4 + 6 + 8 = 20; 16 is crossed out between 12 and 20. line 3: 1 + 3 + 5 + 7 = 16 ✓.
- line 4: the biggest gap is a − 1 = 7 → coins 8¢, 9¢, 10¢. line 5: Strip C, "3 coins: 24 to 30", "4 coins: 32 to 40", next "5 coins: 40 to 50" (they touch, so no more gaps); the tile after 30 is "?".
- line 6: "?" becomes **31**, chime at the END of the line.

**recap** (chapter): line 0: red bars 9, 8, …, 1 shrinking away. Line 1: "9 + 8 + … + 1 = 45 → 10¢ and 11¢", then the last bar, one tile, glows: 89. Line 2: `SignOff`. Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: the letter "a" in "a cents", "a minus one" (must be the letter name, not the article). If one mishears, say "size a" and change its key in `captions` too. `captions` already hold the digit forms.
Copy the sfx files and `FREESOUND-CREDITS.md` into `public/<slug>/sfx/`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Which / Is Last?" at 96 px, "Last?" in red. Figure: two big coins side by side, "a¢" purple and "a+1¢" orange, above a thick strip of 7 tiles: red ✗, red ✗, green ✓, green ✓, green ✓, green ✓, and a bigger red tile "?" on the right. No numbers on the tiles, no 89, no choices.
