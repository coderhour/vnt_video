# Build brief: 2026-12-24-gift-cards-exactly-hundred
Question `amc_practice_amc8_counting_template:c1-657`. Answer **11** (A, index 0). Variant answer **10**. NEAR, no parent scenes to reuse.
Prompt (verbatim): Gift cards come in \(\$10\), \(\$15\) and \(\$25\) values. How many different combinations of cards are worth exactly \(\$100\)?
Choices A-E: 11, 12, 13, 14, 15.

Global: 1920x1080, stage above y = 860, numbers at 48 px or more, one KaTeX idea per row. Shown == said, line by line.
Reveal lines get the one strong motion beat + chime at the END of the line. Traps red #ef4343, correct green #21c45d.
Line numbers are 1-based inside each scene. Pause scenes: PauseCard + Countdown seconds={5}, question still visible.
Card colors: $10 (= 2) teal #0cc281, $15 (= 3) purple #7b61ff, $25 (= 5) amber #f5a524 ($40 = 4 in the variant: blue). A card is a rounded rectangle with its value.
In the solutions a combination is a row of blocks filling a 20-long track: a 5-block is 5 units wide, a 3-block 3, a 2-block 2 (true scale, after the pause).

## All 11 combinations (twos, threes, fives)
no fives (10,0,0) (7,2,0) (4,4,0) (1,6,0); one five (6,1,1) (3,3,1) (0,5,1); two fives (5,0,2) (2,2,2); three fives (1,1,3); four fives (0,0,4).
Variant (twos, threes, fours) for 16: no fours (8,0,0) (5,2,0) (2,4,0); one four (6,0,1) (3,2,1) (0,4,1); two fours (4,0,2) (1,2,2); three (2,0,3); four (0,0,4).

## Not on screen early
No list, counter or number of combinations before sol1-list. No 11 as a total before sol1-list L8 (chip in the choice row is fine). Before the
pause only ONE example is shown (four $25 cards). No dividing by 5 before sol1-shrink L1. Variant 10 not before variant-answer L8; its "$20" cards are fine.

## Scenes
- intro: three stacks of cards fan out toward a "$100" goal tag with "?".
- question: prompt card, three cards, choice row from L1. L4 chips pulse.
- asked: L1 two equal hands of cards in different order, "= same". Use one $10 and one $15, no total shown. L2 four $25 cards, 25 x 4 = 100.
- sol1-shrink: L1 "divide by 5" under each value. L2 the cards flip 10 to 2, 15 to 3, 25 to 5, and 100 to 20. L3 four 5-blocks fill the track. L4 a gap
  filled first by threes, then twos.
- sol1-list: table with columns "fives | left | threes | ways". L1-L2 row 0 | 20 | 0, 2, 4, 6 | 4 (8 threes = 24 sticks out in red). L3-L4 row 1 | 15 | 1, 3, 5 | 3.
  L5 row 2 | 10 | 0, 2 | 2 (4 threes = 12 sticks out in red). L6 rows 3 | 5 | 1 | 1 and 4 | 0 | 0 | 1. Tracks for the current row at the right. L7 sum 4+3+2+1+1 =. L8 11. L9 chip A.
- sol2: same table, columns "threes | left | fives | ways": 0|20|0,2,4|3; 1|17|1,3|2; 2|14|0,2|2; 3|11|1|1; 4|8|0|1; 5|5|1|1; 6|2|0|1. L6 fills the "threes" and "left" cells of the last four rows, L7 their
  "fives" (1, 0, 1, 0) and "ways" cells. L8 3+2+2+4 = 11.
  Red = blocks past the full line. L1-L2 of sol2 show "first 3, then 5 and 2" and the even/odd rule at the right; a bracket "4" joins the last four rows.
  L8: the red row "7 threes: too much" stays until the 11. The even/odd rules stay until L3's first pick. Cases with a sorted card first show its blocks alone with "N left" (also sol1-list L5, variant-answer L4-L5).
- traps: E card with 5+4+3+2+1 struck, next to 4+3+2+1+1 (L2). B, C, D cards together (L3). L4 a $10+$15 hand and a $15+$10 hand, "1 combination".
- variant / try2: cards $20, $30, $40, goal $160.
- variant-answer: table "fours | left | threes | ways": 0|16|0,2,4|3 (6 threes = 18 is red); 1|12|0,2,4|3; 2|8|0,2|2; 3|4|0|1; 4|0|0|1. L7 sum, L8 10.
- recap: L1 two tiles: "divide by the common factor", "biggest card first". L2 SignOff text "Happy counting!".

## Thumb
Hook "Make Exactly $100". Figure: three fanned gift cards $10, $15, $25 and a goal tag "?". No list, no 11, no 2/3/5 blocks.
