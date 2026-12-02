# Build brief: 2026-12-01-piano-solo-days

App-first AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-381` (difficulty 5).
Answer **52** (choice B, index 1). Variant (every 2, 3, 5 days, days 1–60, exactly one) answer **28**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with a `captions` map for the "all-three" / "day 0" lines). Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Ann practices piano every \(3\) days, Ben every \(4\) days, and Cal every \(5\)
days. All three practiced on day \(0\). On how many of days \(1\) through \(120\) does exactly one of them practice?"
Choices (in this order, lettered A–E): 40, 52, 58, 70, 94.

Hook pattern: **real-world setup + question** ("Ann, Ben and Cal each practice piano on a schedule. How many solo days?").
No size claim, no choice ruled out, no method named.

**No bank figure.** Visuals: a day strip (calendar), equation rows, and a tally table. Nothing is to scale; there are no
lengths. The only numeric "ruler" risk is the day strip: it shows days 1–15 only (verify.py), never a count near 52.

## Colors per person (use everywhere)
Ann = teal `#0cc281`, Ben = purple `#7b61ff`, Cal = amber `#f5a524`. Shared (two-person) days: a dot split in the two colors.
All-three days: a gold star ring. Traps red `#ef4343`, correct green `#21c45d`.

## Global rules
- Full question card AND the 5-choice row on screen by ~8 s (they come in with question L1 "Hi, I'm Vantee.").
- Never show 52, a ✓ on choice B, "24 + 16 + 12", or the per-person alone counts 24 / 16 / 12 before their lines
  (Ann's 24 = sol1-ann L6, Ben's 16 = sol1-others L2, Cal's 12 = sol1-others L3). **The lead-in line sol1-others L4 shows
  `24 + 16 + 12 =` with an empty box; 52 appears only on L5.** Chime at end of L5.
- Pre-pause scenes (intro, question, asked, try1): no LCMs (12, 15, 20, 60), no "94", no Venn counts, no solo-day marks.
- Never show the variant answer 28, or 62 / 20 / 2 for the variant, before variant-answer. variant-answer L4 shows
  `62 − 2 × 20 + 3 × 2 =` with an empty box; 28 appears only on L5 (chime at end).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One equation per row, never chained false equations
  (write `40 − 10 − 8 = 22` then a NEW row `22 + 2 = 24`, never `40 − 10 − 8 = 22 + 2 = 24`). Use `\dfrac` / `÷` if needed, never `\tfrac`.
- Captions are the timeline captions (≤ 94 chars); don't add your own subtitle text.

## Shared visual: the day strip
A row of 15 day tiles (days 1–15), each ~100 px wide, centered, y ≈ 300 (scale down to 0.6 at top, y ≈ 110, in solution
scenes when needed). Under each tile up to three dot rows: Ann row (dots on 3, 6, 9, 12, 15), Ben row (4, 8, 12), Cal row
(5, 10, 15). Day 12 has Ann + Ben; day 15 has Ann + Cal; day 10 has only Cal; etc. Name labels "Ann · every 3",
"Ben · every 4", "Cal · every 5" at the left of each dot row.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: day strip big, dots already in. Three name chips (Ann/Ben/Cal, their colors) at left with a small piano-key icon
each (names only; the "every 3/4/5" labels appear with question L2). On "How many solo days?" a "solo?" pill with a "?"
pops above the strip. Numbers on screen: only the day labels 1–15 of the strip. No answer marks.

### question, 5 lines
Strip slides up (scale 0.6, y ≈ 110). L1: full prompt card + the 5 choice chips (A 40, B 52, C 58, D 70, E 94) appear.
- L2: highlight "every 3 days", "every 4 days", "every 5 days" in their person colors. Numbers 3, 4, 5.
- L3: highlight "day 0"; a small day-0 tile with all three dots slides in at the left of the strip. Number 0.
- L4: highlight "days 1 through 120" and "exactly one". Numbers 1, 120.
- L5: the choice chips pulse one by one as they're read: 40, 52, 58, 70, 94.

### asked, 2 lines
"What we know" panel right.
- L1: row "Exactly one = that person plays, the other two don't". On the strip, day 3 (Ann only) glows green. (Number: 1 via "one" only.)
- L2: day 12 (Ann + Ben) gets a red ✗ "2 play"; beside the strip, an unnumbered ghost tile "?" with all three dots and ✗
  "3 play" (no day number: 60 must not appear before the pause). Row "overlap days don't count". Numbers: 2, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-ann (chapter "Solution 1: one friend at a time"), 6 lines
Left: Ann column (teal) with equation rows. Right: the day strip at top for reference.
- L1: row `120 ÷ 3 = 40` with label "Ann's days". Numbers: 3, 120, 40.
- L2: on the strip, day 12 pulses (Ann + Ben). Row "Ann & Ben: multiples of 12". Number 12.
- L3: rows `120 ÷ 12 = 10` ("with Ben") and "Ann & Cal: every 15 → 8" with row `120 ÷ 15 = 8` ("with Cal"). Numbers: 120, 12, 10, 15, 8.
- L4: row `40 − 10 − 8 = 22`. Numbers 40, 10, 8, 22.
- L5: two star tiles "day 60" and "day 120" (all three dots); each gets two red "−" marks (removed twice). Numbers 60, 120.
- L6: row `22 + 2 = 24`, badge "Ann alone: 24" in teal. Numbers 22, 2, 24.

### sol1-others, 5 lines
Ann's badge "24" shrinks to the top-left. Ben column then Cal column.
- L1: Ben's row `30 − 10 − 6` with chips "Ben's days: 30", "with Ann: 10", "with Cal: 6 (every 20)". Don't show
  `120 ÷ 4` (not said). Numbers: 30, 10, 6, 20.
- L2: row `30 − 10 − 6 + 2 = 16`, badge "Ben alone: 16" purple. Numbers 2, 16.
  (This is ONE true equation, fine.)
- L3: Cal: row `24 − 8 − 6 + 2 = 12`, badge "Cal alone: 12" amber. Numbers 24, 8, 6, 2, 12.
- L4: the three badges fly into a row `24 + 16 + 12 = ☐` (empty box). Numbers 24, 16, 12. NO 52 yet.
- L5: box fills `52`; choice B chip turns green with ✓ (strong motion beat). Chime at line end. Number 52.

### sol2 (chapter "Solution 2: the tally trick"), 9 lines
- L1: row `40 + 30 + 24 = 94` labelled "total". Numbers 40, 30, 24, 94.
- L2: row `10 + 8 + 6 = 24` labelled "pairs"; chip "all three: 2". Numbers 10, 8, 6, 24, 2.
- L3: recipe card: "total − 2 × pairs + 3 × all-three". Numbers 2, 3.
- L4–L7: tally table, 3 rows (Solo day / Two-person day / All-three day), columns "in total", "in pairs", "in all-three", "result".
  - L4: row Solo: 1 | 0 | 0 → result 1 (green). (Spoken "once", "never".)
  - L5: row Two-person: 2 | 1 | 0, then `2 − 2 × 1 = 0` in the result cell. Numbers 2, 1, 0.
  - L6: row All-three: 3 | 3 | 1. Numbers 3, 1.
  - L7: result cell `3 − 2 × 3 + 3 = 0`; rows 2 and 3 grey out, "Only solo days survive" on row 1. Numbers 3, 2, 0.
- L8: row `94 − 48 + 6 = 52`, 52 in green. Numbers 94, 48, 6, 52.
- L9: "When to use it" pill: "Asked for exactly one, counts come fast". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice (header = letter + value), voiced card full opacity, others dimmed.
- L1 (A, 40): card "Ann only" with Ann's 40; Ben and Cal chips flash "ignored". Numbers 40.
- L2 (E, 94): row `40 + 30 + 24 = 94` struck red (trap total used as an answer); strip day 12 shows Ann and Ben counted
  twice (two tally marks). Numbers 94, 12.
- L3 (D, 70): row `94 − 24 = 70`. Numbers 94, 24, 70.
- L4: row `70 + 2 = 72` labelled "at least one plays"; then a red tag "duo days still inside" and strike the 70 card.
  Numbers 2, 72.
- L5 (C, 58): rows `10 − 2 = 8`, `8 − 2 = 6`, `6 − 2 = 4` (pair counts minus the all-three days). Numbers 2, 8, 6, 4.
  (The story is NOT in the bank notes; the narration words it "what you'd get if…". Keep it that way.)
- L6: rows `8 + 6 + 4 = 18`, `94 − 2 × 18 = 58`. Numbers 94, 2, 18, 58.
- L7: the two star tiles (day 60, 120) each with "×3"; row `58 − 6 = 52` (52 green), strike the 58 card. Numbers 2, 3, 58, 6, 52.
(verify.py checks: 18 = days exactly two play; 58 − 52 = 6 = 3 × 2.)

### variant (chapter "Your turn: three joggers"), 2 lines
New strip, days 1–15, three dot rows: Dana (every 2, teal), Pablo (every 3, purple), Zoe (every 5, amber), sneaker icons.
- L1: name chips with "every 2 / 3 / 5". Numbers 2, 3, 5.
- L2: card "Days 1 through 60: exactly one jogs?". Numbers 1, 60. No choices, no hints, no 30 / 20 / 12.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three joggers: the answer"), 5 lines
- L1: row `30 + 20 + 12 = 62` ("total"). Numbers 30, 20, 12, 62.
- L2: chips "every 6", "every 10", "every 15", row `10 + 6 + 4 = 20` ("pairs"). Numbers 6, 10, 15, 4, 20.
- L3: chip "every 30 → 2" ("all three"). Numbers 30, 2.
- L4: row `62 − 2 × 20 + 3 × 2 = ☐`. Numbers 62, 2, 20, 3. NO 28.
- L5: box fills `28`, green "28 days" badge, chime at line end. Number 28.

### recap (chapter "Recap"), 3 lines
- L1: card "Exactly one: start with everyone's total". No numbers.
- L2: card line 2 "− 2 × pair counts + 3 × all-three count". Numbers 2, 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep practicing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Only One Plays?"**. Figure: the day strip (days 1–12, three colored dot rows), day 12
with two dots ringed red, day 3 ringed green. Never 52, no choice row, no LCMs.

## Title options (title | thumb hook)
1. `Piano Every 3, 4, 5 Days: Who's Alone? | AMC 8 Number Theory` (60) | "Only One Plays?"  ← picked
2. `How Many Solo Piano Days? | AMC 8 Number Theory` (47) | "Every 3, 4, 5 Days"
3. `Exactly One Plays: How Many Days? | AMC 8 Number Theory` (55) | "Solo Piano Days?"
4. `Ann, Ben, Cal: Who Practices Alone? | AMC 8 Number Theory` (57) | "Just One Player?"
5. `3, 4 and 5 Days: Who Plays Alone? | AMC 8 Number Theory` (55) | "Only One Plays?"
Picked 1 over 5: the numbers from the problem plus "piano" set the scene in the first 25 chars, and it's exactly 60.
Query test: "AMC 8 exactly one every 3 days" / "inclusion exclusion AMC 8" / "every 3 4 5 days problem" → title + description lines 1 and 4.
