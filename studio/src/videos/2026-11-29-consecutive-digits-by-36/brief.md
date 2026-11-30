# Build brief: 2026-11-29-consecutive-digits-by-36

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-297` (difficulty 5). Answer **6** (choice D, index 3).
Variant (same digits rule, divisible by 18) answer **12**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; a few lines have caption overrides in `captions` (4536, 3456, 4n + 6).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are digit tiles, a list of runs with their sums, a 4×3 grid of two-digit
endings, and equation rows. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "A four-digit number uses four consecutive digits, such as \(5, 6, 7, 8\), in
some order. How many such numbers are divisible by \(36\)?"
Choices (in this order, lettered A–E): 2, 3, 4, 6, 24. Narration says "Choice E: …" etc. in traps, so show the letters.

Hook pattern: **question** ("Can any shuffle of 5, 6, 7, 8 be a multiple of 36?"). No size claim, no choice ruled out, no
method named. Its payoff comes in sol1-sums L3 (5678 sums to 26, out).

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (question L3–L4; the choices row by L4 at the latest; it is
  fine to show the whole card with choices already on L2).
- Never show 6 as the answer, a ✓ on choice D, "3 endings × 2", "36, 56, 64" or "3, 4, 5, 6" as the winning set before
  the scenes that say them: the set 3456 first wins in sol1-sums L3; endings appear one group per line in sol1-endings;
  the ✓ on D only on sol1-count L5.
- Pre-pause scenes (intro, question, asked, try1) show no "4 × 9", no digit sums, no 18, no endings.
- Never show the variant answer 12, "2 endings", "4 or 6" or "× 6" before variant-answer. Variant and try2 cards show only
  the variant question (no choices).
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. No "mod", no "≡", no "|" (divides) symbol: write "÷",
  "×", "+", "=", and words. Passing items use success `#21c45d`, failing items error red `#ef4343` (a struck-through
  ending is fine: it really fails; never strike a true equation).
- Answer reveals (sol1-count L5 "Six!", variant-answer L5 "Twelve numbers!") are their own lines: chime at the START of
  that line, big green number with the one strong motion beat.

## TTS notes
- sol2 L1/L3 say the letter "n" ("Call the smallest digit n", "four n plus six", "n equals three"). If `--check` hears
  "in"/"and", reword minimally ("the letter n" on first use) and list it.
- "forty-five thirty-six" / "fifty-four thirty-six" (4536, 5436) and "thirty-four fifty-six" (3456) are read as pairs on
  purpose; if a word drops, use "four thousand five hundred thirty-six" style and list it.
- Lists of endings ("Thirty-four, thirty-five, thirty-six.") must keep every number.

## Shared visual: digit tiles
Four big rounded tiles (~150 px), digits dark on light grey; a "÷ 36" badge in `#7b61ff` to the right. In solution scenes a
small (0.6) strip `3 4 5 6` sits top-left once the set is found.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: tiles `5 6 7 8` center, big, with the "÷ 36 ?" badge. On "shuffle" the tiles swap places twice (smooth hops,
each state is a real arrangement). Numbers: 5, 6, 7, 8, 36.

### question, 4 lines
Tiles shrink to top (y ≈ 180, scale 0.7). Prompt card fades in under them on L1 ("Hi, I'm Vantee.").
- L2: highlight "four consecutive digits" and "in some order".
- L3: highlight "such as 5, 6, 7, 8" and "divisible by 36".
- L4: the choice row A–E (2, 3, 4, 6, 24): chips pop in one per spoken value (or are already there; then pulse each).

