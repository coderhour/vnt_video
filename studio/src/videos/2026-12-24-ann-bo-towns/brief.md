# Ann Reaches Q. When Does Bo Reach P? (AMC 8-style, Level 5)
Question `amc_practice_amc8_arithmetic_template:c1-432`. Answer **180** (choice D, index 3). Variant answer **60 minutes**.

Prompt: "Ann and Bo start at the same time from towns P and Q and walk toward each other on the same road, each at a steady speed.
They meet after 2 hours. Ann reaches Q 80 minutes after they meet. How many minutes after they meet does Bo reach P?"
Choices: A 80, B 120, C 160, D 180, E 240.

## Scenes
- intro: Ann (from town P) and Bo (from town Q) walk toward each other with "?" stopwatches.
- question / asked: question card, choices, road with an off-scale meeting flag, "2 hours" (= 120 min), "80 min", "? min".
- try1: pause card with 5 s countdown.
- Solution 1, swap the parts: flag moves to the true spot (3 : 2). After meeting, each walker takes the other's part.
  Bo's part: Bo 120 min, Ann 80 min, so Ann 2 min matches Bo 3 min. Ann's part: Ann 120 = 60 groups of 2, so Bo = 60 x 3 = 180.
- Solution 2, square shortcut: 80/120 = 120/?, so 80 x ? = 14400, ? = 180. (time to meet)^2 = product of the after-meeting times.
- traps: see below.
- variant + try2 + answer: after-meeting times 36 and 100 min; 36 x 100 = 3600, so they met after 60 min.
- recap: swap picture, 2 : 3 blocks, the rule, "Think of the swap!"

## Traps
- A 80: Ann's time after meeting, not Bo's.
- B 120: time before they met.
- C 160: adds the same 40 minutes; the times scale 3 for every 2, they don't shift.
- E 240: assumes Ann is twice as fast; then she would need 60 min, not 80.

Adapted from `2026-11-19-trail-walkers-pass` (same problem type, new numbers, road and towns, no "pick a length" solution).
