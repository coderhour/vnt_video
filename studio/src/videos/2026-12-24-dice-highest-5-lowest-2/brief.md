# Builder brief: 2026-12-24-dice-highest-5-lowest-2

Question `amc_practice_amc10_counting_template:c1-843` (AMC 10, level 4): a fair die is rolled 4 times. What is the probability that
the largest number rolled is exactly 5 and the smallest number rolled is exactly 2?
Choices A 47/648, B 55/648, C 175/1296, D 4/27, E 16/81. Answer **55/648 (B)**. `verify.py` asserts every number below by brute force.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: real-world setup (dice lock on a treasure chest). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Title: "4 Dice: Highest 5, Lowest 2. Odds? | AMC 10 Probability" (55 chars). Thumb hook: **"Think It's 16/81?"** (16/81 in red).
Pairs considered: (1) the chosen one; (2) "Think It's 16/81? Four Dice, One Trap" / "Highest 5, Lowest 2"; (3) "Highest 5, Lowest 2: How Likely?" / "Removed Twice?";
(4) "Four Dice Open the Chest. Odds?" / "5 High, 2 Low"; (5) "Exactly 5 High, 2 Low With 4 Dice" / "Not 4/27!".
It beats runner-up (2) because the title carries the full puzzle and the search word "dice", while the trap sits on the thumb without repeating a title word.
58 narration lines; `caption_digits` + `captions` are already in narration.json (if you reword a line, change its `captions` key too).
Replace the line `CHAPTERS` in meta.json's description with the chapter lines from tts.py.
Duplicate check: closest is `2026-11-16-digits-2-and-5` (four-digit numbers with a 2 and a 5; its lesson is the leading zero).
Here the core step is translating "exactly largest/smallest" into a range plus two musts, so it is not the same problem.

