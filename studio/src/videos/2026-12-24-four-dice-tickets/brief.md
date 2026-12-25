# Builder brief: 2026-12-24-four-dice-tickets

Question `amc_practice_amc10_counting_template:c5-026`, AMC 10, level 4. Answer **C = 671/216**. Variant answer **61/25**.
Hook pattern: real-world setup (school fair, one ticket per different number). 55 lines. App-first: no mp4 (`"mp4": "pending"`).

Not a duplicate, but related to `2026-12-22-colors-in-four-marbles` (drawing without replacement; sorts the hands, then goes color by color).
Here the dice are independent, Solution 1 is a different method (is each die new?), and the main trap is new (6/6 + 5/6 + 4/6 + 3/6 = 3).

## Global rules
- Never show 671/216 as the answer, highlight chip C, or show "a little above 3" before the END of `sol1-add` L2. All five choices look
  the same until then. (671/216 may appear as one of the five plain choices from `question` L2.)
- Never show 61/25 before `variant-answer` L3. No 3.1 or other decimal needed anywhere.
- Example roll is always, left to right, **5, 2, 5, 3**. Never change the faces or the order. It gives 3 different numbers: label that
  "this roll", never "average" or "answer".
- Colors: green `#0cc281` = new / yes / ticket. Grey = repeat / no. Red `#ef4343` = traps only. Purple `#7b61ff` = the die or number in focus.
- All math in `\dfrac`, digits at least 48 px. Stage stays above y = 860.
- `cue(scene, line, offset)` is used for timing. Chimes land at the END of the answer line.

## Shared drawing: `Die`
Rounded square, white, `#333` pips on a 3x3 grid at 25% / 50% / 75% of the side. Pips: 2 = two opposite corners, 3 = diagonal + center,
5 = four corners + center. A `?` face = blank die with "?".
Four-dice row on the full stage: side 200, centers x = 480, 800, 1120, 1440, y = 330. Ticket slot under each die at y = 520
(ticket 150 x 80, green, small notch on each side, text "1"). The slot of a repeat stays an empty grey dashed outline.

## Scenes
**intro** (chapter "The question", 2 lines). Frame 0: a fair-booth look (one striped awning strip across the top, y 0–110) with the four dice
5, 2, 5, 3 already on screen. L0: tickets slide out under dice 1, 2 and 4; die 3 gets none; small tag "1 ticket per different number".
L1: big text "Average tickets per turn = ?".

**question** (4). Full question card from the scene's first frame: "Four fair six-sided dice are rolled. What is the expected number of
different numbers that appear?" with the dice row, smaller (side 130), under it. L0 marks "Four fair six-sided dice". L1 marks "expected number"
and "different numbers". Choice chips in one row at y about 730: L2 A `\dfrac{625}{216}`, B `3`; L3 C `\dfrac{671}{216}`, D `\dfrac{7}{2}`, E `4`.

**asked** (4). L0: Vantee name line, dice row stays. L1: the two 5s are joined by a grey arc labelled "same number"; chips 2, 3, 5 fill in below
in that order. L2: "3 different numbers → 3 tickets" with 3 tickets (tag "this roll"). L3: "Expected number = average count over all rolls";
three little example rolls with their counts: (5,2,5,3) → 3, (1,1,1,1) → 1, (6,4,1,2) → 4, then "…". Do not average these three.

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question and choices visible.

**sol1-idea** (chapter "Solution 1: One Die at a Time", 5). Dice row on the full stage.
- L0: dice start as "?"; tag "new number → 1 ticket".
- L1, each on its own word: die 1 turns to 5 "new" + ticket; die 2 to 2 "new" + ticket; die 3 to 5 "repeat", grey, empty slot, with an arc back
  to die 1; die 4 to 3 "new" + ticket.
- L2: "new dice = 3" and "different numbers = 3" side by side with an equals sign.
- L3: under one die: "ticket: 1 or 0" → `\text{average} = P(\text{new})`.
- L4: `E = P_1 + P_2 + P_3 + P_4` with each term under its die, labels "P(new)". Pill "averages always add".

**sol1-dice** (5). Dice row at the top with "?" faces (general case, not the example); the die in focus has a purple outline.
A chance goes into the slot under each die and stays.
- L0: `1` under die 1. L1: die 2 in focus, arrow back to die 1 labelled "miss"; `\dfrac56`. Six small faces 1–6 with one crossed: "5 of 6 are new".
- L2: die 3 in focus, two arrows back to dice 1 and 2, each labelled "must miss". No number yet.
- L3: `\dfrac56` on each of the two arrows, then `\dfrac56 \cdot \dfrac56 = \dfrac{25}{36}` in slot 3.
- L4: die 4 in focus, three arrows; `\dfrac56 \cdot \dfrac56 \cdot \dfrac56 = \dfrac{125}{216}` in slot 4.
- Do not show 4/6 or 3/6 here. They belong to the trap scene.

