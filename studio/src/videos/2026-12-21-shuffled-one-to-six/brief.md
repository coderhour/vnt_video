# Build brief: 2026-12-21-shuffled-one-to-six

AMC 8-style explainer (app-first), question `amc_practice_amc8_mixed_template:c1-292` (difficulty 5).
Answer **192** (choice D, index 3). Variant (digits 1, 2, 3, 4, 6, 8 once each, divisible by 12) answer **240**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus 3 caption overrides in `captions`. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-14-ones-twos-by-twelve`** (also 12 = 4 × 3, ending + digit sum) and `2026-11-18-digits-112233-by-88`
(shuffle digits, divisible by a product). Keep visuals different: that video uses a flat 8-tile strip with a padlocked
ending and a remainder table. Here: **fanned playing-card digit cards**, a **chip board of multiples of 4** with
cross-outs, **card slots with a 4·3·2·1 fill**, and in Solution 2 a **tens × units grid** plus a **ten-bar split 8 + 2**.
No padlock icon, no remainder table, no flickering 1/2 tiles.

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern (no lengths/areas).

Bank prompt (verbatim on the question card): "Using each of the digits \(1\) to \(6\) exactly once, how many six-digit
numbers can be made that are divisible by \(12\)?"
Choices (in this order): A 96, B 120, C 144, D 192, E 360. Show them as lettered chips "A 96" … "E 360".

Hook pattern: **number prompt** ("Pick a number before we start: how many of Patrice's card shuffles divide by twelve?"). No
size claim, names no method, rules out no choice. Patrice is only the hook's card owner; she isn't named again.

## Packaging timing (hard)
- Intro is ONE line (≈ 5 s). The six cards are on screen from frame 0.
- The full question card AND the 5-choice row must be on screen by ~8 s (question L2–L4; choice chips slide in on L4 at the
  latest, but the prompt text itself is up from question L1).

## TTS notes
- "one to six", "one, two, three, four, five, six": if a digit drops, give it a noun ("the digit six").
- Captions with "one" as a digit are overridden in `captions` (don't remove those overrides).
- "Choice E, …": keep the word "Choice" (a bare letter gets swallowed).
- "AND" / "TWO" capitalised for emphasis only.

## Global rules
- Never show 192, a ✓ on the D chip, "8 endings", "× 24" or "8 × 24" before sol1-count L4/L5. "8 endings" first appears
  in sol1-four L5; "24 fronts" in sol1-count L2. 192 appears on sol1-count L5 only (big reveal, chime at line END).
- Never show 240 or the variant's endings before variant-answer. The variant and try2 cards show only the variant question
  (six digit cards 1 2 3 4 6 8 + "÷ 12 ?"), no choices, no hints. 240 appears on variant-answer L5 only (chime at END).
- Pre-pause scenes (intro, question, asked, try1) must not show 4 × 3, "last two digits", 21, any ending or any count.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No `\tfrac`.
- No "mod", no "≡", no "!" (factorial), no chained equations (write `4 × 3 × 2 × 1 = 24` as one row; never
  `8 × 24 = 192 + …`). Use "×", "+", "=", and words.
- Cross-outs: strike ONLY list items that fail (multiples of 4 that use a missing digit or repeat). Never strike a true
  equation; on trap cards, strike the trap's conclusion chip ("= 12?"), not its arithmetic row.
- Trap cards use error red `#ef4343`; correct counts/endings use success `#21c45d`. Units digit 2/6 group = primary teal
  `#0cc281`, units digit 4 group = secondary purple `#7b61ff` (same colours in sol1-four, sol2, traps C, variant-answer).

## Shared visual: the digit cards
Six playing-card style cards (≈ 130 × 180 px, white, rounded 16 px, soft shadow, digit 96 px Nunito bold, dark `#333`)
showing 1 2 3 4 5 6. In the intro they're **fanned** (slight rotation −15°…+15°, overlapping). In solution scenes they sit
flat in a row of six slots at the top (scale ~0.6, y ≈ 130): the last two slots have a dashed outline and the label
"ending"; the first four slots are labelled "front". Variant cards: 1 2 3 4 6 8.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the six fanned cards big, center. During the line the fan gently shuffles (deterministic: 2–3 card swaps at
fixed frames; no six-digit number is read out or labelled). A "÷ 12 ?"
badge pops beside the fan on "divide by twelve". A small pencil/notepad icon + empty box "your number: ___" on
"Pick a number". Numbers on screen: 1–6 (cards), 12.

### question, 4 lines
L1 ("Hi, I'm Vantee."): cards slide up to the top row (scale 0.6) and the full prompt card appears under them (so the
prompt is up by ~6 s).
- L2: highlight "each of the digits 1 to 6 exactly once". Numbers: 1, 6.
- L3: highlight "divisible by 12". Numbers: 12.
- L4: the five lettered choice chips slide in, one per value as it's said: 96, 120, 144, 192, 360.

