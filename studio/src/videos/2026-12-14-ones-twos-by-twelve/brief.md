# Build brief: 2026-12-14-ones-twos-by-twelve

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-307` (difficulty 5). Answer **22** (choice C,
index 2). Variant (seven-digit numbers of only 1s and 2s, divisible by 12) answer **10**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for lines where the auto digits came out mixed
("one and 2"): keep that map in sync if you reword one of those lines. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic, different problem): `2026-12-01-zeros-ones-792`** (only 0s and 1s, smallest multiple of 792,
split into coprime factors) and `2026-11-18-ones-and-twos-list` (only 1s and 2s, the 100th number). Keep visuals
different: no binary/place-value list, no "plus/minus places" strip. Our look = 8 tiles + a locked "1 2" ending + a
remainder table.

**No figure.** The bank has no SVG. Number-theory/counting video: digit tiles, equation rows, a count tree, a table.
Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "An eight-digit number uses only the digits \(1\) and \(2\). How many such
numbers are divisible by \(12\)?"
Choices (in this order, lettered A–E): 20, 21, 22, 24, 32.

Hook pattern: **direct challenge** ("Yusuf dares you: build an eight-digit multiple of twelve from only ones and twos.").
It makes no size claim, names no method (no "4 and 3", no "last two digits") and rules out no choice. Yusuf is only the
hook's dare-giver: show a small name tag "Yusuf's dare" on the intro; he is not in the bank prompt.

## Packaging timing (hard)
- Intro: the 8-tile strip `? ? ? ? ? ? ? ?` (each tile flickering between 1 and 2) and a "÷ 12" badge from frame 0.
- The FULL question card AND the choice row (A 20, B 21, C 22, D 24, E 32) are on screen at the start of `question`
  (by ~6–8 s), all at once; question L2–L4 only highlight.

## Global rules
- Never show 22, a ✓ on choice C, "1 + 20 + 1", or the table's last row before sol1-count L6 ("Twenty-two!").
- Before the pause (intro, question, asked, try1) never show "4 × 3", "ends in 12", "last two digits", "digit sum",
  "0, 3, 6" or 64.
- The tiles before sol1-four L4 never show the ending fixed as `1 2`.
- Never show the variant answer 10, "5 + 5", or "1 or 4 twos" before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row, no chained equations (never
  `6×5×4=120÷6=20`: two rows). Fractions as `\dfrac`, never `\tfrac`.
- No "mod", no "≡", no "!" factorial. Write "+", "×", "÷", "=" and words ("remainder").
- Answer reveals (sol1-count L6, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`. Digit 1 tiles in teal `#0cc281`, digit 2
  tiles in purple `#7b61ff` (consistent everywhere, so "number of twos" = number of purple tiles).

## Shared visual: the tile strip
Eight square tiles (~120 px, 16 px gaps), centered. Tiles 7–8 = "the ending", tiles 1–6 = "the front" (a bracket labelled
"front" appears from sol1-four L4 on). Reuse it at scale ~0.6 at the top of the stage (y ≈ 130) in every solution scene.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the strip big, center, tiles flickering 1/2 (seeded, deterministic), "÷ 12" badge right of it, a small
"Yusuf's dare" tag above. Numbers on screen: 12 (and the flickering 1/2). No choices yet.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): the strip slides up (scale 0.7, y ≈ 170); the full prompt card + the choice row appear.
- L2: highlight "eight-digit" and "only the digits 1 and 2". Numbers: 8, 1, 2.
- L3: highlight "divisible by 12". Numbers: 12.
- L4: choice chips pulse one by one as said: 20, 21, 22, 24, 32.

### asked, 1 line
Two "What we know" rows: "8 places, each 1 or 2" and "12 goes in evenly (no remainder)". Numbers: 8, 1, 2, 12.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-split (chapter "Solution 1: the ending, then the digit sum"), 3 lines
- L1: row `12 = 4 × 3`, then a tag "4 and 3 share no factor". Numbers: 12, 4, 3.
- L2: a pill "÷ 12 ⇔ ÷ 4 AND ÷ 3" (write it as two chips "÷ 4" + "÷ 3" joined by "AND", under "÷ 12"). Numbers: 12, 4, 3.
- L3: grey side note: `12 = 2 × 6` (shared factor 2 circled), then a check row `18 ÷ 2 = 9 ✓`, `18 ÷ 6 = 3 ✓`,
  `18 ÷ 12 → remainder 6 ✗` (red). Numbers: 2, 6, 12, 18 (the 9, 3 quotients are written in small grey; acceptable
  because they are the working of what's said; or omit them and show only ✓ marks: builder's choice, prefer ✓ only).

