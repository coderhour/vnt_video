# Build brief: 2026-12-28-seven-in-a-line-three-drops

Question `amc_practice_amc10_counting_template:c2-028` (AMC 10, level 5). Answer **C = 151/315** (index 2; 2416/5040). Variant (seven in a line, exactly 1 drop) answer **1/42** (120/5040).
Parent: `2026-12-01-seven-in-a-circle-drops` (seven in a CIRCLE, 151/360, choice D). Reuse its tokens, slot markers, triangle table and subset list.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Seven people of different heights stand in a line in random order. A drop is a place where a person is taller than the person right after them. What is the probability that the line has exactly \(3\) drops?"
Choices: A \(\frac{397}{1680}\), B \(\frac{3}{7}\), C \(\frac{151}{315}\), D \(\frac{1}{2}\), E \(\frac{4}{7}\).

## What differs from the parent
- A line, never a circle: no arc arrows, no cut, no scissors, no "step back to the start", no "+1 drop".
- The table goes one step further, to person seven. 302/720 and 151/360 are NOT answers here; never show 151/360.
- Solution 2 throws out lines of six with 0, 1, 4, 5 drops and grows once: 604 x 4. It never splits 604 in half.
- Letters, all trap stories and the variant are new.

## Core figure
Tokens as in the parent (r = 44, number >= 48 px) with a height bar standing on top of each (bar height proportional to the number, so 7 is visibly tallest).
Main line, left to right: **3 6 2 7 1 5 4**. Centres y = 560, x = 360, 560, 760, 960, 1160, 1360, 1560. Bars grow up from y = 510, 30 px per number (7 = 210 px, top at y = 300).
Arrows between neighbours at y = 560: 3->6 rise, 6->2 DROP, 2->7 rise, 7->1 DROP, 1->5 rise, 5->4 DROP = 3 drops. Drops red `#ef4343` with a small down arrow, rises grey.
When a panel is needed on the right, scale the line to x = 120..960 (step 140).

## Not on screen too early
- The number of drops in the main line (3) and any red arrow except the one example: not before asked L0.
- 2416 not before sol1-last L3; 151/315 as a result, or any mark on choice C, not before sol1-last L5 (L4 shows `2416/5040 = ?`).
- 302 not before sol1-table L5; the second 302 not before L6. Row 6 of the table stays hidden until then.
- 1/42 not before variant-sol L3; 120 (as a line count) not before variant-sol L2. Never show row 7 of the table (it holds 120 and 1191).

## Scenes
- **intro** L0: main line on screen from frame 0, grey arrows, a small "drop" tag on the 6->2 step so the word has a meaning. Two cards: "exactly 3 drops" vs "any other number", with "?" between. No numbers on the cards.
- **question**: L0 prompt card, line walks in. L1 flash 6->2 red ("taller than the next"). L2 underline "exactly 3 drops". L3-L5 choice row, chips lit as read (L3 A; L4 B then C; L5 D then E).
- **asked**: L0 pulse tokens 1..7 in number order, arrows recolour left to right. L1 counter "drops: 3" builds 1, 2, 3; goal pill "P(exactly 3 drops) = ?".
- **try1**: pause card.
- **sol1-count**: L0 seven slots fill `7 x 6 x 5 x 4 x 3 x 2 x 1`, then `= 5040` on "five thousand forty", pill "all lines".
- **sol1-grow**: line of five **2 5 1 4 3** (drops 5->1, 4->3 red). L0 the line, person six waiting at the side. L1 counter "drops: 2", six slot markers (front, 2|5, 5|1, 1|4, 4|3, end).
  L2 six drops into 5|1 -> `2 5 6 1 4 3`, the red arrow moves to 6->1, still 2. L3 `2 5 1 4 3 6`, still 2. L4 `2 6 5 1 4 3` (new drop 6->5), then front `6 2 5 1 4 3` (new drop 6->2): 3 drops.
  L5 slots coloured: green keep = 5|1, 4|3, end; orange add = front, 2|5, 1|4. Rule card "keep: each drop + the end · every other spot: +1 drop". L6 `2 5 6 1 4 3`: six lifts out, `2 5 1 4 3` remains, "one parent line".