### asked, 1 line
Right panel "What we know": row "a reshuffle of 1 2 3 4 5 6" (the top cards do one quick shuffle and back), then row
"count the ones 12 divides evenly (nothing left over)". Numbers: 1–6, 12.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-split (chapter "Solution 1: list the endings"), 2 lines
- L1: big row `12 = 4 × 3`; under it a small note "4 and 3 share no factor but 1". Numbers: 12, 4, 3, 1.
- L2: two test badges appear side by side: "÷ 4 ?" and "÷ 3 ?", joined by a big "AND"; arrow from `12` to both.
  Numbers: 12, 4, 3. Keep the two badges on screen (small, top right) for the rest of Solution 1.

### sol1-three, 3 lines
- L1: the "÷ 3" badge lights; row "÷ 3: add the digits". Numbers: 3.
- L2: the six top cards each drop a copy of their digit into the row `1 + 2 + 3 + 4 + 5 + 6 = 21`. Numbers: 1–6, 21.
- L3: row `21 = 3 × 7`; the top cards shuffle (two quick swaps) while a small "sum still 21" tag stays put; then the
  "÷ 3" badge gets a green ✓ and a "free!" tag. Numbers: 21, 3, 7.

### sol1-four, 5 lines
- L1: the "÷ 4" badge lights; the two "ending" slots glow; row "÷ 4: look at the last 2 digits". Numbers: 4, 2.
- L2: a place-value strip under the cards: "…hundreds | tens ones"; row `100 = 4 × 25`; the "hundreds and up" part is
  bracketed with a "÷ 4 ✓" tag. Numbers: 100, 4, 25.
- L3: the **chip board**: 14 chips in two rows of 7 (center stage, chips ≈ 150 × 90, digits 56 px):
  row 1 `12 16 20 24 28 32 36`, row 2 `40 44 48 52 56 60 64`. They pop in left to right. Numbers: 12, 64 (+ the board).
  (The board is on screen as a whole; only 12 and 64 are spoken. That's fine: it's the list the line names.)
