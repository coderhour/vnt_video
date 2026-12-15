# Build brief: 2026-12-14-mode-ten-lists

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-667` (difficulty 5, data & statistics + counting).
Answer **35** (third choice, C, index 2). Variant (mean 8, median 6, 7 the only mode) answer **10**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (topic only): `2026-11-18-median-after-adding` (median of seven numbers, an optimization). Keep visuals different:
no number line, no "push to the extreme" slider; this video is a row of SEATS. Also related: `2026-11-24-push-to-extreme`
(only-mode optimization). Space them apart when publishing.

**No figure, nothing to scale.** The bank has no SVG. Visuals = a seven-seat row, clue chips, equation rows, a pick grid.

Bank prompt (verbatim on the question card): "A list of seven positive whole numbers has mean \(9\) and median \(8\). The
number \(10\) appears more often than any other number, and it is the only such number. How many different lists are
possible? (The order of the numbers does not matter.)"
Choices (in this order, lettered A–E): 21, 28, 35, 56, 84.

Hook pattern: **real-world setup** (assigned), name **Briar**: "Briar locks seven numbers behind three clues. Can you count
every list that fits?" No size claim, no method named, no choice ruled out.

## Global rules
- **Full question card AND the 5-choice row on screen by ~8 s** (card + choices appear together on question L1 "Hi, I'm
  Vantee."; the reading highlights them afterwards).
- Never show 35, a ✓ on C, `C(7,3)`, "7 choose 3" or "210 ÷ 6 = 35" before sol1-count L4. Line L3 may show `210 ÷ 6 =`
  with an empty box; 35 fills in on L4.
- **Never write "35 − (a + b + c)"** or any "35" as the last seat's formula anywhere (35 is also the answer: it would leak
  pre-reveal and confuse after). The last seat is always written as `63 − 8 − 20 − (left three)`.
- Pre-pause scenes (intro, question, asked, try1) show no seat contents except 8 in seat 4 (asked L2) and nothing about
  "two tens", "1 to 7" or 17/29.
- Variant: never show 10 (as the answer), "5 choose 3", 24, 29 or "two sevens" before variant-answer. The variant and try2
  cards show the variant question only (no choices). Its seat row uses 6 in seat 4 and 7s.
- Shown == said: the numbers listed per line are the NEW numbers on screen for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One idea per row. Fractions with `\dfrac` (never `\tfrac`).
  Never chain equations (`7×6×5 = 210 ÷ 6 = 35` is forbidden): one `=` result per row.
- Answer reveals (sol1-count L4, variant-answer L5): chime at the END of the line; strong motion beat only there.
- Trap cards error red `#ef4343`; correct count success `#21c45d`. Tens are drawn in primary `#0cc281`, the 8 in secondary
  `#7b61ff`, free left seats in neutral grey, the last seat (the "balancer") in amber.

## Shared visual: the seat row
Seven rounded seats in a row, centered, ~150 px wide, ~24 px gaps, small seat numbers 1–7 under them (grey, 40 px — they
are labels, not spoken math; keep them ≥ 40 px and quiet). Reuse at scale ~0.65 at the top (y ≈ 150) in every solution scene.
Three clue chips (used from frame 0): "mean 9", "median 8", "only mode 10".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the seven seats, each with a small padlock, center stage; the three clue chips above them. On "Briar" a small
name tag "Briar's list" over the row. On "count every list" the padlocks wiggle. Numbers on screen: 9, 8, 10 (chips), 7 seats
(the 7 is said as "seven numbers"). No choices yet.

### question, 5 lines
Seat row slides up (scale 0.65). Full prompt card + choice row (A 21, B 28, C 35, D 56, E 84) appear on L1.
- L2: highlight "seven positive whole numbers", "mean 9", "median 8".
- L3: highlight "10 appears more often… the only such number".
- L4: highlight "How many different lists" and "(The order … does not matter.)".
- L5: the five choice chips pulse one by one as said.

