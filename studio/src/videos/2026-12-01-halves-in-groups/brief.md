# Build brief: 2026-12-01-halves-in-groups

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c2-008` (difficulty 5, patterns and sequences). App-first:
`"mp4": "pending"` in meta. `narration.json` (46 lines) and `verify.py` (run:
`python3 studio/src/videos/2026-12-01-halves-in-groups/verify.py`) are the contract: don't change maths or meaning (reword only for
TTS, and list every reworded line). `caption_digits` is on, plus `captions` overrides that write fractions as `5/10`.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

- **Answer: 96 = choice B (correct_index 1).** 5/10 is spot 5 of group 14; groups 1–13 hold 91 fractions; 91 + 5 = 96.
- **Variant answer: 109** (a fraction equal to 1/3 for the 4th time: 4/12, spot 4 of group 15; 105 + 4).
- Hook pattern: **question** with a playful claim ("One half keeps sneaking into this fraction list. Where's its fifth appearance?").
  No size claim, no method named, rules out no choice. Not trap-first (the nearest traps 59 / 101 sit next to the answer).

Bank prompt (verbatim on the question card, LaTeX): "Fractions are listed in groups: \(\frac{1}{1}\); then \(\frac{1}{2}, \frac{2}{1}\);
then \(\frac{1}{3}, \frac{2}{2}, \frac{3}{1}\); then \(\frac{1}{4}, \frac{2}{3}, \frac{3}{2}, \frac{4}{1}\); and so on. Each group has one more
fraction than the group before it, and no fraction is simplified. At which place in the list does a fraction equal to
\(\frac{1}{2}\) appear for the \(5\)th time?"
Choices (in order): (A) 59 (B) 96 (C) 101 (D) 110 (E) 142. On screen use `\dfrac` (never `\tfrac`), fractions ≥ 48 px.

## Global rules
- **Never show 96 as a result (badge, place tag, highlighted chip) before sol1-count L5 ("Ninety-six!").** The chip "96" in the
  choice row is fine. Never show `91 + 5` with a result, "place 96", or the hop list "59 → 96" before then. `91` first appears on
  sol1-count L3; `= 96` only on L5 (chime at the END of L5; strong motion beat; 96 chip turns green ✓).
- **Never show the variant's 109, 105, 4/12 or "group 15" before variant-answer.** `= 109` only on variant-answer L5.
- Pre-pause scenes (intro, question, asked, try1) show only groups 1–4 (10 fractions) and "…"; no group totals ("sum = n + 1"),
  no 5/10, no group 14, no place numbers beyond the list itself. Don't highlight any half (1/2, 2/4) in the list before sol1-halves,
  except 2/4 as the example on asked L1 (it's said there).
- Full question card AND the 5 choice chips on screen by ~8 s: put the card + chips up on question L1 ("Hi, I'm Vantee."); the
  list strip stays visible above it.
- Shown == said: the numbers listed per line are the NEW numbers for that line. Never chain equations: `84 + 7 = 91` and
  `91 + 5 = 96` are separate rows; `91 + 14 + 5 = 110` is one row (true).
- Trap cards use error red `#ef4343`; correct things success `#21c45d`. Brand primary `#0cc281`, secondary `#7b61ff`.
- "Place" (position in the whole list) vs "spot" (position inside a group): label them consistently. Place tags in purple
  `#7b61ff` pills ("place 12"); spot numbers as small grey superscripts or a "spot k" tag.

## Shared visual: the group staircase (no lengths, nothing to scale)
Groups drawn as rows of fraction tiles, one row per group, each row one tile longer (a left-aligned staircase). Tile ~110×120 px,
`\dfrac{a}{b}` at 52 px, light grey fill, 10 px gaps; a small grey "group n" label left of each row. Rows 1–4 fully drawn, then a
"⋮". When a later scene needs group 14 / 15, draw a single long row (scrolling or compressed: first 6 tiles then "…") labelled
"group 14 (14 fractions)"; never draw 14 rows. There are no lengths or areas, so no off-scale concern; just don't make the stair
look like it's measuring anything (no axis, no ruler). verify.py checks the list order and every group's contents shown.
Halves, when highlighted (sol1-halves on), get a green `#21c45d` outline.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the staircase, groups 1–4 (rows: 1/1 | 1/2 2/1 | 1/3 2/2 3/1 | 1/4 2/3 3/2 4/1) + "⋮", centered big. On "One half" a
small "1/2 ?" chip pops beside it with a playful wiggle (do NOT outline the 1/2 tile or 2/4 in the list). On "fifth appearance"
a "5th time?" pill. Numbers on screen: the list, 1/2, 5th.

