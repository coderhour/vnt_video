# Build brief: 2026-12-21-lionel-uphill-numbers

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-091` (difficulty 5). Answer **8** (third
choice, C, index 2). Variant (rising digits, divisible by 4) answer **16**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for lines whose auto captions came out mixed
("3, 2, 1, one, one"); if you reword such a line, update its key in `captions` too. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different.** `2026-11-18-multiples-9-increasing` and `2026-12-01-sofia-climbing-digits` are
rising-digit numbers divisible by 9 (digit sums, counting digit SETS). This one is divisibility by 8: a list of multiples
and an endings + parity trick. Don't reuse their visuals (no digit-set columns, no "flip / mirror" animation, no
"climbing" staircase wording). Our motif: an **uphill road of three digit tiles** (tiles stepping up left to right) and
an **odometer-style counter** that counts up by 8.

**No figure** (bank has no SVG). Visuals = digit tiles, number chips with ✓/✗, endings table, equation rows. Nothing
is a length or area, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many three-digit numbers have digits that increase from left to right
(like \(158\)) and are divisible by \(8\)?"
Choices (in this order, letters A–E shown): 6, 7, 8, 9, 10.

Hook pattern: **number prompt** ("How big is his haul? Pick a number!"): asks for a number, no "guess", no size claim, no method,
no choice ruled out.

## Global rules
- Full question card AND the choice row on screen by ~8 s (from question L1, "Hi, I'm Vantee.", at the latest).
- Never show 8 as a COUNT (a "8 numbers" badge, a ✓ on the 8 chip, a running total reaching 8) before sol1-rest L9.
  The divisor 8 ("÷ 8") is fine everywhere. Running tally in sol1: 3 (sol1-ones L5), then 3+2, then … but the sum
  row `3 + 2 + 1 + 1 + 1` appears on sol1-rest L8 WITHOUT its total; `= 8` appears on L9 only.
- Never show 16, "1+1+2+3+4+5", or the variant counts before variant-answer. variant / try2 cards show only the variant
  question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no multiples of 8 listed, no endings, no "4", no 128.
- 158 is the prompt's example of rising digits; it is NOT a multiple of 8. Never put a ÷8 ✓ next to it.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. Exception (allowed): in
  sol1-rest L2 the candidate multiples between 234 and 289 may appear as faded grey chips (240, 264, 272, 280, 288)
  with a ✗, never highlighted; only 248 and 256 are bright.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Never `\tfrac`.
- No "mod", no "≡". Never chain equations (`100 = 96 + 4` is one row; "4 past a multiple of 8" is a text tag).
- Rising check marks: a small green ↗ for "rises", red ✗ for "goes down" / "repeats" (with the offending pair of digits
  tinted red: e.g. in 152 the 5→2 step; in 144 both 4s).
- Answer reveals (sol1-rest L9, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Shared visual: the uphill road
Three digit tiles (~150 px square), each tile 40 px higher than the one on its left (a little staircase), with a thin
road line under them rising left to right. Used in intro (with "?" tiles) and reused small (scale 0.5) top-left in
sol1 / sol2 as a reminder.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the uphill road with three "?" tiles, and a "÷ 8" badge beside it. A small name tag "Lionel" with a magnifier
icon walks up the road. On "Pick a number!" a pill "Your number: ___" with a pencil appears.
Numbers on screen: 8 (divisor only).

### question, 3 lines
Road slides to top-left (scale 0.5). On L1 the full prompt card appears (so it's on screen by ~5 s) and the five choice
chips A–E sit under it.
- L2: highlight "three-digit", "increase from left to right" and the example "158" (shown on the road tiles 1, 5, 8).
- L3: highlight "divisible by 8"; each choice chip pulses as it's said: 6, 7, 8, 9, 10.

### asked, 2 lines
Right panel "What we know".
- L1: row "each digit bigger than the one before → no repeats". Numbers: none new.
- L2: row "no 0: it could only go first". Show the road with a 0 dropping into the first tile, a red ✗, removed.
  Numbers: 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible.

### sol1-ones (chapter "Solution 1: list by hundreds digit"), 5 lines
Left: a column header "Hundreds digit 1". An odometer counter (big digits) that steps +8 on each spoken multiple.
Right: chips stacking in a list with ↗ / ✗.
- L1: title card "Organized list: one hundreds digit at a time". Numbers: none.
- L2: row `smallest rising: 123`; odometer shows 128; a "+8" arrow. Numbers: 1, 123, 8, 128.
- L3: chips 128 ↗, 136 ↗, 144 ✗ (both 4s red, tag "repeat"). Numbers: 128, 136, 144, 4.
- L4: chips 152 ✗, 160 ✗ (last step red, tag "goes down"), 168 ↗. Numbers: 152, 160, 168.
- L5: chips 176 ✗, 184 ✗, 192 ✗; then a green tally `1xx: 3`. Numbers: 176, 184, 192, 3.

### sol1-rest, 9 lines
Collapse the 1xx list to a row "1xx: 128, 136, 168 → 3" at top. Each hundreds digit gets a row below it:
`range` | winners | count.
- L1: row "2xx" with range `234 – 289`. Numbers: 2, 234, 289.
- L2: winners 248, 256 (bright, ↗); faded grey ✗ chips 240, 264, 272, 280, 288 (allowed exception); count `2`.
  Numbers spoken: 8, 248, 256, 2.
- L3: row "3xx", range `345 – 389`, winner 368, count 1. Numbers: 3, 345, 389, 368.
- L4: row "4xx", range `456 – 489`, winner 456 (the range start itself, a little bounce), count 1. Numbers: 4, 456, 489.
- L5: row "5xx", range `567 – 589`, winner 568, count 1. Numbers: 5, 567, 589, 568.
- L6: row "6xx / 7xx": chips 678, 679, 689, 789. Numbers: 6, 7, 678, 679, 689, 789.
- L7: all four get ✗ "÷ 8 ✗"; count 0. Numbers: 4, 8 (divisor), 0 on the count only if you show it; prefer an empty
  count cell with a dash.
- L8: the counts column glows; row `3 + 2 + 1 + 1 + 1` (no total yet). Numbers: 3, 2, 1, 1, 1.
- L9: `= 8` completes the row; the C chip (8) turns green ✓, strong motion beat, chime at line end. Numbers: 8.

### sol2 (chapter "Solution 2: endings first"), 12 lines
A two-part number picture: a hundreds tile (purple `#7b61ff`) + a two-digit ending block (teal `#0cc281`).
- L1: row "multiple of 8 → multiple of 4". Numbers: 8, 4.
- L2: row "multiple of 4 ⇔ last two digits make one" (the teal block glows). Numbers: 4, 2.
- L3: an endings table builds: 24, 28, 36, 48, 56, 68 (chips, one per spoken number). Numbers: 4, 24, 28, 36, 48, 56, 68.
- L4: two grey chips 12, 16 slide in and get ✗ with a tag "front digit would be < 1". Numbers: 12, 16, 1.
- L5: row `200 = 25 × 8`; tag "even hundreds digit: adds a multiple of 8". Numbers: 200, 25, 8.
- L6: row `100 = 96 + 4`; tag "odd hundreds digit: adds 4 more than a multiple of 8". Numbers: 100, 96, 4, 8.
- L7: in the table, 24, 48, 56 get a label "multiple of 8 → needs EVEN". Numbers: 24, 48, 56, 8.
- L8: 28, 36, 68 get "4 past a multiple of 8 → needs ODD" (no `24 + 4`-style rows: those numbers aren't spoken).
  Numbers: 28, 36, 68, 4, 8.
- L9: hundreds-digit options appear in a second column: 24 → "none", 48 → `2`, 56 → `2, 4`. Show only the spoken
  digits, not the built numbers (248, 256, 456). Numbers: 24, 48, 2, 56, 4.
- L10: 28 → `1`, 36 → `1`, 68 → `1, 3, 5`. Numbers: 28, 1, 36, 68, 3, 5.
- L11: a count column 1, 2, 1, 1, 3 lights in order, then a green `8` badge "again!". Numbers: 1, 2, 1, 1, 3, 8.
- L12: "When to use it" pill: "Counting up by 8 takes too long? Sort by the endings." Numbers: 8.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
All four are hypothetical stories (the bank has no choice notes): keep the "what you'd get if" framing on the cards
("If you…"), never "You forgot…".
- L1 (A, 6): the counts column from sol1 with rows 4xx, 5xx cut off by a red line; row `3 + 2 + 1 = 6`.
  Numbers: 6, 3, 2, 1.
- L2 (B, 7): the 1xx chip list with 168 struck out (dimmed), 152 and 160 shown red "goes down" just before it.
  No equation row (none is spoken): just "7" on the card header. Numbers: 7, 168.
- L3 (D, 9): chip 144 with both 4s red, tag "repeat ≠ increase". Numbers: 9, 144, 4.
- L4 (E, 10): chips 184 and 296 with a little up-then-down arrow over each (1→8 up, 8→4 down; 2→9 up, 9→6 down).
  Numbers: 10, 184, 296.

### variant (chapter "Your turn: a variant"), 1 line
Variant card: "How many three-digit numbers with increasing digits are divisible by 4?" with the uphill road and a
"÷ 4" badge. Numbers: 4. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "The variant: the answer"), 5 lines
- L1: row `100 = 25 × 4`; tag "any hundreds digit is fine". Numbers: 4, 100, 25.
- L2: bring back the endings table 24, 28, 36, 48, 56, 68 with a small "6 endings" label. Numbers: 6.
- L3: per ending, the allowed hundreds digits as a count chip: 24 → 1, 28 → 1, 36 → 2, 48 → 3, 56 → 4, 68 → 5 (you may show
  the digits themselves small: 1 | 1 | 1,2 | 1,2,3 | 1–4 | 1–5). Numbers: 24, 1, 28, 36, 2, 48, 3, 56, 4, 68, 5.
