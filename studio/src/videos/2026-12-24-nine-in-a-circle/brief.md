# Builder brief: 2026-12-24-nine-in-a-circle

Question `amc_practice_amc10_algebra_template:c2-053` (AMC 10, level 4, algebra, no bank figure).
"Each of the real numbers a_1, …, a_9 is between 0 and 2, inclusive. What is the largest possible value of
a_1(2−a_2) + a_2(2−a_3) + ⋯ + a_8(2−a_9) + a_9(2−a_1)?" Choices A 9 / B 12 / **C 16** (correct_index 2) / D 18 / E 20.
Contract: `narration.json` (57 lines) + `verify.py` (asserts every number below). Variant: seven numbers from 0 to 3, factor (3 − next) → **27**.
Hook pattern: **trap-first** (assigned; fits: 18 = alternating 2, 0 "all the way around", impossible because 9 is odd).
Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"`).

## Packaging
Title (55 chars): **Nine Numbers in a Circle: It's Not 18! | AMC 10 Algebra**. **Thumb hook: "2, 0, 2, 0… Oops!"** (shares no word with the title).
Pairs considered: (1, chosen) "Nine Numbers in a Circle: It's Not 18!" / "2, 0, 2, 0… Oops!"; (2) "Think It's 18? Walk the Circle Again" / "Nine Is Odd!";
(3) "Every Number From 0 to 2: How Big a Sum?" / "Think it's 18?"; (4) "Nine Coins Solve This Max Problem" / "Not 18?";
(5) "Big, Small, Big, Small: Why 18 Fails" / "One Too Many". (1) beats (3): it names the picture and the trap, and the thumb shows how the trap breaks.
Thumb design (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; hook "2, 0, 2, 0… Oops!" at 96 px ("Oops!" in red #ef4343); figure = the ring below,
large, with discs 1–8 = 2,0,2,0,2,0,2,0 (2 green filled, 0 white) and disc 9 dashed red with "?". No totals, no choices, no 16.

## Figure: the ring (shared by most scenes)
- Centre (480, 460), radius 270. Disc i (i = 1..9) at angle −90° + 40°·(i−1), clockwise on screen, so disc 1 is at the top and the next number is always clockwise:
  x = 480 + 270·cos, y = 460 + 270·sin. Disc radius 48, value ≥ 48 px. Neighbour centres are 184.7 px apart, so the clear gap is 88 px.
  Centres: 1 (480,190) 2 (654,253) 3 (746,413) 4 (714,595) 5 (572,714) 6 (388,714) 7 (246,595) 8 (214,413) 9 (306,253).
- Short clockwise arrow in every gap ("next"). Product chip i (between disc i and i+1) sits outside the ring at radius 335, angle −70° + 40°·(i−1); chips ≤ 110 px wide. All chips stay in y 135–805.
- Disc style: 2 = filled green #0cc281, white digit; 0 = white, grey border; other values = light purple tint, #7b61ff border. A **drop** = gap from a 2 to a 0: thick orange #f59e0b arrow, chip "4".
- Labels a₁…a₉ only in `question` / `asked` (inside the discs); afterwards discs hold values. Right panel for equations: x 900–1860, y 100–820.

## Scenes (line indices 0-based)
- **intro** (0–1): ring from frame 0, discs 2,0,2,0,2,0,2,0 and disc 9 as "?". Line 0: big "18" on the right, red ✗ at the word "wrong". Line 1: disc 9 and its two gaps pulse. No explanation yet.
- **question** (0–4): question card on the right with the bank wording in full KaTeX (break the sum over 2 lines) from line 0; ring shows a₁…a₉. Line 0: chip "0 ≤ each ≤ 2".
  Line 1: highlight a₁ → a₂ with a₁(2 − a₂) on the card, then a₂ → a₃. Line 2: arrow a₉ → a₁ and the term a₉(2 − a₁). Line 3: "largest possible" highlighted, choices row A–E (9, 12, 16, 18, 20). Line 4 = shared name line.
- **asked** (0–1): one zoomed pair on the right. Line 0: disc 1½. Line 1: next disc 1, row 1½ × (2 − 1) = 1½ × 1 = 1½. Keep the goal chip "largest total" visible.
- **try1**: pause card, `<Countdown seconds={5}>`, question card visible.
- **sol1-slide** (0–3): line 0: ring dims except disc 3, which gets a small slider 0–2; the other eight get lock icons. Line 1: disc 3 = x; gaps 2→3 and 3→4 glow, labels "one before it", "its own".
  Line 2: disc 2 = 1, disc 4 = ½. Rows: 1·(2 − x) and x·(2 − ½) = x·1½. Line 3: row (2 − x) + 1½x = 2 + ½x, graph on the right.
  Graph: x 0..2 → px 1000..1720; y 0..4 → px 800..480 (80 px a unit). Line from (0, 2) to (2, 3): px (1000,640) → (1720,560). A dot rides the line in sync with the slider. y-axis label "these two products".
- **sol1-ends** (0–3): line 0: two more lines, each with its neighbours as a tag: before 2, after 1 → 4 − x, (0,4)→(2,2), "tilts down"; before 1, after 1 → 2, flat, "flat".
  Small general row 2·before + (2 − before − after)·x may appear as a side note. Line 1: end points of all three lines marked, middles plain.
  Line 2: the dot slides to the higher end (first line → x = 2). Line 3: ring: each disc in turn slides out of the middle and its label becomes a two-tone
  "0 or 2" tag, one by one. Do NOT resolve them to actual values: letting the slides play out for real tends to land on the answer's filling. No running total, no lit drops.
- **sol1-cases** (0–3): four rows of disc pairs: 2→2: 2(2−2) = 0; 2→0: 2(2−0) = 4; 0→2: 0(2−2) = 0; 0→0: 0(2−0) = 0. Line 0 shows the pairs without results; line 1 fills 2→0 in orange; line 2 fills the other three in grey; line 3 tags the orange row "drop = 4".
- **sol1-count** (0–4): line 0: one drop boxed as a pair (2, 0). Line 1: two overlapping boxes sharing a disc, the shared disc shows "2 and 0?" with a red ✗.
  Line 2: ring with four pair-brackets (1,2) (3,4) (5,6) (7,8), disc 9 "left over"; chip "at most 4 drops". Line 3: fill 2,0,2,0,2,0,2,0,0; the four orange arrows light one by one; gaps 8→9 (0,0) and 9→1 (0,2) show 0.
  Line 4: 4 × 4 = 16, Answer badge, chime at END of the line, choice C green.
- **sol2-coins** (0–3): line 0: ring discs flip into coins. Line 1: three coins: 2 → always H, 0 → always T, 1 → H or T, fair. Line 2: P(H) = a/2 (\dfrac). Line 3: P(T) = (2 − a)/2; note "1 − a/2 is the same".
- **sol2-chance** (0–3): line 0: coins a, b side by side ("a, then the next, b"): (a/2) × ((2 − b)/2). Line 1: = a(2 − b)/4, product highlighted. The coins are flipped separately, so the chances multiply: show "separate flips".
  Line 2: ring with nine "chance" chips flowing into "average drops per round"; side note "a spot with chance ¼ adds ¼ to the average". HT is a drop here too. Line 3: total = 4 × (average drops).
- **sol2-bound** (0–4): line 0: ring of coins H H T H T T H T T: H→T arrows orange (2→3, 4→5, 7→8), T→H arrows purple (3→4, 6→7, 9→1). Line 1: pairs orange + purple stack up: 1, 2, 3, 4 pairs = 8 gaps, fifth pair needs 10 gaps > 9, red ✗.
  Line 2: "every round ≤ 4 → average ≤ 4". Line 3: 4 × 4 = 16 (note: "2, 0, 2, 0, 2, 0, 2, 0, 0 reaches it"). Line 4: tip card "Pieces look like chances? Try coins."
- **traps** (0–3), one red trap card at a time beside the ring: line 0 D 18, discs fill 2,0,2,0,2,0,2,0 then disc 9 = 2. Line 1: 4½ × 4 = 18 struck; gap 9→1 shows 2, 2 meeting (product 0). (9 = 0 would make 0, 0 meet at 8→9.)
  Line 2 E 20: 5 × 4 = 20, five pairs = 10 numbers, ring has 9. Line 3 A 9: all discs 1, every chip 1 × (2 − 1) = 1, 9 × 1 = 9.
- **traps-more** (0–1): line 0: disc 3 slides 0 ↔ 2, the two chips read 2 − x and x, sum 2, total stays 9. Line 1 B 12: ring 2,0,0,2,0,0,2,0,0; three orange drops; 3 × 4 = 12.
- **variant** (0–2): new ring of seven discs, same centre and radius, angle −90° + (360/7)°·(i−1), chip "0 ≤ each ≤ 3"; card: b₁(3 − b₂) + b₂(3 − b₃) + ⋯ + b₇(3 − b₁), goal highlighted on line 2.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–3): line 0: discs snap to 0 or 3 (show a disc with "0 or 3", not the best filling yet). Line 1: 3 × (3 − 0) = 9; other cases = 0. Line 2: three brackets, one left over. Line 3: ring 3,0,3,0,3,0,0, three drops light, 3 × 9 = 27, chime at END.
- **recap** (0–2): line 0: straight-line graph with both ends marked, "Straight line in each number? Test the ends." Line 1: the ring with four drops, "Then count what fits." Line 2: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Global rules
- 16 appears only inside the neutral choices row before sol1-count line 4; no highlight on C before then. Never show four lit drops or the filling 2,0,2,0,2,0,2,0,0 before sol1-count line 3 (the intro ring has "?" on disc 9 and no lit drops).
- 27 and the ring 3,0,3,0,3,0,0 never appear before variant-sol line 3.
- No running total anywhere before a reveal. Clockwise = next, always; never mirror the ring.
- On screen write halves as 1½ or \dfrac, never 1.5. "Drop" means a 2 (or heads) followed by a 0 (or tails), always orange.
- Every number the voice says is on screen at that moment.
- Chapters: The question / Solution 1: slide to the ends / Solution 2: flip nine coins / Common traps / Your turn: a variant / Recap. Put their times at the CHAPTERS line in meta.json.
