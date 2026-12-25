# 2026-12-24-bags-of-3-boxes-of-4 (amc_practice_amc8_counting_template:c1-049)
**Answer:** 5, choice D (index 3): n = 1, 2, 4, 5, 8. **Variant** (1 to 200, by 4 and by 5): 9.

**Prompt (verbatim):** For how many whole numbers \(n\) from \(1\) to \(100\) is \(n \div 3\) rounded down equal to \(n \div 4\) rounded down?
**Choices:** A 2, B 3, C 4, D 5, E 12
**Parent:** none (NEAR). All scenes are new: cookies, bags of 3 (violet), boxes of 4 (blue).

Colours: matches green #0cc281, hops and helpers violet #7b61ff, traps red #ef4343. Math at 48 px or more. Line numbers start at 0 in each scene.

## Not on screen before
- 5 as the count, choice D lit: sol1-stop:3. No running tally of matches. The five green numbers together: sol1-stop:2 or later.
- Bag and box ranges: sol1-sort. Before the pause packs are schematic, with "?" fills and no worked n.
- Variant 9: variant-answer:6.

## Scenes
- intro:0 the same "?" pile, one arrow to a bag labelled 3, one to a box labelled 4, "tie?" between them.
- question:1 prompt card, mark "1 to 100"; :2 mark both "rounded down"; :3 choices row.
- asked:0 schematic pile into bags of 3, chip "n ÷ 3 rounded down = full bags"; :1 same for boxes, leftovers greyed; :2 "full bags = full boxes?".
- try1 pause 5 s, prompt + choices visible.
- sol1-sort: table, columns "full packs | bags of 3 | boxes of 4 | both". :1 row 0: 0 to 2 and 0 to 3; :2 0 crossed out ("starts at 1"), both 1, 2;
  :3 row 1: 3 4 5 and 4 5 6 7, both 4, 5; :4 row 2: 6 7 8 and 8 9 10 11, both 8. Best drawn as number strips so overlaps line up.
- sol1-stop:0 row 3: 9 10 11 and 12 to 15, both "none"; :1 arrows +3 and +4, the gap widens; :2 2 + 2 + 1 = ?; :3 reveal 5, badge D (strong beat).
- sol2:0 k boxes of 4, one cookie lifts out of each; :1 boxes now hold 3, lifted cookies slide to a loose pile with the leftovers; :2 pile vs an empty bag;
  :3 "loose ≤ 2"; :4 0 boxes, pile 1 or 2, n = 1, 2; :5 1 box, pile 1 + 0 or 1 + 1, n = 4, 5; :6 2 boxes, pile 2, n = 8; :7 3 boxes, pile 3 fills
  another bag, cross; :8 the five numbers; :9 "100" fades out.
- traps:0 A row 0 only; :1 C 8 missing: 8 ÷ 3 → 2, 8 ÷ 4 = 2; :2 B tied values 0, 1, 2; :3 E 12 cookies: 4 bags, 3 boxes, cross.
- variant card at once; try2 pause 5 s.
- variant-answer: same strips: :0 1 2 3; :1 4 to 7 and 5 to 9, both 5 6 7; :2 8 to 11 and 10 to 14, both 10 11; :3 12 to 15 and 15 to 19, both 15;
  :4 16 to 19 and 20 up, none; :5 3 + 3 + 2 + 1 = ?; :6 reveal 9.
- recap:0 strips with green overlaps; :1 strips drift apart; :2 SignOff "Keep packing!".

## Traps
- A 2: only the numbers where both round down to 0. B 3: the tied values 0, 1, 2, not the numbers. C 4: leaves out 8. E 12: 3 × 4; at 12 it is 4 against 3.

**Thumb:** chip "AMC 8 Practice", hook "Same cookies, equal packs?" (last word red), a bag of 3 and a box of 4 with "?" counts. No list of n, no 5.
