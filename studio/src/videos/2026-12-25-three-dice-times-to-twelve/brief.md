# Builder brief: 2026-12-25-three-dice-times-to-twelve

Question: `amc_practice_amc10_mixed_template:c4-010` (AMC 10, level 4)
Prompt: Three fair six-sided dice are rolled. What is the probability that the product of the three numbers is a multiple of \(12\)?
Core trick: count the failures (no factor 3; no factor 4), add back the overlap (inclusion-exclusion on linked conditions).
Choices A `\dfrac38`, B `\dfrac{91}{216}`, C `\dfrac{95}{216}`, D `\dfrac58`, E `\dfrac{19}{27}`. Answer **91/216 (B)**. Variant (product ends in 0): **1/3**.
`verify.py` asserts every number by brute force. No bank figure. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.

Hook pattern: "which is bigger / guess first" (as assigned): at least one 6, or a multiple of 12? Paid off in `sol2`: a tie, 91 rolls each.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Title: "Three Dice: A Six or a Multiple of 12? | AMC 10 Probability". Thumb hook: **"Which Is Likelier?"** ("Likelier?" in red).
Pairs considered: (1) the chosen one; (2) "Multiply 3 Dice: Do You Hit a 12?" / "What Are the Odds?"; (3) "Can Three Dice Land on a Multiple of 12?" / "Roll and Multiply";
(4) "3 Dice, 2 Jobs: Need a 3 and a 4" / "Count the Misses" (gives the method away); (5) "91 or 95? Three Dice, One Product" / "One Is Wrong".
(1) beats runner-up (3): it asks for a guess between two concrete events, which the video settles with a surprise.
Query test: "AMC 10 probability", "three dice product multiple of 12", "inclusion-exclusion dice": covered by title + description.
`caption_digits` + `captions` are in narration.json (if you reword a line, change its `captions` key too).
Replace the line `CHAPTERS` in meta.json's description with the chapter lines from tts.py.

Duplicate check: closest is `2026-12-21-dice-product-by-four` (three dice, multiple of 4 only, no overlap). Its 81 is one group here; the lesson here is
the overlap of two linked conditions. `2026-12-22-dice-product-four-given` is conditional. Not the same problem.

## Global rules (L0 = first line of a scene)
- 91, 91/216, 125: not before `sol1-reveal` (125 at L0, 91 at L1, 91/216 and the check on chip B at L3). Before that, chip B is one of five neutral choices.
- 64 not before `sol1-no3` L1; 27, 54, 81 not before `sol1-no4` L2, L4, L5; 8, 12, 20 not before `sol1-overlap` L3, L5, L6.
- The word "tie" and any hint of a winner: not before `sol2-join` L4. The two intro cards always have equal size and weight.
- Variant: 1/3 not before `variant-answer` L5; never show 72/216 reduced before that. "a multiple of 10" not before `variant-answer` L0.
- Dice are ordered (first, second, third). Write rolls with commas ("1, 2, 5"), never "125": 125 is a count in this video.
- "miss" = the product is NOT a multiple of 12. Red is only for misses and wrong choices, green only for rolls that work.
- Maths in `\dfrac`, digits >= 48 px; stage above y = 860; rows end before x = 1880. Chimes at the END of `sol1-reveal` L3 and `variant-answer` L5.

## Shared drawings
- `Die(n)`: white rounded square, 4 px `#333` border, radius 17% of the side, standard pips at 25/50/75% of the side. Big row: side 200, centers x = 660, 960, 1260.
- Factor badges on a die: purple `#7b61ff` badge "3" on faces 3 and 6; amber `#f59e0b` badge "2" on faces 2 and 6; two amber "2" badges on face 4. Faces 1 and 5: no badge.
  Face 6 carries one purple and one amber badge: the visual key of the whole video.
- `Venn` (`sol1-needs` L3 to `sol1-reveal`): two circles, radius 230, centers (520, 480) and (800, 480), inside a rectangle x 200-1120, y 190-790.
  Left circle purple outline "no factor of 3", right circle amber outline "no factor of 4"; labels above the circles, rectangle label "216 rolls" top left.
  The lens is x 570-750. Circles are not to scale and equal in size: never write "to scale".
  Work area: the right panel x 1180-1860. Totals sit beside the circle names (above the circles), NOT inside a region: 64 and 81 are whole circles, only 20 sits in the lens.

## Scenes
**intro** (2). Frame 0: three tumbling-looking dice "?" (big row, y = 330) and, below, two equal cards (y = 650, 640 x 170, centers x = 600 and 1320).
Left card already visible at frame 0: "at least one 6". Right card at L1: "product is a multiple of 12". A "?" between them. No bars, no percentages.

**question** (3). Full question card from the scene's first frame, five neutral choices in one row at y = 740. L1 marks "Three fair six-sided dice"; L2 marks "product" and "multiple of 12".

**asked** (2). L0: dice 3, 4, 5 with x between, "3 × 4 × 5 = 60 = 5 × 12", green check. L1: dice 6, 1, 1, "6 × 1 × 1 = 6", red "miss". No badges yet.

**try1** pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-needs** (4). L0: "6 × 6 × 6 = 216". L1: "12 = 3 × 4", two job cards: "factor of 3" (purple) AND "factor of 4" (amber).
L2: a quick strip of working rolls with different looks: (3, 4, 5), (6, 6, 1), (2, 2, 3), then "count the misses" note. Do not count them.
L3: the empty Venn draws in: left circle on "no factor of three", right on "no factor of four", lens tints on "neither one".

**sol1-no3** (2). L0: right panel, faces 1-6 in a row (side 90); 3 and 6 show the purple badge and are crossed out. L1: 1, 2, 4, 5 stay; "4 × 4 × 4 = 64"; 64 moves next to the left circle's label.

