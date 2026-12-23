# Build brief: 2026-12-21-climb-or-fall-digits

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-781` (difficulty 5). Answer **204**
(choice D, index 3). Variant (four-digit numbers, strictly increasing or strictly decreasing) answer **336**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on, with `captions` overrides for the lines that need them. Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage
above y ≈ 860.

**Near-twins: keep the visuals different.** `2026-12-21-lionel-uphill-numbers` (same batch: rising 3-digit numbers
divisible by 8, an organized list by hundreds digit), `2026-11-18-clock-digits-increasing` (its Solution 2 squeezes one
digit from both sides, like our Solution 1), `2026-11-18-digits-never-decrease` (stars and bars),
`2026-11-18-multiples-9-increasing`, `2026-12-01-sofia-climbing-digits`, `2026-11-19-middle-digit-dip`. None of them
uses the **digit staircase** below; don't reuse their list columns, clock faces or dot-and-divider rows.

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern. Bar heights in the
staircase are proportional to the digit (that's the point: they show climbing/falling), not to any answer.

Bank prompt (verbatim on the question card): "How many three-digit numbers have digits that either strictly increase or
strictly decrease from left to right?"
Choices (in this order): A 84, B 120, C 168, D 204, E 240. Letters A–E are fine here (no letter variables).

Hook pattern: **surprise claim**, with the assigned name Franklin: "Franklin's list holds one, two, three and nine, eight, seven. Never nine, nine, nine!" (caption "Franklin's list holds 123 and 987. Never 999!")
(true and checkable: 999 has ties). It makes no size claim, rules out no choice, names no method and never mentions zero.

## Global rules
- **Zero is hidden until after try1.** No pre-pause scene (intro, question, asked, try1) shows or says a 0, a
  "leading digit" note, or any example containing 0. Pre-pause examples are only 123, 987, 999, 152.
- Outside the choice row, never show 204, a ✓ on the 204 chip, "84 + 120", or a green D before sol1-down L10. 84 first appears (as a count)
  in sol1-up L6, 120 in sol1-down L7.
- Never show the variant's answer 336, or 210 / 126, before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac`
  (never `\tfrac`). No chained equations: `10 × 9 × 8 = 720` and `720 ÷ 6 = 120` are two rows.
- No "C(10,3)" / binomial notation on screen; the kid sees products and "÷ 6".
- Answer reveals (sol1-down L10, variant-answer L5): chime at the END of the line; the answer is its own line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`. Climbing = primary `#0cc281`,
  falling = secondary `#7b61ff` everywhere (tiles, bars, chart columns, labels).

## Shared visual: the digit staircase
A three-digit number drawn as three digit tiles (110 px wide, 12 px gap) standing on a baseline, each tile sitting on
top of a bar whose height = 40 px × digit (a 0 is a flat 8 px stub). Digit text big (72 px) on the tile.
Climbing numbers are teal bars, rising left to right; falling numbers are purple bars, falling. A mixed or tied number
is grey. Reuse it (scale ~0.6) as a small header example in every solution scene.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: three staircases side by side on the stage: `123` (teal, climbing), `987` (purple, falling), `999` (grey,
flat). On "Never nine, nine, nine" a red ✗ stamps on the 999 staircase. A small header "Franklin's list" over the first two.
Numbers on screen: 1, 2, 3, 9, 8, 7, 9, 9, 9.

### question, 4 lines
Staircases shrink to a strip at top (y ≈ 160); the full prompt card AND the five choice chips A–E (84, 120, 168,
204, 240) appear together on L1 ("Hi, I'm Vantee."), so question + choice row are on screen by ~5–8 s.
- L2: highlight "strictly increase" (teal) in the prompt.
- L3: highlight "strictly decrease" (purple) and "from left to right".
- L4: each chip pulses (highlight only, no new chips) as its value is said. The chips arrived on L1, never later.

### asked, 2 lines
- L1: a "Strictly = no ties" pill; the 999 staircase from the intro reappears with its three equal bars joined by a red
  "tie" bracket. Then two small arrows: "each digit bigger" (teal, up) and "each digit smaller" (purple, down).
- L2: three staircases: `123` (teal ✓), `987` (purple ✓), `152` (grey, up then down, ✗ "mixed").
  Numbers: 1, 2, 3, 9, 8, 7, 1, 5, 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-up (chapter "Solution 1: build around the middle"), 6 lines
