# Build brief: 2026-12-01-halfway-digit-numbers

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-277` (difficulty 5). Answer **121** (choice D,
index 3). Variant (only digits 0 through 6) answer **54**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a `captions` map for house-number style readings (432, 555, 111…).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are digit tiles, sorted digit sets on a 0–9 number strip, lists built line by
line, and equation rows. Nothing is to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many three-digit numbers have one digit that is the mean of the other
two? (For example, \(432\) works because \(3\) is the mean of \(4\) and \(2\), and \(555\) works.)"
Choices (in this order, lettered A–E): 105, 112, 120, 121, 129.

Hook pattern: **real-world setup** ("Ezra's house number, 432, hides a halfway digit. How common is that trick?"). No size
claim, names no method, rules out no choice.

## Global rules
- The full question card AND the A–E choice row are on screen from question L1 ("Hi, I'm Vantee.", ≈ 6 s), so both are
  visible by ~8 s.
- Never show 121, a ✓ on choice D, "16 sets", "96", "4 sets with 0", or "20 sets" before the line that says it
  (20 sets: sol1-gaps L7; 121: sol1-orders L6). The pre-pause scenes (intro, question, asked, try1) show no gaps, no sets
  list, no "20", "16", "96".
- Never show the variant's answer 54 or its parts (6 repeats, 9 sets, 36, 12) before variant-answer; the variant and try2
  cards show only the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers on screen for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row: never chain
  (`20 × 6 = 120` and `120 − 8 = 112` are two rows, never `20×6=120−8`). Use `\dfrac` if any fraction (never `\tfrac`).
- Answer reveals (sol1-orders L6, variant-answer L6): chime at the END of the line; the answer has its own line.
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`. Primary `#0cc281`, secondary `#7b61ff`.

## Shared visuals
- **Digit tiles**: three big tiles (~150 px) showing a three-digit number, e.g. `4 | 3 | 2`.
- **Number strip**: digits 0–9 as 10 small circles in a row (x from 300 to 1620, step ~147 px, y ≈ 300). A digit set is
  shown by lighting its three circles; a bracket arc from the low to the middle and from the middle to the high digit,
  each arc labelled with the gap (equal arcs = "equally spaced"). This is the core picture of the video.
- Gap colors: gap 1 teal `#0cc281`, gap 2 purple `#7b61ff`, gap 3 amber `#f59e0b`, gap 4 blue `#3b82f6`; repeats grey.
- Sets with 0 get a small red "0 first?" dot on the 0 when the zero rule is discussed.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a simple house front (door + plate) with the plate number `432` in big digit tiles. On "halfway digit" the 3
tile glows and two small equal arcs appear from 4 to 3 and 3 to 2 above the tiles (no numbers on the arcs). Then a "?"
pill "How common?" Numbers: 432 (the tiles 4, 3, 2).

### question, 4 lines
House shrinks to top-left; the prompt card + A–E choice row appear on L1.
- L2: highlight "one digit that is the mean of the other two".
- L3: highlight the example sentence; tiles `4 3 2` with "3 is the mean of 4 and 2", then tiles `5 5 5`. Numbers: 432, 3, 4, 2, 555.
- L4: choice chips pulse in order as said: 105, 112, 120, 121, 129.

### asked, 2 lines
"What we know" panel.
- L1: number strip mini: 2 and 4 lit, 3 marked as halfway (two equal arcs). Row "mean = exactly halfway". Numbers: 2 ("two digits"). Use unlabelled circles for the example so no unsaid digits appear.
- L2: rows "first digit ≠ 0" and "repeats count: 555". Numbers: 0, 555.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row visible, calm.

### sol1-gaps (chapter "Solution 1: list by the gap"), 7 lines
Number strip at top (y ≈ 260). List area below, one column per gap.
- L1: tiles `4 3 2` slide and re-sort into `2 3 4`. Numbers: none new (shown digits are the example).
- L2: on the strip, light 2, 3, 4; equal arcs 2→3, 3→4 each labelled "gap". Text "gap" only. No new numbers.
- L3: grey column "gap 0": chips 111, 222, …, 999 (show 111, 222, "…", 999), then a badge `9 numbers`. Numbers: 0, 3, 111, 999, 9.
- L4: column "gap 1" (teal): a 3-circle window slides along the strip one step at a time {0,1,2} → {1,2,3} → … → {7,8,9}
  (step dot to dot, leave faint ghosts), each set added as a row; badge `8 sets`. Numbers: 1, 0, 2, 3, 7, 8, 9.
- L5: column "gap 2" (purple): {0,2,4} … {5,7,9}, sliding the same way; badge `6 sets`. Numbers: 2, 0, 4, 5, 7, 9, 6.
- L6: column "gap 3" (amber) {0,3,6} … {3,6,9}, badge `4 sets`; column "gap 4" (blue) {0,4,8}, {1,5,9}, badge `2 sets`.
  Numbers: 3, 4, 0, 6, 2, 8, 1, 5, 9.
- L7: a gap-5 window from 0 runs off the right end of the strip (a ghost circle "10" outside, red ✗; this is the
  "digit bigger than 9"). Row `8 + 6 + 4 + 2 = 20 sets`. Numbers: 5, 9, 8, 6, 4, 2, 20.

### sol1-orders, 6 lines
Keep the four gap columns (compact) on the left; work area right.
- L1: three empty tiles; row `3 × 2 × 1 = 6 orders`. Numbers: 3, 2, 1, 6.
- L2: the top row of each gap column ({0,1,2}, {0,2,4}, {0,3,6}, {0,4,8}) gets a red "0" dot; badge `4 sets with 0`.
  Numbers: 0, 4.
