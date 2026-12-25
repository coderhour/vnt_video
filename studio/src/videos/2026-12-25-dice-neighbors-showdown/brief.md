# Builder brief: 2026-12-25-dice-neighbors-showdown

Question id: `amc_practice_amc10_counting_template:c1-448` (AMC 10, level 4)
Prompt: Three fair six-sided dice are rolled. What is the probability that some two of the dice show numbers that differ by exactly 1?
Choices: A 5/12, B 1/2, C 5/9, D 7/12, E 25/36. Answer **D = 7/12** (126/216). Variant answer **78/125**.
Core trick: complement (no two dice differ by 1), split by how many different numbers show: 6 + 60 + 24 = 90.

Hook pattern: "guess first" (as assigned). 59 lines. App-first: no mp4 (`"mp4": "pending"`). `verify.py` asserts every number.
Not a duplicate, but related to `2026-12-22-four-dice-any-seven` (four dice, any pair adding to 7). There, safe rolls take one number from each of
three separate partner pairs. Here the neighbor pairs form a chain 1-2-3-4-5-6, so the trios need a list, and Solution 2 is new
(count the neighbor pairs directly, fix the overlap, and an odd/even reason for no triple overlap).

## Global rules
- Never show 7/12 as the answer, highlight chip D, or say which guess wins before the END of `sol1-total` L3. (7/12 may stand as one of five
  plain choices from `question` L3.) 126 first appears in `sol1-total` L1, 90 in `sol1-total` L0.
- Never show 78/125 before `variant-answer` L4.
- Red `#ef4343` = traps and crossed-out items only (exception: the red die in Solution 2, whose body is drawn in coral `#ff8a80`).
  Green `#0cc281` = the "neighbors!" link and the answer. Purple `#7b61ff` = the item in focus. Grey = "quiet".
- On-screen words: "neighbors" = differ by 1; "quiet" = no two dice are neighbors. "Neighbors" is about the NUMBERS, never about dice sitting side by side:
  every link is an arc between dice, and at least one example must link dice 1 and 3.
- Dice are fixed in the order red, blue, green in Solution 2, so 3, 4, 3 is red 3, blue 4, green 3. Never reorder.
- Maths in `\dfrac`, digits at least 48 px; stage above y = 860; `cue(scene, line, offset)` for timing. Chimes at the END of the answer line.

## Shared drawings
- `Die`: rounded square, `#333` pips on a 3x3 grid at 25 / 50 / 75 % of the side. 1 center; 2 two opposite corners; 3 diagonal; 4 corners; 5 corners + center;
  6 two columns of three. "?" face = blank die with "?". Stage row of three: side 220, centers x = 620, 960, 1300, y = 360.
- `Chain`: number tiles 1–6 in a row, side 110, centers x = 510, 690, 870, 1050, 1230, 1410 (step 180), joined by a short link between each two
  next to each other: exactly 5 links. No link from 6 back to 1.
- Triples in rows are written "1, 3, 5" with commas, never "135".

## Scenes (L0 = first line)
**intro** (chapter "The question", 2). Frame 0: dice row 3, 6, 4 already on screen. L0: on "neighbors" a green arc joins die 1 (3) and die 3 (4), label
"3 and 4: 1 apart". L1: two big cards below, "Neighbors" and "No neighbors", same size and color weight, "Guess now!" between them. Neither card is favored.

**question** (4). The full question card is up from the scene's first frame, small dice row (3, 6, 4, side 120, no arc) under it. L0 marks "Three fair six-sided dice".
L1 marks "some two of the dice" and "differ by exactly 1". L2: chips A `\dfrac{5}{12}`, B `\dfrac12`, C `\dfrac59`; L3: D `\dfrac{7}{12}`, E `\dfrac{25}{36}`, one row, y about 740.

**asked** (4). L0: name line, dice row stays. L1: `Chain` appears with its 5 links lit; "6 and 1" in grey with a cross, "not neighbors: 5 apart".
L2: dice 3, 6, 4 with the green arc again, tag "one pair is enough". L3: `6 \times 6 \times 6 = 216`, one 6 under each die.

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question and choices visible.

**sol1-flip** (chapter "Solution 1: Count the Quiet Rolls", 3). L0: three small loud rolls (3,6,4), (1,2,2), (4,5,6) with their arcs (4,5,6 has two arcs).
L1: a wide bar "216 rolls" split into "neighbors" and "quiet", both with "?", split drawn at the middle with the note "not to scale". Example quiet roll 1, 3, 6 with no arcs.
L2: three empty column heads "1 number", "2 numbers", "3 numbers". These columns stay for the whole of Solution 1 as a strip at the top, with their totals.

**sol1-one-two** (7). L0: column 1: dice 5, 5, 5, then `6` into the strip. L1: list all fifteen pairs in a staircase: 1-2 1-3 1-4 1-5 1-6 / 2-3 2-4 2-5 2-6 / 3-4 3-5 3-6 / 4-5 4-6 / 5-6;
row counts 5 + 4 + 3 + 2 + 1 = 15. L2: 1-2, 2-3, 3-4, 4-5, 5-6 (the first entry of each row) turn red one per spoken pair. L3: they are crossed out; "15 − 5 = 10".
L4: pair 2-5 in purple; three dice each with "2 or 5"; `2 \times 2 \times 2 = 8`; the eight rolls: 222 225 252 522 255 525 552 555 (as small dice triples or with commas).
L5: 2,2,2 and 5,5,5 crossed; `8 - 2 = 6`. L6: `10 \times 6 = 60` into the strip.