Layout: a 3-slot staircase frame in the center (`□ □ □`), the middle slot lit.
- L1: header "Climbing numbers" (teal). Empty frame, middle slot glows. No numbers.
- L2: middle slot = 4. A pool of digit chips appears LEFT of the frame: 1, 2, 3 (teal); a 0 chip appears, then gets a
  red ✗ with the tag "can't lead" on "Zero can't lead!" (this is after the pause, so the 0 is allowed now).
  Numbers: 4, 1, 2, 3, 0.
- L3: pool RIGHT of the frame: 5, 6, 7, 8, 9 (teal). Row `3 × 5 = 15`. Numbers: 5, 6, 7, 8, 9, 3, 15.
- L4: a column chart below: x-axis = middle digit 2, 3, 4, 5, 6, 7, 8 (only 2 and 8 labelled first, the rest appear
  as the slide passes), teal columns with value labels 7, 12, 15, 16, 15, 12, 7 rising one by one as said (a hill).
  The middle-digit tile in the frame steps 2 → 8 in sync (step, don't tween). Numbers: 2, 8, 7, 12, 15, 16.
- L5: two grey ghost columns at x = 1 and x = 9, height 0: tag at 1 "needs a 0 in front", tag at 9 "nothing bigger".
  Numbers: 1, 0, 9.
- L6: row `7 + 12 + 15 + 16 + 15 + 12 + 7 = 84`, and a teal badge "84 climbing". Numbers: 84 (the addends are already
  on the chart; keep them as the row's terms).

### sol1-down, 10 lines
Same frame, now purple; the teal chart shrinks to the top-left corner (keep "84 climbing" visible).
- L1: header "Falling numbers" (purple). Frame with arrows: left slot "bigger", right slot "smaller". No numbers.
- L2: the strong "twist" beat: a 0 chip drops into the RIGHT pool with a green ✓; staircase `9 6 0` appears (spoken "nine, six, zero") (purple, the
  0 is the flat stub). Numbers: 0, 9, 6.
- L3: middle = 4. Left pool 5, 6, 7, 8, 9; right pool 0, 1, 2, 3. Labels "5 choices", "4 choices".
  Numbers: 4, 5, 9, 0, 3 (pool chips 6, 7, 8, 1, 2 are the ranges' members; fine).
- L4: row `5 × 4 = 20`. Numbers: 5, 4, 20.
- L5: purple column chart, x = 1 to 8 (1 and 8 labelled first); staircase `9 1 0` (spoken "nine, one, zero") pops in over x = 1. Numbers: 1, 8, 9, 0.
- L6: columns rise one by one with labels 8, 14, 18, 20, 20, 18, 14, 8 (another hill, taller and one column wider
  than the teal one: place the two charts side by side so the extra column is visible). Numbers: 8, 14, 18, 20.
- L7: row `8 + 14 + 18 + 20 + 20 + 18 + 14 + 8 = 120`, purple badge "120 falling". Numbers: 120.
- L8: a Venn-style pair of circles "climb" / "fall" with NO overlap; tag "can't do both". No numbers.
- L9: the two badges slide together: `84 + 120 =` (no result yet). Numbers: 84, 120.
- L10: `= 204` completes the row; the D chip (204) turns green with a ✓ (strong motion beat). Chime at line end.
  Numbers: 204.

### sol2 (chapter "Solution 2: pick three digits"), 11 lines
A row of ten digit cards 0–9 across the top (y ≈ 150), each 90 px wide.
- L1: cards 2, 5, 8 lift out of the row. Numbers: 3, 2, 5, 8.
- L2: they land as staircase `258` (teal) and then as `852` (purple). Numbers: 2, 5, 8 (as 258 climbing, 852 falling).
- L3: a card "Any set of 3 digits → 1 climbing order + 1 falling order". Numbers: 3, 1.
- L4: row `10 × 9 × 8 = 720` while three cards are picked one by one from the row (first pick: 10 glow, second 9,
  third 8). Numbers: 0, 9, 10, 8, 720.
- L5: the 6 orders of {2,5,8} as small chips (258, 285, 528, 582, 825, 852), then row `720 ÷ 6 = 120` and pill
  "120 sets". Numbers: 6, 120.
- L6: purple tag "every set → 1 falling number"; a set's biggest card glows at the front. Numbers: 0 (as "never 0").
- L7: set {0, 4, 7} → teal staircase `0 4 7` with the 0 stub in front; then it collapses to `47` (two tiles) with a red ✗.
  Numbers: 0, 4, 7, 47.
- L8: the 0 card locked; pairs from 1–9: ONE row `\dfrac{9 × 8}{2} = 36` ("halved" = the over-2) with "36 sets with 0".
  No 72 on screen. Numbers: 0, 2, 1, 9, 8, 36.
- L9: rows `120 − 36 = 84` (teal "climb") and `+ 120` (purple "fall"). Numbers: 120, 36, 84.
- L10: `84 + 120 = 204` with the D chip ✓ pulsing again. Numbers: 204.
- L11: "When to use it" pill: "Digits must be in order → count the digit sets". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its choice letter and value; the voiced card full opacity, others dimmed.
- L1 (A, 84): the teal badge "84 climbing" alone, a ghost purple badge with "forgot". Numbers: 84.
- L2 (B, 120): the purple badge alone, ghost teal badge. Numbers: 120.
- L3 (C, 168): the 0 card struck from the falling side; rows `falling without 0 = 84` and `84 × 2 = 168` (trap row in
  red, strike the whole row: it's a wrong count, not a false equation). Numbers: 168, 0, 84.
- L4 (E, 240): staircase `047` sneaks into the teal side; rows `120 climbing + 120 falling` and `120 × 2 = 240`
  (strike the row); the 047 → 47 collapse again. Numbers: 240, 0, 120.
(verify.py checks: falling numbers with no 0 = 84; climbing digit strings 000–999 with a leading 0 allowed = 120.)

### variant (chapter "Your turn: four digits"), 1 line
Card: "How many four-digit numbers have digits that strictly increase or strictly decrease?" with a 4-slot empty
staircase frame. Numbers: 4. No choices, no hints, no 0.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Four digits: the answer"), 5 lines
- L1: 4 cards lift from the 0–9 row; a purple staircase with the 0 stub at the END. Numbers: 4, 0.
- L2: one row exactly as said: `\dfrac{10 × 9 × 8 × 7}{24} = 210` (no 5040: it isn't spoken), a tag "24 orders"
  and a purple badge "210 falling". Numbers: 10, 9, 8, 7, 24, 210.
- L3: 0 card struck for climbing; `\dfrac{9 × 8 × 7 × 6}{24} = 126`, teal badge "126 climbing". Numbers: 0, 9, 8, 7, 6,
  24, 126.
- L4: `210 + 126 =` (no result). Numbers: 210, 126.
- L5: `= 336`, green "336 numbers" badge, chime at line end. Numbers: 336.

### recap (chapter "Recap"), 3 lines
- L1: card row "3 different digits → 1 climbing order + 1 falling order" with a tiny teal and purple staircase.
  Numbers: 3, 1.
- L2: second row "0 can END a falling number, never LEAD a climbing one". Numbers: 0.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Does it climb, or fall? Keep exploring!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Only Up or Down?"** (shares no word with the title). Figure: two big digit
staircases, `123` teal climbing and `987` purple falling, with a small grey `999` struck in red between them.
No 0 anywhere, never 204, no choice row.

## Title + thumb options (picked: 1)
1. `123 Climbs, 987 Falls: How Many Like Them? | AMC 8 Counting` (59) + "Only Up or Down?"
2. `Increasing or Decreasing Digits: How Many? | AMC 8 Counting` (59) + "123 Yes, 999 No"
3. `Digits That Climb or Fall: How Many? | AMC 8 Counting` (53) + "Up or Down Only?"
4. `Strictly Up or Strictly Down: Count Them | AMC 8 Counting` (57) + "No Ties Allowed"
5. `Only Up or Only Down: How Many 3-Digit Numbers? | AMC 8 Counting` (64, too long)
Why 1 beat 2: numbers from the problem beat adjectives, and it echoes the hook; 2's search words ("increasing",
"decreasing digits", "three-digit") go in description line 1 instead (query test: "AMC 8 increasing digits",
"three digit numbers increasing or decreasing digits").

## TTS notes
- Example numbers are spoken digit by digit ("one, two, three", "nine, six, zero") so `tts --check` and the kid both hear
  the climb/fall; captions show them as 123 / 960 (overrides in `captions`). If the transcript returns "123", that is a
  digit-format mismatch, not a voice error; re-roll only if a digit is missing or wrong.
