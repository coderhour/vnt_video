# Build brief: 2026-11-29-dodge-three-in-a-row

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-872` (difficulty 5). Answer **18** (choice D,
index 3). Variant (numbers 1 to 20, three consecutive) answer **15**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Different whole numbers are chosen from \(1\) to \(25\). What is the fewest
numbers that must be chosen to be sure that three of them are consecutive, like \(7\), \(8\), \(9\)?"
Choices (in this order): (A) 13, (B) 16, (C) 17, (D) 18, (E) 19.

Hook pattern: **real-world setup** ("Jun draws tiles numbered one to twenty-five. How many until three in a row is
certain?"). Not trap-first on purpose: the bank's tempting trap (17) is the choice next to the answer. No size claim, no
method named, no choice ruled out.

**Full question card AND the A–E choice row must be on screen by ~8 s** (by question L2 at the latest; the choice row can be
present before L4 and get a soft highlight sweep on L4).

## Shared visual: the tile strip (no figure in the bank)
25 square number tiles 1–25 in ONE row, centered: tile 64 px, gap 8 px → 25·64 + 24·8 = 1792 px, x from 64 to 1856.
Labels 30 px Nunito bold inside the tiles (zoomed scenes may scale the strip up to fit 1–12 then pan; prefer the full row).
States: idle = light grey fill `#f1f3f5`, dark text; **picked** = primary `#0cc281` fill, white text; **skipped / left out**
= white fill with a dashed grey border and a faint ✕; **wall** (sol2) = dark slate `#475569` thick tile; **run of three** =
three tiles outlined error red `#ef4343` with a red bracket.
Block brackets (sol1-blocks): purple `#7b61ff` braces under each group of 3 tiles; tile 25 gets a grey "alone" brace.
Nothing is a length or area, so there is no off-scale concern (equal cells, only counts). verify.py notes this.

## Global rules
- Never show 18 highlighted, a ✓ on choice D, "17 + 1", "8 × 2 + 1", the two-in-one-out pattern, block brackets, or any
  count of a safe set before sol1-blocks L8. "17" as a count of the dodger list first appears in sol1-dodge L6.
- The pre-pause scenes (intro, question, asked, try1) show no picked/skipped pattern on the strip: intro may only show the
  tiles idle and three random tiles lifting (e.g. 3, 11, 19, not consecutive) as "draws".
- Never show the variant's answer 15, "14", "6 blocks" or its strip pattern before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px in equation rows (tile labels may be 30 px as part of the figure), KaTeX rows ≥ 56 px, one idea per row.
- No "mod", no "≡", no "!" factorial, no Σ.
- Answer reveals (sol1-blocks L8 "Eighteen!", variant-answer L5 "Fifteen!"): the answer line is its own caption; chime at
  the END of that line; strong motion beat only there.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- The word "Vantee" appears only in question L1 ("Hi, I'm Vantee.").

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tile strip, all idle, centered at y ≈ 420, a small bag/hand icon over it labelled "Jun". On "draws", three
non-consecutive tiles (3, 11, 19) lift 20 px and settle back (no colors). "?" pill on "three in a row is certain".
Numbers on screen: 1, 25 (strip ends emphasized). Do not show 7, 8, 9 yet.

### question, 4 lines
Strip shrinks (scale 0.7) to y ≈ 140; the full prompt card (KaTeX) appears under it on L1 with the choice row
(A 13, B 16, C 17, D 18, E 19) below the card, all on screen by ~8 s.
- L2: highlight "Different whole numbers" and "from 1 to 25".
- L3: highlight "fewest" and "to be sure"; tiles 7, 8, 9 on the strip glow red briefly as the example run.
  Numbers: 7, 8, 9.
- L4: choice chips get a left-to-right highlight sweep as each value is said: 13, 16, 17, 18, 19.

### asked, 2 lines
Right panel "What we know", two rows.
- L1: "Consecutive = next to each other, no gap": on the strip, the 7–8–9 red bracket with ✓ "run", and beside it a
  small unnumbered sketch of two picked tiles, an empty dashed tile labelled "gap", then a picked tile (✕ "not a run").
  No new numbers.
