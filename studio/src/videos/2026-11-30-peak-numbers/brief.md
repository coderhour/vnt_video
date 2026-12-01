# Build brief: 2026-11-30-peak-numbers

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c4-056` (difficulty 5, counting). Answer **2646**
(choice C, index 2). Variant (four-digit peak numbers) answer **1008**. App-first: `meta.json` has `"mp4": "pending"`
(description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. Figure in the left half (x 60-940), equation rows on
a right panel (x 980-1880), KaTeX >= 56 px, one idea per row, use `\dbinom{9}{5}` for "nine choose five".

Bank prompt (verbatim on the question card): "A five-digit positive integer is a peak number if its five digits are all
different, they strictly increase up to the largest digit and then strictly decrease, and the largest digit is neither the
first nor the last digit (for example, \(13860\)). How many peak numbers are there?"
Choices A-E: 1764, 2268, 2646, 3528, 4410.

Hook pattern: **real-world setup** (assigned; fits: a mountain trail up to one summit, then down). Sign-off "See you at the
next one!" -> `<SignOff start={at(recap, 2, 0.1)} text="See you at the next one!" />`.
Title: "Peak Numbers Like 13860: How Many? | AMC 10 Counting". Thumb hook: **"Where Does 0 Go?"** (no shared key word with
the title). Runner-up title "Digits Up, Then Down: How Many Numbers?" lost: the problem's own number 13860 is more concrete.

## Core figure: the digit mountain (reused everywhere)
Five digit tiles (rounded squares 110x110, radius 18, white fill, 4 px dark outline, digit 76 px bold) placed at
x centres 180, 340, 500, 660, 820 and y centre = 770 - 52*digit (so height = digit value; nothing misleads: higher digit is
always higher). For 13860: 1 -> (180, 718), 3 -> (340, 614), 8 -> (500, 354), 6 -> (660, 458), 0 -> (820, 770).
A "trail" polyline through the tile centres (primary `#0cc281`, 8 px, rounded, drawn behind the tiles), a ground line at
y 840 (light grey). Summit tile filled primary green with white digit and a small flag on top (pole from (500, 299) to
(500, 239), triangle flag to the right). The number "13860" read flat as a KaTeX/large text label at (500, 180), 72 px.
Colours: LEFT side = secondary `#7b61ff` tint, RIGHT side = primary `#0cc281` tint, summit = solid primary. Traps `#ef4343`, correct `#21c45d`.

## Split board (sol1-split, sol1-with-zero, sol2, variant-answer)
Summit tile at (500, 300). Two trays under it: LEFT tray rect (90-440, 470-640) labelled "LEFT: goes up" (purple, 44 px label
above at y 450), RIGHT tray rect (560-910, 470-640) labelled "RIGHT: goes down" (green). The four other digit chips (90x90)
start in a row at y 760 (x 200, 380, 620, 800) and hop into trays (step, don't tween through odd states: chip jumps from row
to tray slot). Inside a tray, chips sort themselves (left ascending, right descending).

## Global rules
- No 2646 anywhere before sol1-with-zero L6 except the choice row. Boxed `2646` + check on choice C at L6; chime at END of
  L6. sol2: `2646` again at L8, chime at END of L8.
- 1764 appears in sol1-zero L5 labelled "Case 1 (no 0)", never boxed as an answer. 3528 appears in sol2 L3 labelled "all, 0
  treated as normal"; it must not look like a final answer (no box, no check).
- Pre-pause scenes (intro, question, asked, try1): no trays, no 14 / 16 / 126 / 7 / 882.
- Variant: never show 1008, 756, 252, 84 before variant-answer. variant / try2 show only the 1490 mountain and "?".

## Scenes
**intro** (chapter "The question"): frame 0 shows a soft mountain silhouette (simple polygon, light green) with a dashed trail
up to a flag and down. L1: a hiker dot walks the trail up to the summit flag, then down. L2: the silhouette morphs into the
digit mountain 13860 (tiles pop onto the trail points left to right, ~6 frames apart), "13860" label appears.

**question**: question card (prompt + choice row, choices as plain numbers 56 px) on the right panel by L2 (~8 s); mountain
stays left (scale 0.85 if needed). L2 pulse "five digits, all different" in the card. L3 trail arrows: green "up" arrows on
segments 1->3->8, then "down" arrows 8->6->0. L4 red ghost tiles: a small inset sketch showing "summit first" and "summit
last" crossed out (two tiny mountains 8xxxx and xxxx8 drawn as 5 dots each, red X). L5 pulse the 13860 label, then a "?".
L6-L8 pulse choices as read (A, B on L6; C, D on L7; E on L8).

**asked**: L1 summit flag pulses, the middle three slots (x 340, 500, 660) get a light highlight band "summit lives here".
L2 a tag "count all of them" under the card.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, card + mountain stay.

**sol1-key** (chapter "Solution 1: pick the digits, then the sides"): card fades; mountain 13860 full stage left.
L1 a "digit set" pill on the right panel at (1400, 220): `\{0,1,3,6,8\}` (sorted). L2 summit 8 glows; tiles 1 and 3 tint purple (LEFT), 6 and 0 tint green (RIGHT);
right panel rows "top: 8", "left: {1, 3}", "right: {6, 0}". L3 purple arrow 1 -> 3 with "<" between them in the row
`1 < 3`. L4 green arrow 6 -> 0, row `6 > 0`. L5 big row `\text{set} + \text{who goes left} \Rightarrow \text{one number}`;
the tiles shuffle and snap back to 13860 (show the order is forced: a ghost "31" crossed out red on the left side).

