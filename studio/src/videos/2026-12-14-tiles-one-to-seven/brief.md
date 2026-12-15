# Build brief: 2026-12-14-tiles-one-to-seven

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-102` (difficulty 5). Answer **576**
(fourth choice, index 3, choice D). Variant (tiles 2 through 8, seven-digit numbers divisible by 11) answer **432**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (captions map in narration.json). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-digits-112233-by-88`** (same topic: 11 test + arranging digits). Keep visuals different: that
video used plain digit strips and an "eleven first / eight first" split. Here the look is **number tiles with two coloured
teams** (see below) and a "follow the seven" case split. Don't reuse its layouts.

**No figure.** Bank has no SVG. Visuals = a row of 7 number tiles in 7 place slots, two team colours, equation rows,
team lists. Nothing to scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "How many seven-digit numbers use each of the digits \(1\) through \(7\)
exactly once and are divisible by \(11\)?"
Choices (A–E in this order): 144, 288, 432, 576, 720. Letters A–E are fine here (no letter collision).

Hook pattern: **surprise claim** (true, checkable: 5,713,642 = 11 × 519,422 uses 1–7 once). Makes no size claim, rules out
no choice, names no method.

## Global rules
- **Full question card AND the answer-choice row on screen by ~8 s**: both appear at question L1 ("Hi, I'm Vantee.") or
  at the latest at L2 start; on L4 each chip just highlights as it's said.
- Never show 576, a ✓ on the D chip, "4 teams" or "4 × 144" before sol1-orders L5. "So that's 4 teams" first appears on
  sol1-list L4; `6 × 24 = 144` on sol1-orders L3; `4 teams × 144` row on sol1-orders L4 WITHOUT the result.
- Before the pause (intro, question, asked, try1): no team colours, no "14", no "28", no sums, no odd/even place labels.
  The hook tiles are plain (one colour). Show only a green "÷ 11 ✓" badge, not the quotient 519,422 (not spoken).
- Never show the variant answer 432, "3 teams" for the variant, or targets 12 / 23 before variant-answer L3/L4. The
  variant and try2 cards show only the variant question (no choices). Note 432 is also original choice C; don't show the
  original choice row during the variant.
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No chained equations
  (write `5 + 1 + 6 + 2 = 14` and `7 + 3 + 4 = 14` as two rows; never `… = 14 = …`). No `\tfrac`. No "mod", no "≡".
- Answer reveals (sol1-orders L5, variant-answer L6): chime at the END of the line; the reveal line is its own beat.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Shared visual: tiles and teams
Seven place slots in a row (slot ~150 px wide, 20 px gap), small grey place numbers 1st … 7th under them ONLY from
sol1-rule on. Tiles: rounded squares with a big digit (≥ 72 px).
- **Four-tile team** (1st, 3rd, 5th, 7th places): primary green `#0cc281` fill tint / border.
- **Three-tile team** (2nd, 4th, 6th places): secondary violet `#7b61ff` tint / border.
Use these two colours for every team list, sum and bracket in the video, so "green team vs violet team" is the visual
idea. A small balance-scale icon (two pans, green left, violet right) is the "gap" visual: level = gap 0.
Zeke's number: tiles `5 7 1 3 6 4 2` (green 5, 1, 6, 2; violet 7, 3, 4 — colours only from sol1-rule L1).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: seven plain tiles (neutral light grey, dark digits) in a row, center stage, big. They "shuffle" (quick swap
animation, deterministic) into `5 7 1 3 6 4 2` by ~1.5 s, then a green badge "÷ 11 ✓" pops at the right on "exactly".
A small "Zeke" name tag above the row. Numbers on screen: 1–7 (tiles), 11.

### question, 4 lines
Tile row shrinks and moves to the top (y ≈ 150, scale 0.6). Full prompt card + choice row (5 chips "A 144" … "E 720")
appear on L1 so they're up by ~6–8 s.
- L2: highlight "each of the digits 1 through 7 exactly once". L3: highlight "divisible by 11". L4: each chip pulses as
  said. Numbers: 7, 1, 11, 144, 288, 432, 576, 720.

