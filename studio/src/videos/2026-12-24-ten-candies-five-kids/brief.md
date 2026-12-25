# 2026-12-24-ten-candies-five-kids (amc_practice_amc8_counting_template:c1-610)
**Answer:** 51, choice B (index 1). **Variant** (4 kids, 8 candies, 1 to 3 each): 19.

**Prompt (verbatim):** Five kids share 10 identical candies. Each kid gets at least 1 and at most 3 candies. In how many ways can the candies be shared?
**Choices:** A 31, B 51, C 66, D 76, E 126

**Parent:** 2026-11-16-candies-one-to-five (TWIN: 4 kids, 12 candies, 1 to 5 each, answer 85). Second: 2026-12-14-candy-empty-pile (triangle of dots, not used).

## Changes to the parent's stage
- FIVE kid avatars labelled 1 to 5, centres x 320, 640, 960, 1280, 1600 (parent: four). Ten candies, not 12. Dashed limit bar at 3 candies in total = 2 extras once one is locked.
- Stars-and-bars row: 5 candies + 4 violet dividers = 9 slots of 80 px, x from 600 to 1320. After a kid goes over: 2 candies + 4 dividers = 6 slots.
- Share chips have five number slots. Only THREE chips in all: 2 2 2 2 2 / 3 2 2 2 1 / 3 3 2 1 1 (drop the parent's columns by biggest share).

## Not on screen before
- 51 or a lit B: sol1-orders:5 (the unlit choice row is fine). The chips: sol1-list:1. Dividers: sol2-dividers:2. 19: variant-answer:4.

## Scenes (scene:line, lines from 0)
- intro:0 parent intro, five kids, ten candies pour out, the limit bar at 3 flashes.
- question:0 name line; :1 prompt card, five kids, ten candies; :2 mark "at least 1", "at most 3" and the question, choices light in order.
- asked:0 parent, two candies trade places, "= same"; :1 parent chips, now 3, 1 and 1, 3 with "not equal", other kids greyed "?". try1:0 pause card.
- sol1-list:0 title "Shares, biggest first"; :1 five piles of 2 = 10; one candy moves from a pile to its neighbour: a 3 and a 1; :2 chips 2 2 2 2 2 and 3 2 2 2 1; :3 chip 3 3 2 1 1; :4 ghost chip 3 3 3 1 1 1 with six slots, cross, "6 kids > 5".
- sol1-orders:0 badge 1 on 2 2 2 2 2; :1 the 3 visits five kids, then the 1 visits four, 5 x 4 = 20, badge 20; :2 the 2 visits five kids, then two of the other four light up; :3 (4 x 3) / 2 = 6, then 5 x 6 = 30, badge 30; :4 row 1 + 20 + 30; :5 reveal "51 ways", badge B.
- sol2-dividers:0 one locked candy per kid, 10 - 5 = 5 extras; :1 "1 + 2 = 3, at most 2 more each"; :2 limit ghosted, 5 candies and 4 dividers; :3 example ** | * | | * | * gives extras 2 1 0 1 1; :4 slots 1 to 9; :5 (9 x 8 x 7 x 6) / (4 x 3 x 2 x 1) = 126, tag "no limit yet".
- sol2-remove:0 kid 1 past the bar, "3+ extras = 4+ candies"; :1 3 extras drop on kid 1, 2 candies + 4 dividers = 6 slots; :2 (6 x 5) / 2 = 15; :3 glow walks over kids 1 to 5, 5 x 15 = 75; :4 kids 1 and 2 red, 3 + 3 = 6 > 5, cross; :5 126 - 75 = 51, tick; :6 tip card.
- traps:0 E card, kid 5 gets 1 + 5 = 6 > 3; :1 D card, kid 1 with exactly 3 extras; :2 the last 2 candies go only to kids 2 to 5, 4 ways (both to one kid) + 6 ways (split); :3 4 + 6 = 10, 5 x 10 = 50, 126 - 50 = 76, then kid 1 with 4 and 5 extras, still over; :4 C card 126 - 4 x 15 = 66, the fifth kid circled; :5 A card, chip 3 2 2 2 1 struck out, 51 - 20 = 31.
- variant:0 four kids, eight candies; :1 "1 to 3 each". Don't show 51. try2:0 pause card.
- variant-answer:0 four piles, a 3 paired with a 1, twice (four kids used up); :1 chips 2 2 2 2 badge 1, 3 2 2 1 badge 4 x 3 = 12; :2 chip 3 3 1 1 badge (4 x 3) / 2 = 6; :3 row 1 + 12 + 6; :4 reveal "19 ways".
- recap:0 parent steps 1 and 2; :1 step 3, tag "one kid over at a time"; :2 SignOff "See you next time!".

## Traps
- A 31: the 3 2 2 2 1 family missed, 1 + 30.
- C 66: took away 15 for only four kids, 126 - 60.
- D 76: removed only "exactly 3 extras", 126 - 5 x 10.
- E 126: no limit (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Fair share?" ("share" red), five kids behind one heap of ten candies and a dashed red limit line at 3 on an empty pile. No finished sharing, no numbers beyond the limit.