**sol1-split**: switch to the split board: summit tile 8 and four chips 1, 3, 5, 6 (a zero-free example set, because the
14 count is for sets without 0; 0 only enters in sol1-zero).
L1 summit tile glows, tag "always the largest".
L2 each chip gets a small "L / R" toggle; a 2x2x2x2 tally: row `2 \times 2 \times 2 \times 2 = 16`.
L3 show the two bad splits as mini mountains: all four in LEFT (summit last) and all four in RIGHT (summit first), red X.
L4 row `16 - 2 = 14` boxed in purple (this is a step result, not the answer).

**sol1-zero**:
L1 chip 6 swaps out for a red chip "0" (set now 0, 1, 3, 5 + top 8) with a warning badge.
L2 drop 0 into the LEFT tray: it sorts to the front and the number reads `0 1 3 8 5` with the leading 0 in red, red X
("can't start with 0").
L3 two case cards on the right panel: "Case 1: no 0" (active) and "Case 2: 0 is in" (dim). Row `\dbinom{9}{5}` with the
digits 1-9 shown as a strip of nine small chips, five of them lighting up.
L4 same strip: the four NOT picked get a grey "left out" mark (picking 5 to use = picking 4 to leave out).
L5 row `\dbinom{9}{5} = \dfrac{9\cdot8\cdot7\cdot6}{24} = 126`.
L6 row `126 \times 14 = 1764` with tag "Case 1".

**sol1-with-zero**:
L1 Case 2 card active; chip strip 1-9 with four lit + a separate red-outlined 0 chip.
L2 row `\dbinom{9}{4} = 126`.
L3 0 chip slides into the RIGHT tray and locks (padlock icon); the three remaining chips get L/R toggles; row
`2 \times 2 \times 2 = 8`.
L4 show the one bad split: all three chips in RIGHT, LEFT tray empty, red X. RIGHT tray never empty (0 is there).
L5 rows `8 - 1 = 7`, `126 \times 7 = 882` (tag "Case 2").
L6 row `1764 + 882 = 2646`, boxed green, check on choice C (small choice row reappears at the top right). Chime at end of L6.

**sol2** (chapter "Solution 2: count all, then fix the zero"):
L1 tag "0 = normal digit (for now)". L2 strip 0-9 (ten chips), five light up; row `\dbinom{10}{5} = 252`.
L3 row `252 \times 14 = 3528` labelled "everything, even bad ones" (no box).
L4 row "bad = 0 on the LEFT"; tag "only sets with 0: 126".
L5-L6 mirror trick on the split board with set {0, 1, 3, 6} + top 8: show split LEFT {0, 3} / RIGHT {1, 6}; a vertical mirror
line through the summit; every chip jumps to the other tray at once -> LEFT {1, 6} / RIGHT {0, 3} (valid, 0 now right). Then a
14-dot panel (7 red "0 left" dots, 7 green "0 right" dots) with connector arcs pairing red to green.
L7 rows `14 \div 2 = 7` and `126 \times 7 = 882`.
L8 row `3528 - 882 = 2646`, boxed green, check on choice C. Chime at end of L8.
L9 strategy card: "One item breaks the rule? Count all, remove the bad."

**traps** (chapter "Common traps"): four trap cards on the right panel (red outline), one per line pair, left side shows
the matching mountain.
L1 card D: `252 \times 14 = 3528` "0 allowed on either side". L2 mountain `0 1 3 8 6` with the leading 0 red, red X.
L3 card A: `126 \times 14 = 1764` "no zeros at all". L4 the 13860 mountain with the 0 tile glowing green ("fine!").
L5 card E: `3528 + 882 = 4410` with the "+" in red, and a small `-` in green beside it.
L6 card B: `2268 = 1764 + 504`, beside it `504 < 882` with 504 red and 882 green.

**variant** (chapter "Your turn: four-digit peaks"): four-tile mountain 1490: tiles at x 260, 420, 580, 740, y = 770 - 52*d:
1 -> (260, 718), 4 -> (420, 562), 9 -> (580, 302), 0 -> (740, 770); flag on 9. Label "1490". Card on the right: "Same rules,
FOUR digits. How many?" L2 big "?".

**try2** (pause, hold 5): `<Countdown seconds={5}>`, the 1490 mountain + card stay.

**variant-answer** (chapter "Four-digit peaks: the answer"):
L1 row `2^3 - 2 = 6`. L2 rows `\dbinom{9}{4} = 126`, `126 \times 6 = 756`. L3 row `\dbinom{9}{3} = 84`, 0 chip locked
in RIGHT. L4 rows `2^2 - 1 = 3`, `84 \times 3 = 252`. L5 row `756 + 252 = 1008`, boxed green, chime at end of L5.

**recap** (chapter "Recap"): L1 card "Shape forces the order -> choose the SET, then each digit's SIDE" with the 13860
mountain small beside it. L2 the 0 tile pulses red-then-green ("watch the one that breaks the rule"). L3 SignOff.

## Thumb (`Thumb` export, `ThumbFrame`, 1280x720)
Chip "AMC 10 Practice". Hook at 96 px: "Where Does **0** Go?" with the 0 in red `#ef4343`. Figure: the 13860 digit mountain,
big (tiles ~130 px), trail line green, summit flag, the 0 tile outlined red with a red "?" badge and a faint dashed ghost of
the 0 tile at the far LEFT start of the trail (also red, with a question mark), suggesting the choice. No answer, no choices.
