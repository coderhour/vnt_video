# Build brief: 2026-12-21-climbing-locker-code

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-790` (difficulty 5). Answer **42**
(third choice, index 2, "Choice C"). Variant (three-digit numbers, strictly increasing digits, multiples of 3) answer **30**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different.** Same topic as `2026-11-18-multiples-9-increasing`, `2026-12-01-sofia-climbing-digits`
(rising digits, multiples of 9, solved by listing digit sums) and this batch's `2026-12-21-lionel-uphill-numbers` /
`2026-12-21-climb-or-fall-digits`. Do NOT reuse their look: no sum-ladder lists, no "10 minus digit" flip. This video's
identity = a **locker-code dial / padlock** (intro, thumb), **three coloured remainder buckets** (Solution 1) and a
**ring of the digits 1–9** that rotates one step (Solution 2).

**No figure from the bank** and nothing measured, so there is no to-scale concern.

Bank prompt (verbatim on the question card): "How many four-digit numbers have digits that strictly increase from left to
right and are multiples of \(3\)?" Choices (in this order): A 36, B 39, C 42, D 45, E 126.

Hook pattern: **mini-mystery** (Grant lost his locker code; one odd clue: it climbs and 3 divides it). No size claim, no
method named, no choice ruled out.

## Global rules
- Full question card AND the five-choice row on screen by ~8 s (question L2–L4; the card can appear on question L1).
  Card header chip: "AMC 8-style".
- Never show 42, a ✓ on the C chip, "27 + 3 + 3 + 9", "126 ÷ 3" or "a third" before sol1-count L6 ("Forty-two! Choice C.").
  The lead-in L5 shows "27 + 3 + 3 + 9 =" with the result box EMPTY; 42 fills in on L6 (chime at the START of L6, which is the
  answer line itself).
- 126 must not appear before sol1-sets L3 (it is choice E on the row, that's fine; just no "126 sets" label before L3).
- Never show the variant answer 30, or "27 + 3", before variant-answer L3; the "30" appears only on variant-answer L4.
  The variant / try2 cards show only the variant question (no choices).
- Shown == said: the numbers per line below are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if a fraction is needed, never `\tfrac`.
  No "mod", no "≡". Never chain equations (`3×3×3=27` is fine; never `27+3=30+...`).
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.

## Shared visuals
- **Digit tiles**: rounded squares ~110 px with a digit in them, coloured by remainder group everywhere in the video:
  remainder 0 (3, 6, 9) = teal `#0cc281`; remainder 1 (1, 4, 7) = violet `#7b61ff`; remainder 2 (2, 5, 8) = amber `#f5a524`.
  Before sol1-groups L2 all tiles are neutral grey (the colours ARE the method: don't pre-colour).
- **Buckets** (Solution 1): three wide boxes in a row (each ~480×220, y ≈ 180–400), labelled "remainder 0", "remainder 1",
  "remainder 2", each holding its three tiles.
- **Mix chips**: a compact row "0-group / 1-group / 2-group" counts, e.g. `2 · 1 · 1`, with the remainder sum beside it.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a padlock / locker door with a 4-slot code window `? ? ? ?`, the slots joined by small "<" signs (climbing),
and a sticky note: "climbs ↗" and "3 divides it". Name tag "Grant". Numbers on screen: 4 (four-digit), 3.

### question, 4 lines
L1: lock slides up/left small (scale 0.5); full prompt card appears, centered, with "AMC 8-style" chip.
L2–L3: highlight "strictly increase" and "multiples of 3" in the card as read.
L4: choice row 36 · 39 · 42 · 45 · 126 with letters A–E (all five by L4, ~8 s).

### asked, 2 lines
L1: example tiles 1 < 3 < 5 < 7 (neutral). A crossed-out "1 1 2 3" (repeat) and a crossed-out "0 1 2 3" (zero in front).
Numbers: those digits only.
L2: rule card: "multiple of 3 ⇔ digit sum is a multiple of 3" (write "exactly when" in words, not ⇔, if KaTeX looks odd).

### try1 (pause, hold 5): `<Countdown seconds={5}>`, question card stays.

### sol1-sets (chapter "Solution 1: sort by remainder"), 3 lines
L1: four loose tiles 7, 2, 9, 4.
L2: they slide into order 2 4 7 9 with "<" signs; caption chip "1 set → 1 number".
L3: "\binom{9}{4} = 126 sets" (or "9 choose 4 = 126" in words). 126 stays visible small top-right for Solution 2.

### sol1-groups, 4 lines
L1: nine grey tiles 1–9 in a row; a "÷ 3, what's left?" label.
L2: tiles 3, 6, 9 fly into the teal "remainder 0" bucket; 1, 4, 7 into the violet "remainder 1" bucket (colour on arrival).
L3: 2, 5, 8 into the amber "remainder 2" bucket; "3 in each" under the buckets.
L4: below the buckets, a slot strip `□ + □ + □ + □` of remainders with "= multiple of 3?" .

### sol1-mixes, 6 lines — a table that grows one row per case: "from 0-group" | other digits' remainders | total | ✓/✗
L1: row "3 | 1 or 2 | 1 or 2 | ✗" (0+0+0+1, 0+0+0+2 shown compactly).
L2: row "2 | 1 + 2 | 3 | ✓".
L3: row "2 | 1 + 1, 2 + 2 | 2, 4 | ✗".
L4: rows "1 | 1+1+1 | 3 | ✓", "1 | 2+2+2 | 6 | ✓", "1 | mixed | 4, 5 | ✗" (only 3 and 6 are spoken; 4, 5 shown in small grey is OK
since "mixing them fails" — if strict shown==said worries you, show just "mixed ✗").
L5: row "0 | 1+1+2+2 | 6 | ✓".
L6: row "0 | 1+1+1+2, 1+2+2+2 | 5, 7 | ✗".
Then ✗ rows fade, leaving 4 green rows.

### sol1-count, 6 lines — each green row gets a count
L1: "4 mixes work" label; row `2·1·1`: teal bucket highlights, "3 ways" (choose 2 of 3 teal).
L2: `3 × 3 × 3 = 27`.
L3: row `1·3·0`: "3"; row `1·0·3`: "3".
L4: row `0·2·2`: `3 × 3 = 9`.
L5: `27 + 3 + 3 + 9 =` with an empty box.
L6: box fills **42** (success green), C chip on the choice row gets ✓. Grant's lock window shows "42 codes" tag only on recap.

### sol2 (chapter "Solution 2: the bump trick"), 7 lines
L1: the nine tiles (still group-coloured) arranged on a ring like a clock face, 1 at top, clockwise; an arrow shows every
tile moving one step clockwise.
L2: animate 8 → 9 and 9 → 1 (the wrap highlighted). Show under each digit its remainder 0/1/2 rising by one: 0→1, 1→2, 2→0.
L3: text: "4 digits: remainder + 4" then "+4 is the same as +1" (two separate rows, not chained).
L4: example: set 1 3 5 8, "sum 17, remainder 2" → bump → 2 4 6 9, "sum 21, a multiple of 3 ✓". Numbers: 1,3,5,8,17,2,2,4,6,9,21,3.
L5: three bins "remainder 0", "remainder 1", "remainder 2" with arrows 0→1→2→0 (a cycle).
L6: "126 ÷ 3 = 42" (the 126 from sol1-sets flies in).
L7: chip "Use it when: # of digits is not a multiple of 3".

### traps (chapter "Common traps"), 5 lines — red trap cards, one per line
L1: A 36: "42 − 3 − 3 = 36" (dropped `1·3·0` and `1·0·3`).
L2: B 39: "42 − 3 = 39" (dropped the 3 sets like 2 5 8 + one of 3, 6, 9).
L3: D 45: tiles 1 4 7 + "any?" fourth tile.
L4: "1 + 4 + 7 = 12" then "1 + 4 + 7 + 2 = 14 ✗" (two rows). Below in small: "+3 bad sets → 45".
L5: E 126: "126 = every climbing number, no test".

### variant (chapter "Your turn"), 1 line, then try2 (pause, hold 5, `<Countdown seconds={5}>`)
Card: "How many three-digit numbers with strictly increasing digits are multiples of 3?" No choices.

### variant-answer, 5 lines
L1: the buckets again; three tiles pulled from one bucket each time: 3 6 9, 1 4 7, 2 5 8 (sums 18, 12, 15 may show small).
L2: one tile from each bucket: `3 × 3 × 3 = 27`.
L3: "27 + 3 =" with an empty box.
L4: box fills **30** (chime at the start of the line).
L5: ring rotates three steps → remainders cycle back: "+3 → no change" (no 28 on screen).

### recap (chapter "Recap"), 2 lines
L1: Grant's lock with "42 possible codes" tag; key-idea card: "Sort digits by remainder, then count the mixes that work."
L2: `<SignOff start={at(scene, 1, 0.1)} text="Try the bump trick on five climbing digits tonight, and tell me what you find!" />`

## Thumb (`Thumb` export, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Narrow It Down?"** (doesn't repeat the title's words). Figure: Grant's padlock with
the 4-slot window `? < ? < ? < ?` and a "÷ 3" sticky note, big. No answer, no choices, no captions.

## Title / thumb pairs (picked #1)
1. "Lost Code: 4 Rising Digits, a Multiple of 3 | AMC 8 Counting" / "Narrow It Down?"  ← picked: story + search words, 59 chars
2. "4 Climbing Digits That 3 Divides: How Many? | AMC 8 Counting" / "Crack the Lock?"
3. "Grant's Locker Code: Rising, Divisible by 3 | AMC 8 Counting" / "Which Codes Fit?"
4. "Increasing Digits and a Multiple of 3 | AMC 8 Counting" / "Count Every Code"
5. "Digits Climb, 3 Divides It: How Many? | AMC 8 Counting" / "Lost the Code?"
#1 beat #2: the lost-code mystery matches the intro and "Rising Digits … Multiple of 3" holds the search words in the first 45 chars.

## TTS notes
- "two four seven nine", "one three five eight" etc. are sets read as digits; keep every digit (if one drops, add "the set").
- "three-ones and three-twos mixes" (traps L1): if TTS stumbles, reword to "the mixes with three ones or three twos" and list it.