### sol1-four, 4 lines
- L1: the "÷ 4" chip lights; tiles 7–8 get a highlight box "last 2 digits". Numbers: 4, 2.
- L2: four ending cards appear one per spoken number: 11, 12, 21, 22.
- L3: 11 and 21 get a red "odd" tag and fade; then row `22 = 4 × 5 + 2` (red, tag "remainder 2"); 12 turns green
  (`12 = 4 × 3` small under it). Numbers: 11, 21, 22, 4, 5, 2, 12.
- L4: the strip's tiles 7–8 lock to `1` (teal) `2` (purple) with a padlock icon; bracket "front: 6 free digits" over
  tiles 1–6 (now shown as "?"). Numbers: 1, 2, 6. (The ending lock is the scene's motion beat.)

### sol1-three, 5 lines
- L1: the "÷ 3" chip lights; row "÷ 3 ⇔ digit sum ÷ 3". Numbers: 3.
- L2: row `1 + 2 = 3` under the locked ending; tag "adding 3 keeps the test the same". Numbers: 1, 2, 3.
- L3: bracket over the front: "front sum = multiple of 3". Numbers: 6, 3.
- L4: the front fills with six teal 1s, row `1+1+1+1+1+1 = 6`; then one tile flips 1 → 2 (purple) with a "+1" pop.
  Numbers: 6, 1, 2.
- L5: row `front sum = 6 + (number of twos)`; then three green chips "0 twos", "3 twos", "6 twos" with the sums
  `6 + 0 = 6`, `6 + 3 = 9`, `6 + 6 = 12` small under each (all multiples of 3). Numbers: 6, 3, 0 (9 and 12 are the
  visible working; if you'd rather keep shown == said strictly, drop the three sums and keep the chips).

### sol1-count, 6 lines
Three columns under the strip, one per chip from sol1-three.
- L1: column "0 twos": one strip `1 1 1 1 1 1 | 1 2` → "1 number". Column "6 twos": `2 2 2 2 2 2 | 1 2` → "1 number".
  Numbers: 0, 6, 1.
- L2: column "3 twos" (center): six empty front slots; three purple 2-tiles hover above. Numbers: 3, 6, 2.
- L3: the 2-tiles drop one at a time, slot counters "6 choices", "5", "4"; row `6 × 5 × 4 = 120` ("picks in order").
  Numbers: 6, 5, 4, 120.
- L4: show one group of places (slots 1, 3, 4) reached in its 6 orders (six tiny arrows/orders listed), row
  `3 × 2 × 1 = 6`, then a separate row `120 ÷ 6 = 20` (two rows, never chained). Numbers: 3, 2, 1, 6, 120, 20.
- L5: row `1 + 20 + 1 = ?` (the result box empty with a "?"). Numbers: 1, 20, 12. Do NOT show 22.
- L6 ("Twenty-two!"): the "?" becomes **22** (strong motion beat), choice C (22) on the choice row turns green with ✓.
  Chime at line end. Numbers: 22.

### sol2 (chapter "Solution 2: the remainder table"), 7 lines
A table with 3 columns headed "remainder 0", "remainder 1", "remainder 2" (sum ÷ 3) and rows "1 digit" … "6 digits".
- L1: the front tiles drop in one at a time (animation idea); empty table appears. Numbers: 1.
- L2: column headers appear. Numbers: 3, 0, 1, 2.
- L3: arrows show the rule: a new cell = the OTHER two cells of the row above added (draw two arrows from the row above
  into one new cell, e.g. remainder-0 cell gets arrows from the remainder-1 and remainder-2 cells). Numbers: 1, 2.
  Show only the arrows on this line, no worked sums (none are said).
- L4: rows fill as said: `0 1 1`, `2 1 1`, `2 3 3` (row labels 1, 2, 3 digits). Each new row's cells appear with the
  two-arrow flash from the row above. Numbers: 1, 0, 2, 3.
- L5: rows `6 5 5`, `10 11 11`, `22 21 21`. Numbers: 6, 5, 10, 11, 22, 21.
- L6: the "22" cell (6 digits, remainder 0) circles green; "Same answer!" pill. Numbers: 22, 6, 0.
- L7: "When to use it" pill: "long numbers, like 20 digits: just add more rows". Numbers: 20.
(verify.py checks every row against brute force, and that each new cell = the other two old cells added.)

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1 (A, 20): card "3 twos only: 20", then the two missing strips `111111|12` and `222222|12` slide in green with tags
  "0 twos", "6 twos", and tags "0 and 6 are multiples of 3". Numbers: 20, 0, 6, 3.
- L2 (B, 21): card "a third of the fronts?". Numbers: 21, 64 (show `64` here as "fronts").
- L3: rows `2 × 2 × 2 × 2 × 2 × 2 = 64` (label "6 free places, 2 choices each"), then `64 ÷ 3 ≈ 21.3` → "about 21".
  The decimal is shown, never spoken. Numbers: 6, 2, 64, 3, 21.
- L4: the table's last row returns: `22 | 21 | 21` with "not an even split" tag. Numbers: 22, 21.
- L5 (E, 32): card `64 ÷ 2 = 32` "half the fronts?" struck red. Numbers: 32, 64.
- L6 (D, 24): card "24 > 22: too many", and a green "complete list: 22" badge. Numbers: 24, 22.
(Stories for B, D, E are not in the bank's choice_notes; the narration words B and E as "what you'd get if…", D as
"too many". Keep the cards' wording as questions/"if", never as fact.)

### variant (chapter "Your turn: seven digits"), 1 line
A 7-tile strip `? ? ? ? ? ? ?` (flickering 1/2), "÷ 12" badge, card "7 digits, only 1s and 2s. How many are divisible by
12?". Numbers: 7, 1, 2, 12. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Seven digits: the answer"), 6 lines
- L1: tiles 6–7 lock to `1 2`; bracket "front: 5 free digits". Numbers: 1, 2, 5.
- L2: rows `1+1+1+1+1 = 5`, `5 + 3 = 8`, then `digit sum = 8 + (number of twos)`. Numbers: 5, 3, 8, 1, 2.
- L3: rows `8 + 1 = 9 ✓`, `8 + 4 = 12 ✓`, `8 + 7 = 15` with red tag "needs 7 twos: only 5 places". Numbers: 8, 1, 9, 4,
  12, 15, 7.
- L4: two mini columns: "1 two": the purple tile steps through the 5 front places (×5 counter, one tile sliding, ghosts);
  "4 twos": the lone teal 1 steps through 5 places (×5). Numbers: 1, 5, 4.
- L5: row `5 + 5 = ?`. Numbers: 5. Do NOT show 10.
- L6: "?" → **10**, green "10 numbers" badge; chime at line end. Numbers: 10.

### recap (chapter "Recap"), 3 lines
- L1: card `12 = 4 × 3` + "share no factor". Numbers: 12, 4, 3.
- L2: two chips: "last 2 digits → ÷ 4", "digit sum → ÷ 3". Numbers: 2, 4, 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have a great one!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Can You Count Them?"** (shares no word with the title). Figure: the 8-tile strip
big, tiles mixed teal 1s and purple 2s with a few "?" tiles, and a big "÷ 12" badge. Never 22, no choice row, no ending
lock, no "4 × 3".

## Title + thumb-hook candidates
1. `1s and 2s Only: How Many Divide by 12? | AMC 8 Divisibility` (59) + "Can You Count Them?"  ← picked
2. `8 Digits, Only 1s and 2s: How Many ÷ 12? | AMC 8 Divisibility` (61, over 60) + "Yusuf's Dare"
3. `1s and 2s Only: How Many 8-Digit Multiples of 12? | AMC 8` (57, no topic words) + "Take the Dare?"
4. `Ones and Twos, Divisible by 12: How Many? | AMC 8 Number Theory` (63, over 60) + "Count Them All?"
5. `8 Digits of 1s and 2s: How Many Divide by 12? | AMC 8 Counting` (62, over 60) + "Bet You Can't!"
Picked 1 over 3: it fits in 60 and ends in the search words a parent types ("AMC 8 divisibility"); 3 drops the topic.
Query test: "AMC 8 divisibility by 12" (title), "digits 1 and 2 divisible by 12" (title + description line 1),
"AMC 8 counting digits" (description line 4).

## meta.json
Written at `videos/2026-12-14-ones-twos-by-twelve/meta.json` (no chapters: add them from `tts.py` before the Sound line).
