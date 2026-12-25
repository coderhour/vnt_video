# Builder brief: 2026-12-25-one-two-side-by-side

Question `amc_practice_amc10_counting_template:c1-494` (AMC 10, level 4)
Prompt: How many \(5\)-digit numbers contain the two digits \(1\) and \(2\) next to each other in that order, like \(34127\)?
Choices A 3600, B 3671, C 3700, D 3729, E 4000. Answer **3671 (B)**. Variant (block 01 instead of 12): **2691**. `verify.py` asserts every number below.
Core trick: treat 12 as one block, count its starting places, subtract the numbers that hold two blocks (counted twice).

App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **real-world setup** (race bibs; a 1 right before a 2 wins a medal). 59 narration lines, `caption_digits: true` + `captions` map
(reword a line = change its `captions` key too).
Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="Keep that pencil moving!" />`.
`CHAPTERS` in meta.json = placeholder for the chapter lines from tts.py.
Duplicate check: no video asks this. Nearest is `2026-12-24-hidden-aba-key` (ABA inside 7-letter strings: also a sliding pattern with double counts, but
there two patterns can share a letter; here they can't, a leading zero is banned, and Solution 2 sorts by the first block). Keep the look different:
race bibs and digit tiles, no door, lock or key. `2026-12-01-ones-side-by-side` is 0/1 strings with touching 1s.

Title (57 chars): "5-Digit Numbers With a 12 Hiding Inside | AMC 10 Counting". Thumb hook: **"Think It's 3700?"**
Pairs considered: (1) the chosen one; (2) "A 1 Right Before a 2: How Many Numbers?" + "Think It's 3700?" (doesn't say how long the numbers are);
(3) "Which Race Bibs Win a Medal?" + "Spot the 12" (hides the maths from search); (4) "Slide the 12: It's Not 3700!" + "Counted Twice?" (needs the
solution first); (5) "Why 12127 Gets Counted Twice" + "Two Blocks!" (gives the trick away). Chosen beats (2): it carries "5-Digit Numbers", what people search for.

## Global rules
- Standard number row: 5 tiles 140×160, centers x = 640 + 160·(p − 1) for place p = 1…5, y = 380, radius 20, digits ≥ 80 px; grey place labels 1–5
  (≥ 48 px) at y = 510. Tallies and equations at y 580–840. Nothing below y ≈ 860.
- The block = ONE green (`#0cc281`) piece 300 px wide covering two tiles, "1 2" inside. Start k: left edge x = 570 + 160·(k − 1), k = 1…4.
  A second block in the same number is purple (`#7b61ff`). It moves in whole steps and rests on tiles, never between them.
- Free places: dashed outline with the number of choices ("10" or "9") UNDER the tile as "×10" / "×9", never inside it (it would read as a digit).
- In the first and second solution the block is drawn as digits 1 2, never read or written as "twelve" in a sentence.
- 3671 is only an unmarked choice until `sol1-fix` line 2: then the green badge and choice B, chime at the END of the line. All five choices look the same before.
- 3700 is not marked as wrong before `sol1-twice` line 0. "29" not before `sol1-fix` line 0. 890 and 881 not before their own lines.
- 2691 only at `variant-sol` line 4 (chime at the end). In `try2` show no start places and no counts.
- Red = traps and rejected examples only. Never put a green block on a number that doesn't contain the pattern.
- KaTeX for equations, digits ≥ 48 px, rows end before x ≈ 1880.

## Scenes (line numbers from 0)
**intro** (≤ 8 s, visible from frame 0): three race bibs (white cards 440×300, two pin dots on top, x centers 420 / 960 / 1500, y 430) with
34127, 58306, 70214. A thin finish-line checker strip along y ≈ 700.
0: the bibs bounce lightly one after the other. 1: the 1 and the 2 on bib 34127 turn green, a medal drops onto it (the other two stay plain).

**question**: card with the full prompt text and the choice row, up from line 0 (by ~8 s). 0: name line, card settles. 1: mark "5-digit numbers".
2: mark "1 and 2 next to each other in that order", then 34127 with its 1 2 in green. 3: choices A, B, C pulse as spoken. 4: D, E.

**asked**: standard row. 0: 34127 with ✓, then 34217 with a red ✗ (its 2 1 marked "wrong order"). 1: 13245 with ✗, the 3 between marked "gap".
2: number line start: "10000, 10001, … , 99999"; a 0 tries the first tile and bounces off (red ✗).

**try1**: `<Countdown seconds={5}>`, question and all five choices visible.

**sol1-block**: 0: loose tiles 1 and 2 slide together and fuse into the green block. 1: five empty tiles; the block hovers above, "covers 2 of 5 places".
2: the block steps through starts 1, 2, 3, 4, each start number lighting up; at 5 the half with the 2 hangs past the row: red ✗, block returns.

