# Build brief: 2026-12-15-no-two-boxes-match

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c5-106` (difficulty 5). Answer **432** (choice D,
index 3). Variant (10 balls, 3 different boxes, all different counts, empty allowed) answer **48**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same topic, balls in boxes): `2026-12-01-heavy-neighbor-boxes` (circle of boxes, cap on neighbor pairs). Keep
visuals different: NO circle of boxes, NO balls-and-dividers row as the main visual (only a small one in traps L6). Here the
look is a row of 4 tall open-top boxes (Solution 1) and ball COLUMNS / stacks (Solution 2). `2026-12-15-odd-gap-lottery`
also uses a "subtract 0,1,2,…" shift: draw ours as a physical staircase of balls, not a number list.

Bank prompt (verbatim on the question card): "In how many ways can \(15\) identical balls be put into \(4\) different boxes
so that no two boxes hold the same number of balls? (A box may be empty.)"
Choices (in this order): A 18, B 144, C 288, D 432, E 816.

Hook pattern: **trap-first** (assigned). The trap named is the move "one ball in every box" (choice B, 144), which is not
next to the answer in the choice row; the hook says no number and no method, so it narrows nothing beyond what the prompt
already says ("a box may be empty").

## Figures: no lengths, nothing to scale
There is no bank SVG and no measured figure, so no off-scale concern. Balls are drawn as circles (r = 18 px, primary
`#0cc281` fill, darker outline); boxes are open-top rectangles 180 px wide, labelled "Box 1"…"Box 4" underneath. Ball
counts drawn in a box must equal the number written on it. Any sample placement shown BEFORE the pause must not be a
count the narration later reveals as special; use 0, 2, 5, 8 only if a sample is needed (valid, unremarkable).

## Global rules
- Never show 432, a ✓ on the D chip, "18 × 24", or "24 orders" before sol1-boxes L3; 432 itself first at sol1-boxes L5.
- Before the pause (intro, question, asked, try1): no "12 sets", "6 sets", "18", "24", "staircase", "4!" anywhere
  (except the choice chip 18). No ✗ on any choice.
- Never show the variant's answer 48, "8 sets", "7 left", or "× 6" before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` if any fraction
  (none expected). No chained false equations: write `4 × 3 × 2 × 1 = 24` and `18 × 24 = 432` as separate rows.
- Answer reveals (sol1-boxes L5, variant-answer L4): chime at the END of the line. Answer lines are their own lines.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Thumbnail chip "AMC 10 Practice"; on screen "AMC 10-style".

## TTS notes
- "all different" and "repeats allowed" in recap L2 / traps L5 are plain words; don't add quotes (TTS reads them oddly).
- Lists of sets ("One, two, three, nine. One, two, four, eight.") must keep every number; if one drops, reword minimally
  ("the set one, two, three, nine") and list the change.

## Scenes