- **sol1-table**: triangle table, columns = number of drops 0..5. L0 rows 1 and 2: `1` / `1 1`, with mini lines `1 2` (0 drops) and `2 1` (1 drop). L1 rows 3-5: `1 4 1`, `1 11 11 1`, `1 26 66 26 1`.
  L2 row 6 as empty cells, the 2-drop cell outlined with "?". L3 highlight 66 (2 drops), "x 3 keep". L4 highlight 26 (1 drop), "6 spots - 2 keep = 4 add". L5 `3 x 66 + 4 x 26 = 198 + 104 = 302` flies into the cell.
  L6 the 3-drop cell: `4 x 26 + 3 x 66 = 104 + 198 = 302` (26 lines with 3 drops keep in 4 spots, 66 with 2 drops add in 3). Leave the other cells of row 6 blank.
- **sol1-last**: L0 a line of six with 7 slot markers. L1 top row: **1 5 4 3 6 2** (3 drops: 5->4, 4->3, 6->2), green slots 5|4, 4|3, 6|2, end; `302 x 4 = 1208`.
  L2 bottom row: **2 6 3 4 5 1** (2 drops: 6->3, 5->1), "7 spots - 3 keep = 4 add", orange slots front, 2|6, 3|4, 4|5; `302 x 4 = 1208`.
  L3 `1208 + 1208 = 2416`. L4 `2416 / 5040`, divide top and bottom by 16. L5 `= 151/315`, badge **C**, chime.
- **sol2-idea**: L0 row of six cards "0 1 2 3 4 5 drops" (lines of six); 2 and 3 light up with arrows to "3 drops, seven people". L1 "4 spots" on both arrows (3 drops: 4 keep; 2 drops: 4 add); "how many lines?" with "?".
- **sol2-ends**: L0 `6 x 5 x 4 x 3 x 2 x 1 = 720`, cards 0, 1, 4, 5 marked "throw out". L1 `1 2 3 4 5 6` and `6 5 4 3 2 1`, each count 1. L2 first group {2, 5}: `2 5 | 1 3 4 6`, one drop 5->1. L3 six in/out switches, `2^6 = 64`.
  L4 the 7 picks: {}, {1}, {1,2}, ... {1,...,6}, all giving `1 2 3 4 5 6`. L5 `64 - 7 = 57`. L6 flip `2 5 1 3 4 6` to `6 4 3 1 5 2` (4 drops: 6->4, 4->3, 3->1, 5->2), 57 on card 4.
  L7 `720 - 1 - 57 - 57 - 1 = 604`. L8 `604 x 4 = 2416`, `2416/5040 = 151/315`, check, chime. L9 tip chip.
- **traps** (one red card per choice): L0 A: `1 4 | 2 6 | 3 5 7`, "3 rising groups = 2 drops", `1191/5040 = 397/1680`. L1 B: `3 drops / 7 people`, then E: main line split `3 6 | 2 7 | 1 5 | 4`, `4 groups / 7 people`. L2 "lines with 3 drops / all lines".
  L3 D: `3 drops / 6 steps = 1/2`. L4 a bar per drop count 0..6, middle bar marked "average = 3" (bar heights to scale, no labels: 120 would give away the variant). L5 the intro's two cards: `2416` vs `2624`, the right one wins.
- **variant**: seven blank tokens in a line + prompt card "exactly 1 drop". **try2**: pause card.
- **variant-sol**: L0 `57 x 2 = 114` (slots on `2 5 1 3 4 6`: 5|1 and end green). L1 `1 2 3 4 5 6` with 7 slots, six orange, end green: `1 x 6 = 6`. L2 `114 + 6 = 120`. L3 `120/5040 = 1/42`, chime.
- **recap**: L0 person seven hovers over the slots of a line of six, green / orange. L1 `<SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 397/1680: 3 rising groups, so 2 drops (1191 lines) · B 3/7: drops over people · D 1/2: drops over steps (3 is the average) · E 4/7: rising groups over people.

## Thumb
Chip "AMC 10 Practice", hook **"Better Than Even?"** ("Even?" red). Figure: the seven tokens with height bars in the order 3 6 2 7 1 5 4, grey arrows, ONE red step (6->2) with a down arrow. No count, no fraction, no choice row.

## As built
Composition.tsx follows the scenes above, with these differences: question prompt card runs full width at the top (line scaled to x = 120..960 at y = 640, choices on the right);
`=1208` appears in sol1-last L3 (when spoken), then both eqs give way to `1208 + 1208 = 2416`; sol2-ends keeps the 0..5 drop cards on top (counts 1, 57, 57, 1 fill in, 2 and 3 turn green at 604);
traps are four cards (A, B, E, D) with strikes through the wrong ideas, then two cards 2416 vs 2624; variant answer circle shows 1/42.
After review: asked and try1 show all five choices; both pause cards define a drop and show the line; table rows are labelled "1 person ... 6 people"; the spots in sol1-grow L5 sit under the line of five with 6 waiting.
