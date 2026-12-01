# Build brief: 2026-12-01-heavy-neighbor-boxes

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c3-003` (difficulty 5). Answer **376** (choice E,
index 4). Variant (8 balls, 4 boxes in a circle, each neighbor pair <= 5) answer **37**. App-first: `meta.json` has
`"mp4": "pending"`; replace the `CHAPTERS` placeholder line in the description with the tts.py chapter list.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.

Bank prompt (verbatim on the question card): "Five boxes numbered \(1, 2, 3, 4, 5\) are arranged in a circle in that
order, so box \(5\) is next to box \(1\). In how many ways can \(10\) identical balls be placed into the boxes so that every
two neighboring boxes together contain at most \(6\) balls?"  Choices A-E: 126, 206, 276, 326, 376.

Hook pattern: **surprise** (assigned; fits: with 10 balls, two heavy pairs can coexist only when they share a box - true,
checkable, sounds odd). Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="See you at the next one!" />`.
Title: "10 Balls, 5 Boxes in a Circle: Not 126! | AMC 10 Counting". Thumb hook: **"Overloaded Twice?"** (no shared words).
Pairs considered: (1) "10 Balls, 5 Boxes in a Circle: Not 126!" / "Overloaded Twice?" (chosen); (2) "10 Balls, 5 Boxes,
No Heavy Neighbors" / "Max 6 Per Pair?"; (3) "Five Boxes in a Circle, Max 6 Per Pair" / "Overloaded Twice?";
(4) "Neighbor Pairs That Overlap" / "10 Balls, 5 Boxes"; (5) "Think It's 126? Count the Hinges" / "Add Back What?".
(1) beat (2): it names the trap number and carries the search words "balls", "boxes", "circle"; "heavy" is our own word.

## The figure (reuse in every scene)
Five boxes on a circle, center (520, 440), radius 250, box 1 at the top, numbered clockwise (as on the screen):
box1 (520,190), box2 (758,363), box3 (667,642), box4 (373,642), box5 (282,363). Each box = rounded square 130x130 with its
number in a small label ABOVE/outside it (48 px) and its ball count inside (big digit, or a few ball dots when <= 4).
Neighbor pairs = the 5 pentagon edges between box centres (thin grey links, drawn behind the boxes). Opposite (disjoint)
pairs like 1-2 and 3-4 are visibly separate edges - good. Heavy pair = edge thickened in red `#ef4343` with a "7+" tag at
its midpoint. Hinge = two adjacent red edges + the shared middle box ringed in purple `#7b61ff`.
Right panel x 1000-1880 for rows/tables.

## Scenes
- **intro** (L1-2): figure from frame 0 with an example: box counts 1(1),2(6),3(1),... pick a placement where pairs 1-2 and
  2-3 are both >= 7, e.g. (1, 6, 1, 1, 1): edges 1-2 and 2-3 glow red on L1 ("both overloaded"). L2: box 2 rings purple
  ("share a box"). Big text "10 balls" at top right. Don't show any choice values yet.
- **question** (L1-7): full question card (bank prompt) right, figure left by ~8 s. L1 numbers + the 5-1 link pulse;
  L2 ten balls drop into a pile; L3 underline "at most 6"; L4-5 choice chips A-E (Tex). L6 name line.
- **asked**: L1 "identical: only counts matter; 0 allowed" (show a box with 0). L2 the 5 edges light one by one, labels
  1-2, 2-3, 3-4, 4-5, 5-1.
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-total**: L2 row of 10 ball dots + 4 divider bars = 14 slots (e.g. `oo|ooo||oooo|o` -> 2,3,0,4,1). L3 Tex
  `\binom{14}{4} = 1001`, keep 1001 as a running total chip at top right. L4 "heavy = 7 or more" edge turns red. L5 rule card:
  "heavy pair -> outside boxes hold <= 3" (with 10 - 7 = 3 shown).
- **sol1-pair**: edge 1-2 red; boxes 3,4,5 grouped (dashed hull) labelled "r balls". Build a 4-row table on the right:
  `r | ways in boxes 3,4,5 | splits of 1,2 | product`: 0|1|11|11 (L2), 1|3|10|30 (L3), 2|6|9|54 (L4), 3|10|8|80 (L5).
  L6 sum `11+30+54+80 = 175`. L7 `5 x 175 = 875`, running total `1001 - 875`.
- **sol1-hinge**: L2 edges 1-2 and 3-4 red, show `7 + 7 = 14 > 10` with a red X. L3 edges 1-2 and 2-3 red, box 2 ringed
  purple, word "hinge". L4 the 5 hinges flash one at a time (middle box 1..5). L5 settle on hinge around box 2.
  L6 shade box1 + boxes 4,5 with a bracket "<= 3" (they are outside pair 2-3). L7 same bracket for box3 + boxes 4,5; box 2
  label "the rest".
- **sol1-hinge-count**: table `s = balls in 4,5 | ways for 4,5 | box 1 choices x box 3 choices | product`:
  0|1|4x4|16 (L1), 1|2|3x3|18 (L2), 2|3|2x2|12 and 3|4|1x1|4 (L3). L4 `16+18+12+4 = 50`. L5 three red edges e.g. 1-2, 2-3,
  3-4: highlight the disjoint pair 1-2 & 3-4 -> X.
- **sol1-answer**: L1 `5 x 50 = 250`. L2 `1001 - 875 + 250` row; L3 `= 376` + chip E green, chime at END of L3. Confetti.
- **sol2**: two bins: "one heavy pair" and "one hinge". L2 hinge bin `5 x 50 = 250`. L3-4 `175 - 50 - 50 = 75`,
  `5 x 75 = 375` into the other bin. L5 `250 + 375 = 625`. L6 `1001 - 625 = 376`. L7 tip card.
- **traps** (red cards, each with its sum): A `1001 - 875 = 126` (L1); B `1001 - 875 + 5 x 16 = 206` (L2, the 16 = s=0 row
  only); C `1001 - 875 + 3 x 50 = 276` (L3: on the figure, grey out the hinges around boxes 5 and 1, both of which use
  edge 5-1); D `1001 - 875 + 4 x 50 = 326` (L4: grey out just one of those two).
- **variant**: 4 boxes on a circle (square layout: (520,200),(760,440),(520,680),(280,440)), "8 balls", "<= 5 per pair".
- **try2**: pause card, `<Countdown seconds={5}>`.
- **variant-sol**: L1 `\binom{11}{3} = 165`. L2 heavy = 6+, opposite pairs 6+6 = 12 > 8 X, outside <= 2. L3
  `9 + 8 x 2 + 7 x 3 = 46`, `4 x 46 = 184`. L4 `9 + 4 + 1 = 14`, `4 x 14 = 56`. L5 `165 - 184 + 56 = 37` green.
- **recap**: key-idea card L1-2; SignOff on L3.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Overloaded Twice?" at 96 px (the word "Twice?" in red). Figure: the five-box
circle, big, with edges 1-2 and 2-3 red and box 2 ringed purple, ball dots in boxes; no counts that hint at 376, no choices.