**sol1-no4** (6). L0: "4 = 2 × 2" with two empty amber slots. L1: amber badges pop on 2 and 6 (one each), then two on 4; 1, 3, 5 none. L2: three slots each listing 1, 3, 5; "3 × 3 × 3 = 27".
L3: example dice 2, 3, 5 ("30", one amber badge, second slot empty); the special die can also be a 6. L4: the special die steps (no tween) through spots 1, 2, 3, "3 spots";
its face flips 2 / 6, "2 faces"; the 3 × 3 table of odd pairs (rows and columns 1, 3, 5), "9 odd pairs"; "3 × 2 × 9 = 54". L5: "27 + 54 = 81"; 81 moves next to the right circle's label.

**sol1-overlap** (7). L0: "64 + 81 = ?" with a red "Careful!", lens pulses. Do NOT show 145. L1: dice 1, 2, 5, "1 × 2 × 5 = 10"; a copy of the roll drops from each circle's label into the lens and they merge: "counted twice".
L2: faces 1-6 with 3 and 6 crossed. L3: slots listing 1, 5; "2 × 2 × 2 = 8". L4: a die 4 with its two amber badges is crossed out: "2 × 2 already". L5: a die 2 steps through 3 spots; the 2 × 2 table of pairs from 1, 5; "3 × 4 = 12".
L6: "8 + 12 = 20"; 20 lands in the lens, "− 20".

**sol1-reveal** (4). L0: "64 + 81 − 20 = 125 misses" (the union tints red). L1: "216 − 125 = 91" and the part of the rectangle outside the circles tints green with 91. L2: `P = ` with an empty box.
L3: `\dfrac{91}{216}` big, confetti, choice row with a check on B.

**sol2-sixes** (5). L0: the intro's two cards return; left card lit. L1: three slots listing 1-5, "5 × 5 × 5 = 125 with no 6". L2: "216 − 125 = 91" on the left card; the right card shows 91 as well with "same rolls?" and then a "not quite" tag. Don't write "tie".
L3: die 6 splits into purple "3" and amber "2"; job cards: "factor of 3" done, "factor of 4" half full with one open slot.
L4: dice 6, 3, 5 ("90", miss); die 6 steps through 3 spots; the 3 × 3 odd table; "3 × 9 = 27" slides OUT of the left card in red ("− 27").
Note: exactly one 6 here (a second 6 is even), so no roll is counted twice.

**sol2-join** (6). L0: header "no 6, but it works": "3 and 4" or "3 and 2 and 2". L1: rows (3, 4, 1), (3, 4, 2), (3, 4, 5), each "6 orders"; "3 × 6 = 18". For the first row list the six orders: 1,3,4 / 1,4,3 / 3,1,4 / 3,4,1 / 4,1,3 / 4,3,1.
L2: rows (3, 3, 4), (3, 4, 4), (3, 2, 2), "3 orders" each; list 3,3,4 / 3,4,3 / 4,3,3; "3 × 3 = 9". L3: "18 + 9 = 27" slides INTO the right card in green ("+ 27").
L4: "91 − 27 + 27 = 91"; both cards show 91 and an equals sign drops between them, "It's a tie!" (strong motion beat). L5: note "Use it when one lucky face does most of the work".

**traps** (6). Choice row stays on top; the choice being discussed gets a red outline.
L0: `\dfrac{95}{216}`. L1: `\dfrac{19}{27}\times\dfrac58=\dfrac{95}{216}` with labels "factor of 3" and "factor of 4". L2: die 6 with both badges, two arrows, one to each job card; "linked!".
L3: `\dfrac{81}{216}=\dfrac38`, right Venn circle lit, "misses, not hits". L4: D: `1-\dfrac{81}{216}=\dfrac58` with "factor of 4" ticked and "factor of 3" empty. L5: E: `1-\dfrac{64}{216}=\dfrac{19}{27}` with the opposite ticks.

**variant** (1). Three "?" dice with x between, "= …0" (last digit 0 highlighted). Text: "Three dice are rolled. What is the probability that the product ends in 0?" **try2**: pause card, `<Countdown seconds={5}>`, variant text visible.

**variant-answer** (6). Same Venn, new labels. L0: "10 = 5 × 2"; job cards "a 5" and "an even number"; left circle "no 5", right circle "no even number".
L1: left "5 × 5 × 5 = 125" (faces 1, 2, 3, 4, 6), right "3 × 3 × 3 = 27" (faces 1, 3, 5). L2: lens, faces 1, 3 only, "2 × 2 × 2 = 8". L3: "125 + 27 − 8 = 144".
L4: "216 − 144 = 72", `\dfrac{72}{216}` with an empty box after "=". L5: `\dfrac13` big, "÷ 72" top and bottom, chime.

**recap** (3). L0: two job cards, a red "misses" count under each. L1: mini formula "all − (misses 1 + misses 2 − overlap)" over a small Venn, each part lit as spoken. L2: SignOff.

## Trap-card sums
- A 3/8 = 81/216: chance of NO factor of 4 (bank note). C 95/216 = 19/27 × 5/8: treats linked needs as independent (bank note).
- D 5/8 = 135/216: multiple of 4 only (bank note). E 19/27 = 152/216: multiple of 3 only (bank note).

## Thumb
Chip "AMC 10 Practice". Hook "Which Is Likelier?" ("Likelier?" red). Figure: two equal panels, left one big die showing 6 with "at least one 6"; right three dice 3, 4, 5 with × between and "multiple of 12".
"or" between them. No factor badges, no equals sign, no 91, no choices, no Venn. At phone size only the hook, the dice and "12" must read: panel text 44 px or more.
