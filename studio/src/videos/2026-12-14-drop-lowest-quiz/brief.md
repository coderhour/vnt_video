# Build brief: 2026-12-14-drop-lowest-quiz

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-210` (difficulty 5). Answer **13** (choice C,
index 2). Variant (seven scores, mean 8, median 9; drop the lowest: mean 9, median 10) answer **19**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic, different problem): `2026-12-01-median-drops-and-climbs`** (seven different numbers, least sum,
median slides). Keep visuals different: that one used a slot row too, so here use **score cards** (paper quiz cards
with a folded corner, see below), a "points budget" bar in Solution 2, and different colours for the groups. Publish
spacing: not the same week.

**No figure.** The bank has no SVG. Nothing is drawn to scale (cards are all the same size; never make a card's height
or a bar's length proportional to a score before the pause), so there is no off-scale concern.

Bank prompt (verbatim on the question card): "Nine quiz scores, all whole numbers, have mean \(7\) and median \(8\). When
the lowest score is removed, the other eight have mean \(7.5\) and median \(9\). What is the greatest possible value of
the highest score?"
Choices (in this order, lettered A–E on the chips): A 11, B 12, C 13, D 14, E 16. The narration names choices by letter
("choice E, sixteen", "choice D, fourteen", "Choices A and B"), so the chips MUST show the letters.

Hook pattern: **surprise claim**. "Umar's median leaps from eight to nine, and he only dropped one quiz score!" It is
the problem's own data (true), makes no size claim about the answer, rules out no choice and names no method. Umar is
only the hook's character (the bank prompt names no one); the question card stays verbatim.

## TTS notes
- "seven and a half" is spoken; the screen shows 7.5 (never say "point five").
- "Choices A and B" / "choice E" / "choice D": if `--check` hears "a" for A, reword minimally ("Choices A and B" →
  "The first two choices") and list it.
- Lists "three, three, three, then ten, ten" must keep every number; if one drops, give them a noun ("three threes,
  then two tens") and list the change.

## Global rules
- Never show 13, a ✓ on the C chip, "50" as the small-score total, or slot nine's value before sol1-fill L6
  ("Thirteen!"). The lead-in line sol1-fill L5 shows `63 − 50 = ?` with a "?" only; 13 replaces the "?" on L6.
- Never show the lowest score 3 before sol1-totals L3, and never show slot six = 10 before sol1-medians L4.
- Pre-pause scenes (intro, question, asked, try1) show no 3, 10, 18, 60, 63, 50 or any filled slot.
- Never show the variant's answer 19, its lowest 2, 11, 37, 56 or 54 before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No `\tfrac`; use `7.5`
  (as in the prompt) or `\dfrac`. Never chain equations (`9×7=63`, then `8×7.5=60` as separate rows).
- Answer reveals (sol1-fill L6, variant-answer L5): soft chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.

## Shared visual: the score cards
Nine quiz cards in a row (each ~150×190 px, 24 px gap, rounded, white with a thin `#333` 15% border and a small folded
top-right corner), a small grey "slot 1" … "slot 9" label above each. Empty cards show a light grey "?". A value
"locks in" with a pop: big number (72 px), card border turns brand green `#0cc281` for fixed-by-a-clue slots (1, 5, 6),
purple `#7b61ff` for "pushed down" slots (2, 3, 4, 7, 8), and slot nine gets an amber `#f59e0b` "goal" outline with an
up-arrow. Removing slot 1: the card lifts and slides 40 px down, fades to 35 %, and a bracket labelled "the other 8"
spans slots 2–9. Row centered, y ≈ 380 (scale 0.8 when equation rows need room below).
Variant: the same row with 7 cards.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the nine "?" cards (no slot labels yet) and a chip "median 8" under card 5. A "Umar" name tag top-left.
On "only dropped one quiz score" (t ≈ 0.6) card 1 slides out and fades, and the chip changes to "median 9" (sitting
under the gap between cards 5 and 6, but NO bracket on the pair). Numbers: 8, 9. No choices yet (they come by ~8 s).