### asked, 1 line
Row `7 × 6 × 5 × 4 × 3 × 2 × 1 = 5040` builds term by term under the card (the voice says "seven times six times five,
all the way down to one"), with the label "orders". Then a goal pill "How many does 11 divide?". Numbers: 7, 6, 5, 1, 5040, 11.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-rule (chapter "Solution 1: the eleven test"), 4 lines
Zeke's tiles big at y ≈ 300 with place labels.
- L1: places 1st, 3rd, 5th, 7th light up green one by one (tiles 5, 1, 6, 2). Numbers: 11 + place numbers.
- L2: places 2nd, 4th, 6th light up violet (7, 3, 4). Labels appear: "four-tile team" (green) and "three-tile team"
  (violet) under the row.
- L3: rule card: "11 divides it ⇔ team sums equal, or differ by 11, 22, …" with the balance icon. Numbers: 11, 22.
- L4: green tiles slide down into row `5 + 1 + 6 + 2 = 14`; violet tiles into row `7 + 3 + 4 = 14`. Balance icon levels,
  green check. Numbers: 5, 1, 6, 2, 14, 7, 3, 4.

### sol1-target, 5 lines
Right panel of equation rows; balance icon stays on the left.
- L1: question tag "Only 14?" then row `1 + 2 + … + 7 = 28` and row `green + violet = 28`. Numbers: 14, 7 (the tiles), 28.
- L2: rows `smallest violet: 1 + 2 + 3 = 6` and `biggest violet: 5 + 6 + 7 = 18`. Numbers: 1, 2, 3, 6, 5, 7, 18.
- L3: row `28 − 6 = 22` then `22 − 6 = 16` labelled "biggest gap". A number line of gaps 0…22 with 0, 11, 22 marked;
  shade 0–16 as reachable, so 22 falls outside (grey strike on 22 tick only). Numbers: 6, 22, 16, 0, 11.
- L4: on the 11 mark: a mini card "11 apart → one odd, one even → odd total"; then `28` with tag "even" and a red ✗ on 11.
  (Don't show 8.5.) Numbers: 11, 28.
- L5: balance levels; two pills `green = 14` and `violet = 14`, with `28 ÷ 2 = 14`. Numbers: 0, 28, 14.

### sol1-list, 4 lines
Column "violet teams that add to 14" (violet chips, 3 per row), built as spoken. Each row tagged with its smallest tile.
- L1: column header. Numbers: 14.
- L2: tag "smallest 1: other two = 13" → row {1, 6, 7}. Numbers: 1, 13, 6, 7.
- L3: tag "smallest 2: other two = 12" → row {2, 5, 7}; tag "smallest 3" (no "= 11": not spoken) → rows {3, 4, 7},
  {3, 5, 6}. Numbers: 2, 12, 5, 7, 3, 4, 6.
- L4: red row {4, 5, 5} struck with tag "repeat" (a team, not an equation, so the strike is right) and tag "needs 10";
  then a bracket "4 teams". Numbers: 4, 10, 5.

### sol1-orders, 5 lines
- L1: team {3, 4, 7} in the three violet slots (2nd, 4th, 6th) of an empty 7-slot row; the tiles step through their 6
  orders (step slot to slot, never tween across), ×6 counter; row `3 × 2 × 1 = 6`. Numbers: 3, 4, 7, 2, 1, 6 (2nd/4th/6th labels).
- L2: the leftover {1, 2, 5, 6} fill the green slots; row `4 × 3 × 2 × 1 = 24`. Numbers: 4, 3, 2, 1, 24.
- L3: a team's tiles swap places while its sum label (14) stays fixed; row `6 × 24 = 144` "per team". Numbers: 6, 24, 144.
- L4: the 4 team rows from sol1-list come back, each with a "144" tag; row `4 × 144 = ` (no result yet). Numbers: 4, 144.
- L5: `= 576` lands; D chip turns green with ✓ (the one strong motion beat). Chime at line end. Numbers: 576.

### sol2 (chapter "Solution 2: follow the seven"), 5 lines
A big "7" tile in the center that can drop into the violet or the green team box (two boxes side by side).
- L1: 7 tile hovers between the boxes with a "?" Numbers: 7.
- L2: 7 drops into the violet box; three pair rows appear: {1, 6}, {2, 5}, {3, 4} each with `= 7` → teams {1,6,7},
  {2,5,7}, {3,4,7}. Numbers: 7, 1, 6, 2, 5, 3, 4.
- L3: rewind; 7 drops into the green box; row `1 + 2 + 4 = 7` (only one). Numbers: 7, 1, 2, 4.
- L4: violet box fills with what's left: {3, 5, 6}; row `3 + 1 = 4 teams`. Numbers: 3, 5, 6, 1, 4.
- L5: "When to use it" pill: "the biggest tile leaves few ways to finish the sum". No new numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice letter + value; voiced card full opacity, others dimmed.
- L1 (A 144): row `1 × 144 = 144` with Zeke's team {3, 4, 7} only. Numbers: 144.
- L2 (B 288): row `2 × 144 = 288`, two team rows, two greyed "missing". Numbers: 288, 144.
- L3 (C 432): the three with-7 teams + row `3 × 144 = 432`; the missing team {3, 5, 6} flashes in green "missed!".
  Numbers: 432, 7, 3, 5, 6.
- L4 (C again): row `5040 ÷ 11 ≈ 458`, an arrow to the nearest chip 432. Numbers: 1, 11, 5040, 458.
- L5: a "guess ≠ count" stamp over the ≈ row. Numbers: 1, 11.
- L6 (E 720): row `720 ÷ 144 = 5 teams?` vs the 4 team rows; red "only 4". Numbers: 720, 5, 14, 4.
(D is the answer, no trap card.) All these numbers are checked in verify.py.

### variant (chapter "Your turn: tiles two to eight"), 2 lines
Seven plain tiles `2 3 4 5 6 7 8` big, center, "÷ 11 ?" chip. L1: tiles pop in; L2: "How many?" Numbers: 7, 2, 8, 11.
No choices, no team colours, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Tiles two to eight: the answer"), 6 lines
- L1: row `2 + 3 + … + 8 = 35` tag "odd"; balance icon tilted with "can't be level". Numbers: 35.
- L2: two pills "green leads by at most 17", "violet leads by at most 7"; then pill "green leads by 11".
  Numbers: 17, 7, 11.
- L3: rows `23 − 12 = 11` and `23 + 12 = 35` (two rows) → pill `violet = 12`. Numbers: 12, 23, 11, 35.
- L4: violet team rows {2, 3, 7}, {2, 4, 6}, {3, 4, 5}; then each gets a "144" tag. Numbers: 12, 2, 3, 7, 4, 6, 5, 144.
  Show "3 teams" as a bracket label.
- L5: row `3 × 144 = ` (no result). Numbers: 3, 144.
- L6: `= 432`, green "432 numbers" badge; chime at line end. Numbers: 432.

### recap (chapter "Recap"), 3 lines
- L1: card: "The 11 test splits the digits into two teams. Their gap must be a multiple of 11." with the green/violet
  balance. Numbers: 11.
- L2: card "Find every reachable gap → list the teams → × the orders" (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until next time!" />`. Sign-off line (exact):
  "Split your phone number's digits into two teams, and see if they balance. Until next time!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Zeke Got Lucky?"**. Figure: the seven plain tiles `5 7 1 3 6 4 2` big (one
neutral colour, NO team colours — they'd hint the method) with a "÷ 11" badge and a small "?" over it. Never 576, no
choice row, no 14 / 28.

## Title + thumb-hook candidates
1. `Rearrange 1234567: Divisible by 11? | AMC 8 Number Theory` (57) + "Zeke Got Lucky?" — **picked**
2. `7 Tiles, 5040 Orders: Which Divide by 11? | AMC 8 Divisibility` (62, over 60) + "Lucky Shuffle?"
3. `1234567 Rearranged: How Many Divide by 11? | AMC 8 Divisibility` (63, over 60) + "Beat the Odds?"
4. `Digits 1 to 7, Each Once: Multiples of 11? | AMC 8 Number Theory` (64, over 60) + "Zeke's Shuffle"
5. `Mix Up 1234567: How Many Are Multiples of 11? | AMC 8 Divisibility` (66) + "One in Eleven?" (leaks the estimate trap)
Picked 1 over 2: fits in 60, the number 1234567 is concrete and searchable, and its words don't overlap the thumb hook.
Query test: "AMC 8 divisible by 11", "digits 1 to 7 divisible by 11", "permutations of 1234567 divisible by 11" → title +
description line 1 carry 1234567 / digits 1 through 7 / divisible by 11 / AMC 8.
