# Brief: 2026-12-24-bag-a-beats-both
Question `amc_practice_amc8_counting_template:c1-596`. Answer **15, choice B (index 1)**. Variant answer **28**. NEAR `2026-12-21-candy-fairness-rule` (12 candies, another rule); all scenes new.
Prompt (verbatim): "Nina puts \(9\) identical marbles into bags A, B and C. Bag A must hold more marbles than bags B and C together. A bag may be empty. In how many ways can she do this?"
Choices A-E: 10, 15, 21, 25, 55.
Lines are 0-based within each scene. Show each number when its line says it, not before.
Look: three bags in a row, A green `#0cc281`, B violet `#7b61ff`, C amber `#f5a524`; marbles are equal grey circles that take the bag's colour in the list. Bag letters >= 48 px.

## Not on screen before
- "At least 5" or a 5/4 split: before `sol1-least` 3. The row counts 5, 4, 3, 2, 1: only as said in `sol1-list` 2, 3, 5.
- 15 as a result and the green chip B: before `sol1-list` 8 (15 is only a choice before).
- Variant: "at least 8" before `variant-answer` 1; 28 before line 4.

## Scenes
- intro 0: three bags with "?" tags, a pile of 9 loose marbles above; a scale icon A vs B + C. No marbles inside the bags.
- question 0-4: same picture + prompt card; 1 highlights "9 identical", 2 "A > B + C" and "may be empty", 4 the choice row.
- asked 0: two marbles swap places, tag "same". 1: two mini rows (B 3, C 1) and (B 1, C 3), tag "different ways"; bag A shows "?".
- try1: pause card, countdown 5, prompt + choices.
- sol1-least 0: bag A glows. 1: A 4, B + C 5. 2: `4 > 5` red cross, "too few". 3: move one marble: A 5, B + C 4, `5 > 4` check, "5 or more".
- sol1-list 0: table headers "in A | left for B + C | ways". 1: row 5 | 4. 2: B, C pairs (0,4) (1,3) (2,2) (3,1) (4,0) pop in, ways 5.
  3: row 6 | 3, pairs (0,3) (1,2) (2,1) (3,0), ways 4. 4: arrow "+1 in A, -1 way". 5: rows 7 | 2 | 3, 8 | 1 | 2, 9 | 0 | 1.
  6: "only 9 marbles" bar under row 9. 7: `5 + 4 + 3 + 2 + 1` with no total. 8: `= 15`, choice B green, chime at line end.
- sol2 0: five marbles drop into bag A and lock. 1: four free marbles. 2: the four in a line, two divider sticks slide in; line 1 also shows "B + C: at most 4".
  3: example `o | o o | o` = A +1, B 2, C 1 (so bags 6, 2, 1), then `o o o o | |` = all four to A, two empty parts. 4: six empty spots, "choose 2". 5: `6 x 5 = 30`, dividers swap, then `30 / 2`.
  6: `15`, check. 7: "many marbles -> dividers".
- traps: red cards, see below; 0-5.
- variant 0-1, try2: three bags, 14 loose marbles, "A > B + C". No working.
- variant-answer 0: `7 = 7` tie, red. 1: row 8 | 6 | 7. 2: row 9 | 5 | 6 and on to 14 | 0 | 1. 3: `7 + 6 + 5 + 4 + 3 + 2 + 1`. 4: `28`, green, chime.
- recap 0: bag A locked first, then the two others. 1: SignOff "See you next time!".

## Traps
- E 55 (0): every way to share 9 among three bags, rule ignored (bank note).
- C 21 (1-2): lets A = 4, adding 6 ways: 15 + 6 (bank note). Show 4 against 5 with a red cross.
- A 10 (3): misses the row A = 5: 4 + 3 + 2 + 1.
- D 25 (4-5): five rows, five ways each: 5 x 5. Show the real shrinking rows beside it.

## Thumb
Chip "AMC 8 Practice". Hook "How Many Splits?" ("Splits?" green). Figure: a big closed bag A outweighing small bags B and C on a balance, "9 marbles" tag. No counts in the bags, no answer.