- L2: "To be sure = it must happen, whatever gets picked". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm. Strip idle.

### sol1-dodge (chapter "Solution 1: play the dodger"), 6 lines
Full tile strip at y ≈ 360 (scale 1). A "Dodger" label with a running counter on the right (starts empty).
- L1: title pill "Pick as many as you can — never 3 in a row". Number: 3.
- L2: tiles 1, 2 turn green (picked); tile 3 flashes a red "run!" ghost bracket over 1-2-3, then becomes skipped ✕.
  Numbers: 1, 2, 3.
- L3: 4, 5 picked, 6 skipped; a pill "2 in, 1 out". Numbers: 4, 5, 6, 2, 1.
- L4: the pattern sweeps right quickly (7, 8 in, 9 out … 19, 20 in, 21 out) — step tile by tile, never a smooth fill —
  then 22, 23 picked, 24 skipped. Numbers spoken: 22, 23, 24 (the swept tiles are labels of the figure, fine).
- L5: 25 turns green; a small green "safe: 24 is skipped" tag between 24 and 25. Numbers: 25, 24.
- L6: pairs get small purple underlines counted 1…8 quickly, row `8 pairs = 16`, then `16 + 1 = 17` (the 1 tagged "25");
  counter shows **17 picked, no run** in green. Numbers: 8, 16, 25, 17.

### sol1-blocks, 8 lines
Keep the dodger strip (green pattern) at top, dimmed to 60%.
- L1: row "17 picks: not enough". Then a "18?" bubble from the Dodger label. Numbers: 17, 18.
- L2: purple braces appear under tiles 1–3, 4–6, … stepping block by block to 22–24; labels "1–3", "4–6", "22–24"
  only on those three braces. Numbers: 1, 24, 3, 4, 6, 22.
- L3: brace count "8 blocks"; tile 25 gets the grey "alone" brace. Numbers: 8, 25.
- L4: one block (say 10–12) lights all three tiles red with a red bracket "run!". (No new spoken numbers; the tile labels
  are figure labels.) Then it resets.
- L5: under each brace a small "≤ 2"; under tile 25 "≤ 1". Numbers: 2, 1.
- L6: row `8 × 2 + 1 = 17`, green "max" tag. Numbers: 8, 2, 1, 17.
- L7: row `17 + 1 = …` (no result yet). Numbers: 17, 1.
- L8: "Eighteen!": the row completes `= 18`, choice D (18) turns green with ✓ (strong motion beat, chime at line end).
  Number: 18.

### sol2 (chapter "Solution 2: count the walls"), 7 lines
Fresh strip, idle.
- L1: title pill "Look at the numbers left OUT". No numbers.
- L2: rows `pick 18` and `25 − 18 = 7 left out`. Numbers: 18, 25, 7.
- L3: seven tiles turn into dark walls at **evenly spread illustrative spots** (e.g. 3, 6, 10, 13, 17, 20, 23 — don't
  label them as special); the stretches between walls get light-blue spans; row `7 walls → at most 8 stretches`.
  Numbers: 7, 8.
- L4: one stretch fills with 3 green tiles and a red "run!" bracket, then shrinks back to a "≤ 2" tag on every stretch.
  Numbers: 3, 2.
