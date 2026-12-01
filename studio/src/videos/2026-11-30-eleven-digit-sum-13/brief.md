# Build brief: 2026-11-30-eleven-digit-sum-13

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c1-700` (difficulty 5). Answer **271**
(Choice C, index 2). Variant (four-digit numbers divisible by 11 with digit sum 13) answer **21**.
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
App-first: `meta.json` has `"mp4": "pending"`; no full render needed unless the orchestrator says so.

**No figure.** The bank has no SVG. Number-theory/counting video: the visuals are a six-tile digit strip with the odd places
and even places in two colours, the eleven-rule panel, case tables of pairs, and a dots-and-dividers row.

Bank prompt (verbatim on the question card): "How many six-digit numbers are divisible by 11 and have digits that add up to 13?"
Choices (in this order, lettered A–E): 198, 263, 271, 273, 346.

Hook pattern: **which is bigger / guess first** ("More than two hundred, or fewer? Guess now!"). It doesn't name a method
and its threshold (200) splits the choices without giving the answer.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L2–L4 at the latest; the card can appear on L1).
- Never show 271, a ✓ on choice C, or "> 200 ✓" before sol1-total L2. 271 first appears on sol1-total L2, green ✓ on C then.
- Pre-pause scenes (intro … try1) show no odd/even colouring of places, no 12 / 1 split, no counts (66, 73, 198 as counts).
- The 12-and-1 split appears only from sol1-split L4. The case counts 66, 73 only from sol1-case1 L8 / sol1-case2 L5.
- Never show the variant's answer 21 or its counts 7, 14 before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. No "C(n,2)", no "choose", no Σ: write `14 × 13 ÷ 2 = 91`.
- Answer reveals (sol1-total L2, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.
- Colours: odd places (1, 3, 5) primary `#0cc281`; even places (2, 4, 6) secondary `#7b61ff`. Use them consistently in
  every scene from sol1-rule on (sums, table headers, case labels).

## Shared visual: the digit strip
Six tiles, 150 px wide, 30 px gaps: centers x = 510, 690, 870, 1050, 1230, 1410 (strip x 435–1485). Default y center 360
(tiles 150 tall). Place numbers 1–6 in small grey type above each tile (only from sol1-rule L1). Tiles hold "?" until a scene
fills digits. First tile has a small tag under it "not 0" (from asked L1). Badges to the right of the strip at x ≈ 1560:
`sum = 13` and `÷ 11`. Scale the strip to 0.6 and park it at top (y ≈ 150) during table scenes.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: the six "?" tiles big at center (y 400) with badges `sum = 13` and `÷ 11` already drawn (the figure is on screen from frame 0).
- L1: "six-digit" pulses the six tiles; "add to thirteen" pops `sum = 13`; "divide by eleven" pops `÷ 11`. Numbers: 6 (label
  "6 digits"), 13, 11.
- L2: two big buttons side by side below the strip at y ≈ 640: "more than 200" (left, x 700) / "fewer than 200" (right, x 1220),
  neutral grey, plus a "Guess now!" pill. Numbers: 200. Neither button is highlighted.

### question, 4 lines
Strip slides up (scale 0.6, y 150); the full prompt card appears on L1 ("Hi, I'm Vantee.").
- L2–L3: highlight "six-digit", "divisible by 11" (L2) and "add up to 13" (L3). Numbers: 6, 11 / 13.
- L4: five choice chips A 198, B 263, C 271, D 273, E 346 slide in one per value as said. Numbers: those five.

### asked, 2 lines
"What we know" panel under the strip.
- L1: tile 1 gets a red struck "0" and tag "not 0". Numbers: 6, 0.
- L2: row `□ + □ + □ + □ + □ + □ = 13` and row "multiple of 11". Numbers: 6, 13, 11.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible.

### sol1-rule (chapter "Solution 1: the eleven rule, then tables"), 4 lines
Strip at center-top (y 260, full size), "?" tiles.
- L1: place numbers 1–6 appear above the tiles, left to right. Numbers: 1, 6 (and the place labels 1–6).
- L2: tiles 1, 3, 5 turn green with an "odd places" brace; tiles 2, 4, 6 turn purple with an "even places" brace. Under
  them two sum boxes: green `odd sum` and purple `even sum`. Numbers: 1, 3, 5.
- L3: rule card: `odd sum − even sum = 0, 11, 22, …  ⇒  divisible by 11`. Numbers: 0, 11, 22.
- L4: side note, three rows: `10 = 11 − 1`, `100 = 99 + 1`, `1000 = 1001 − 1` (the third row as "and so on", greyed). Numbers:
  10, 11, 1, 100, 99 (1000/1001 greyed as "and so on").

