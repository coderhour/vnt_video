# Build brief: 2026-11-29-list-adds-its-place

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c2-010` (difficulty 5). Answer **5149** (choice C,
index 2). Variant (same rule, list starts 1, 3; sum of the first 40 numbers) answer **861**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and most number-heavy lines have a `captions` override (they use − + =).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure, nothing to scale.** The bank has no SVG. Visuals are a row of numbered list tiles (a "place" label above each
tile, the value inside), equation rows, and block brackets. No lengths or areas, so no off-scale concern.

Bank prompt (verbatim on the question card): "A list starts \(1, 2\). Each later number is the number just before it, minus
the number two places before it, plus its own place in the list. So the \(3\)rd number is \(2 - 1 + 3 = 4\) and the \(4\)th is
\(4 - 2 + 4 = 6\). What is the sum of the first \(100\) numbers in the list?"
Choices (A–E, in this order): 5047, 5050, 5149, 5150, 5252.

Hook pattern: **claim + question** ("One rule builds this whole list. Can you add up its first hundred numbers?"). Not
trap-first: the most tempting trap (5150) is the choice right next to the answer. The hook names no method and makes no
size claim.

## Global rules
- **Pre-pause screens (intro, question, asked, try1) show only the terms 1, 2, 4, 6** (with the rule and the two worked
  examples). Never show the 5th+ terms (7, 7, 7, 8, …), the word "repeat", "blocks", "every 6", 27, or any "extra" (n − place)
  before sol1-list. Showing 7, 7, 7 gives the period away.
- Never show 5149 as a result, a ✓ on choice C, 4752, 397 or "16 blocks" before the sol1-blocks lines that say them;
  the answer reveal is sol1-blocks L10 (chime at line END). sol2 L10 repeats it (green again, smaller beat).
- Never show the variant answer 861, its "820", "36" or "5" before variant-answer. The variant and try2 cards show only
  the variant question (no choices, no terms beyond "1, 3").
- Shown == said: the new numbers listed per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write "−", "+", "=", "×". No Σ, no "mod", no aₙ notation
  on screen except the optional small "place" labels above tiles (plain "1st, 2nd, …" or just numbers 1, 2, 3 in grey).
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. "Extras" (number − place) are always the
  secondary purple `#7b61ff`, places are grey, list values are dark text.

## Shared visual: the list strip
Tiles ~110 px wide, 12 px gap, value in big dark text, its place in small grey text above (1, 2, 3, …). Twelve tiles fit in
one row (12 × 122 ≈ 1464 px, centred, x ≈ 228–1692). Block brackets (sol1) group tiles 1–6 and 7–12 with a teal `#0cc281`
underbrace; the second block's tiles carry a small "+6" tag on each.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the strip with four tiles 1, 2, 4, 6, then three faded "?" tiles and "…" up to a tile labelled place 100 ("?").
A "Sum = ?" pill on the right. Numbers on screen: 1, 2, 4, 6, 100.

### question, 5 lines
Strip shrinks to the top (y ≈ 130, scale 0.6). The full prompt card appears on L1 ("Hi, I'm Vantee."), and the **choice row
(A 5047, B 5050, C 5149, D 5150, E 5252) appears with it on L1**, so the full question card AND the choice row are on screen
by ~5–8 s.
- L2: highlight "starts 1, 2" in the prompt; tiles 1 and 2 pulse. Numbers: 1, 2.
- L3: highlight the rule sentence. Under the strip, a rule row: `new = last − one before + place` (words, purple "place").
- L4: tile 3 fills in with `2 − 1 + 3 = 4`, then tile 4 with `4 − 2 + 4 = 6` (arrows from the two tiles used). Numbers: 2, 1, 3, 4, 6.
- L5: highlight "sum of the first 100"; choice chips pulse one by one as read. Numbers: 100, the five choices.

