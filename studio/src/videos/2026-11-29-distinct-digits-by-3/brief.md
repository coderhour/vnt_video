# Build brief: 2026-11-29-distinct-digits-by-3

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-056` (difficulty 5). Answer **180** (fifth
choice, index 4). Variant (digits 1 to 8, same rules) answer **120**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a `captions` map for lines where the auto-converter mixed "one"/"1".
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. The visuals are nine digit cards 1–9, three colored remainder bins, remainder-mix
rows, small number chips and equation rows. Nothing is a length or area, so there is no off-scale concern. One rule
instead: before the pause, the nine cards sit in a plain row 1–9 in ONE neutral color (no grouping, no colors by
remainder, no 3-by-3 arrangement), so the screen doesn't hint at the method.

Bank prompt (verbatim on the question card): "Mia picks three different digits from \(1\) to \(9\) and arranges them to make
a three-digit number. How many different three-digit numbers divisible by \(3\) can she make?"
Choices (in this order): 30, 84, 90, 168, 180. Letter chips A–E are fine here (no letter collision); the narration reads values only.

Hook pattern: **real-world setup / person** ("Mia has nine digit cards…"). No size claim, no choice ruled out, no method
named. Not trap-first: the tempting "a third of 504 = 168" sits next to the answer.

## Global rules
- **Full question card AND the answer-choice row on screen by ~8 s** (the question scene's L2–L4; the row may be on
  from question L1).
- Never show 180 or a ✓ on the 180 chip before sol1-count L6; no "27 sets" before sol1-count L2, no "30 sets" before L3, no "× 6" before L4. The 180 chip turns green on
  sol1-count L6 (the line "One hundred eighty!").
- Never show remainders, the three groups, "÷ 3 remainder", 504 or 168-as-a-third before the pause (intro, question,
  asked, try1).
- Never show the variant's answer 120, "20 sets" or "18 sets" before variant-answer. The variant and try2 cards show only
  the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No "mod", no "≡", no "!" (factorial),
  no binomial notation: write "+", "×", "÷", "=" and words. "9 × 8 × 7 ÷ 6" for the 84 trap.
- Answer reveals (sol1-count L6, variant-answer L5): chime at the END of the line; strong motion beat on the answer.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.
- Group colors (from sol1-groups on): remainder 0 = teal `#0cc281`, remainder 1 = purple `#7b61ff`, remainder 2 = amber `#f59e0b`.

## Shared visual: digit cards + remainder bins
Nine playing-card style tiles (~120×160 px, rounded, Nunito 72 px digit). Bins: three labelled trays
"remainder 0" / "remainder 1" / "remainder 2", each holding 3 cards, side by side across the stage (x ≈ 260–1660, y ≈ 380).
Reuse a mini version (scale ~0.5, top band y ≈ 110) in sol1-mixes, sol1-count, sol2 and traps.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the nine cards 1–9 in one row, neutral (light grey fill, dark digits), slightly fanned like a hand; a "÷ 3 ?" chip
above right and a small "Mia" name tag. Three cards lift out and shuffle (e.g. 5, 1, 7 → 7, 1, 5 → back) to suggest
"arrange"; any shuffled triple must NOT be read as a claim (don't stop on a number, don't mark it ✓/✗). Numbers said: 9, 3.

### question, 4 lines
Cards shrink to a row at the top (y ≈ 140). Full prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "three different digits from 1 to 9".
- L3: highlight "three-digit number" and "divisible by 3".
- L4: choice chips 30, 84, 90, 168, 180 step in as each is said (all on screen by ~8 s at the latest; if L4 lands later,
  show the row on L2 and just pulse each chip on L4).

### asked, 2 lines
Right panel "What we know".
- L1: three rows: "no 0" (the row of cards has no 0 card), "no repeats", "multiple of 3". Numbers: 0, 3.
- L2: row "Test for 3: add the digits → total a multiple of 3 ⇒ number is too". No worked example (it would add unsaid numbers).
  Numbers: 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-groups (chapter "Solution 1: sort by remainder"), 4 lines
- L1: the three empty bins appear with labels; a "÷ 3 → remainder" tag. Numbers: 3.
- L2: cards 3, 6, 9 fly into the teal "remainder 0" bin (one by one, on each digit spoken), then 1, 4, 7 into purple
  "remainder 1". Numbers: 3, 6, 9, 0, 1, 4, 7.
- L3: 2, 5, 8 into amber "remainder 2"; a "3 groups × 3 digits" label. Numbers: 2, 5, 8, 3.
- L4: each card gets a small remainder badge (0/1/2) under it; a question row "which remainder mixes → total multiple of 3?".
  Numbers: 3 (the badges reuse 0/1/2 already shown).

### sol1-mixes, 4 lines
Bins mini at top. A list of mix rows on stage, each row = three colored remainder dots + the sum:
- L1: `0 + 0 + 0 = 0` ✓ (green). Numbers: 0.
- L2: `1 + 1 + 1 = 3` ✓. Numbers: 1, 3.
- L3: `2 + 2 + 2 = 6` ✓. Numbers: 2, 6, 3.
- L4: `0 + 1 + 2 = 3` ✓ (one dot of each color); then one red row `1 + 1 + 0 = 2` ✗ with tag "every other mix fails".
  Numbers: 0, 1, 2, 3.
(verify.py checks: the 4 good mixes are the only ones of the 10.)

### sol1-count, 6 lines
- L1: three small cards highlighting each whole bin (teal set {3,6,9}, purple {1,4,7}, amber {2,5,8}) with "1 set each" and a
  total "3 sets". Numbers: 1, 3.
