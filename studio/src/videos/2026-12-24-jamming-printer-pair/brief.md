# 2026-12-24-jamming-printer-pair (amc_practice_amc8_arithmetic_template:c2-194)
**Answer:** 20, choice E (index 4). **Variant answer:** 13 minutes (40 per minute, 1-minute stop after every 80; 10 per minute; 490 pages)

**Prompt (verbatim):** Printer A prints \(30\) pages per minute, but after every \(90\) pages it jams and stops for \(1\) minute before it can continue. Printer B prints \(20\) pages per minute without stopping. They start together and share an \(850\)-page job. How many minutes does the job take?
**Choices:** A \(16\), B \(17\), C \(18\), D \(19\), E \(20\)

**Parent:** none (NEAR; wording neighbour 2026-11-18-kate-leo-job is a different problem). All scenes are new.
Lines are scene:line, counted from 0.

## Figure
Two printers, A violet #7b61ff (jams: red paper corner + "1 min stop") and B green #0cc281. Below them, from sol1 on, a minute strip that grows cell by cell (20 cells
at the end), row A (30 per printing cell, red "stop" cells) and row B (20 per cell), running total under it.
Before the pause: no minute strip and no time axis at all. The page bar "0 / 850" stays empty.

## Not on screen before
- 170 per round: sol1-cycle:4. 680 / 16: sol1-count:0. 830 / 19: sol1-count:3. 20 as a time (also a 20-cell strip): sol1-count:7.
  Until then draw only the cells reached, with no cell numbers past 19 and no 20-cell frame. 13 as a time: variant-answer:5. The choices row (question:5) shows no highlight.

## Scenes
- intro:0 both printers running from frame 0, A jams once, a clock with "?".
- question:1 A card "30 per minute"; :2 "after every 90 pages: 1 minute stop"; :3 B card "20 per minute, no stops"; :4 "850 pages, together"; :5 choices.
- asked:0 pages from both slide into one stack; :1 the stack becomes an empty page bar with a flag at 850. Question + choices stay up in question, asked and try1. try1 pause card + question.
- sol1-cycle:0 A's pattern as given: 90 pages, stop, 90 pages, bracket on one round; B's row is a dashed placeholder; :1 three 30-cells fill (90), then a red stop cell; :2 brace "4 minutes, 90 pages";
  :0-3 goal line "How many pages in every round?" at the bottom until the sum replaces it; :3 row B gets four 20-cells, 4 x 20 = 80; :4 90 + 80 = 170, the round becomes one block.
- sol1-count:0 four blocks in a row, 4 x 170 = 680, "minute 16"; :1 850 - 680 = 170 (page bar only, no empty cells: they would give 20 away); :2 cells 17 to 19 fill, +50 each;
  :3 totals 730, 780, 830; :4 A's cell 20 turns red; :5 B's cell adds the last 20 pages, bar full; :6 clock "?"; :7 reveal 20 minutes, badge E.
- sol2:0 two cards (1 guess, 2 repair); then card "Too simple, then repair"; :1 850 / 50 = 17; :2 strip with red cells at 4, 8, 12, 16 (page bar below: 850 in the guess, minus 30 per red cell = 730, then 780, 830, 850); :3 4 x 30 = 120 short;
  :4 cells 18, 19: 120 -> 70 -> 20 short; :5 cell 20 red for A, B adds 20, tick; :6 tip card.
- traps (A, B) and traps-cd (C, D): one red card per line. Two scenes with a hard cut, so B's correction stays up 2 s. traps:0 four blocks, 680; :1 17 cells, 850 / 50 = 17, at "never" the words
  "Printer A never jams" are struck and cells 4, 8, 12, 16 turn red. traps-cd:0 17 cells + one stop cell, 17 + 1 = 18 built with the voice (+1 at "added", 18 at "one"; a true sum, so only the words
  "17 minutes + just 1 jam" are struck), "4 jams by minute 17"; :1 830 of 850.
- variant:0 new A card 40 per minute, stop after 80; :1 B card 10 per minute; :2 490 pages, "?". No strip. try2 pause.
- variant-answer:0 3-cell round (2 print, 1 stop); :1 80 + 30 = 110; :2 4 x 110 = 440, minute 12; :3 cell 13: 40 + 10 = 50; :5 reveal 13 minutes.
- recap:0 blocks, then the last one opens into cells; :1 SignOff "Keep exploring!".

## Fixed offsets (words.json is wrong there; checked on the waveform and a re-transcribed clip)
- sol1-count:3 "780" = line start + 68. variant-answer:1 "110" = line start + 133.

## Traps
- A 16: four full rounds, only 680 pages. (Shown as why it fails, not as a slip.)
- B 17: 850 / 50, A never jams (bank note).
- C 18: 17 plus just one jam minute.
- D 19: stops at 830 pages (bank note).

**Thumb:** chip "AMC 8 Practice", hook "How many minutes?" (last word red); the two printers, A with a red jam, stack labelled 850. No 17, no 20-cell strip.