### asked, 1 line
"What we know" panel: "Add all 100 numbers" and "each new number needs the 2 before it" (two arrows on tiles 3–4). Numbers: 100.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-list (chapter "Solution 1: blocks of six"), 5 lines
Strip at full width with tiles 1–4 filled.
- L1: tiles 5–12 appear as empty slots. No new numbers.
- L2: tile 5 fills with `6 − 4 + 5 = 7`, tile 6 with `7 − 6 + 6 = 7`. Numbers: 5, 6, 4, 7.
- L3: tile 7 with `7 − 7 + 7 = 7`, then tiles 8–12 fill one by one: 8, 10, 12, 13, 13. Numbers: 7, 8, 10, 12, 13.
- L4: arcs between places (tile positions, not values): place 1→7 (values 1, 7), place 2→8 (2, 8), place 3→9 (4, 10),
  each arc drawn as its pair is said. Numbers: 6, 1, 7, 2, 8, 4, 10.
- L5: the "+6" tag appears on each of the tiles at places 7–12 (remaining arcs place 4→10, 5→11, 6→12 quickly); a small note "why? → Solution 2".
  Numbers: 6, 2.

### sol1-blocks, 10 lines
Strip stays at top (scale 0.7), with teal brackets.
- L1: bracket tiles 1–6, row `1 + 2 + 4 + 6 + 7 + 7 = 27` under it. Numbers: 6, 1, 2, 4, 7, 27.
- L2: bracket tiles 7–12, label "6 more each → +36"; then a column of block sums `27, 63, 99, …` (each step "+36"). Numbers: 6, 36, 27, 63, 99.
- L3: a long bar of 100 tiny cells: 16 teal blocks of 6 + 4 grey leftover cells; row `16 × 6 = 96`, label "4 left over".
  Numbers: 16, 6, 96, 4.
- L4: row `16th block: 27 + 15 × 36 = 567`. Numbers: 16, 27, 15, 36, 567.
- L5: block sums shown only as `27 … 567` (531 etc. are never said, so never shown). Pair arc first↔last,
  row `27 + 567 = 594`. Numbers: 16, 27, 567, 594.
- L6: row `8 × 594 = 4752`. Numbers: 8, 594, 4752.
- L7: the 4 leftover cells zoom up as tiles 97, 98, 100, 102, each with "1 + 96, 2 + 96, 4 + 96, 6 + 96" under it.
  Numbers: 4, 96, 1, 2, 4, 6, 97, 98, 100, 102.
- L8: row `97 + 98 + 100 + 102 = 397`. Numbers: 397.
- L9: row `4752 + 397 = ` (blank). Numbers: 4752, 397.
- L10: `= 5149` lands; choice C turns green ✓ (strong motion beat; chime at line end). Numbers: 5149.

### sol2 (chapter "Solution 2: subtract the place"), 11 lines
Strip of 12 tiles again; under each tile a purple "extra" chip appears = value − place.
- L1: chips under tiles 1, 2: `1 − 1 = 0`, `2 − 2 = 0`. Numbers: 1, 0, 2.
- L2: tiles 3–6: `4 − 3 = 1`, `6 − 4 = 2`, `7 − 5 = 2`, `7 − 6 = 1`. Numbers: 4, 3, 1, 6, 2, 7, 5.
- L3: tiles 7, 8: `7 − 7 = 0`, `8 − 8 = 0`; a purple loop arrow from chips 7–8 back to chips 1–2 ("start over").
  Numbers: 7, 0, 8.
- L4: rule row `extra = last extra − extra before + 1`. Numbers: 1.
- L5: extras row `0, 0, 1, 2, 2, 1 | 0, 0, 1, 2, 2, 1 | …`; then a note "same extras → each number is 6 more than 6 places
  back" (places differ by 6). Numbers: 0, 1, 2, 6.