### question, 5 lines
Staircase shrinks to the top-left (scale ~0.55); full prompt card on the right + choice chips row under it, both up on L1.
- L2: highlight rows 1 and 2 of the staircase as they're read ("1/1", then "1/2, 2/1"); highlight "listed in groups" in the prompt.
- L3: rows 3 (1/3, 2/2, 3/1) highlighted; a "+1" tag between consecutive rows ("each group one longer").
- L4: highlight "no fraction is simplified" and "equal to 1/2 … 5th time" in the prompt.
- L5: choice chips pulse one by one as they're read: 59, 96, 101, 110, 142.

### asked, 2 lines
Right panel "What we know":
- L1: row "equal to 1/2: bottom = 2 × top" with the example tile `2/4` (tile 2/4 in the staircase gets a soft outline). Tag "2/4 counts!".
  Numbers: 1/2, 2, 2/4.
- L2: a faint arrow traces the reading order through rows 1 → 2 → 3, and a purple "place 1" tag appears under 1/1 (only
  place 1 is spoken, so no other place numbers). Numbers: 1/1, 1.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`; question card + chips still visible, calm.

### sol1-sum (chapter "Solution 1: find the group"), 4 lines
Staircase back center-left, big (groups 1–4).
- L1: "top + bottom" header. No numbers.
- L2: on each tile a small sum badge appears: group 1 → 2; group 2 → 3, 3 (show `1 + 2 = 3`, `2 + 1 = 3`); group 3 → 4, 4, 4.
  Numbers: 2, 1, 3, 4 (group labels 1, 2, 3).
- L3: rule card: "group n: top + bottom = n + 1" (green). Group 4 gets NO badges (5 is never spoken). Numbers: 1 (in n + 1).
- L4: the tops of row 3 glow in order 1, 2, 3 with "spot 1 / spot 2 / spot 3" tags; rule card line 2: "top = spot in the group".
  Numbers: 1, 2, 3.

### sol1-halves, 5 lines
Left: the two rules (small). Right: a table "half | top + bottom | group | spot".
- L1: row `bottom = 2 × top` → `top + bottom = 3 × top`. Numbers: 2, 3.
- L2: table rows `1/2 | 3 | group 2` and `2/4 | 6 | group 5` (green outlines on 1/2 in the staircase). Numbers: 1/2, 3, 2, 2/4, 6, 5.
- L3: draw group 5 as a row: 1/5, 2/4, 3/3 (then faint 4/2, 5/1); 2/4 gets a green outline and "second" tag. Numbers: 5, 1/5, 2/4, 3/3.
- L4: table rows `3/6 | 9 | group 8`, `4/8 | 12 | group 11`; a "+3" arrow between consecutive group numbers 2 → 5 → 8 → 11.
  Numbers: 3/6, 8, 4/8, 11, 3. Leave the "top + bottom" cell empty for these two rows (9 and 12 are not spoken).
- L5: row `5/10 | 5 + 10 = 15 | group 14 | spot 5` (green, the aha beat). Numbers: 5/10, 5, 10, 15, 14.

### sol1-count, 5 lines
- L1: a bar of group sizes 1, 2, 3, …, 13 (thin vertical bars of heights 1…13, a triangle; it's a count picture, not a ruler).
  Label "groups 1 to 13". Numbers: 14, 1, 2, 3, 13.
- L2: pair the bars: 1 with 13, 2 with 12 (arcs), …, 6 with 8 flash in turn; each pair shows "14"; bar 7 is left alone, glowing.
  Rows `6 × 14` and `+ 7`. Numbers: 1, 13, 2, 12, 6, 14, 7.
- L3: rows `6 × 14 = 84`, then `84 + 7 = 91` (separate rows). Card "91 fractions before group 14". Numbers: 84, 7, 91, 14.
- L4: group 14 row (compressed: 1/14, 2/13, 3/12, 4/11, 5/10, …) with 5/10 outlined green and "spot 5"; row `91 + 5` (no result).
  Numbers: 5/10, 91, 5.
- L5: `= 96` appears; the 96 chip in the choice row turns green ✓. Chime at line end. Numbers: 96.

### sol2 (chapter "Solution 2: hop from half to half"), 6 lines
A horizontal "place" number line (not to scale; spaced evenly by hop, not by value) with hop arcs.
- L1: staircase groups 1–2: 1/1 tagged "place 1", 1/2 tagged "place 2". Number line dot "2". Numbers: 1/1, 1/2, 2.
- L2: staircase groups 2–5 shown; a ghost arrow from 1/2 (spot 1, group 2) straight down to spot 1 of group 5 (1/5); groups 2, 3, 4
  shaded with sizes 2 + 3 + 4 = 9. Numbers: 2/4, 3, 2, 4, 9 (and 3 in the row 2 + 3 + 4).
- L3: one step right from 1/5 to 2/4; rows `9 + 1 = 10` and `2 + 10 = 12`; number line: hop arc "+10" to "12". Numbers: 2/4, 9, 1, 10, 12.
- L4: side-by-side: "groups 2, 3, 4" vs "groups 5, 6, 7", each group "+3" longer → "+9" tag on the hop. Numbers: 3, 9.
- L5: number line fills: hops +10, +19, +28, +37 and dots 2, 12, 31, 59, 96 (96 green). Numbers: 10, 19, 28, 37, 2, 12, 31, 59, 96.
- L6: "When to use it" pill: "the targets come back in a steady rhythm (every 3rd group)". Numbers: 3.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice value; the voiced card full opacity, others dimmed.
- L1 (59): `55 + 4 = 59` with tile 4/8 labelled "4th half" (in red), green "need the 5th" tag. Numbers: 59, 4/8, 55, 4.
- L2 (142): `136 + 6 = 142`, tile 6/12 "6th half". Numbers: 142, 6/12, 136, 6.
- L3 (101): `91 + 10 = 101`, the 10 of 5/10 circled red as "spot?". Numbers: 101, 10, 91.
- L4: group 14 row 1/14, 2/13, 3/12, 4/11, 5/10 with tops glowing 1–5 → the top is the spot (green). Then strike the
  `91 + 10 = 101` row. Numbers: 14, 1/14, 4/11, 5/10.
- L5 (110): tile 5/10 dropped into a "group 15" row (red), tag "adds to 15". Numbers: 110, 5/10, 15.
- L6: row `91 + 14 + 5 = 110`; then rule card "group n: top + bottom = n + 1" → "15 = 14 + 1 → group 14" (green); strike
  the 110 row. Numbers: 91, 14, 5, 15.
(All trap math checked in verify.py.)

### variant (chapter "Your turn: the fourth third"), 2 lines
Staircase (groups 1–4) small top-left, card: "Same list. At which place does a fraction equal to 1/3 appear for the 4th time?"
No choices, no hints. Numbers: 1/3, 4th.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "The fourth third: the answer"), 5 lines
- L1: rows `bottom = 3 × top`, `top + bottom = 4 × top`. Numbers: 3, 4.
- L2: `4/12`, `4 + 12 = 16`, `group 15, spot 4`. Numbers: 4/12, 4, 12, 16, 15.
- L3: rows `7 × 15 = 105` (pairs 1+14 … 7+8 shown as a quick arc fan). Numbers: 1, 14, 7, 15, 105.
- L4: row `105 + 4` (no result). Numbers: 4.
- L5: `= 109` green, chime at line end. Numbers: 109.

### recap (chapter "Recap"), 3 lines
- L1: card "1. Find the group: use what stays the same (top + bottom = group + 1)".
- L2: card "2. Add the group sizes before it (pair them up), then step in to the spot".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep spotting patterns!" />`. Sign-off line text: "Write your own fraction list
  tonight, and hunt for the halves. Keep spotting patterns!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook "Which Place?" (96 px, ≠ title words). Figure: the staircase, groups 1–4 + "⋮", big, with the
"1/2 ?" chip (no 5/10, no 96, no choices).

## Title / thumb pairs (picked: 1)
1. "1/1, 1/2, 2/1, 1/3…: Where's the 5th Half? | AMC 8 Sequences" (60) / "Which Place?"  ← the list itself is the hook: concrete, recognizable in feed.
2. "Where Does 1/2 Appear the 5th Time? | AMC 8 Sequences" (53) / "Hunt the Halves!"  (runner-up: clearer but generic; no visual pattern)
3. "Fraction Groups: Find the 5th Half | AMC 8 Sequences" (52) / "Count to It?"
4. "Count to the 5th 1/2 in This List | AMC 8 Sequences" (51) / "Spot #5?"
5. "Growing Fraction Groups: Place of the 5th Half? | AMC 8 Sequences" (65, too long) / "Keep Counting?"
