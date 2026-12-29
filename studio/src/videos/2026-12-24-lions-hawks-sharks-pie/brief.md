# Build brief: 2026-12-24-lions-hawks-sharks-pie
Question `amc_practice_amc8_mock_test_template:c2-713`. Answer **7 (A, index 0)**: votes 1, 2, 4. Variant (9 / 36 / 55 percent) answer **11**: votes 1, 4, 6.
Parent: **2026-12-14-three-rounded-percents** (TWIN: three rounded percents, smallest group; the row's hint 2026-11-16-rounded-41-percent has one percent only). Reuse its window strip and step ruler.
Prompt (verbatim): Some students voted for one of three team names. The pie chart shows the results, with each percent rounded to the nearest whole percent. What is the smallest possible number of students who voted?
Choices: A \(7\) · B \(14\) · C \(21\) · D \(50\) · E \(100\)

## Global rules
- Line numbers are 1-based within a scene; `narration.json` + `verify.py` are the contract. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style · Level 4".
- Purple #7b61ff = unknown / in focus, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card and A-E choice row together from the "five choices" line at the latest and through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: value and choice chip appear on that line only (one strong beat + chime). recap last line = SignOff card.
- Lions amber #f5a524, Hawks purple #7b61ff, Sharks green #0cc281. Variant: chess amber, art purple, music green.
- No student icons, crowds or 100-cell grids before check L1.

## Figures
- **Pie** (bank SVG redrawn): center (460, 480), radius 270, clockwise from the top: Lions 14%, Hawks 29%, Sharks 57% (slice angles from these printed percents). Labels name + percent inside. No equal-part marks before sol2.
- **Variant pie**: same place, chess 9%, art 36%, music 55%.
- **Window strip**: number line 10% to 21%, band from 13 1/2 (closed dot) to 14 1/2 (open dot), "rounds to 14%". Variant: 5% to 13%, band 8 1/2 to 9 1/2. Pins as fractions, red outside, green inside.

## Scenes
- **intro**: pie draws in slice by slice.
- **question**: L2 names, L3 percents pop on the words, L4 tag "rounded", L5 choices.
- **asked**: L1 each percent gets a small "about" sign. L2 goal box "fewest voters".
- **window** (parent window / table): L1 Lions slice pulls out. L2 strip and band. L3 pin at 0% off the left end. L4 pin 1/6, about 17%, red. L5 pin 1/5 = 20%, red, then an arrow off to the right. L6 row "6 or fewer" crossed.
- **check** (parent check): L1 one more vote card is added; pin about 14%, green (no fraction yet). L2 Hawks 2 votes, 29%. L3 Sharks 4 votes, 57%. L4 1 + 2 + 4 = ?. L5 reveal 7, chip A; pins may now show 1/7, 2/7, 4/7.
- **sol2** (new): L2 the Lions slice is copied twice onto Hawks, Hawks twice onto Sharks, "about x2". L3 1, 2, 4 fans. L4 pie cut into 7 equal parts, one student in each. L5 1/7, 2/7, 4/7 beside 14%, 29%, 57%. L6 chips "find" and "prove".
- **traps**: B 14 with votes 2, 4, 8. C 21 with 3, 6, 12. D 50: ladder 26%, 28%, 30%, with 29% skipped. E L4-5 100 with 14, 29, 57: "works, not smallest".
- **variant / try2**: variant pie. **variant-answer**: L1 pin 1/10 = 10%, red. L2 row "10 or fewer" crossed. L3 pin about 9%, green. L4 votes 4, 6. L5 1 + 4 + 6 = ?. L6 reveal 11.
- **recap**: pie + window strip; sign-off.

## Not on screen
7 other than as a choice, sevenths, or votes 1, 2, 4 before check. 13 1/2, 14 1/2 before window L2. 11, elevenths, votes 1, 4, 6 before variant-answer L3-L6.

## Traps
B copies the Lions' percent (fits, not smallest). C three times the smallest group. D every share would be an even percent. E one student per percent (fits, not smallest).

## Thumb
Chip "AMC 8 Practice", hook "How Few Fans?" (last word red), the pie with its three percents. No vote counts, no equal parts.

## As built
- Pie before the pause: center (320, 520), r 260, left; question card + choices at x 640 (pause cards 780 wide, countdown at x 1665). Intro pie is centered and larger, no labels; names pop in question L2, percents in L3.
- window: mini pie top (Lions pulled out) + strip 10%–21%, pins 0 fans, 1/6 (≈17%), 1/5 (20%), arrow "higher", struck row "6 or fewer students". Band labels written 13½% / 14½%.
- check: three columns (name · votes, ≈ percent, ✓); at "seven" the percents become 1/7, 2/7, 4/7 → percent, the 7 cells and chip A appear.
- sol2: Lions/Hawks half-wedge outlines on the pie (about ×2), chips 1/2/4, 7 equal parts with dots, 1/7 2/7 4/7 rows, "find" / "prove" chips.
- traps: one red card each for B, C, D (ladder 26, 28, 29 struck, 30), E. variant-answer: strip 5%–13%, band for 9%, no band numbers.
- After review: check L1-L3 also show the window strip for that team (10-21%, 25-36%, 53-64%) with a green pin at the exact share; sol2 fraction rows leave before the find / prove chips; traps D reads "every share is even" / "but 29 is odd".