- L6: row `1 + 2 + … + 100 = 50 × 101 = 5050` (pair arrows 1↔100, 2↔99 drawn small). Numbers: 1, 100, 50, 101, 5050.
- L7: row `0 + 0 + 1 + 2 + 2 + 1 = 6`, then `16 × 6 = 96`. Numbers: 0, 1, 2, 6, 16, 96.
- L8: row `last 4 extras: 0 + 0 + 1 + 2 = 3`. Numbers: 4, 0, 1, 2, 3.
- L9: row `5050 + 96 + 3 = ` (blank). Numbers: 5050, 96, 3.
- L10: `= 5149` lands green; choice C ✓ pulses again (smaller beat). Numbers: 5149.
- L11: "When to use it" pill: "The rule adds the place → compare each number with its place". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by the choice letter and value; the voiced card full opacity, others dimmed.
- L1 (A 5047): label "only the first 99 numbers"; tile 100 (value 102) shown struck as "missing". Numbers: 5047, 99, 100 (as "100th"), 102.
- L2 (B 5050): row `1 + 2 + … + 100 = 5050`, the purple extra chips fade out with a strike. Numbers: 5050, 1, 2, 100.
- L3 (D 5150): label "place + 1 each", with the extras row replaced by flat 1s (ups and downs gone), and "= 5150". Numbers: 5150, 1.
- L4: extras `0, 0, 1, 2, 2, 1` → "average 1"; then the last four `0 + 0 + 1 + 2 = 3` vs `1 + 1 + 1 + 1 = 4` (red "−1").
  Numbers: 1, 4, 3.
- L5 (E 5252): an extra tile 101 (value 103) slides onto the strip, red "one too many". Numbers: 5252, 101 (as "101st"), 103.
(Every trap number is asserted in verify.py: 5047 = sum of 99, 5050, 5150, 5252 = sum of 101, last-four extras 3.)

### variant (chapter "Your turn: a new start"), 2 lines
Variant strip: tiles 1, 3, then "?" tiles … to place 40. L1 highlight the start 1, 3; L2 "Sum of the first 40 = ?".
Numbers: 1, 3, 40.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New start: the answer"), 5 lines
- L1: tiles 1, 3, 5, 6, 6, 6 fill; purple extras under them 0, 1, 2, 2, 1, 0. Numbers: 1, 3, 5, 6, 0, 2.
- L2: extras block bracket with `0 + 1 + 2 + 2 + 1 + 0 = 6` and a repeat arrow "every 6". Numbers: 6.
- L3: rows `40 = 6 × 6 + 4` and `1 + 2 + … + 40 = 820`. Numbers: 40, 6, 4, 1, 820.
- L4: rows `6 × 6 = 36` and `last 4: 0 + 1 + 2 + 2 = 5`, then `820 + 36 + 5 = ` (blank). Numbers: 6, 36, 4, 0, 1, 2, 5, 820.
- L5: `= 861` lands with a green "861" badge (chime at line end). Numbers: 861.

### recap (chapter "Recap"), 2 lines
- L1: card "Keeps its shape as it climbs? Cut it into repeating blocks, then add the blocks." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Hunt for the repeat!" />`.
  Sign-off line spoken: "Write out a few numbers of any list, and hunt for the repeat. Catch you soon!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Add Them All?"**. Figure: the list strip 1, 2, 4, 6 tiles big, then "…" and a
"100th: ?" tile, with a big "Sum = ?" badge. Never 5149, no choice row, no 7, 7, 7 terms, no blocks.

## Title + thumb pairs (picked: 1)
1. `1, 2, 4, 6, …: Sum of the First 100? | AMC 8 Sequences` / "Add Them All?" ← picked: the actual numbers make it concrete and searchable, the thumb hook adds a dare without repeating words.
2. `Add the First 100 Numbers of This List | AMC 8 Patterns` / "One Rule. Sum?" (runner-up: vaguer, "This List" is an adjective-style hook)
3. `Minus, Plus Its Place: Sum of 100 Terms? | AMC 8 Sequences` / "Add Them All?"
4. `A List Starting 1, 2, 4, 6: Add 100 Terms | AMC 8 Patterns` / "What's the Total?"
5. `This List Adds Its Own Place: Sum to 100? | AMC 8 Sequences` / "Total = ?"
Query test: "AMC 8 sequence sum problem", "sum of first 100 terms recursive sequence", "AMC 8 patterns": sequence/sum/100 in the
title, recursive sequence + pattern in description line 4.

## meta.json (videos/2026-11-29-list-adds-its-place/meta.json): written; builder adds the chapter lines to the description.