- L3: the other rows go green; row `16 × 6 = 96`. Numbers: 16, 6, 96.
- L4: set {0,2,4}: first tile shows 2 or 4 (2 choices), then the 4 numbers 204, 240, 402, 420 step in. Numbers: 0, 2, 4, 204, 240, 402, 420 (the four numbers are made of shown digits; fine).
- L5: row `4 × 4 = 16`; then sum row `9 + 96 + 16` (no "=" yet). Numbers: 4, 16, 9, 96.
- L6: `= 121` lands on the sum row; choice D chip turns green ✓ (strong motion beat, chime at end). Numbers: 121.

### sol2 (chapter "Solution 2: the even and odd shortcut"), 7 lines
Number strip with even digits in teal and odd digits in purple.
- L1: set {2,3,4} on the strip; the ends 2 and 4 ringed, middle dimmed; badge "find the 20 sets". Numbers: 20.
- L2: rows "even + even → whole mean ✓", "odd + odd → whole mean ✓" (a faint "even + odd → half ✗" is fine; no example numbers).
- L3: evens 0, 2, 4, 6, 8 grouped; row `\dfrac{5 × 4}{2} = 10`; then odds 1, 3, 5, 7, 9 grouped with `10` beside them.
  Numbers: 2, 5, 4, 10 (plus the strip's digit labels).
- L4: rows `10 + 10 = 20 sets`, then `20 × 6 = 120`. Numbers: 20, 6, 120.
- L5: from 0, four arcs to 2, 4, 6, 8; per set the 2 orders starting with 0 (e.g. 024, 042) shown in red. Numbers: 0, 2, 4, 6, 8.
- L6: three separate rows: `4 × 2 = 8`, `120 − 8 = 112`, `112 + 9 = 121` (last one green). Numbers: 8, 120, 112, 9, 121.
- L7: pill "Mean must be whole? Check even and odd." No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1–L2 (A, 105): row `9 + 96 = 105`; L2: tiles `2 0 4` with "2 is the mean of 0 and 4" ✓ and the 4 sets with 0
  flash back. Numbers L1: 105, 0. L2: 9, 96, 105, 204, 2, 0, 4.
- L3 (B, 112): row `96 + 16 = 112`, then the grey repeats column (111…999) slides in with "555 works" from the prompt.
  Numbers: 112, 96, 16, 9, 555.
- L4–L5 (E, 129): L4: set {0,2,4} with all 6 orders, 024 and 042 in red. Numbers: 129, 6, 0. L5: row `9 + 96 + 24 = 129`, then
  `129 − 121 = 8` small note "8 orders start with 0" and strike the 129 row. Numbers: 9, 96, 24, 0, 8.
- L6–L7 (C, 120): row `20 × 6 = 120`; L7: two tags under it: "+ 8 start with 0" (red) and "− 9 repeats missing" (red),
  strike the row. Numbers L6: 120, 20, 6. L7: 8, 0, 9.
(All trap stories are checked in verify.py.)

### variant (chapter "Your turn: digits 0 to 6"), 2 lines
Number strip with only 0–6 lit (7, 8, 9 greyed out). Card: "Use only the digits 0 through 6. How many three-digit numbers
have one digit that is the mean of the other two?" Numbers: 0, 6. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Digits 0 to 6: the answer"), 6 lines
- L1: chips 111 … 666, badge `6`. Numbers: 111, 666, 6.
- L2: evens 0, 2, 4, 6 → `6 pairs`; odds 1, 3, 5 → `3 pairs`; `6 + 3 = 9 sets`. Numbers: 0, 2, 4, 6, 1, 3, 5, 9.
- L3: arcs from 0 to 2, 4, 6: `3 sets with 0`, `6 sets without`. Numbers: 0, 2, 4, 6, 3.
- L4: rows `6 × 6 = 36` and `3 × 4 = 12`. Numbers: 6, 36, 3, 4, 12.
- L5: row `6 + 36 + 12` (no "=" yet). Numbers: 6, 36, 12.
- L6: `= 54` lands, green badge "54 numbers", chime at end. Numbers: 54.

### recap (chapter "Recap"), 3 lines
- L1: card "One digit is the mean → the sorted digits are equally spaced" with the strip picture (equal arcs, no digit
  labels). No numbers.
- L2: card "List the sets → count the orders → 0 never goes first". Numbers: 0.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun hunting!" />`. Exact sign-off line:
  "Check the house numbers on your street for a halfway digit. Have fun hunting!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"432 Works. What Else?"**. Figure: big digit tiles `4 3 2` on a house plate with
two equal arcs over 4→3→2 and a "?" on a second blank plate `? ? ?`. Never 121, no choice row, no gaps list.

## Title + thumb hook candidates
1. **Digit = Mean of the Other Two: How Many? | AMC 8 Counting** (56) / thumb "432 Works. What Else?" ← picked
2. Like 432 and 555: How Many Numbers? | AMC 8 Counting (52) / "Halfway Digits?"
3. 432 Has a Halfway Digit. How Many Do? | AMC 8 Counting (54) / "Mean Digit Hunt"
4. One Digit Is the Mean: Count Them All | AMC 8 Counting (54) / "432? 555? More?"
5. Halfway Digits Like 432: How Many? | AMC 8 Counting (51) / "Find the Middle"
Why 1 over 3: it carries the search words a parent types ("digit", "mean of the other two", "how many") in the hook itself,
and the thumb gives the concrete example the title lacks.

## meta.json
Written to `videos/2026-12-01-halfway-digit-numbers/meta.json` (title, description without chapters, pinned_comment).
The builder adds the chapter lines from tts.py.