### intro (chapter "The question" at 0:00), 1 line, ≤ 6 s
Frame 0: four empty boxes in a row, center stage (x ≈ 520…1400, y ≈ 380…700), a small heap of loose balls above-left.
A hand-free animation: one ball drops into each box in turn (Fiona's move), a tiny "Fiona" name tag over the heap.
On "that move is a trap!" a red `#ef4343` "Trap!" stamp lands over the four single balls. Numbers on screen: none.

### question, 5 lines
L1 ("Hi, I'm Vantee."): boxes shrink/slide to the top (y ≈ 150, scale 0.5, balls removed); the full prompt card appears
under them AND the five choice chips (A 18, B 144, C 288, D 432, E 816) appear in a row at y ≈ 760, so the full question
and choice row are on screen by ~8 s.
- L2: highlight "15 identical balls" and "4 different boxes".
- L3: highlight "no two boxes hold the same number" and "(A box may be empty.)".
- L4–L5: each chip pulses as it is read.

### asked, 2 lines
Right panel "What we know".
- L1: row "Balls look alike → only the COUNT in each box matters." Four boxes with a number tag on each (no balls).
- L2: row "4 counts, all different · 0 is allowed". Numbers: 4, 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-empty (chapter "Solution 1: list the counts"), 6 lines
Left: a title "Case 1: a box is empty" (appears L2). Right: a list growing in rows, each set as a chip "1, 2, 12".
- L1: the four tags line up as `□ < □ < □ < □` (small to big). Numbers: 4.
- L2: first tag becomes 0 (grey), the other three: `0 < □ < □ < □`, row "□ + □ + □ = 15". Numbers: 3, 15.
- L3: column "starts with 1": chips 1,2,12 · 1,3,11 · 1,4,10 · 1,5,9 · 1,6,8 slide in one after another (only the
  first and last get a brief highlight as spoken), counter "5 sets". Numbers spoken: 1, 2, 12, 6, 8, 5.
  (The 3 middle chips appear silently as the "up to"; allowed because they are the list being counted.)
- L4: column "starts with 2": 2,3,10 · 2,4,9 · 2,5,8 · 2,6,7, counter "4 sets".
- L5: column "starts with 3": 3,4,8 · 3,5,7; column "starts with 4": 4,5,6.
- L6: a red-crossed chip "5 + 6 + 7 = 18 > 15", then the row `5 + 4 + 2 + 1 = 12 sets` (12 in a box, stays on).

### sol1-full, 4 lines
Title "Case 2: no box is empty". New list column on the right.
- L1: `1 ≤ □ < □ < □ < □`. Numbers: 4, 1.
- L2: chips 1,2,3,9 · 1,2,4,8 · 1,2,5,7. L3: 1,3,4,7 · 1,3,5,6 · 2,3,4,6.
- L4: counter "6 sets", then row `12 + 6 = 18 sets`.

### sol1-boxes, 5 lines
Take one set (1, 3, 5, 6) as four tags above the four boxes.
- L1: the tags shuffle into two other orders over the boxes (show it is a new placement each time).
- L2: slots under Box 1…4 fill with "4 choices", "3", "2", "1" one at a time.
- L3: row `4 × 3 × 2 × 1 = 24` (24 stays on).
- L4: row `18 sets × 24 orders` (no product yet).
- L5: `= 432` in success green, D chip lights with ✓ and the chime at the end of the line.

### sol2-stairs (chapter "Solution 2: the staircase trick"), 4 lines
Use the set 1, 3, 5, 6 drawn as four ball COLUMNS (1, 3, 5, 6 balls), short to tall, x ≈ 600…1300, bottom at y ≈ 720.
- L1: columns appear; between neighbours a small "+1 or more" bracket.
- L2: the bottom staircase of 0, 1, 2, 3 balls (first column: none; second: its bottom 1; third: bottom 2; fourth: bottom
  3) turns violet `#7b61ff`, label `0 + 1 + 2 + 3 = 6`; on "Take it away!" the violet balls fly off.
- L3: what is left: columns 1, 2, 3, 3 (green), label "9 balls, never shorter". Numbers: 9.
- L4: row "split 9 into at most 4 parts, order doesn't matter". Numbers: 9, 4.

### sol2-split, 4 lines
Four groups across the stage, each a set of tiny ball-stack pictures (stacks of dots, NO numerals inside).
- L1: group "1 part": one stack of 9. Group "2 parts": rows `8 + 1`, `7 + 2`, `6 + 3`, `5 + 4` (numerals OK, spoken).
- L2: group "3 parts": 7 small stack pictures (7+1+1, 6+2+1, 5+3+1, 5+2+2, 4+4+1, 4+3+2, 3+3+3) drawn as dots only,
  counter "7". Group "4 parts": 6 pictures (6+1+1+1, 5+2+1+1, 4+3+1+1, 4+2+2+1, 3+3+2+1, 3+2+2+2) as dots, counter "6";
  then a link line from the "4 parts" group to a small "6 sets, no empty box" chip from Solution 1.
- L3: counters under the groups 1, 4, 7, 6, row `1 + 4 + 7 + 6 = 18`, then a separate row `18 × 24 = 432`.
- L4: small tag "long list? → staircase". Numbers: 50 (spoken "fifty balls": show "50 balls").

### traps (chapter "Common traps"), 6 lines
One red trap card per choice, the choice chip on its left.
- L1: A 18: "18 sets, but no orders" (the "× 24" greyed out).
- L2–L3: B 144: the intro's four-boxes-one-ball-each picture; L3 adds `6 sets × 24 = 144`; the 12 empty-box sets
  shown faded.
- L4: C 288: `12 sets × 24 = 288`, the 6 no-empty sets faded. Card reads "if you kept only the empty-box sets".
- L5–L6: E 816: a row of 15 balls with 3 dividers, `18 choose 3 = 816` (write C(18, 3) as `\binom{18}{3}`), tag
  "ignores all different".

### variant (chapter "Your turn: a variant"), 2 lines + try2 pause
Card: "10 identical balls, 3 different boxes. No two boxes hold the same number; a box may be empty. How many ways?"
No choices. try2: `<PauseCard>` / `<Countdown seconds={5}>`.

### variant-answer, 4 lines
- L1: three columns with a 0, 1, 2 staircase in violet flying off; `0 + 1 + 2 = 3`, `10 − 3 = 7`.
- L2: groups "1 part: 1", "2 parts: 3", "3 parts: 4" (dot pictures), row `1 + 3 + 4 = 8 sets`.
- L3: rows `3 × 2 × 1 = 6` and `8 × 6`.
- L4: `= 48` in success green, chime at the end.

### recap (chapter "Recap"), 3 lines
- L1: a staircase graphic 0, 1, 2, 3 with "sort, then shave off the staircase".
- L2: two chips "all different" → "repeats allowed", then "× orders".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Stack some coins tonight, and build your own staircase towers. Happy stacking!" />`

## Title + thumbnail
| # | Title | Thumb hook |
|---|-------|-----------|
| 1 | 15 Balls, 4 Boxes, No Two the Same \| AMC 10 Counting | Can One Stay Empty? |
| 2 | No Two Boxes Match: 15 Balls, 4 Boxes \| AMC 10 Counting | One Each? Trap! |
| 3 | Can a Box Stay Empty? 15 Balls, 4 Boxes \| AMC 10 Counting | All Different? |
| 4 | All Different Counts: 15 Balls in 4 Boxes \| AMC 10 Counting | Empty Allowed? |
| 5 | 4 Boxes, Never a Tie: 15 Balls \| AMC 10 Counting | Who Gets What? |

Picked #1: the numbers lead (a parent's search words "15 balls 4 boxes" first) and the rule reads in 40 chars; #2 starts
with a vaguer phrase. Thumb: chip "AMC 10 Practice", hook "Can One Stay Empty?" (96 px; "Empty?" in red), figure = four
boxes with 0, 2, 5, 8 balls drawn as balls (no numerals), the empty one outlined in red. No answer, no choices.