- L5: row `8 × 2 = 16 < 18`, the 18 in red with "no room". Numbers: 8, 2, 16, 18.
- L6: second row `pick 17 → 8 walls → 9 stretches → 9 × 2 = 18 ≥ 17`, green "fits". Numbers: 17, 8, 9, 18.
  (Tiles can morph to the dodger pattern: walls at 3, 6, …, 24 — that's 8 walls, 9 stretches.)
- L7: "When to use it" pill: "Long range? Count the walls, not every pick". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its choice letter and value; the voiced card full opacity, others dimmed.
- L1–L2 (C, 17): row "17 = the most with no run" (the dodger strip mini, green). L2: arrow "17 → one more to be sure"
  (no 18 on this card). Numbers L1: 17. L2: 17.
- L3–L4 (B, 16): row "2 from each block → 16" with the mini strip's tile 25 greyed and a "forgot 25?" tag. L4: the mini
  dodger strip with its 17 green tiles and "no run", then strike the "16 is enough?" verdict in red.
  Numbers L3: 16, 2, 25. L4: 17, 16.
- L5–L6 (A, 13): mini strip with the 13 odd tiles green (1, 3, 5, …, 25). L6: "no two neighbors" tag, verdict "13 is not
  enough" with a red strike on "13 = sure?". Numbers L5: 13. L6: 13.
- L7–L8 (E, 19): tile 25 drawn as a block of "two spots" (dashed second spot); row `8 × 2 + 2 + 1 = 19`. L8: rows
  "19 → run ✓" and "18 → run ✓, fewer" with 18 green. Numbers L7: 19, 25, 8, 2, 2, 1. L8: 19, 18.

### variant (chapter "Your turn: one to twenty"), 2 lines
New strip of 20 tiles (same size, centered: 20·64 + 19·8 = 1432 px, x 244–1676), idle. Card "Numbers 1 to 20 — fewest
picks to be sure of 3 consecutive?". Numbers: 1, 20, 3. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One to twenty: the answer"), 5 lines
- L1: braces under 1–3 … 16–18 stepping, labels "1–3" and "16–18"; "6 blocks". Numbers: 3, 1, 16, 18, 6.
- L2: tiles 19, 20 picked green with tag "only 2 in a row → safe". Numbers: 19, 20, 2.
- L3: dodger pattern fills (two in, one out) across the blocks; row `6 × 2 + 2 = 14`, "14 picks, no run". Numbers: 6, 2, 14.
- L4: row `14 + 1 = …`. Numbers: 14, 1.
- L5: "Fifteen!": `= 15` + green "15" badge, chime at line end. Number: 15.

### recap (chapter "Recap"), 3 lines
- L1: card "Find the biggest pick with NO run — the dodger's best." No numbers.
- L2: card "Then add one. No dodge left." No numbers (write "add one" in words).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Play dodger with a friend. Have fun!" />`.
  (Line: "Number some sticky notes one to twenty-five, and play dodger with a friend. Have fun!" — the SignOff card covers
  the screen, so the spoken 1/25 don't need to be on screen.)

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Can You Dodge It?"**. Figure: a big tile strip (two rows of tiles, e.g. 1–13 and
14–25, tiles ~80 px) with a scattered, NON-pattern set of green picks (e.g. 2, 5, 6, 11, 14, 15, 20, 24) and the red
"7 8 9" example run bracket. Never 18 or 17, no choice row, no two-in-one-out pattern.

## Titles (5 title + thumb-hook pairs)
1. "1 to 25: Fewest Picks for 3 Consecutive? | AMC 8 Counting" (57) + "Can You Dodge It?" ← **picked**
2. "1 to 25: How Many Picks Force 3 in a Row? | AMC 8 Counting" + "Dodge the Run?"
3. "Pick From 1–25: When Is a Run of 3 Certain? | AMC 8 Counting" + "Dodge Me!"
4. "Jun's 25 Tiles: When Must 3 Be Consecutive? | AMC 8 Counting" + "Run of Three?"
5. "Fewest Picks to Be Sure of 7, 8, 9? | AMC 8 Counting" + "Can You Dodge It?"
Why #1 over #2: it carries the search words "fewest" and "consecutive" that parents type ("fewest numbers to be sure
three consecutive"), and "3 in a Row" is already in the same-day "Red & Blue Tiles: Never 3 in a Row?" title.

## meta.json
Written at `videos/2026-11-29-dodge-three-in-a-row/meta.json` (title, description without chapters, pinned_comment,
created, question_id, posts [], mp4 pending). Add the chapter lines from tts.py to the description.
