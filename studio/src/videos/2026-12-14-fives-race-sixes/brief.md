# Build brief: 2026-12-14-fives-race-sixes

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-826` (difficulty 5). Answer **86**
(fourth choice D, index 3). Variant (multiples of 4 vs 5, N from 1 to 50)
answer **41**. `narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS, and list every reworded line). `caption_digits` is on. Line numbers are 1-based within each scene (`at()` is
0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (topic only): `2026-11-15-exactly-two-of-2-3-5` (multiples, Venn). Keep visuals different: NO Venn diagram here;
this video is a two-lane race / scoreboard on a number line.

**No figure in the bank.** Visuals: a number line 0–30 with two scoring lanes, a scoreboard, tie bands, equation rows.
Nothing is a length or area, so there is no to-scale ruler issue; just keep the number line evenly spaced (one tick per
integer) so tie bands are honest.

Bank prompt (verbatim on the question card): "For how many whole numbers \(N\) from \(1\) to \(100\) are there more
multiples of \(5\) than multiples of \(6\) among the numbers from \(1\) to \(N\)?"
Choices (in this order): A 14, B 80, C 85, D 86, E 100.

Hook pattern: **trap-first**. The trap is 14 (choice A, the bank's note: counting the ties without subtracting), which is
NOT next to the answer. The hook names Aziz (the assigned name; the bank prompt has no person). It makes no size claim and
names no method.

## Global rules
- Full question card AND the 5-choice row are on screen from question L1 ("Hi, I'm Vantee.", ~5 s), well before 8 s.
- Never show 86, a ✓ on the 86 chip, or "100 − 14" before sol1-count L4. "14 ties" first appears in sol1-count L3.
  The lead-in sol1-count L4 shows `100 − 14 =` with an empty box; 86 lands on L5 ("Eighty-six!") with a chime at line end.
- Before the pause (intro, question, asked, try1): no tie bands, no "ties", no scores beyond what asked L1–L2 say.
- Never show the variant's answer 41, its 9 ties, or tie bands for 4 vs 5 before variant-answer. variant/try2 show only the
  variant question (no choices). 41 lands alone on variant-answer L5, chime at line end.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One equation per row, never chained
  (`4 + 4 + 3 + 2 + 1 = 14` on one row, `100 − 14 = 86` on its own row). Use `\dfrac` if any fraction (none needed).
- Colors: fives team = primary `#0cc281` (green), sixes team = secondary `#7b61ff` (violet), ties = amber `#f5a524`
  bands, traps = error `#ef4343`, correct = success `#21c45d`. Variant: fours = green, fives = violet (same lane roles:
  the team that should lead is green).

## Shared visual: the race line
A horizontal number line, ticks 1..30 (x from 120 to 1800, step 58 px), labels every 5 and at each scoring tick.
Above it the **fives lane** (green dots at 5, 10, 15, 20, 25, 30), below it the **sixes lane** (violet dots at 6, 12, 18,
24, 30). A scoreboard top-right: "Fives 0 : 0 Sixes" that updates as the marker moves. A marker (triangle "N") walks
along the line, stepping tick to tick (never a smooth tween: N is whole). Tie stretches get an amber band under the line
with a count label.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the race line (ticks 1–30, no dots yet) with two lane labels "×5" (green) and "×6" (violet), and the two team
dots at 5 and 6 already lit. A red sticky tag "Aziz: 14?" pops on "fourteen"; on "trap!" it gets a red outline wobble.
Numbers on screen: 5, 6, 14.

### question, 4 lines
Race line shrinks to the top (scale 0.6, y ≈ 140). The full prompt card + choice row (A 14, B 80, C 85, D 86, E 100)
appear on L1.
- L2: highlight "whole numbers N from 1 to 100" and "from 1 to N". Numbers: 1, 100.
- L3: highlight "more multiples of 5 than multiples of 6". Numbers: 5, 6.
- L4: each choice chip pulses as it is read. Numbers: 14, 80, 85, 86, 100.

### asked, 2 lines
Race line back to center (scale 1).
- L1: green dots pop at 5, 10, 15 ("and so on": a faint "…" after 15). Numbers: 5, 10, 15.
- L2: violet dots pop at 6, 12, 18. A goal pill: "Goal: fives > sixes (a tie doesn't count)". Numbers: 6, 12, 18.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips visible, calm.

### sol1-start (chapter "Solution 1: run the race"), 4 lines
Race line with all dots for 1–30 faint; the marker walks; scoreboard updates on each scoring tick.
- L1: marker at 1, scoreboard 0 : 0. Numbers: 1.
- L2: marker steps 1→4; amber band over 1–4 labelled "4 ties", scoreboard 0 : 0. Numbers: 1, 4, 0, 0.
- L3: marker at 5, green dot flashes, scoreboard 1 : 0 in green. Numbers: 5, 1, 0.
- L4: marker at 6, violet dot flashes, scoreboard 1 : 1; band over 6–9 "4 ties". Numbers: 6, 1, 1, 9.

### sol1-more, 5 lines
- L1: 10 → 2 : 1; 12 → 2 : 2, band 12–14 "3 ties". Numbers: 10, 2, 1, 12, 14.
- L2: 15 → 3 : 2; 18 → 3 : 3, band 18–19 "2 ties". Numbers: 15, 3, 2, 18, 19.
- L3: 20 → 4 : 3; 24 → 4 : 4, band at 24 only, "1 tie". Numbers: 20, 4, 3, 24, 1.
- L4: 25 → 5 : 4; 30: both dots flash together, scoreboard 6 : 5 (green leads). Numbers: 25, 5, 4, 30, 6.
- L5: from 25 rightward a green "fives lead" stripe; a small note "why? → Solution 2". Numbers: 25, 2 (in "Solution 2").

### sol1-count, 5 lines
- L1: the k-th green dot and k-th violet dot get thin connector arcs: 5→6, 10→12, 15→18, 20→24, 25→30 (green always left).
  No new numbers (the dots are already labelled).
- L2: two pills "tie" (amber) and "fives win" (green). No numbers.
- L3: the five bands' labels fly down into the row `4 + 4 + 3 + 2 + 1 = 14`. Numbers: 4, 3, 2, 1, 14.
- L4: row `100 − 14 =` with an empty answer box. Numbers: 100, 14.
- L5: 86 fills the box; the D 86 chip turns green with a ✓ (the strong motion beat), chime at line end. Numbers: 86.

### sol2 (chapter "Solution 2: the growing gap"), 8 lines
Two rows of team dots stacked, aligned by score number (column k: green 5k above violet 6k), with a "gap" bracket per
column.
- L1: columns 3: green 15, violet 18. Numbers: 15, 18.
- L2: gap bracket "3" on column 3; column 4: 20 and 24, gap "4". Numbers: 3, 20, 24, 4.
- L3: columns 1–5 appear (5/6, 10/12, 15/18, 20/24, 25/30, numbers already shown in Solution 1); brackets for columns
  1, 2, 5 are UNLABELED and visibly grow left to right (only 3 and 4 keep their labels). No new numbers.
- L4: on a mini number line 18–20: violet 18 ties, green 20 next; amber band 18–19. Caption "bigger gap → shorter tie".
  Numbers: 18, 20.
- L5: band at 24 alone ("1"), then at 30 green and violet land on the same tick, band width 0 ("none"). Numbers: 4 (as
  "4th score" label), 1, 5 ("5th"), 30.
- L6: a pill "gap ≥ 5 → fives score first". Numbers: 5.
- L7: tie-band lengths shown as bars 4, 4, 3, 2, 1 (a shrinking staircase) and `= 14`. Numbers: 4, 3, 2, 1, 14.
- L8: "When to use it" pill: "a long list, and you only need the pattern". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, the rest dimmed.
- L1–L2 (A 14): Aziz's tag "14" over the amber bands (labelled "ties = fails"); L2: an arrow to the row `100 − 14 = 86`
  (already revealed, fine). Numbers L1: 14. L2: 14, 100 (86 shown, already said).
- L3 (E 100): all 100 counted; marker at 1 with scoreboard 0 : 0 in amber. Numbers: 100, 1 (spoken "one"), 0, 0.
- L4–L5 (C 85): L4: a 6th dashed red band at 30 labelled "30?", the card value 85. Do NOT show "15" or a
  `100 − 15` row (not spoken). L5: at 30 both dots flash, scoreboard 6 : 5 in green, the "30?" band struck.
  Numbers L4: 85, 30. L5: 30, 6, 5.
- L6–L7 (B 80): L6: five bands all drawn 4 wide (dashed red). L7: row `5 × 4 = 20`, then row `100 − 20 = 80` (true
  arithmetic, so no ≠: strike the whole trap card), then the real shrinking staircase 4, 4, 3, 2, 1 slides over the
  dashed bands. Numbers L6: 80, 4. L7: 5, 4, 20, 100, 80.

### variant (chapter "Your turn: fours against fives"), 2 lines
New race line 1–20 (fours lane green: 4, 8, 12, 16, 20; fives lane violet: 5, 10, 15, 20), dots hidden until the
answer scene except lane labels "×4" / "×5".
- L1: lane labels. Numbers: 4, 5.
- L2: variant question card: "For how many N from 1 to 50 are there more multiples of 4 than multiples of 5 among 1 to N?"
  Numbers: 1, 50, 4, 5.

### try2 (pause, hold 5)
`<Countdown seconds={5}>` with the variant card visible. No choices.

### variant-answer (chapter "Fours against fives: the answer"), 5 lines
- L1: band 1–3 "3 ties". Numbers: 1, 3.
- L2: violet 5 flashes (1 : 1), green 8 flashes; band 5–7 "3 ties". Numbers: 5, 8, 7, 3.
- L3: bands 10–11 ("2"), 15 ("1"); at 20 both dots flash, no band. Numbers: 10, 11, 15, 20.
- L4: row `3 + 3 + 2 + 1 = 9`, then `50 − 9 =` with an empty box. Numbers: 3, 2, 1, 9, 50.
- L5: 41 fills the box, success green, chime at line end. Numbers: 41.

### recap (chapter "Recap"), 3 lines
- L1: key-idea card: "Holds almost always? Count the failures." Numbers: none.
- L2: "…then subtract from the total" + row `100 − 14 = 86`. Numbers: 100, 14, 86.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Race two counting teams tonight, and catch every tie. Happy scoring!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px, "14" in red): **"Think It's 14?"**. Figure: the race line 1–30 with green dots
(5, 10, …, 30) and violet dots (6, 12, …, 30), big, NO tie bands, no scoreboard, no answer, no choice row.

## Title + thumb pairs (picked #1)
1. "More Multiples of 5 Than 6? Up to 100 | AMC 8 Number Theory" + "Think It's 14?"  ← picked: matches the search
   "multiples of 5 than 6", 59 chars; the thumb carries the trap, no shared words.
2. "Multiples of 5 vs 6: Who Leads? | AMC 8 Number Theory" + "Fives or Sixes?"
3. "Fives vs Sixes, 1 to 100: Who's Ahead? | AMC 8 Number Theory" + "Count the Ties?"
4. "More 5s Than 6s? Count to 100 | AMC 8 Number Theory" + "Aziz Says 14"
5. "Aziz Says 14. Multiples of 5 vs 6 | AMC 8 Number Theory" + "Who's Ahead?"
Runner-up #2 is shorter but "Who Leads?" loses the "multiples of 5 than 6" search phrase.