**sol1-add** (4). L0: row `1 + \dfrac56 + \dfrac{25}{36} + \dfrac{125}{216}`; under it the row over 216 appears with the numerators empty.
L1: numerators land on their words: `\dfrac{216}{216} + \dfrac{180}{216} + \dfrac{150}{216} + \dfrac{125}{216}`.
L2: `= \dfrac{671}{216}`; chip C turns green, chime at line END (the scene's one strong beat).
L3: small line `3 = \dfrac{648}{216} < \dfrac{671}{216}`.

**sol2** (chapter "Solution 2: One Number at a Time", 11). Left: six number boxes 1–6 (3 x 2, box 130, x 160–640, y 200–520). Right panel x 760–1840: equations.
- L0: boxes appear, dice row (small) fades back. L1: each box gets "yes / no?". Use the example 5, 2, 5, 3: boxes 2, 3, 5 light green "yes", 1, 4, 6 stay grey "no".
- L2: "3 yes → 3 different numbers", then `E = P(1\text{ shows}) + P(2\text{ shows}) + \cdots + P(6\text{ shows})`. The lit boxes reset to neutral.
- L3: box 1 in purple; "once? twice? 3 times? 4 times?" pills. L4: pills collapse into "never".
- L5: four dice "?" each with "not 1" and `\dfrac56`; `P(\text{never}) = \left(\dfrac56\right)^4`. L6: `= \dfrac{625}{1296}`.
- L7: `P(\text{shows}) = 1 - \dfrac{625}{1296} = \dfrac{671}{1296}`. L8: the same `\dfrac{671}{1296}` copies onto the other five boxes; then `6 \times \dfrac{671}{1296}`.
- L9: `\dfrac{6 \times 671}{6 \times 216}` with BOTH sixes struck, `= \dfrac{671}{216}`, green, chime at line END. L10: pill "many dice → one power".

**traps** (chapter "Common traps", 7). One red-bordered card at a time, choice chip at its top left; earlier cards shrink to a strip.
- B (L0–L2). L0: `\dfrac66 + \dfrac56 + \dfrac46 + \dfrac36 = \dfrac{18}{6} = 3`. L1: under `\dfrac46`, two dice showing 5 and 5: "only one number used, 5 are still new".
  L2: compare rows `\dfrac46 = \dfrac{24}{36} < \dfrac{25}{36}` and `\dfrac36 = \dfrac{108}{216} < \dfrac{125}{216}`; "true average > 3".
- A (L3–L4). L3: boxes 1–6 for the example roll with 1, 4, 6 marked "missing"; `6 \times \dfrac{625}{1296} = \dfrac{625}{216}` "average missing".
  L4: `\dfrac{625}{216} + \dfrac{671}{216} = \dfrac{1296}{216} = 6`.
- D (L5): `\dfrac{1+2+3+4+5+6}{6} = \dfrac72`, tag "how big, not how many different".
- E (L6): four different dice 1, 2, 4, 6 labelled "4 every time?", then the 5, 2, 5, 3 roll with its matching 5s circled: "3 here". `E < 4`.

**variant** (chapter "Your turn: a variant", 2). Spinner: circle center (520, 440), radius 250, five equal 72-degree sectors in five soft colors,
the first sector starting at 12 o'clock, numbered 1–5 clockwise at radius 165, a short pointer. Right card: "5 equal parts, 1 to 5. Spin 3 times.
Expected number of different numbers?" The pointer rests in the middle of a sector, never on a line.
**try2** pause, `hold: 5`, `<Countdown seconds={5}>`, spinner and card visible.

**variant-answer** (5). Three round "spin" slots on the right, chances underneath: L0 `1`. L1 `\dfrac45`. L2 two "must miss" arrows, `\left(\dfrac45\right)^2 = \dfrac{16}{25}`.
L3 `\dfrac{25 + 20 + 16}{25} = \dfrac{61}{25}` green, chime at line END. L4 `5 \times \left(1 - \left(\dfrac45\right)^3\right) = 5 \times \dfrac{61}{125} = \dfrac{61}{25}` with a check.

**recap** (chapter "Recap", 4). L0: left "each die: new?" with four dice, right "each number: shows up?" with six boxes.
L1: `\text{expected count} = \text{sum of the chances of yes}`. L2: `P(\text{yes}) = 1 - P(\text{never})`.
L3: `<SignOff start={at('recap', 3, 0.1)} text="See you at the next one!" />`.

## Title and Thumb
Pairs considered (title hook / thumb hook):
1. "Roll 4 Dice: It's Not 3 on Average!" / "How Many Different?" (chosen)
2. "4 Dice, How Many Different Numbers?" / "Think It's 3?"
3. "One Ticket per Different Number" / "4 Dice, Worth What?"
4. "Four Dice, Any Repeats?" / "Count the New Ones"
5. "Win Tickets With 4 Dice" / "What's a Turn Worth?"
1 beats 2 because the title names the real trap, and the thumb asks the question that the title leaves open.

`Thumb` (`ThumbFrame`): chip "AMC 10 Practice". Hook 96 px "How Many Different?" ("Different" in purple). Figure: four big dice 5, 2, 5, 3 in a slightly
staggered 2 x 2 (side about 190), tickets under three of them, and one large ticket with "?". No 671/216, no choices, no "3".