### question, 5 lines
Cards shrink to the top strip (scale 0.55, y ≈ 150, card 1 back in place); the full prompt card appears under it on L1
("Hi, I'm Vantee.") so the full question is on screen by ~5–8 s, choice row appearing on L1 as well (dimmed) so both are up
by ~8 s.
- L2: highlight "Nine quiz scores, all whole numbers", "mean 7", "median 8". Numbers: 7, 8.
- L3: highlight "lowest score is removed", "mean 7.5", "median 9". Numbers: 7.5, 9.
- L4: highlight "greatest possible value of the highest score".
- L5: choice chips light up one by one as said: A 11, B 12, C 13, D 14, E 16.

### asked, 3 lines
Cards back full-size at y ≈ 380 with slot labels.
- L1: an arrow "lowest → highest" under the row; card 5 gets a "median" tag. Numbers: 9 (as "9 scores"), 5 ("the fifth").
- L2: card 1 slides out; a bracket over the 8 left; a brace under the middle two of them (slots 5 and 6) labelled
  "average of the middle 2". A small chip "repeats OK". Numbers: 8, 2.
- L3: slot nine gets the amber goal outline + up-arrow, label "as big as it can be".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-totals (chapter "Solution 1: fill nine slots"), 3 lines
Two equation rows right of / under a small card strip.
- L1: row `9 × 7 = 63` with "total of all nine". Numbers: 9, 7, 63.
- L2: row `8 × 7.5 = 60` with "total of the other eight". Numbers: 8, 7.5, 60.
- L3: row `63 − 60 = 3`; then slot-1 card pops in green "3", label "lowest". Numbers: 63, 60, 3.

### sol1-medians, 4 lines
- L1: card 5 pops "8" (green), tag "median". Numbers: 5, 8.
- L2: card 1 (3) slides out/fades; bracket "8 scores" over slots 2–9. Numbers: 2, 9, 8 (labels "slot 2 … slot 9").
- L3: brace under slots 5 and 6 labelled "average 9", then the row `slot 5 + slot 6 = 18` (no `2 × 9 = 18` chain).
  Numbers: 5, 6, 9, 18.
- L4: row `18 − 8 = 10`; card 6 pops "10" (green). Numbers: 18, 8, 10.

### sol1-fill, 6 lines
Card 1 back in the row (3, green). Locked: 3, 8, 10.
- L1: cards 1, 5, 6 get a small lock icon; slot 9 amber goal outline pulses. Numbers: 3, 8, 10.
- L2: cards 2, 3, 4 fill with "3" one after another (purple), a little "≥ 3" tag under each before it fills.
  Numbers: 2, 3, 4 (slot labels), 3.
- L3: cards 7, 8 fill "10" (purple), "≥ 10" tags. Numbers: 7, 8, 6, 10.
- L4: row `3 + 3 + 3 + 3 + 8 + 10 + 10 + 10 = 50` (cards 1–8 glow). Numbers: 3, 8, 10, 50 ("four threes… three tens").
- L5: row `63 − 50 = ?`, card 9 shows "?". Numbers: 63, 50.
- L6: "?" → **13** in success green, card 9 pops 13, C chip gets ✓, chime at line end. Numbers: 13.

### sol1-check, 1 line
Card 1 slides out; bracket over the eight: `3 + 3 + 3 + 8 + 10 + 10 + 10 + 13 = 60` (one row, may scale to fit x ≤ 1880) and
the brace on slots 5–6 "8 and 10 → average 9" with a green check. Numbers: 3, 60, 8, 10, 9.

### sol2 (chapter "Solution 2: budget the eight"), 5 lines
Different look from Solution 1: a horizontal **points budget bar** (width 1400 px, "60 points") above the eight cards
(slots 2–9 only, slot labels hidden). This is after the pause, so keep the bar segments proportional to their values
(9, 8, 30 and 13 out of 60).
- L1: eight cards, the bar "budget: 60". Numbers: 8, 60.
- L2: middle pair (4th and 5th of the eight) highlighted: "8" then "10" with "average 9". Numbers: 9, 8, 10.
- L3: floor line "≥ 3" under all cards; cards fill 3, 3, 3, then 10, 10. Numbers: 3, 10.
- L4: rows `9 + 8 + 30 = 47` then `60 − 47 = 13` (bar: 47 used, 13 left for the top card, amber). Numbers: 9, 8, 30, 47, 60, 13.
- L5: a "When to pick it" pill: "a removal gives a smaller list with its own total".