**sol1-starts**: row on top, tally table below with four slots "start 1 … start 4" at x = 420 / 780 / 1140 / 1500, y = 640.
0: block at start 1, "×10" under places 3, 4, 5. 1: "10 × 10 × 10 = 1000" → slot 1. 2: block at start 2; place 1 gets "×9" with a small "no 0",
places 4, 5 get "×10". 3: "9 × 10 × 10 = 900" → slot 2. 4: block to start 3 (places 1, 2, 5: ×9 ×10 ×10), then start 4 (places 1, 2, 3: ×9 ×10 ×10);
900 into slots 3 and 4. 5: "1000 + 900 + 900 + 900 = 3700" at y = 790, neutral colour, no badge.

**sol1-twice**: 0: number 12127; green block on places 1–2, purple on 3–4; 3700 shrinks to a corner with a "?". 1: 12127 copies fly into slot 1 and
slot 3 of the small tally; "counted twice". 2: empty row, four start dots under places 1–4, title "two blocks: which starts?".
3: blocks at starts 1 and 2 (place the second one lower, offset 120 px in y): the shared place 2 flashes red "2 or 1?"; then the neighbour pairs
"1 & 2", "2 & 3", "3 & 4" appear crossed out. 4: remaining pairs as three small rows (tiles 90 px, stacked at y = 300 / 480 / 660, x from 520):
[12][12]□, [12]□[12], □[12][12]; labels "1 & 3", "1 & 4", "2 & 4". 5: the free place of rows 1 and 2 cycles 0…9 once and stops at 7 (12127, 12712);
"10" at the right end of each row. 6: free place of row 3 cycles 1…9, the 0 bounces off; stops at 7 (71212); "9". 7: three blocks side by side
= 6 tiles over 5 places, the sixth tile hangs out, ✗.

**sol1-fix**: 0: the three counts join: "10 + 10 + 9 = 29"; label "each counted 2 times". 1: icon row for 12127: two ticks, one tick is removed, one stays;
"− 29". 2: "3700 − 29 = 3671", green badge, choice B; chime at the end.

**sol2-idea**: 0: clean row, title "first block only". 1: number 12127; a pointer reads from place 1 and stops at the first block (green);
the second 1 2 stays grey. 2: four bins "first block at 1 / 2 / 3 / 4", same x as the tally slots; 12127 drops into bin 1 only.

**sol2-cases**: row on top, bins below. 0: block at 1, "10 × 10 × 10 = 1000" → bin 1. 1: block at 2, place 1 "one digit: no room for a block",
"9 × 10 × 10 = 900" → bin 2. 2: block at 3; places 1–2 outlined as a two-digit number, "10 … 99: 90 numbers". 3: 12 in places 1–2 (number 1212□) is
struck out red, "90 − 1 = 89". 4: "89 × 10 = 890" → bin 3. 5: block at 4; places 1–3 outlined, "100 … 999: 900 numbers".
6: two lists: "120, 121, … , 129 → 10" and "112, 212, … , 912 → 9"; "900 − 10 − 9 = 881" → bin 4.
7: "1000 + 900 + 890 + 881 = 3671", green badge, choice B, chime at the end.
8: tip card: "many double counts → sort by the first one".

**traps** (red cards, each with its sum): 0: C "1000 + 900 + 900 + 900 = 3700", with 12127 "counted 2 times". 1: D "3700 + 29 = 3729 ✗", then "− 29 ✓"
(do not write 3671 in red). 2: E "4 × 1000 = 4000". 3: row 0 1 2 3 4 with a red ✗ on the leading 0, "really 1234". 4: A "4 × 900 = 3600".
5: block at start 1, first digit 1 marked "not 0 ✓", "10 × 10 × 10 = 1000, not 900".

**variant**: 0: block "0 1" (same green piece) and bib 30145 with 0 1 marked. 1: card "How many 5-digit numbers contain 0 and 1 next to each other, in that order?".
**try2**: `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: 0: block at start 1, leading 0 crossed out red. 1: block steps to 2, 3, 4; each gets "9 × 10 × 10 = 900" (first digit ×9 every time).
2: "3 × 900 = 2700". 3: □[01][01] at starts 2 & 4, "×9" under place 1, example 70101; a faint crossed-out note "1 & 3, 1 & 4: start 1 is banned".
4: "2700 − 9 = 2691", green badge, chime at the end.

**recap**: 0: three icons in a row as spoken: fused block → row with four start dots → "− double counts". 1: SignOff.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; lines "Think It's", "3700?" ("3700?" in red). Right side: one big race bib, slightly tilted, with the number 12127, first 1 2 in green and
second 1 2 in purple, 7 dark; digits ≥ 170 px. No choices, no caption, never 3671. Check at scale 0.25 that both coloured pairs stand out.
