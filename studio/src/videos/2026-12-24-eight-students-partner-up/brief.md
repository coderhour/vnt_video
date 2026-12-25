# Brief: 2026-12-24-eight-students-partner-up
Question `amc_practice_amc8_mock_test_template:c2-317`. Answer **105, choice C (index 2)**. Variant answer **280**. NEAR `2026-12-01-doubles-refuse-partner` (same 8 people, plus a rule about two of them).
Prompt (verbatim): "In how many ways can \(8\) students be split into \(4\) pairs?"
Choices A-E: 24, 70, 105, 420, 2520.
Lines are 0-based within each scene. Show each number when its line says it, not before.
Look: students = round badges A-H in a line (Ava, Ben, Cal, Dee, then E F G H); a pair = two badges joined by a violet `#7b61ff` link; the chooser (first in line) has a green `#0cc281` ring.
The parent's four-player warm-up and line-of-eight pictures can be reused, without its Ann-and-Bo rule.

## Not on screen before
- Any choice count 7, 5, 3, 1: before `sol1-eight` 0-2. 105 as a result and the green chip C: before `sol1-eight` 5 (a choice only before).
- 2520 as a product: `sol2` 4. Division by 24: `sol2` 7. Variant: 280 before `variant-answer` 4.

## Scenes
- intro 0: eight badges scattered, "?" links flickering. No complete pairing.
- question 0-3: badges + prompt card; 2 four empty pair boxes; 3 the choice row.
- asked 0: four example pairs change places, tag "same split". 1: A-B flips to B-A, tag "same pair".
- try1: pause card, countdown 5, prompt + choices.
- sol1-small 0: badges A B C D. 1: links from A to B, C, D in turn; the other two link up. 2: the three pairings side by side: AB CD / AC BD / AD BC.
- sol1-eight 0: line of 8, A ringed, seven thin links, `7`. 1: A and a partner step out, six left, new first ringed, `5`.
  2: four left, `3`, then the last two, `1`. 3: `7 x 5 = 35`. 4: `35 x 3 x 1` with no result. 5: `= 105`, choice C green, chime at line end.
  6: ring hops to the first one still in line. 7: the four pairs numbered in the order they were built.
- sol2 0: four numbered boxes 1st-4th. 1: `8 x 7 = 56`, `/ 2 = 28`. 2: `6 x 5 / 2 = 15`. 3: `4 x 3 / 2 = 6`, last box `1`. 4: `28 x 15 x 6 = 2520`.
  5: the boxes shuffle, tag "same split". 6: `4 x 3 x 2 x 1 = 24`. 7: `2520 / 24 = 105`, check. 8: four desks with table numbers, "order matters: stop at 2520".
- traps: red cards, see below; 0-5.
- variant 0-1, try2: nine badges, three empty boxes of three. No working.
- variant-answer 0: first ringed, two open seats. 1: `8 x 7 = 56`, `/ 2 = 28`. 2: six left, `5 x 4 / 2 = 10`. 3: last three, `28 x 10`. 4: `280`, green, chime.
- recap 0: line of students, first one choosing, then the next. 1: SignOff "Bye for now!".

## Traps
- E 2520 (0-1): pairs kept in order, each split counted 24 times (same number as the bank's 8!/2^4).
- D 420 (2): stops after two pairs, 28 x 15. - B 70 (3): chooses 4 of the 8, one group.
- A 24 (4-5): four on each side, matched only across: 4 x 3 x 2 x 1. Show a same-side link that this misses.

## Thumb
Chip "AMC 8 Practice". Hook "Who's With Whom?" ("Whom?" violet). Figure: eight badges in a ring with a tangle of faint links and one "?". No four finished pairs, no number but 8.