### asked, 2 lines
"What we know" panel.
- L1: row "Consecutive = back to back, no gaps": a mini strip `2 3 4 5`. Numbers: 2, 3, 4, 5.
- L2: rows "Any run of 4 digits, any order" and "Goal: count the numbers 36 divides". Numbers: 4, 36.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-split (chapter "Solution 1: test 9, then test 4"), 2 lines
- L1: big `36 = 4 × 9`, then a note "4 and 9 share no factor bigger than 1". Numbers: 36, 4, 9, 1.
- L2: two test cards side by side: "÷ 9: digit sum is a multiple of 9" (active, bright) and "÷ 4" (dimmed, filled in later).
  Numbers: 9.

### sol1-sums, 3 lines
A column of the seven runs, each row `run → sum`, appearing as said:
- L1: rows `0 1 2 3 → 6`, `1 2 3 4 → 10`. Numbers: 0, 3, 6, 1, 4, 10.
- L2: rows `2 3 4 5 → 14`, `3 4 5 6 → 18`, `4 5 6 7 → 22`, `5 6 7 8 → 26`, `6 7 8 9 → 30` (row digits are shown as tiles; the
  spoken numbers are the sums + 6, 9). Numbers: 14, 18, 22, 26, 6, 9, 30.
- L3: the 18 row turns green (glow, "18 = 2 × 9" small tag is NOT said, so don't add it); every other row turns red and
  fades to 40 %. The 5678 row gets a small red "out" tag (hook payoff). The `3 4 5 6` strip flies to the top-left.
  Numbers: 9, 18, 3, 4, 5, 6.

### sol1-endings, 7 lines
The "÷ 4" test card becomes active. A 4×3 grid of ending chips, one row per tens digit (3, 4, 5, 6).
- L1: card text "last 2 digits make a multiple of 4". Numbers: 4, 2.
- L2: a slot diagram `[tens][ones]` with "4 choices" under tens, "3 choices" under ones, then `4 × 3 = 12`. Numbers: 4, 3, 12.
- L3: row 1 chips 34, 35, 36; 34 and 35 red, 36 green with tag `36 = 4 × 9`. Numbers: 34, 35, 36, 4, 9.
- L4: row 2 chips 43, 45, 46 all red; tag `46 = 4 × 11 + 2`. Numbers: 43, 45, 46, 4, 11, 2.
- L5: row 3 chips 53, 54, 56; 56 green, tag `56 = 4 × 14`. Numbers: 53, 54, 56, 4, 14.
- L6: row 4 chips 63, 64, 65; 64 green, tag `64 = 4 × 16`. Numbers: 63, 64, 65, 4, 16.
- L7: the three green chips fly out into a row "good endings: 36, 56, 64". Numbers: 3, 36, 56, 64.

### sol1-count, 5 lines
- L1: four slots `_ _ | _ _`, the right pair labelled "ending". Numbers: 2.
- L2: ending 36 placed; 4 and 5 fill the front both ways: `4536`, `5436` (green). Numbers: 36, 4, 5, 4536, 5436.
- L3: two more columns: ending 56 → `3456`, `4356`; ending 64 → `3564`, `5364` (these four values are not spoken: show them
  as small faded chips or show only "2 orders" badges under 56 and 64; prefer the badges). Then the row `3 × 2`.
  Numbers: 56, 64, 2, 3.
- L4: lead-in, the row grows `3 × 2 = ?`. Numbers: 36.
- L5: `= 6`, big green; choice D ✓. Numbers: 6.

### sol2 (chapter "Solution 2: the shortcut rules"), 7 lines
- L1: tiles `n  n+1  n+2  n+3`, then `sum = 4n + 6`. Numbers: 4, 6.
- L2: a number line 6 … 30 with ends labelled 6 and 30; an "always even" tag; mark multiples of 9 (9, 18, 27 are NOT said:
  show only the 18 dot, green, labelled 18). Numbers: 6, 30, 9, 18.
- L3: `4n + 6 = 18 → n = 3` → strip `3 4 5 6`. Numbers: 4, 6, 18, 3, 4, 5, 6.
- L4: slots `[tens][ones]`, ones slot shows "even: 4 or 6". Numbers: 4, 6.
- L5: ones = 4: tens must be even → 6 → chip `64` green. Numbers: 4, 6, 64.
- L6: ones = 6: tens must be odd → 3 or 5 → chips `36`, `56` green. Numbers: 6, 3, 5, 36, 56.
- L7: "When to use it" pill: "long list, or the clock is ticking". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed "E: 24" etc.; voiced card full opacity, others dimmed.
- L1–L2 (E 24): `4 × 3 × 2 × 1 = 24`; L2: a sample number ending in 65 (e.g. `3465`) with "odd → 4 can't divide it",
  red. Strike the `= 24` card title, not the true product. Numbers L1: 24, 3, 4, 5, 6, 2, 1. L2: 4, 65.
- L3 (B 3): the three good endings 36, 56, 64 with "front orders?" and a missing "× 2" in red. Numbers: 3, 2.
- L4–L5 (C 4): L4: grid of endings, only the smaller-digit-first chips lit; 64 shown faded with "missed!". L5: chips 34,
  35, 36, 45, 46, 56; 36, 56 green; `2 × 2 = 4`. Numbers L4: 4, 64. L5: 34, 35, 36, 45, 46, 56, 2, 4.
- L6–L7 (A 2): L6: "must end in 36?" Numbers: 2, 36. L7: chips `4536`, `5436` green ("these 2 work"), then `3456 = 36 × 96`
  with its "56" ending highlighted. Numbers: 2, 3456, 36, 96, 56.
(All of these stories are checked in verify.py.)

### variant (chapter "Your turn: divisible by 18"), 2 lines
Card: "A four-digit number uses four consecutive digits in some order. How many are divisible by 18?" L1 highlights
"four consecutive digits", L2 "18". Numbers: 4, 18. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card, countdown 5.

### variant-answer (chapter "Divisible by 18: the answer"), 5 lines
- L1: `18 = 2 × 9`; the strip `3 4 5 6` (digit sum 18 test reused). Numbers: 18, 2, 9, 3, 4, 5, 6.
- L2: last slot "even: 4 or 6". Numbers: 2, 4, 6.
- L3: three front slots `3 × 2 × 1 = 6`. Numbers: 3, 2, 1, 6.
- L4: `2 × 6 = ?`. Numbers: 2, 6.
- L5: `= 12` green badge "12 numbers". Numbers: 12.

### recap (chapter "Recap"), 3 lines
- L1: card `36 = 4 × 9` + "digit-sum test first". Numbers: 36, 4, 9.
- L2: three-step card "digit sum → digits; ending test → last 2; count the orders in front". Numbers: 2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy shuffling!" />`.

## Titles (5 title + thumb-hook pairs)
1. **How Many Shuffles Are Multiples of 36? | AMC 8 Divisibility** (59) / thumb "4 Digits in a Row" ← picked
2. 4 Digits in a Row: How Many Divide by 36? | AMC 8 Counting (58) / "Shuffle and Divide?"
3. Can 5678 Ever Be a Multiple of 36? | AMC 8 Divisibility (55) / "Any Order Works?"
4. Shuffle 4 Consecutive Digits: Divisible by 36? | AMC 8 Math (59) / "How Many Pass?"
5. Consecutive Digits, Divisible by 36: How Many? | AMC 8 Rules (60) / "Shuffle 5678?"
Pick 1 over 2: "shuffles" is the hook's concrete action and the end "AMC 8 Divisibility" is what a parent searches; 3 hints
5678 fails. Query test: "AMC 8 divisible by 36", "four consecutive digits divisible by 36", "AMC 8 divisibility rules
problem": "36", "consecutive digits", "divisible" are in the title or the first description lines.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"4 Digits in a Row"**. Figure: four big tiles `5 6 7 8` with curved swap arrows
between them and a purple "÷ 36 ?" badge. Never 6, no 3456, no choice row, no "4 × 9".