### sol1-split, 6 lines
Two sum boxes (green "odd", purple "even") under the strip.
- L1: `odd + even = 13`. Numbers: 13.
- L2: `odd ≠ even` (13 is odd; a small "6.5 + 6.5?" is NOT said, don't show it); "difference 0" struck in red. Numbers: 13, 0.
- L3: "difference 22" struck: a bar from 0 to 13 with 22 off the end. "difference = 11" in green. Numbers: 22, 13, 11.
- L4: two equations stacked: `odd + even = 13`, `odd − even = ±11` → boxes fill `12` and `1`. Numbers: 13, 11, 12, 1.
- L5: two case cards: "Case 1: odd 12, even 1" and "Case 2: odd 1, even 12". Numbers: 12, 1, 2 ("Two cases").
- L6: strip fills `9 1 3 0 0 0`; under it `9 + 3 + 0 = 12` (green) and `1 + 0 + 0 = 1` (purple); badge `913,000`. Numbers:
  913,000, 12, 1 (the caption override shows the sums; the sums' digits 9, 3, 0 sit in the tiles).

### sol1-case1, 9 lines
Left: case header "Case 1: odd 12, even 1". Strip (scale 0.6) top.
- L1: header appears. Numbers: 12, 1.
- L2: even tiles show three mini-strips: `1 0 0`, `0 1 0`, `0 0 1` in purple; "3 ways". Numbers: 1, 0, 3.
- L3: table "odd places = 12" with columns `first digit | other two add to | ways`; first-digit column 1…9 fades in. Numbers: 3
  ("three digits"), 12, 0.
- L4: row `1 | 11 | 8`; beside it the pair chips `2+9`, `3+8`, …, `9+2` (8 chips; label first and last, others as dots). Numbers: 1, 11, 2, 9, 8.
- L5: row `2 | 10 | 9`, chips `1+9` … `9+1`. Numbers: 2, 10, 1, 9.
- L6: row `3 | 9 | 10`, chips `0+9` … `9+0`, "10" glows (the peak). Numbers: 3, 9, 0, 10.
- L7: rows 4…9 fill: ways 9, 8, 7, 6, 5, 4 (dot rows shrinking). Numbers: 9, 8, 7, 4.
- L8: sum row `8 + 9 + 10 + 9 + 8 + 7 + 6 + 5 + 4 = 66` (66 green). Numbers: 8, 9, 10, 4, 66.
- L9: `66 × 3 = 198`, labelled "Case 1". Numbers: 66, 3, 198.
Check: 198 is a choice (A) — show it as a case count with "Case 1" label, NOT with a ✓ on chip A.

### sol1-case2, 5 lines
- L1: header "Case 2: odd 1, even 12" (colours swap visibly vs case 1). Numbers: 1, 12.
- L2: odd tiles show `1 _ 0 _ 0` (tile 1 = 1, tiles 3, 5 = 0); "1 way". Numbers: 0, 1.
- L3: the case-1 table reappears with a new top row slot for first digit 0, labelled "now allowed". Numbers: 12, 0.
- L4: row `0 | 12 | 7`, chips `3+9` … `9+3` (7 chips). Numbers: 0, 12, 3, 9, 7.
- L5: `66 + 7 = 73` (73 green), "Case 2". Numbers: 66, 7, 73.

### sol1-total, 2 lines
- L1: `198 + 73 =` with the two case labels. Numbers: 198, 73.
- L2: `= 271` in green; choice C chip turns green with ✓ (strong motion beat); the intro's "more than 200" button lights up
  green. Chime at line end. Numbers: 271, 200.

### sol2 (chapter "Solution 2: dots and dividers"), 8 lines
- L1: `□ + □ + □ = 12` card. Numbers: 3, 12.
- L2: a row of 12 dots (dot pitch ~60 px, x 540–1200, y 400); two purple dividers drop in to make `●●● | ●●●●● | ●●●●` (3, 5, 4:
  a valid digit triple; don't speak/show the group sizes as numbers), braces label "1st", "2nd", "3rd". Then slide a divider to show
  an empty group. Numbers: 12, 2, 3.
- L3: 14 empty slot boxes, `12 + 2 = 14`, `14 × 13 ÷ 2 = 91`. Numbers: 14, 2, 13, 91.
- L4: move dividers to `●●●●●●●●●● | ●● |` (10, 2, 0): the first group flashes red "10 isn't a digit"; then tag "first
  group ≥ 10". Numbers: 10.
- L5: 10 dots slide into a box labelled "set aside 10"; 2 dots + 2 dividers remain: 4 slots, `4 × 3 ÷ 2 = 6`. Numbers: 10, 2, 3,
  4, 6.
- L6: note "two big groups need 20 dots" is NOT said with 20, so show just "only one group can be that big"; `6 × 3 = 18 bad`
  (red). Numbers: 6, 18 (the ×3 for "each group" as `× 3`).
- L7: `91 − 18 = 73` (green, ✓ matches case 2's 73), then `73 − 7 = 66` with "zero first" tag (✓ matches case 1's 66).
  Numbers: 91, 18, 73, 7, 66.
- L8: mini "match" ticks next to 73 and 66; "When to use it" pill: "big totals, long tables". No new numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card at full opacity.
- L1 (A, 198): two case cards, case 2 card greyed with "forgot!" `+ 73` missing. Numbers: 198, 12.
- L2 (B, 263): `271 − 8 = 263`; the case-2 table with one 8-row (first digit 1) struck. Numbers: 263, 8.
- L3 (D, 273): `91 × 3 = 273`, "no bad groups removed", case-2 card struck. Numbers: 273, 91, 3.
- L4 (E, 346): `91 × 3 + 73 = 346`. Numbers: 346, 73.
- L5: two red example strips: odd places `12 | 0 | 0` (a "digit" of 12, red) and `0 | 6 | 6` (zero first, red), tag "not real
  numbers". Numbers: 91, 12, 0.
Trap sums to check on cards: 66·3 + 73 = 271; 66·3 = 198; 66·3 + 65 = 263; 91·3 = 273; 91·3 + 73 = 346.

### variant (chapter "Your turn: four digits"), 1 line
Four-tile strip (centers x = 690, 870, 1050, 1230), badges `sum = 13`, `÷ 11`. Card: "How many four-digit numbers are divisible
by 11 and have digits that add up to 13?" Numbers: 4, 11, 13.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Four digits: the answer"), 6 lines
- L1: tiles 1, 3 green, tiles 2, 4 purple; place labels 1–4; boxes `12` and `1`. Numbers: 1, 3, 2, 4, 12.
- L2: pair chips `3+9` … `9+3` (7); purple mini-strips `1 0`, `0 1` ("2 ways"). Numbers: 12, 3, 9, 7, 1, 2.
- L3: `7 × 2 = 14`. Numbers: 7, 2, 14.
- L4: strip `1 _ 0 _`, even places `□ + □ = 12` → 7 ways. Numbers: 1, 3, 0, 12, 7.
- L5: `14 + 7 =` lead-in. Numbers: 14, 7.
- L6: `21` in green, "21 numbers" badge, chime at line end. Numbers: 21.

### recap (chapter "Recap"), 3 lines
- L1: card: green "odd places" + purple "even places" = total, with "rule for 11 → difference 0, 11, 22, …" No new numbers
  (11 from "eleven rule").
- L2: card "count each split · first digit ≠ 0". Numbers: 0.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`

## Title + thumb pairs (picked: 1)
1. **"Digit Sum 13, Divisible by 11: How Many? | AMC 10 Counting"** (58) / **"Over 200, or Under?"**
2. "Like 913000: Sum 13, Divisible by 11 | AMC 10 Number Theory" (59) / "How Many More?" (the example number is noise in a feed)
3. "More Than 200 Numbers Like This? | AMC 10 Divisibility" / "Sum 13 + Rule of 11" (loses the digit-sum search words)
4. "The Rule for 11 Splits 13 Into 12 and 1 | AMC 10 Counting" / "Six Digits?" (gives away the key step)
5. "Six-Digit Multiples of 11, Digits Sum to 13 | AMC 10" / "Guess: Over 200?" (no topic words at the end)
Pick 1 over 2: both search phrases ("digit sum", "divisible by 11") up front within 60 chars, and the thumb carries the
guess-first hook in words the title doesn't use.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Over 200, or Under?"**. Figure: the six "?" tiles, big, odd places green and even places
purple, with badges `= 13` and `÷ 11` on the right. Never 271 (or any choice), no choice row, no 12/1 split.

## meta.json
Written at `videos/2026-11-30-eleven-digit-sum-13/meta.json`. The builder replaces the `CHAPTERS` placeholder line with the
chapter lines from `tts.py` (keep "Sound effects: Freesound (CC0)." after them).
