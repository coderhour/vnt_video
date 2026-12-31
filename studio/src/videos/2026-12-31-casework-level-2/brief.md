# Builder brief: 2026-12-31-casework-level-2 (AMC 10 Core Strategies #7: Casework, level 2)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7. `narration.json` and `verify.py` are the contract: don't change any maths or meaning; reword a
line only when TTS mishears it, and list every reworded line. The `last-answer` / `challenge` scenes are added by
`challenges.py` (never by hand). Structure, captions, SignOff, Thumb and PauseCard: copy from a built strategy video
(e.g. `2026-12-31-count-with-restrictions`). Voice: default. `caption_digits` is on. 79 lines, ≈ 8 min.

## Visual language

- **Case card** (reusable): a white rounded card, title on top, count at the bottom right. States: alive = accent outline `#0cc281`;
  **dead** = grey, desaturated, red stamp "DEAD" (`#ef4343`); **twins** = a stack of card outlines behind it with a purple badge
  "×4" / "×6" (`#7b61ff`). These three looks mean the same thing in every scene.
- **Signature motion**: all cases fan out, dead ones get stamped and drop off the bottom, then twins slide on top of each other into one
  stack and the "×n" badge pops. Use it in demo, ex1, ex2-solve, ex3-solve.
- **Counters**: red `#ef4343` with letter R, blue `#3b82f6` with letter B. **Dice**: red, white (grey outline), blue, always in that order left to right, pips drawn.
- **Friends** (ex3 only): Nora orange `#f59e0b`, Omar blue `#3b82f6`, Ruby pink `#ec4899`, Theo green `#16a34a`; round token with the initial N / O / R / T and the full name in the header.
- Success `#21c45d`, error `#ef4343`. No emoji font.

## Scenes (what is on screen, on which line; lines count from 0)

- **intro**: frame 0 = three dice (180 px, centres x = 660, 960, 1260, y = 430) showing 2, 3, 6. Line 0: "2 × 3 = 6" flashes under them, then the dice tumble; "How often?".
  Line 1: a wall of 216 tiny dice triples (18 × 12) collapses into two blank case cards. Do NOT write 25, or what the two cases are. Line 2: Vantee.
  Line 3: title card "Casework, Level 2", under it a small tree: count → case + case + case. Line 4: three chips, one per phrase: "best split", "split again", "count twins once".
- **signals**: three snippet cards, phrase swept. 1 "**multiple of 5**, **all digits different**, **digits add to…**"; 2 "**smallest** die" as a dial 1 → 6 with a count bar that changes with it (no numbers on the bar);
  3 "**each** friend goes…" with four same-looking tokens, and a board with four same-looking corners.
- **steps**: numbered rows, one per line: ① Best split: fewest live cases ② Cross out dead cases ③ Twins: count one, multiply ④ Count still changes? Split again, then add. Mini icon each: fork, stamp, stack, small fork inside a card.
- **demo**: board 3 × 3, squares 170 px, no gap, centre (620, 540), so square (col, row) has its centre at x = 450 + 170·col, y = 370 + 170·row (0–2). Case cards on the right, x = 1060–1760.
  Line 0: R at the middle left, B at the top right, then both lift off. Line 1: R in the top left, B in the centre, red X "touching". Line 2: labels in the nine squares; they recolour in three kinds; three case cards appear.
  Line 3: R in the centre, all eight others shaded red; card "center" stamped DEAD, "0". Line 4: R top left; 3 touching squares shaded red (top middle, middle left, centre), 5 lit blue; card "corner", R hops through the four corners (always 5 lit), badge ×4, "4 × 5 = 20".
  Line 5: R top middle; 5 shaded (both top corners, whole middle row), the 3 bottom squares lit; card "side", badge ×4, "4 × 3 = 12". Line 6: "20 + 12 = 32" green.
- **safe**: line 0: R lands on one square; exactly one of the three cards lights, "one square, one case". Line 1: the board turns 90° clockwise, R goes from the top left to the top right corner.
  Line 2: two boards side by side, joined by matching lines: R top left with its 5 blue squares, R top right with its 5; "same count".
- **ex1**: four digit boxes (140 px) at x = 660, 860, 1060, 1260, y = 420. Line 0: rule chips "4-digit", "multiple of 5", "all different", "sum 26". Line 1: gold "?" above the boxes. Line 2: "9 options" over box 1, "2 options: 0 or 5" over box 4 (green), fork from box 4 into two cards.
  Line 3: card "ends in 0": "9 + 8 + 7 = 24 < 26", DEAD. Line 4: 5 locks into box 4; "sum 21", a crossed-out 5 tile. Line 5: sub-card "with a 9": "9 + 8 + 4" green; "9 + 9 + 3" and "9 + 7 + 5" red, the repeated digit circled (the second 9; the 5).
  Line 6: sub-card "no 9": "8 + 7 + 6 = 21" green. Line 7: the first group shuffles through 9845, 9485, 8945, 8495, 4985, 4895, badge ×6; "2 × 6 = 12" green.