### traps (chapter "Common traps"), 6 lines
Trap cards in error red, one per wrong choice, each with its choice letter chip.
- L1–L3 (E, 16): L1 a red card "E 16"; mini-row of nine cards with slot 6 = **9** (red outline). Numbers: 16, 9, 6.
  L2: row `3 + 3 + 3 + 3 + 8 + 9 + 9 + 9 = 47` then row `63 − 47 = 16`. Numbers: 47, 63, 16.
  L3: drop card 1; brace on slots 5–6: "8 and 9 → average 8.5" with a red ✗ "not 9". Numbers: 8, 9, 8.5 (spoken
  "eight and a half").
- L4 (D, 14): red card "D 14": row `63 − 14 = 49`, then "smallest total of the other 8 = 50" and `49 < 50` with ✗.
  Numbers: 14, 49, 50.
- L5 (A 11, B 12): two cards, NOT red: neutral grey with a small green "possible" tag. Show the two full lists:
  `3, 3, 3, 5, 8, 10, 10, 10, 11` (under A) and `3, 3, 3, 4, 8, 10, 10, 10, 12` (under B), with the raised card
  highlighted. Numbers: 11, 12, 3, 5, 4.
- L6: both get the tag "works, but not the greatest"; a small arrow up to "13". Numbers: none new.

### variant (chapter "Your turn: seven scores"), 3 lines
A variant card with the question text: "Seven quiz scores, all whole numbers, have mean 8 and median 9. When the lowest
score is removed, the other six have mean 9 and median 10. What is the greatest possible value of the highest score?"
Highlight each clause as said. A row of 7 "?" cards above. No choices.

### try2 (pause, hold 5)
Variant card + `<Countdown seconds={5}>`.

### variant-answer (chapter "Seven scores: the answer"), 5 lines
7-card row.
- L1: rows `7 × 8 = 56`, `6 × 9 = 54`, `56 − 54 = 2`; card 1 pops 2. Numbers: 7, 8, 56, 6, 9, 54, 2.
- L2: card 4 pops 9; card 1 fades out; brace on slots 4–5: `slot 4 + slot 5 = 20`. Numbers: 4, 9, 1, 5, 20.
- L3: row `20 − 9 = 11`, card 5 pops 11; cards 2, 3 fill 2; card 6 fills 11. Numbers: 5, 11, 2, 3, 6.
- L4: row `2 + 2 + 2 + 9 + 11 + 11 = 37`, then `56 − 37 = ?`. Numbers: 37, 56.
- L5: "?" → **19** green, card 7 pops 19, chime at line end. Numbers: 19.

### recap (chapter "Recap"), 3 lines
- L1: summary row 1: "Change in the total → the removed score" (icon: card sliding out with "63 − 60").
- L2: rows 2–3: "Each median pins a middle slot" / "Every other score takes the smallest value its place allows".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Good luck on your next quiz!" />`.
  Sign-off line exactly: "Next time a teacher drops your lowest score, picture the slots. Good luck on your next quiz!"

## Titles (5 title + thumb-hook pairs)
1. `Drop One Quiz Score: How High Can the Top Go? | AMC 8 Median` (60) + thumb "Middle 8 → 9?"  ← picked
2. `Median 8 Jumps to 9: Highest Score? | AMC 8 Mean and Median` (59) + thumb "Drop the Worst One"
3. `Mean 7, Median 8… Drop the Lowest | AMC 8 Mean and Median` (57) + thumb "How High?"
4. `9 Quiz Scores: Biggest Top Score? | AMC 8 Mean and Median` (57) + thumb "One Score Gone"
5. `Lowest Score Dropped: How High Is the Best? | AMC 8 Statistics` (62, too long)
Pick 1: it leads with the story a kid recognises (teachers dropping the lowest quiz) and asks the question; 2 copies
the "Median X, then Y" shape of the near-twin `2026-12-01-median-drops-and-climbs` title.
Query test: "AMC 8 mean and median problem" (title: AMC 8, Median; description line 1: mean, median), "greatest possible
highest score median" (description line 1/3), "drop lowest score mean median" (title + line 1). Passes.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Middle 8 → 9?"** (shares no word with the title). Figure: nine quiz cards, card 1
sliding away (faded), cards 2–8 with "?" and card 9 big with an amber outline and a "?" + up-arrow. Never 13, no choice
row, no 3 or 10 on any card.
