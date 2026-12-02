# Build brief: 2026-12-01-six-shuffles-sum

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-732` (difficulty 5). Answer **7**
(choice C, index 2). Variant (six arrangements add to 2442) answer **5**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure / no scale issue.** The bank has no SVG. Visuals are digit cards, a six-number addition stack, column sums,
and digit-set lists. Nothing measured, so there is nothing to draw off-scale.

Bank prompt (verbatim on the question card): "Three different nonzero digits can be arranged to make six three-digit
numbers. For some set of three digits, those six numbers add up to \(2886\). How many different sets of three digits could
it be?"
Choices (in this order, lettered A–E): A 5, B 6, C 7, D 8, E 9.

Hook pattern: **real-world setup** (one line of story: Zara's three digit cards make six numbers, total 2886).
No size claim, no method named, no choice ruled out.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (by question L2 at the latest, i.e. the card comes in with
  "Hi, I'm Vantee.", the choice row right after).
- Before the pause (intro, question, asked, try1) never show 222, 111, 13, any digit set that works, or any column sum.
  The cards in intro/question show "?" faces only.
- Never show 7, a ✓ on choice C, "3 + 3 + 1", or the full list count before sol1-list L7 ("Seven!", chime at line end).
  sol1-list L6 is the lead-in: it shows `3 + 3 + 1 =` with an empty box, no result.
- Before variant-answer never show `2442 ÷ 222 = 11`, the variant's five digit sets, or the "5 sets" badge (5 as choice A and 11 in sol1-list L3 are fine). The variant and try2 cards show
  only the variant question (no choices). variant-answer L6 ("Five sets!") is the reveal; L5 shows `3 + 2 =` with an empty box.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write `÷` / `×` / `=`; never chain equations
  (`2886 ÷ 222 = 13` and `222 × 13 = 2886` are two separate rows if both are wanted; only the first is said).
- Trap cards use error red `#ef4343`; correct results success `#21c45d`. Digits on cards: dark text on white rounded
  "playing card" tiles (~110×150 px) so the "digit cards" story reads.

## TTS notes
- "one twenty-three, one thirty-two…" are read as numbers on purpose; the caption override shows 123, 132, … If `--check`
  hears them as separate digits, reword to "a hundred twenty-three" style and list the change.
- Digit lists ("One, three, nine. One, four, eight.") must keep every digit; if one drops, prefix "the set".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: three face-down digit cards (purple backs with "?") center-left; they flip-shuffle (swap positions twice) as the
line plays. To their right, six empty three-digit slots stacked like an addition, with a total bar showing **2886**
(appears on "two thousand eight hundred eighty-six"). Numbers: 3, 6, 2886.

### question, 4 lines
Cards + stack shrink to the top (scale 0.6, y ≈ 150). Prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "three different nonzero digits" and "six three-digit numbers". Numbers: 8, 3, 6.
- L3: highlight "add up to 2886". Numbers: 2886.
- L4: choice row A 5, B 6, C 7, D 8, E 9 slides in, chip per value as it's said (row may come in earlier, by 8 s; then
  just pulse each chip as said). Numbers: 5, 6, 7, 8, 9.

### asked, 2 lines
"What we know" panel.
- L1: row "Count EVERY set of 3 digits whose 6 numbers total 2886" (goal pill). Numbers: 3, 6, 2886.
- L2: two chips: "no 0 card" (a 0 card dropped in, crossed, removed) and "no repeats" (two equal cards, crossed). Numbers: 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + choices visible.

### sol1-test (chapter "Solution 1: test small sets"), 6 lines
Left: digit cards; right: a vertical addition stack (right-aligned digits, place columns lined up).
- L1: cards 1, 2, 3 flip face up. Numbers: 1, 2, 3.
- L2: six rows appear one per spoken number: 123, 132, 213, 231, 312, 321.
- L3: total bar `1332` (green). Numbers: 1332.
- L4: row `1 + 2 + 3 = 6` under the cards; then row `1332 = 6 × 222`. Numbers: 6, 1332, 222.
- L5: cards become 1, 2, 4; stack refills (124, 142, 214, 241, 412, 421 shown small, not spoken: they are made of the
  digits on screen; keep them pale) and total `1554`; row `1 + 2 + 4 = 7`. Numbers: 1, 2, 4, 7, 1554.
- L6: row `1554 = 7 × 222`, then a highlighted pattern pill: `total = 222 × (digit sum)`. Numbers: 7, 222.

### sol1-thirteen, 2 lines
- L1: row `2886 ÷ 222 = 13`. Numbers: 2886, 222, 13.
- L2: three blank cards with a brace and `□ + □ + □ = 13`, tag "different, 1 to 9". Numbers: 1, 9, 13.

### sol1-list, 7 lines
Column list titled "digits add to 13", one row of three small cards per set, grouped by smallest digit (start 1 = purple
`#7b61ff`, start 2 = teal `#0cc281`, start 3 = amber).
- L1: group label "start with 1: other two add to 12". Numbers: 1, 12.
- L2: rows {1,3,9}, {1,4,8}, {1,5,7}; then a red row {1,6,6} struck with tag "repeat" (a set, not an equation). Numbers: 1, 3, 9, 4, 8, 5, 7, 6.
- L3: group label "start with 2: other two add to 11"; rows {2,3,8}, {2,4,7}, {2,5,6}. Numbers: 2, 11, 3, 8, 4, 7, 5, 6.
- L4: group label "start with 3: other two add to 10"; row {3,4,6}. Numbers: 3, 10, 4, 6.
- L5: red row `4 + 5 + 6 = 15` tag "15 > 13, too big" (no strike: the sum is true). Numbers: 4, 5, 6, 15.
- L6: group brackets "3", "3", "1" beside the groups; row `3 + 3 + 1 =` with an empty box. Numbers: 3, 1.
- L7: box fills `7`; choice C chip turns green with ✓ (strong motion beat, chime at line end). Numbers: 7.