- **ex2 / try2**: the three dice, labels red, white, blue; "216 rolls". Choices A 16, B 22, C 24, D 25, E 27. PauseCard with `<Countdown seconds={5}>`.
- **ex2-solve**: line 0: sweep "one thing controls the rest", six slim cards "smallest = 1 … 6". Line 1: "3 × 3 = 9 > 6"; cards 3–6 DEAD and gone. Line 2: card 1: "1 × ? = ?", the two "?" become the same die face, flipping together.
  Line 3: a small fork inside card 1: "all ones" | "not all ones". Line 4: left "1 1 1", "1 roll"; right five rows 1 2 2, 1 3 3, 1 4 4, 1 5 5, 1 6 6. Line 5: the 1 hops red → white → blue, badge ×3; "5 × 3 = 15", then "15 + 1 = 16".
  Line 6: card 2, small tag "the 2 is multiplied: two dice give at least 4" (hide the tag when the line ends): "2 × 2 = 4", "2 × 3 = 6", "2 × 4 = 8" red X. Line 7: fork inside card 2: "2 2 4 → 3 rolls", "2 3 6 → 6 rolls", with the coloured dice cycling through the orders; "3 + 6 = 9".
  Line 8: "16 + 9 = 25", choice D green (strong beat + chime).
- **ex2-check**: A "16: case one only". B "16 + 3 + 3 = 22". C "25 − 1 = 24", 1 1 1 lit as the missing roll. E "25 + 2 = 27", two of the ones swap places and the roll looks the same.
- **ex3 / try3**: schedule chart: rows = Monday to Thursday, top to bottom, y = 340, 470, 600, 730 (row height 130); columns Nora, Omar, Ruby, Theo at x = 700, 900, 1100, 1300; day names at x = 430. A token in a cell = that friend goes that day.
  Line 0: friends and days appear. Line 1: rule chips "2 a day", "each friend: 2 days", "no pair twice". Choices A 12, B 36, C 72, D 84, E 90. PauseCard.
- **ex3-solve**: the chart moves left (columns x = 330, 480, 630, 780; day names x = 130), case cards on the right (x = 1000–1800). Line 0: four tokens pulse in the same grey. Line 1: six pair cards NO, NR, NT, OR, OT, RT stack up, badge ×6 (keep it top right until line 9).
  Line 2: N and O drop into Monday. Line 3: Tuesday card fans into "both back", "one back", "none back"; the first is DEAD. Line 4: "one back": N or O × R or T, four cards NR, NT, OR, OT stack, badge ×4; N and R drop into Tuesday; "2 × 2 = 4".
  Line 5: Nora's column greys with "done"; T lands in Wednesday and Thursday; then O joins Wednesday, R joins Thursday. Line 6: O and R swap rows, "2 ways"; card "4 × 2 = 8". Line 7: Tuesday becomes R and T; a "1 more" tag on every column.
  Line 8: Wednesday runs through NR, NT, OR, OT while Thursday shows OT, OR, NT, NR; card "none back: 4". Line 9: "8 + 4 = 12", the ×6 badge flies in, "12 × 6 = 72", choice C green (strong beat + chime).
- **ex3-check**: A "12: Monday fixed". B "6 × (2 + 4) = 36". D "6 × (8 + 6) = 84", Monday NO, Tuesday RT, Wednesday NO again in red. E "90", Monday NO and Tuesday NO in red.
- **traps** (red cards): line 0: the demo board, four corners and four sides pulse. Line 1: "8 × 5 = 40" red X; R top middle, 3 lit, tag "3, not 5". Line 2: the top left square falls off; R on a side.
  Line 3: R top middle, then middle left → 3 lit each time; R middle right, then bottom middle → 2 lit each time; the "×4" badge cracks. Line 4: groups 111, 122, 133, 144, 155, 166, 224, 236 as eight tiles, "8 of 56 groups". Line 5: "8/56" red X; 111 "1 roll", 236 "6 rolls".
  Line 6: four rolls, cards "1 six", "2 sixes", "3 sixes", "4 sixes". Line 7: one card "no six"; label "Core Formula: Complementary Counting".
- **tips**: line 0: the ex1 boxes, "9 options" against "2 options". Line 1: the twelve numbers as chips: 4895, 4985, 6785, 6875, 7685, 7865, 8495, 8945, 8675, 8765, 9485, 9845; they slide into columns by first digit.
  Line 2: column counts 4: 2, 6: 2, 7: 2, 9: 2, 8: 4; "8 + 4 = 12" green check.
- **summary** (screenshot frame): title "Casework, Level 2"; SIGNALS (several rules at once · one thing controls the rest · nobody is special); STEPS (best split · cross out dead cases · twins: count one, multiply · split again, then add);
  hook "Split smart, and count twins once!". Last line: `SignOff` text "Keep hunting for twins!".

Every number the voice says is on screen at that moment; add no others beyond this brief. No contest name in the video: `badge="Core Strategy"`.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 10 Strategy", hook "216 Rolls, 2 Cases!", the three dice (2, 3, 6) big, a fork into two blank case cards. Never 25, 16 or 9.

## Short (`short/`)

Chip "Core Strategy", 30–40 s: `hook` "Math strategy! A red and a blue counter can't touch, not even corner to corner. How many ways?" with the empty 3 × 3 board from frame 0 → `steps`: the demo (nine squares → three kinds, center DEAD, corners ×4, sides ×4, 32)
→ `use`: ex1's split by the last digit (0 DEAD, 5 alive, two groups × 6 = 12) → `reveal` (written by `challenges.py`: the ex3 question). Last frame = the hook's board.


## Built differently from the plan above
- Drawn data lives in `figures.json`, checked by `verify.py`. Dead cards stay on screen greyed and stamped; only dice cards 3-6 drop off.
- Example 1's sub-cards sit inside the "ends in 5" card; the chart of example 3 starts at x = 60-80 so the rules fit on its right.
- The board demo first shows R and B side by side, then corner to corner. `safe` numbers the matching squares 1-5.