- L4: row `1 + 1 + 2 + 3 + 4 + 5` (no total). Numbers: those.
- L5: `= 16` and a green "16 numbers" badge, chime at line end. Numbers: 16.

### recap (chapter "Recap"), 3 lines
- L1: card "A multiple of 8 ends in a multiple of 4. Then odd or even hundreds settles it." (two rows; hundreds tile purple,
  ending teal). Numbers: 8, 4.
- L2: the uphill road with Lionel's tag and an "8 uphill numbers" badge; "Your number?" pill from the intro returns.
  Numbers: 8.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Stay curious!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Many Go Uphill?"**. Figure: the uphill road, big, tiles "? ? ?" stepping up,
and a big "÷ 8" badge. Never the count, no choice row, no 128 etc.

## Title options (title + thumb hook)
1. `Rising Digits, Divisible by 8? | AMC 8 Number Theory` (52) + "How Many Go Uphill?"  ← picked
2. `Like 158, but Divisible by 8? | AMC 8 Number Theory` (51) + "Uphill Numbers?"
3. `Digits That Rise AND Divide by 8 | AMC 8 Number Theory` (54) + "Count Them All?"
4. `Lionel's Uphill Numbers and 8 | AMC 8 Number Theory` (51) + "Rising and ÷ 8?"
5. `Uphill Digits Divisible by 8: How Many? | AMC 8 Number Theory` (61, too long)
Picked 1 over 2: it carries the search words "rising digits" and "divisible by 8" in the hook itself; option 2's "158"
is not a multiple of 8, which could read as a wrong claim.

## meta.json: written at videos/2026-12-21-lionel-uphill-numbers/meta.json (builder adds chapters to the description).