### sol2 (chapter "Solution 2: why 222 works"), 7 lines
Hide the A–E choice row during sol2; the letters a, b, c are lowercase italic purple only (never spoken).
Letters a, b, c (italic, purple) on the cards; a 3-column place table (hundreds / tens / ones) with 6 rows: abc, acb,
bac, bca, cab, cba.
- L1: column headers appear. Numbers: 222.
- L2: highlight rows abc, acb (a in hundreds, two orders for the rest). Numbers: 2.
- L3: hundreds column: tally a ×2, b ×2, c ×2; then the tens and ones columns light up the same way. No new numbers
  beyond "2" tallies.
- L4: under each column: `2 × (a + b + c)`. Numbers: 2.
- L5: row `total = 2 × (a + b + c) × 111` (100 + 10 + 1 may show as a small note `100 + 10 + 1 = 111` — only if spoken;
  it is NOT spoken, so show just 111). Numbers: 111.
- L6: rows `2 × 111 = 222`, then `total = 222 × (a + b + c)` green. Numbers: 2, 111, 222.
- L7: "When to use it" pill: "a sum of EVERY order of some digits → think column by column". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by letter + value; voiced card full opacity, others dimmed.
- L1 (B, 6): mini list showing only the start-1 and start-2 groups (6 rows), a red "6 sets" tag. Numbers: 6, 2.
- L2: the {3,4,6} row slides in green with tag "still works". Numbers: 3, 4, 6.
- L3 (A, 5): also cross out {1,3,9} (its 9 card glows: "the set with the 9"). Numbers: 5, 1, 3, 9.
- L4 (D, 8): the struck {1,6,6} row comes back un-struck, count 8 (red). Numbers: 8, 1, 6.
- L5: three rows 166, 616, 661 and total `1443` with tag "≠ 2886" in red; "only 3 numbers, not 6". Numbers: 3, 166, 616, 661, 1443.
- L6 (E, 9): "+2 sets?" then row `4 + 5 + 6 = 15` with "15 > 13 → none". Numbers: 9, 2, 4, 15.
(verify.py checks every story: 6 = start-1 + start-2 sets, 5 = minus {1,3,9}, 8 = plus {1,6,6}, 166+616+661 = 1443,
smallest sum with smallest digit ≥ 4 is 15. The "zero allowed" story is NOT used: it gives 10, no choice.)

### variant (chapter "Your turn: a new total"), 2 lines
Three face-down cards + six empty slots, total bar **2442**. L1 numbers: 3, 6. L2: 2442 + "How many sets?". No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A new total: the answer"), 6 lines
- L1: row `2442 ÷ 222 = 11`. Numbers: 2442, 222, 11.
- L2: group "start with 1": {1,2,8}, {1,3,7}, {1,4,6}. Numbers: 1, 2, 8, 3, 7, 4, 6.
- L3: group "start with 2": {2,3,6}, {2,4,5}. Numbers: 2, 3, 6, 4, 5.
- L4: red row `3 + 4 + 5 = 12`, tag "too big". Numbers: 3, 4, 5, 12.
- L5: `3 + 2 =` empty box. Numbers: 3, 2.
- L6: box fills `5`, green "5 sets" badge, chime at line end. Numbers: 5.

### recap (chapter "Recap"), 3 lines
- L1: card "All 6 orders of 3 different digits add up to 222 × their sum". Numbers: 6, 3, 222.
- L2: card "Divide → digit sum. Then list the sets, smallest digit first." (no numbers).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy shuffling!" />`. Spoken: "Grab three number cards, shuffle them
  all six ways, and add them up. Happy shuffling!"

## Title + thumb pairs (picked: 1)
1. `6 Shuffles Sum to 2886: How Many Sets? | AMC 8 Number Theory` (60) + thumb **"Which 3 Cards?"**
2. `Every Order of 3 Digits Adds to 2886 | AMC 8 Number Theory` + "How Many Sets?"
3. `Shuffle 3 Digits, Total 2886: How Many? | AMC 8 Place Value` + "Which Digits?"
4. `Six Numbers, One Total: 2886 | AMC 8 Number Theory` + "Find the Cards"
5. `Add All 6 Orders, Get 2886 | AMC 8 Number Theory` + "Which 3 Digits?"
Pick 1 over 3: it keeps "Number Theory" (the bank topic parents search) inside 60 chars, and "shuffles" + the number
2886 carry the puzzle; the thumb hook shares no word with it.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which 3 Cards?"**. Figure: three face-down purple digit cards with "?" and the
six-slot addition stack with the total bar **2886**. Never 7, 13 or 222; no choice row.

## meta.json
Written at `videos/2026-12-01-six-shuffles-sum/meta.json` (title, description without chapters, pinned_comment,
`"mp4": "pending"`). Add the chapter lines from tts.py to the description.
