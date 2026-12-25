# Builder brief: 2026-12-25-three-piles-of-stones

Question id: `amc_practice_amc10_mock_test_template:c1-986` (AMC 10, level 4, number theory, no bank figure).

Prompt: "Three piles hold 5, 7 and 9 stones. A move takes one stone from each of two piles and puts both stones on the third pile. What is the largest number of stones that one pile can ever hold?" Choices A 17 / B 18 / C 19 / **D 20** (correct_index 3) / E 21.

Core trick: a move is −1, −1, +2, the same as −1, −1, −1 mod 3, so the three remainders mod 3 always stay different; (21, 0, 0) is impossible, (20, 1, 0) is reachable.

Contract: `narration.json` + `verify.py` (asserts every number below). Variant: piles 4, 7, 10 (same total 21, but all remainders equal) → **21**.
Hook pattern: **surprise** (assigned; fits: "start with these piles, and all 21 stones can never end up in one pile"; true for 5, 7, 9 only, the variant's piles CAN do it). Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"`).

## Packaging
Title (56 chars): **21 Stones, 3 Piles, 1 Sneaky Move | AMC 10 Number Theory**. **Thumb hook: "Stuck at 19?"** (no word shared with the title).
Pairs considered: (1, chosen) "21 Stones, 3 Piles, 1 Sneaky Move" / "Stuck at 19?"; (2) "21 Stones Won't Make One Pile" / "Stuck at 19?";
(3) "Piles of 5, 7, 9: Grow the Biggest" / "Think it's 21?"; (4) "Why These Stones Never Meet" / "All in One?"; (5) "Take 1, Take 1, Add 2: How High?" / "Out of moves?".
(1) beats (2): (2) rules out 21 in the title and 19 in the thumb, which leaves only the answer.
Thumb design (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; hook "Stuck at 19?" at 96 px, "19" in red #ef4343; figure = the three piles at 0 (dashed empty tray), 2 and 19 stones,
drawn with the pile helper, counts under them. Never 20, no 21, no choices.

## Figure: the piles (one helper for every scene)
- Three piles, always in the order left, middle, right (the voice says "left / middle / right"; never swap or re-sort them).
  Centres x = 260, 620, 980. A pile is rows of three stones, filled from the bottom, left to right: stone n (from 0) has column n % 3, row floor(n / 3),
  centre (cx + 72·(column − 1), 716 − 72·row), diameter 64. 21 stones = 7 rows, top row centre y = 284. Tray line at y 756, x cx ± 116. Count under the tray at y ≈ 806, 56 px bold (keep all above 850).
- Colours: left #7b61ff, middle #f59e0b, right #0cc281. A stone keeps the pile colour of where it lies (recolour while it travels). Empty pile: dashed tray and "0".
- One move = the TOP (last) stone of each giving pile flies in an arc to the growing pile, landing together; "−1", "−1", "+2" chips above the piles; counts change when they land.
  Never show a move with a pile below 0, and never one stone moving alone.
- Move counter chip "Move n" at the top left (x 120–420, y 110). Right panel for text and equations: x 1200–1860, y 110–820.

## Scenes (line indices 0-based)
- **intro** (0–1): piles 5, 7, 9 from frame 0 with counts, rule card in the right panel ("−1  −1  → +2" with two small arrows into the third pile). Line 0: chip "21 stones"; ghost "all in one pile" with a red ✗ at "NEVER". Line 1: "?" above the piles, no number.
- **question** (0–3): question card with the full bank wording from line 0, piles visible (scale to 0.8 if needed). Line 0: counts pulse 5, 7, 9. Line 1: highlight that sentence, run ONE demo move (left and right give, middle grows: 4, 9, 8), then reset to 5, 7, 9.
  Line 2: "largest number" highlighted, neutral choices row A–E (17, 18, 19, 20, 21). Line 3 = shared name line.
- **asked** (0–1): line 0: "−1 −1 +2" chips over the piles (demo with no count change). Line 1: a selector arrow hops over left, middle, right ("which pile grows?"); then a side sketch of an empty tray with "can't give" in red. Goal chip "make one pile as big as possible".
- **try1**: pause card, `<Countdown seconds={5}>`, question card visible.
- **sol1-play** (0–3): line 0: right pile gets a "grow me" arrow. Line 1: move 1 → 4, 6, 11. Line 2: moves 2–5 one after the other: (3,5,13) (2,4,15) (1,3,17) (0,2,19), log rows in the right panel. Line 3: right pile's arrow turns grey, red "can't give" on the empty left tray, "Stuck at 19?".
- **sol1-unstick** (0–3): line 0: arrow swings to the left pile, "one step back". Line 1: move 6 → 2, 1, 18 (the right pile really drops from 19 to 18). Line 2: move 7 → 1, 0, 20, the log gets that row. Line 3: "20 reached" in neutral purple, "21?" beside it. No chime, no green D yet.
- **sol1-gap** (0–4): piles back to 5, 7, 9. Line 0: "5 + 7 + 9 = 21, always" in the panel. Line 1: ghost ending 0, 0, 21 with "0 − 0 = 0" and "gap 0". Line 2: gap bracket between left and middle: "middle − left = 7 − 5 = 2".
  Line 3: both give: "(7 − 1) − (5 − 1) = 6 − 4 = 2, gap +0". Line 4: two rows: "left grows: 6 − 7 = −1 (gap −3)" and "middle grows: 9 − 4 = 5 (gap +3)". The first is 5, 7 → 7, 6; the second is 5, 7 → 4, 9.
- **sol1-gap-line** (0–4): number line full width: value v at x = 960 + 90·v, v from −7 to 8 (x 330 … 1680), y 420, tick labels 48 px, zero ringed in red. Title "gap = middle − left".
  Line 0: dot on 2 hops to −1, arc clearly passing over 0. Line 1: all stops light: −7, −4, −1, 2, 5, 8. Line 2: second row (y 560), "right − middle = 9 − 7 = 2", same stops. Line 3: third row (y 700), "right − left = 9 − 5 = 4", hops 4 → 1 → −2; stops −5, −2, 1, 4, 7.
  Line 4: "no two piles equal → 21 ✗", then Answer badge 20, D green, chime at the END of the line. Place the badge in empty space above the lines (y 110–300).
- **sol2-rows** (0–2): piles 5, 7, 9. Line 0: "÷ 3 → remainder?" Line 1: full rows dim with a frame, leftover stones glow: 5 = 3 + 2, 7 = 3·2 + 1, 9 = 3·3 + 0, each on its own words. Line 2: chips 2, 1, 0 under the counts, "all different".
- **sol2-clock** (0–3): clock at centre (1500, 440), radius 170, three spots clockwise from the top: 2 at (1500, 270), 1 at (1647, 525), 0 at (1353, 525); arrows 2 → 1 → 0 → 2. Coloured pile tokens: left on 2, middle on 1, right on 0.
  Line 0: spots and arrows draw. Line 1: one token steps with "−1" (left pile 5 → 4, remainder 2 → 1), then returns. Line 2: "+2 = −1 + 3" under the clock; the right pile 9 → 11, remainder 0 → 2, one step with the arrow, then returns.
  Line 3: run a real move (right grows): piles 4, 6, 11, all three tokens step at once to 1, 0, 2; a second move 3, 5, 13 → 0, 2, 1.
- **sol2-finish** (0–3): line 0: ending row "21, 0, 0 → remainders 0, 0, 0", red ✗ (three tokens on one spot). Line 1: "20, 1, 0 → 2, 1, 0", tag "allowed". Line 2: the 7-row move log slides in, 5,7,9 → … → 1,0,20, Answer badge 20, chime at END. (Our pile order there is 1, 0, 20; the voice lists the same piles biggest first.)
  Line 3: tip card "Need to rule out an ending? Check remainders."
- **traps** (0–3), one red card at a time beside the piles: line 0 E: piles 0, 0, 21, "5 + 7 + 9 = 21", the two empty trays marked "equal ✗". Line 1 C: piles 0, 2, 19, "9 + 5·2 = 19", then a small refill arrow to the left tray.
  Line 2 B: piles 2, 1, 18, "19 − 1 = 18", arrow "one more move". Line 3 A: piles 0, 17, 4, "7 + 5·2 = 17" (middle grown five times: left 5 → 0, right 9 → 4).
- **variant** (0–1): new card with piles 4, 7, 10, "4 + 7 + 10 = 21 stones", rule chip "−1 −1 +2" on line 1, goal highlighted.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–5): line 0: "7 − 4 = 3" and the number line 3 → 0. Line 1: clock with all three tokens on 1 (4 = 3 + 1, 7 = 3·2 + 1, 10 = 3·3 + 1). Line 2: (3,6,12) (2,5,14) (1,4,16) (0,3,18). Line 3: → 2, 2, 17, "2 = 2" highlighted.
  Line 4: → 1, 1, 19 → 0, 0, 21. Line 5: Answer badge 21, chime at END.
- **recap** (0–2): line 0: "What never changes?" with one looping move. Line 1: the clock, three tokens stepping together on three different spots. Line 2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Global rules
- 20 appears only in the neutral choices row before sol1-unstick line 2; no Answer badge, green D or chime before sol1-gap-line line 4.
- Until sol2-rows, don't point out the leftover stones in the rows of three, or mention remainders.
- In the variant, no "21" as a pile size and no 0, 0, 21 before variant-sol line 4 (the total 21 is fine).
- Gaps are signed: always the later pile minus the earlier one. Write negatives with a true minus sign (−1).
- Every number the voice says is on screen at that moment.
- Chapters: The question / Solution 1: play, then watch the gaps / Solution 2: remainders / Common traps / Your turn: a variant / Recap. Put their times at the CHAPTERS line in meta.json.