- L4: strike in red, one by one: 20, 28, 40, 48, 60 (each with its offending digit circled: 0, 8, 0, 8, 0), then 44
  (tag "repeat"). Numbers: 0, 7, 8, 9, 44 (7 and 9 don't occur in the board; show the "no 0 7 8 9" tag).
- L5: the 8 survivors turn green and slide together into a single row of "ending" mini-cards (two digits each):
  `12 16 24 32 36 52 56 64`, with a counter "8 endings". Colour: units 2/6 endings teal, 24 and 64 purple (foreshadows
  Solution 2, not mentioned yet). Numbers: 8 + the eight endings.

### sol1-count, 5 lines
- L1: the ending "12" drops into the two ending slots; the other four cards (3, 4, 5, 6) hover above the four front slots.
  Numbers: 12, 4.
- L2: fill the front slots one at a time, each slot showing its number of choices beneath it: `4`, `3`, `2`, `1`, then the
  row `4 × 3 × 2 × 1 = 24` and tag "24 fronts". Numbers: 4, 3, 2, 1, 24.
- L3: the 8 ending mini-cards fan out, each gets a small "× 24" chip; a note "each number has ONE ending". Numbers: 24.
- L4: row `8 × 24` (no result yet). Numbers: 8, 24.
- L5: `8 × 24 = 192`, big; the D chip (192) turns green with a ✓ (strong motion beat). Chime at line end. Numbers: 192.

### sol2 (chapter "Solution 2: the tens-digit trick"), 8 lines
- L1: a ten-bar of 10 blocks: 8 blocks grouped as two boxed groups of 4 (shaded), 2 blocks left over (highlighted).
  Rows `10 = 8 + 2` and tag "each ten: 2 left over". Numbers: 10, 8, 2, 4.
- L2: three ten-bars stacked; their leftover blocks (2 + 2 + 2) gather into a pile of 6, which splits into a boxed group
  of 4 and 2 left: rows `3 tens → 6 left over`, `6 = 4 + 2`. Then the rule card "odd tens digit → 2 left over".
  Numbers: 3, 6, 4, 2.
- L3: rule card continues "→ last digit 2 or 6" with mini rows `2 + 2 = 4`, `2 + 6 = 8` (both green, multiples of 4).
  Numbers: 2, 4, 6. (The rows show "a multiple of four"; 8 appears as the result of 2 + 6: acceptable working.)
- L4: the **grid**: rows = tens digit 1 2 3 4 5 6 (left labels), columns = units digit 2 4 6 (top labels; only even
  units, since a multiple of 4 is even). Cells (1,2) (1,6) (3,2) (3,6) (5,2) (5,6) turn teal with 12 16 32 36 52 56;
  row `3 × 2 = 6`. Numbers: 1, 3, 5, 2, 6.
- L5: rule card "even tens digit → 0 left over → last digit 4 (from our digits)". Numbers: 4.
- L6: cells (2,4) and (6,4) turn purple: 24, 64; cell (4,4) = 44 gets a red strike + tag "repeat". Tag "2 endings".
  Numbers: 2, 6, 4, 44.
- L7: rows `6 + 2 = 8 endings` and `8 × 24 = 192` (both true, green); a "same answer!" pill. Numbers: 6, 2, 8, 24, 192.
- L8: "When to use it" pill: "digits up to 9 → the list gets long". Numbers: 9.
(All other grid cells stay empty/grey: never fill a non-multiple of 4 in green.)

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its chip ("B 120" …). The voiced card is full opacity, others dimmed. Order
B, E, C, A (as narrated).
- L1–L3 (B 120): L1 the 4 card snaps into the last slot, tag "last digit 4?". L2 row `5 × 4 × 3 × 2 × 1 = 120` (front 5
  slots). L3 a counterexample chip `14` with "ends in 4" and a red "÷ 4? no" (`14 = 4 × 3 + 2`); then the two ending slots
  glow with "last TWO digits". Numbers L1: 120, 4. L2: 4, 5, 120. L3: 14, 4.
- L4–L5 (E 360): L4 tag "only even?". L5 three even cards 2, 4, 6 in the last slot, row `3 × 120 = 360`, then a row
  `2 × 3 = 6`, and a red "6 ≠ 12" chip. Numbers L4: 360. L5: 3, 120, 6, 12.
- L6 (C 144): the 8 ending mini-cards with 24 and 64 (purple) knocked out red-dashed ("missed"), row `6 × 24 = 144`.
  Numbers: 144, 24, 64, 6.
- L7 (A 96): row `4 × 24 = 96`; next to it the full 8-ending row in green with "8 endings". Numbers: 96, 4, 24, 8.

### variant (chapter "Your turn: a new set of digits"), 2 lines
Six cards `1 2 3 4 6 8` fanned big, center. L1: card "Use each of 1, 2, 3, 4, 6, 8 exactly once"; L2: "÷ 12 ?" badge +
"How many six-digit numbers?". Numbers: 1, 2, 3, 4, 6, 8, 12. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New digits: the answer"), 5 lines
- L1: row `1 + 2 + 3 + 4 + 6 + 8 = 24`, `24 = 3 × 8`, "÷ 3 ✓ free". Numbers: 24, 3. (The addends may show: they are the
  cards.)
- L2: a new grid (rows = tens 1 2 3 4 6 8, columns = units 2 4 6 8): teal cells 12, 16, 32, 36; tag "4 endings".
  Numbers: 1, 3, 2, 6, 4.
- L3: purple cells 24, 28, 48, 64, 68, 84; and 44, 88 drawn then struck red ("repeat"). Row `4 × 2 = 8` then
  "− 44, 88". Numbers: 2, 4, 6, 8, 44, 88.
- L4: rows `6 + 4 = 10 endings` and `10 × 24` (no result). Numbers: 6, 4, 10, 24.
- L5: `10 × 24 = 240` big + green badge "240 numbers" (chime at line end). Numbers: 240.

### recap (chapter "Recap"), 3 lines
- L1: card `12 = 4 × 3` + "share no factor but 1". Numbers: 12, 4, 3, 1.
- L2: card "endings that pass ÷ 4 → × the ways to fill the front" (row of ending mini-cards → slot icon). Numbers: 4.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until the next deal!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Out of 720?"**. Figure: the six fanned playing cards 1–6 big, with a "÷ 12"
badge. Never 192, no endings list, no choice row, no "4 × 3".

## Title / thumb-hook pairs (picked #1)
1. `Digits 1 to 6, Once Each: Divisible by 12? | AMC 8 Counting` (59) + "Out of 720?"  ← picked
2. `Six Digit Cards, Divisible by 12: How Many? | AMC 8 Counting` (60) + "Shuffle Them All?"
3. `720 Shuffles of 123456: Divisible by 12? | AMC 8 Counting` (57) + "How Many Pass?"
4. `Shuffle 1 to 6 for a Multiple of 12 | AMC 8 Counting` (52) + "Count Them Fast?"
5. `123456 Rearranged: How Many Multiples of 12? | AMC 8 Counting` (61, too long) + "Which Ones Work?"
#1 beat #2: it carries the problem's exact words a parent searches ("digits 1 to 6", "divisible by 12") and its shape
differs from the near-twin titles ("1s and 2s Only: How Many Divide by 12?", "Shuffle 112233: …"); #3's "720" would
collide with the thumb. Thumb shares no word with the title.
Query test: "AMC 8 divisible by 12 digits 1 to 6", "how many numbers divisible by 12 using digits once",
"AMC 8 counting divisibility": key words in title / description lines 1–3.

## meta.json
Written at `videos/2026-12-21-shuffled-one-to-six/meta.json` (builder adds the chapter lines before "Sound effects").