- L2: one card picked from each bin (an arrow from each, slot by slot): `3 × 3 × 3 = 27 sets`. Numbers: 3, 27.
- L3: `3 + 27 = 30 sets`. Numbers: 3, 27, 30.
- L4: three empty number slots; take the set {1, 2, 3}; slots fill: 3 choices, 2, 1; then the six orders 123, 132, 213, 231,
  312, 321 step in as small chips; row `3 × 2 × 1 = 6 orders`; tag "same digit total". Numbers: 3, 2, 1, 6 (the order chips
  use the digits 1, 2, 3).
- L5: row `30 × 6 = ?` (no result yet). Numbers: 30, 6.
- L6: `= 180` lands; the 180 chip turns green with ✓. Chime at line end. Numbers: 180.

### sol2 (chapter "Solution 2: build it digit by digit"), 9 lines
Three slots `_ _ _` center; mini bins at top.
- L1: slots light left to right; the third slot labelled "fixes the total". No numbers.
- L2: case-one card: slots show 1 and 4 (both purple). Numbers: 1, 4.
- L3: mix `1 1 1`; third slot gets 7 (the only purple card left; 1 and 4 greyed in the bin); "1 choice". Numbers: 1, 7.
- L4: rows `9 × 2 = 18 pairs`, `18 × 1 = 18 numbers`. Numbers: 9, 2, 18, 1.
- L5: case-two card: slots show 1 (purple) and 2 (amber). Numbers: 1, 2.
- L6: third slot fans 3, 6, 9 (teal bin); "3 choices". Numbers: 3, 6, 9.
- L7: rows `9 × 6 = 54 pairs`, `54 × 3 = 162 numbers`. Numbers: 9, 6, 54, 3, 162.
- L8: `18 + 162 = 180` ✓. Numbers: 18, 162, 180.
- L9: "When to use it" pill: "count numbers directly, not sets × orders". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed (2×2 grid works).
- L1–L2 (30): `3 + 27 = 30 sets`, then two chips 123 and 321 with "different numbers!" and `× 6`. Numbers L1: 30. L2: 1, 2, 3, 6.
- L3–L4 (84): `9 × 8 × 7 ÷ 6 = 84` "every set"; then the set {1, 2, 4} with `1 + 2 + 4 = 7` red ✗ "not a multiple of 3".
  Numbers L3: 84, 3, 9, 8, 7, 6. L4: 3, 1, 2, 4, 7.
- L5 (90): `30 × 3 = 90` struck; green `3 × 2 × 1 = 6 orders` beside it. Numbers: 90, 3, 30, 6.
- L6–L7 (168): `9 × 8 × 7 = 504 numbers`; then `504 ÷ 3 = 168` with a tag "1 in 3 only if digits may repeat" (the
  `504 ÷ 3` row is a true sum; strike the "168" chip, not the arithmetic), and a green arrow "real count 180 > 168".
  Numbers L6: 168, 9, 8, 7, 504. L7: 168, 1, 3. (180 may show here: it's been revealed; but "180" isn't said on L7, so keep it
  out, and just mark "more" with an up arrow.)

### variant (chapter "Your turn: digits one to eight"), 2 lines
Eight neutral cards 1–8 in a row, "÷ 3 ?" chip, "no repeats", "How many?". Numbers: 1, 8, 3. No choices, no bins.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One to eight: the answer"), 5 lines
- L1: three bins again: teal {3, 6} (one EMPTY slot, dashed), purple {1, 4, 7}, amber {2, 5, 8}. Numbers: 0, 3, 6, 1, 4, 7, 2, 5, 8.
- L2: teal bin dims with tag "only 2: no set"; purple and amber each get "1 set". Numbers: 0, 2, 1.
- L3: `2 × 3 × 3 = 18 sets`. Numbers: 2, 3, 18.
- L4: `2 + 18 = 20 sets`, `20 × 6 = ?`. Numbers: 2, 18, 20, 6.
- L5: `= 120` + green "120 numbers" badge (chime at line end). Numbers: 120.

### recap (chapter "Recap"), 3 lines
- L1: card "Sort by remainder first → only a few mixes work" with the three colored bins tiny. No numbers.
- L2: card "Count the sets for each mix → × the orders". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Shuffle some digit cards!" />` (spoken line: "Shuffle some digit cards of your
  own, and catch you next time!").

## Title + thumb options (picked: 1)
1. "Mia's Digit Cards: How Many Multiples of 3? | AMC 8 Counting" (60) / thumb "No Repeats Allowed!"
2. "3 Different Digits, Divisible by 3: How Many? | AMC 8 Counting" (62, too long) / "Shuffle and Split?"
3. "Shuffle 3 Digit Cards: How Many Work? | AMC 8 Counting" (55) / "Divisible by 3?"
4. "No Repeated Digits, a Multiple of 3: Count Them | AMC 8" (55) / "Mia's 9 Cards"
5. "Think It's a Third of 504? | AMC 8 Counting" (43) / "Not So Fast!" — rejected: trap-first, and 168 sits next to the answer.
Pick 1 over 3: it carries the search words "digit" and "multiples of 3", and names the person from the problem.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"No Repeats Allowed!"** (no word shared with the title). Figure: three big digit cards
fanned (e.g. 7, 2, 5 — a mix that is NOT the answer and not claimed either way; no ✓/✗) over the faint row 1–9, and a
"÷ 3" badge. Never 180, no choice row, no remainder bins.

## meta.json
Written at `videos/2026-11-29-distinct-digits-by-3/meta.json` (builder adds the chapter lines from tts.py, then
"Sound effects: Freesound (CC0)." if SFX are used).
