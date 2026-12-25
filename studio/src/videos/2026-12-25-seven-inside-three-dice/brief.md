# Builder brief: 2026-12-25-seven-inside-three-dice

Question `amc_practice_amc10_counting_template:c5-036` (AMC 10, level 4).
Prompt: Three fair six-sided dice are rolled. Given that some two of the dice add up to 7, what is the probability that all three dice show different numbers?
Core trick: conditional probability, count the 90 rolls with a 7-pair first, then the 72 of them with all different numbers.
Choices A 1/3, B 2/3, C 3/4, D 4/5, E 5/6. Answer **4/5 (D)**. Variant (three 8-sided dice, some two add to 9): **6/7**.
`verify.py` asserts every number by brute force. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.

Hook pattern: "guess first" (as assigned): does the clue make three different numbers more or less likely? Paid off in `sol1-guess` (56% -> 80%).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Title: "3 Dice, Two Add to 7: All Different? | AMC 10 Probability". Thumb hook: **"Think It's 2/3?"** (2/3 in red).
Pairs considered: (1) the chosen one; (2) "Three Dice Hide a 7: Any Repeats?" / "Not 2/3!"; (3) "Think It's 2/3? Three Dice, One Clue" / "Two Make 7";
(4) "One Clue About 3 Dice Changes the Odds" / "More or Less?"; (5) "Two Dice Add to 7. Is the Third New?" / "4 Out of 6?".
(1) beats runner-up (3): the title carries the whole puzzle and "dice", and the trap sits on the thumb without repeating a title word.
Query test: "AMC 10 dice probability", "conditional probability three dice", "two dice add to 7 probability": covered by title + description.
`caption_digits` + `captions` are already in narration.json (if you reword a line, change its `captions` key too).
Replace the line `CHAPTERS` in meta.json's description with the chapter lines from tts.py.

Duplicate check: closest is `2026-12-22-four-dice-any-seven` (four dice, P(some two add to 7), by counting safe rolls; its three-dice variant
happens to give 90/216). Here 90 is only the new total; the lesson is conditioning and unequal cases. Not the same problem.

## Global rules (L0 = first line of a scene)
- 4/5 (and chip D) is one of five neutral choices until `sol1-total` L2. 72 not before `sol1-different` L5, 18 not before `sol1-copy` L3, 90 not before `sol1-total` L0.
- 56%, 80%, or which guess wins: not before `sol1-guess` L1 / L2 / L2. 6/7 not before the end of `variant-answer` L4.
- Dice order matters (first, second, third die). The two partners need NOT sit side by side: include an example with dice 1 and 3.
- A green "kept" tag only on rolls with a true 7-pair. Write rolls with commas ("1, 6, 4"), never "164". Write "6 orders", never call a set "a roll".
- Maths in `\dfrac`, digits >= 48 px; stage above y = 860; rows end before x = 1880. Chimes at the END of answer lines.

## Shared drawings
- `Die`: white rounded square, 4 px `#333` border, radius about 17% of the side, standard pips at 25/50/75% of the side. Big row: side 200, centers x = 660, 960, 1260.
- Partner colors, used for borders and chips: {1, 6} green `#0cc281`, {2, 5} purple `#7b61ff`, {3, 4} amber `#f59e0b`. Red `#ef4343` only for traps and thrown-out rolls.
- `PartnerChips`: "1 + 6 = 7", "2 + 5 = 7", "3 + 4 = 7".
- A 7-pair is shown by an arc ABOVE the two dice with "7" on it.
- A new third number has a solid blue `#3b82f6` ring; a copy has a dashed ring in its partner color.