### asked, 2 lines
"What we know" panel.
- L1: row `7 × 9 = 63` ("total"). Numbers: 7, 9, 63.
- L2: the seat row sorted arrow "small → big"; 8 drops into seat 4 (purple). Then a row "10 = the only mode". Numbers: 8, 10.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible.

### sol1-seats (chapter "Solution 1: fill the seats"), 2 lines
- L1: seat row big at center; 8 glows in seat 4. Numbers: 7, 8, 4.
- L2: row `10 > 8`; seats 5, 6, 7 get a green bracket "tens go here". Numbers: 10, 8, 5, 6, 7.

### sol1-tens, 3 lines
- L1: tens fill seats 5, 6, 7 (green). Row `63 − 8 − 30 = 25` with a bracket over seats 1–3 labelled "25". Numbers: 63, 8,
  30, 25 (30 = the three tens, show `10 + 10 + 10 = 30` small first if room; it's said as "thirty").
- L2: seats 1–3 show 8, 8, 8 ghosted; row `8 + 8 + 8 = 24`; red tag `24 < 25`. Then the three-tens row is struck through
  (it's an impossible case, not a false equation). Numbers: 8, 24.
- L3: tens reset; a single 10 in seat 5 with a grey tag "1 ten ties everyone". Then two tens settle into seats 5 and 6.
  Big chip "exactly 2 tens". Numbers: 2 (the "one" is shown as the single tile).

### sol1-once, 2 lines
- L1: chip "every other number: at most once" (no ties). Numbers: none new.
- L2: seats 1–3 turn into three grey "?" tiles with a pool card `1 2 3 4 5 6 7` under them; a crossed small "8" beside the
  pool (8 already used). Row "3 different numbers from 1 to 7". Numbers: 3, 1, 7, 8.

### sol1-last, 5 lines
- L1: seat 7 turns amber with "?"; caption-like label "the rest of 63". Numbers: 63.
- L2: seats 1–3 fill with **7, 6, 5** in a scratch row: `7 + 6 + 5 = 18`. Numbers: 7, 6, 5, 18.
- L3: row `63 − 8 − 20 − 18 = 17` (20 = the two tens, shown as `10 + 10` under it), seat 7 shows 17, tag `17 > 10`.
  Numbers: 63, 8, 20, 18, 17, 10.
- L4: an up arrow on seat 7 "smaller left → bigger last". Numbers: none new.
- L5: the full seat row fills: 1, 2, 3, 8, 10, 10, 29 (sum check small: "= 63"). Then the aha: an arrow "1 pick → 1 list".
  Numbers: 1, 2, 3, 8, 10, 29, 63 (63 already said earlier; it may appear small).

### sol1-count, 4 lines
- L1: the pool `1…7` with three picks lifting out. Numbers: 3, 7.
- L2: row `7 × 6 × 5 = 210`; then the six orders of one pick ({1,2,3}: 123, 132, 213, 231, 312, 321) as small chips →
  "counted 6 times". Numbers: 7, 6, 5, 210, 6.
- L3: row `\dfrac{210}{6} =` with an empty answer box. Numbers: 210, 6.
- L4: box fills 35; the C chip (35) turns green with ✓. Strong beat + chime at line end. Numbers: 35.

### sol2 (chapter "Solution 2: count by the biggest"), 5 lines
A table: "biggest" column 3, 4, 5, 6, 7 and a "ways" column, filled row by row.
- L1: table header. Numbers: none.
- L2: row 3 → pick {1,2} shown, ways 1. Numbers: 3, 1, 2, 1.
- L3: row 4 → pairs {1,2},{1,3},{2,3}, ways 3; row 5 → ways 6. Numbers: 4, 1, 2, 3, 5, 6.
- L4: rows 6 → 10, 7 → 15; then `1 + 3 + 6 + 10 + 15 = 35` (green). Numbers: 6, 10, 7, 15, 1, 3, 35.
- L5: chip "no formula needed / a check". Numbers: none.

### traps (chapter "Common traps"), 5 lines
One red card per wrong choice, the choice chip highlighted.
- L1: D 56: pool `1…8`, row `\binom{8}{3} = 56` is fine to show as "pick 3 from 8 = 56". Numbers: 56, 3, 1, 8.
- L2: seat row 1, 2, 8, 8, 10, 10, ? with the two 8s and two 10s circled red, tag "tie, not the only mode". Numbers: 8, 2, 10.
- L3: E 84: "pick 3 from 9 = 84", then a 9 sliding into a left seat and bouncing off (9 > 8 can't be left of the median).
  Numbers: 84, 3, 9.
- L4: B 28: "pick 2 from 8 = 28" vs green "pick 3 from 7". Numbers: 28, 2, 8, 3, 7.
- L5: A 21: only two left seats filled, one seat empty, "pick 2 from 7 = 21". Numbers: 21, 3, 2, 1, 7.

### variant (chapter "Your turn: a variant"), 2 lines
Card: "7 positive whole numbers. Mean 8, median 6. 7 is the only mode. How many different lists?" Small empty seat row.
- L1: numbers 7, 8, 6. L2: number 7.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer, 5 lines
- L1: `7 × 8 = 56`; 6 into seat 4. Numbers: 7, 8, 56, 6, 4.
- L2: ghost three 7s; row `56 − 6 − 21 = 29` then `6 + 6 + 6 = 18`, red `18 < 29`; then two 7s settle into seats 5, 6.
  Numbers: 3, 29, 6, 2 (show 21 and 18 small; 29 is spoken). Prefer the minimal: rows `56 − 6 − 21 = 29` and
  "each left seat ≤ 6".
- L3: pool `1 2 3 4 5`; last seat `56 − 6 − 14 − 12 = 24` (12 = 5 + 4 + 3), tag "≥ 24". Numbers: 1, 5, 24.
- L4: row `5 × 4 × 3 = 60`, then `\dfrac{60}{6} =` with empty box. Numbers: 3, 5, 4, 60, 6.
- L5: box fills 10 (green), chime at line end. Numbers: 10.

### recap (chapter "Recap"), 3 lines
- L1: card "Lock the fixed numbers first. Count only the free choices." (seat row: 8, 10, 10 locked, ?s free).
- L2: card "Order doesn't matter → count groups, not orders".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Fill the fixed seats first. See you soon!" />`
  (sign-off line spoken: "Next time a list hides behind clues, fill the fixed seats first. See you soon!").

## TTS notes
- "eight" vs "A": no bare letters in narration. "Choice C." is the only letter said (sol1-count L4).
- "seat four", "seats five, six or seven": keep the numbers; if `--check` drops one, reword minimally and list it.

## Thumb (SKILL §7)
`ThumbFrame`, chip "AMC 8 Practice", hook **"3 Clues, 7 Seats"** (96 px), figure = the seven seats with padlocks, 8 in
seat 4, and the three clue chips (mean 9, median 8, only mode 10) big. No answer, no choices.

## Title + thumb options (pick: 2)
1. "Mean 9, Median 8, Mode 10: How Many Lists? | AMC 8 Data" / "3 Clues, 7 Seats"
2. **"Mean 9, Median 8, Mode 10: How Many Lists? | AMC 8 Stats"** / **"3 Clues, 7 Seats"**
3. "7 Numbers, 3 Clues: How Many Lists? | AMC 8 Mean Median Mode" / "Only Mode 10?"
4. "Only Mode 10: Count Every List | AMC 8 Mean Median Mode" / "Mean 9, Median 8"
5. "Median 8, Mode 10, Mean 9: Count the Lists | AMC 8 Data" / "Fill the Seats?"
Pick 2: all three clue numbers in the hook (a number beats an adjective) and "Stats" is a word parents type; it beat 1 only
on the search word.