## Figure conventions
- Dice: white rounded squares (about 130 px, 4 px #333 border, radius 22) with standard PIPS. Four in a row, gap 40, centred:
  x = 640, 810, 980, 1150 for a full-width stage; for a left-panel stage (x 100-900) x = 140, 310, 480, 650, algebra on the right (x 980-1860).
  Position = roll 1, 2, 3, 4, so order matters. Show a small "roll 1 ... roll 4" label once, in `asked`.
- Colours: 5 = purple #7b61ff (high end), 2 = green #0cc281 (low end), 3 and 4 = amber #f59e0b (middle), 1 and 6 = grey. Red #ef4343 only for misses and traps.
- In the variant 6 is the purple high end and 3, 4, 5 are the amber middle.
- Everything above y = 860; math digits at least 48 px (use \dfrac); longest row ends before x = 1880.

## Global rules
- Never show 110 before `sol1-total` line 0, 55/648 as the answer (or highlight choice B) before `sol1-total` line 2.
- 256 not before `sol1-translate` line 3; 1/9 and 24 not before `variant-answer` lines 5 and 4.
- Sample dice must be TRUE examples: a "works" row has a 2, a 5 and only 2-5. Freeze dice on their final faces; if they tumble, do it only in the intro.
- Trap fractions stay red/neutral, never with a green check.

## Scenes
**intro** (2 lines). Frame 0: closed treasure chest (simple shapes) with a lock plate holding four dice 2, 5, 3, 5.
Line 0: small wobble of the lock, a "?" on it. Line 1: two tags on the plate, "highest = 5" (purple) at "five", "lowest = 2" (green) at "two".
The chest stays closed (it opens at the answer).

**question** (6 lines). Question card from frame 0 of the scene with the full wording; Mark "largest ... exactly 5" and "smallest ... exactly 2" in line 1.
Line 2 (name): no new visual. Lines 3-5: choices A, B / C / D, E fade in as read, all neutral.

**asked** (3 lines). Line 0: dice 2, 5, 3, 5; purple ring on both 5s at "largest is five", green ring on the 2 at "smallest is two", green check.
Line 1: second row 3, 5, 4, 5; red ring on the 3, "smallest = 3", red cross. Line 2: four slots "6 x 6 x 6 x 6 = 6^4 = 1296".

**try1** pause: `<Countdown seconds={5}>`, question card and choices still visible.

**sol1-translate** (4 lines). Line 0: sentence "largest = 5, smallest = 2" splits to two empty rule cards.
Line 1: number strip 1 to 6; 1 and 6 grey out and get crossed; Rule 1 "every roll is 2, 3, 4 or 5".
Line 2: Rule 2 "a 5 must appear AND a 2 must appear" (5 purple, 2 green). Line 3: four slots, each with chips 2 3 4 5 below, "4 x 4 x 4 x 4 = 4^4 = 256".

**sol1-misses** (6 lines). Build a Venn picture on the left: rounded rectangle (x 90-930, y 150-800) labelled "all 2 to 5: 256", with two overlapping circles of equal radius 215,
centres (390, 490) "no 5" and (630, 490) "no 2". Circles are schematic: add a small "not to scale" note. Right panel holds rows.
Line 0: rectangle only. Line 1: left circle, "no 5: {2, 3, 4}, 3^4 = 81". Line 2: right circle, "no 2: {3, 4, 5}, 3^4 = 81".
Put each 81 on a leader OUTSIDE its circle (it counts the whole circle, overlap included, not the crescent).
Line 3: mini dice 3, 4, 4, 3 fly into the lens; the lens pulses. Line 4: "only 3 or 4: 2^4 = 16" in the lens.
Line 5: lens gets a "removed twice" tag (two minus marks), then "+16 once" (one plus mark). Region outside both circles is tinted green: "has a 2 and a 5"; show no number there yet.

**sol1-total** (3 lines). Line 0: Venn small at left; row "256 - 81 - 81 + 16 = 110", terms appear as spoken, 110 lands in the green region. Line 1: "110/1296", then "divide by 2" arrows top and bottom.
Line 2: "= 55/648", choice B highlighted; the chest opens (the one strong motion beat), chime at the END of the line.

**sol2-sort** (3 lines). Line 0: title "Sort by the middle numbers". Line 1: number strip 2 | 3 4 | 5, bracket "middle" over amber 3 and 4.
Line 2: three column heads "0 middle", "1 middle", "2 middle"; four slots with two reserved (green 2, purple 5) and two free.

**sol2-cases** (9 lines). Three columns (centres x = 380, 960, 1540), each with one sample dice row (dice 85 px) and its count rows. Fade earlier columns to 50%, never remove them.
- Line 0: column 0, sample 2, 5, 5, 2; "2^4 = 16". Line 1: strike mini rows 2, 2, 2, 2 and 5, 5, 5, 5; "16 - 2 = 14".
- Line 2: column 1, sample 5, 3, 2, 5; amber slot steps discretely through the four places: "4 places", then "3 or 4: 2 choices".
- Line 3: the other three slots: "2^3 - 2 = 8 - 2 = 6" (minus all 2s, all 5s). Line 4: "4 x 2 x 6 = 48".
- Line 5: column 2, sample 3, 2, 4, 5; list the six place pairs as small 4-dot strips (12, 13, 14, 23, 24, 34): "6 ways".
- Line 6: "2 x 2 = 4 ways" (33, 34, 43, 44). Line 7: remaining slots show "2 5" then "5 2": "2 ways". Line 8: "6 x 4 x 2 = 48".

**sol2-total** (2 lines). Line 0: "14 + 48 + 48 = 110", then check "same as Solution 1", and "110/1296 = 55/648". Line 1: tip card "Few rolls: sort into cases. Many rolls: remove the misses."

**traps** (7 lines), one card at a time:
- Line 0: E, "256/1296 = 16/81". Line 1: dice 3, 4, 4, 3 inside the range, red cross "no 2, no 5".
- Line 2: C, "256 - 81 = 175, 175/1296"; below, dice 3, 5, 4, 5 still counted, red "no 2!".
- Line 3: A, "256 - 81 - 81 = 94, 94/1296 = 47/648"; red "+16 missing".
- Line 4: D, slots: place a green 2, place a purple 5, two free slots "2 to 5". Line 5: "4 x 3 x 4 x 4 = 192, 192/1296 = 4/27", then "192 > 110".
- Line 6: dice 2, 5, 5, 3 twice, one above the other: top ring on the first 5 (roll 2), bottom ring on the second 5 (roll 3), "same outcome, counted twice".

**variant** (2 lines). Three blank dice, card "Roll 3 times. P(largest = 6 and smallest = 2) = ?". Mark "THREE", "6", "2".
**try2** pause: `<Countdown seconds={5}>`, variant card visible.
**variant-answer** (6 lines). Line 0: "6^3 = 216", number strip with only 1 crossed out, "2 to 6: 5 choices". Line 1: "5^3 = 125".
Line 2: "no 6: 4^3 = 64" and "no 2: 4^3 = 64". Line 3: "no 6 and no 2: {3, 4, 5}, 3^3 = 27". Line 4: "125 - 64 - 64 + 27 = 24".
Line 5: "24/216 = 1/9", the 1/9 only after the short pause, chime at the end.

**recap** (3 lines). Line 0: strip with the range 2-5 bracketed, "count the range". Line 1: small Venn, "- miss each end, + overlap once". Line 2: SignOff.

## Thumb (export `Thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook, two lines at 96 px: "Think It's" / "16/81?" with 16/81 in red #ef4343 (written inline with a slash, not stacked).
Figure on the right half: four big pip dice in a 2 x 2 block showing 2, 5, 3, 5; purple ring on one 5 with tag "max", green ring on the 2 with tag "min".
Never 55/648, no choice row, no captions. Check it at scale 0.25.