## Scenes
**intro** (2). Frame 0: three dice with "?" faces (big row, y = 400) and a clue note already on screen: "Clue: two of them add to 7". No arc (we don't know which two).
L1: two equal cards below (y = 700), "More likely?" and "Less likely?", same size and weight.

**question** (5). Full question card from the scene's first frame. L1 marks "Given that some two of the dice add up to 7"; L2 marks "all three dice show different numbers".
L3-L4: chips `\dfrac13`, `\dfrac23`, `\dfrac34`, `\dfrac45`, `\dfrac56`, each fading in as read, all neutral, one row at y = 740.

**asked** (4). L0: name line, card stays small at the top. L1: highlight "Given"; two trays appear, "Keep" (green outline, left) and "Throw out" (grey, right).
L2: dice 1, 6, 4 with the arc "1 + 6 = 7" go into Keep; dice 1, 2, 3 with "1+2=3, 1+3=4, 2+3=5" go to Throw out.
L3: two boxes: "kept rolls = ?" and "kept and all different = ?".

**try1** pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-partners** (3). L0: the three PartnerChips, one per spoken pair; label "partners". They stay in a strip at the top through `sol1-copy`.
L1: three slots: a green 1, a green 6, and "?". L2: the "?" splits into two column heads: "new number" (blue ring) and "a copy" (dashed ring). These two columns
collect the totals; left column x 100-900, right column x 1000-1860.

**sol1-different** (6). Work full width, "new number" head on top.
L0: the three chips light in turn, "3 ways". L1: choose {1, 6}: tiles 1-6 (side 110, centers x = 510, 690, 870, 1050, 1230, 1410), 1 and 6 crossed grey, 2 3 4 5 ringed blue, "4 left".
L2: table of 12 sets, a row per pair: 1,6 + {2, 3, 4, 5} / 2,5 + {1, 3, 4, 6} / 3,4 + {1, 2, 5, 6}; "3 x 4 = 12 sets".
L3: four slots needed "1 6 2 5" against three dice; the fourth slot is empty and red: "4 numbers, only 3 dice".
L4: list the six orders of 1, 6, 4: (1,6,4) (1,4,6) (6,1,4) (6,4,1) (4,1,6) (4,6,1); "3 x 2 x 1 = 6". L5: "12 x 6 = 72" into the left column.

**sol1-copy** (4). L0: dice 1, 1, 6; the second 1 has the dashed ring; arc from a 1 to the 6. L1: six mini rows 1,1,6 / 2,2,5 / 3,3,4 / 4,4,3 / 5,5,2 / 6,6,1, "6 choices".
L2: for 1, 1, 6 the partner 6 steps (no tween) through die 1, die 2, die 3: 6,1,1 / 1,6,1 / 1,1,6; "3 choices". L3: "6 x 3 = 18" into the right column.

**sol1-total** (3). L0: a bar 90 long: 72 (blue) + 18 (dashed), widths in true proportion (e.g. 1120 + 280 px, x from 260); "72 + 18 = 90".
L1: `\dfrac{72}{90}` with "÷ 18" on top and bottom, no result yet. L2: `= \dfrac45`, chip D green (the one strong motion beat), chime.

**sol1-guess** (3). Two rows, equal-length percentage bars. L0: the intro cards return; "no clue: 6 x 6 x 6 = 216". L1: "6 x 5 x 4 = 120", `\dfrac{120}{216} \approx 56\%`, top bar fills to 56%
(6 for the first die, 5 for the second, 4 for the third: one factor under each die). L2: "with the clue: `\dfrac45` = 80%", lower bar fills to 80%, card "More likely" gets the check.

**sol2-zoom** (4). L0: only chip {1, 6} lit, the others at 30%. A list of six options for the third number: 1 2 3 4 5 6.
L1: under 2, 3, 4, 5 a column of 6 small dots each (a dot = a roll): "4 x 6 = 24". L2: under 1 and 6 a column of only 3 dots each: "2 x 3 = 6". The unequal heights are the point: keep them.
L3: `\dfrac{24}{30} = \dfrac45`.

**sol2-all** (3). L0: three side-by-side group boxes (green, purple, amber), each "24 of 30". L1: boxes don't touch; "72 of 90 = `\dfrac45`" beneath. L2: tip card "Same in every case? Solve just one."

**traps** (7), one card at a time, wrong choice in red.
- L0: B, options 1-6 with 2 3 4 5 ringed, `\dfrac46 = \dfrac23`. L1: the dot columns from sol2-zoom return (3, 6, 6, 6, 6, 3), "not equally likely".
- L2: "1, 6, 4: 6 orders" with its six orders; "1, 6, 1: 3 orders": (1,1,6) (1,6,1) (6,1,1).
- L3: A, `\dfrac{72}{216} = \dfrac13`; strike 216, "all rolls"; beside it "kept: 90".
- L4: E, partner 1 only: tile 1 crossed, 2 3 4 5 6 ringed, `\dfrac56`; the 6 gets a red tag "still a copy!".
- L5: C, `\dfrac34 \times 90 = 67.5`. L6: half a die, red cross.

**variant** (2). Card: "Three fair 8-sided dice (1 to 8). Given that some two add up to 9, P(all three different) = ?". Dice = octagon outlines with "?" (digits on these, no pips). Mark "8-sided" and "9".
**try2** pause, `<Countdown seconds={5}>`, variant card visible.
**variant-answer** (5). L0: four chips 1+8, 2+7, 3+6, 4+5. L1: "4 x 6 x 6 = 144" with labels "pairs", "new numbers (8 - 2)", "orders". L2: "8 x 3 = 24".
L3: "144 + 24 = 168". L4: `\dfrac{144}{168}`, "÷ 24" top and bottom, then after the short pause `= \dfrac67`, chime.

**recap** (3). L0: the bar with "90 = new total" bracketed. L1: its 72 part lights up; dot columns 6 and 3 small at the side. L2: SignOff.

## Thumb (export `Thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: "Think It's" / "2/3?" with 2/3 in red `#ef4343`, inline slash. Figure on the right half: three big dice, 1 and 6 with green borders joined by an arc
labelled "7", and a third die with a "?" face. Never 4/5, no choice row. Check at scale 0.25.