**sol1-three** (4). Left: `Chain` with 5 links. Right: the list.
L0: "3 different numbers, no neighbors" with an empty list. L1: 1 lit, then 3; 5 and 6 blink as ends: rows "1, 3, 5" and "1, 3, 6"; then 1, 4 lit, only 6 left: row "1, 4, 6".
L2: 2, 4, 6 lit: row "2, 4, 6"; then on "any higher": 3 and 5 lit, and a "?" with no tile to its right, tag "no room". Tag "4 trios" at the end of L2.
L3: the six orders of 1, 3, 5 (1,3,5 / 1,5,3 / 3,1,5 / 3,5,1 / 5,1,3 / 5,3,1), `3 \times 2 \times 1 = 6`; then `4 \times 6 = 24` into the strip.

**sol1-total** (4). L0: `6 + 60 + 24 = 90` from the strip. L1: `216 - 90 = 126`. L2: `\dfrac{126}{216}` with "÷ 18" on top and bottom, no result yet.
L3: `= \dfrac{7}{12}`, chip D green, chime at the line END (the one strong beat); then the intro cards return, "Neighbors" gets a check.

**sol2-pairs** (chapter "Solution 2: Count Neighbors Directly", 5). Dice "?" in coral, blue, green; labels under them.
L0: colors fill in. L1: arc red–blue; two rows: (1,2) (2,3) (3,4) (4,5) (5,6) and the flips (2,1) (3,2) (4,3) (5,4) (6,5); `5 \times 2 = 10`.
L2: green die "any of 6"; `10 \times 6 = 60`. L3: three rows red–blue 60, red–green 60, blue–green 60; `60 + 60 + 60 = 180`, tag "some counted twice?" only from L4.
L4: roll red 3, blue 4, green 3 with TWO arcs (red–blue, blue–green), "counted twice"; no arc red–green.

**sol2-fix** (9). Blue die in the middle, arcs to both others. L0: tag "blue is shared". A table with six columns, blue = 1…6, one row "rolls", filled as spoken.
L1: blue 1 → red 2, green 2; blue 6 → red 5, green 5; fill `1` and `1`. L2: blue 3 as the example: red "2 or 4", green "2 or 4", `2 \times 2 = 4`; fill 4 in columns 2–5.
L3: `1 + 4 + 4 + 4 + 4 + 1 = 18`. L4: the shared mark moves blue → red → green; `3 \times 18 = 54`. L5: `Chain` tiles colored odd / even alternately; a triangle of three arcs with "?" .
L6: slots "odd / even" for three dice: two land in the same slot; that arc breaks; tag "never counted 3 times".
L7: `180 - 54 = 126`, a check next to the 126 from Solution 1. L8: pill "overlaps quick to count → count directly".

**traps** (chapter "Common traps", 5). One card at a time, red border, its choice chip at the top left; old cards shrink to a strip.
- A (L0): `\dfrac{90}{216} = \dfrac{5}{12}`, tag "quiet"; then `1 - \dfrac{5}{12}` with no result needed.
- E (L1–L2): L1 the case strip with the "3 numbers" column greyed, "1, 3, 5" falling out; `\dfrac{25}{36}`. L2 `6 + 60 = 66`, `216 - 66 = 150`, `\dfrac{150}{216} = \dfrac{25}{36}`.
- B (L3): dice 3 and 5 with "2 apart"; `\dfrac{108}{216} = \dfrac12` for "differ by exactly 2".
- C (L4): `\dfrac{6 \times 5 \times 4}{216} = \dfrac{120}{216} = \dfrac59`, tag "all different"; dice 1, 3, 5 "all different, no neighbors". Second example, on screen only: 3, 3, 4 "a repeat, but neighbors".

**variant** (chapter "Your turn: a variant", 2). A bag with five numbered balls 1–5 in jumbled positions (NOT in a ring or a spinner: 5 and 1 must not look like neighbors).
L0: a ball comes out, its number goes into slot 1 of three, the ball goes back (arrow "put it back"); slots show "?". L1: "some two numbers differ by exactly 1", `P = ?`.
**try2** pause, `hold: 5`, `<Countdown seconds={5}>`, bag and question visible.

**variant-answer** (5). L0: `5 \times 5 \times 5 = 125`; "1 number: 5". L1: `10 - 4 = 6` pairs (1-3, 1-4, 1-5, 2-4, 2-5, 3-5), each with `8 - 2 = 6` results; `6 \times 6 = 36`.
L2: tiles 1–5 with 1, 3, 5 lit; `1 \times 6 = 6`. L3: `5 + 36 + 6 = 47`, `125 - 47 = 78`. L4: `\dfrac{78}{125}` green, chime at the line END.

**recap** (chapter "Recap", 3). L0: "some pair works" crossed over to "NO pair works". L1: three columns "1 / 2 / 3 different numbers", then "total − quiet".
L2: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Title and Thumb
Pairs considered (title hook / thumb hook):
1. "Roll 3 Dice: Neighbors or No Neighbors?" / "Better Than Half?" (chosen)
2. "3 Dice, Two Numbers 1 Apart: Likely?" / "Guess First!"
3. "Will 3 Dice Show a 3-4 or a 5-6?" / "Neighbors?"
4. "Think It's 25/36? You Lost Four Trios" / "What's Missing?"
5. "3 Dice: Count the Quiet Rolls" / "Neighbors or Not?"
1 beats 2 because the title states a clear two-way guess that reads in 39 characters, and the thumb gives the real question (over or under one half) in other words.

`Thumb` (`ThumbFrame`): chip "AMC 10 Practice". Hook 96 px "Better Than Half?" ("Half" in purple). Figure: three big dice 3, 6, 4 (side about 230, slight tilts),
a green arc from the 3 to the 4 labelled "1 apart". No fraction, no choices, no 7/12, no answer to the hook.
