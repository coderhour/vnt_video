# Build brief: 2026-12-01-lowest-two-highest-seven

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-098` (difficulty 5). Answer **302** (third
choice, C, index 2). Variant (3-digit codes, smallest digit exactly 1, largest exactly 5) answer **24**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are a 4-tile code strip, a digit "number line" 0–9 with a highlighted 2–7 band,
case cards and equation rows. Nothing is a length, so there is no off-scale concern.

**Near-twin:** the same problem is Example 3 of the Core Formula video `2026-11-12-inclusion-exclusion` (solved there as
1296 − (625 + 625 − 256)). This video deliberately uses different routes: Solution 1 = casework on the middle digits,
Solution 2 = peel one end at a time (671 − 369). Don't add a Venn diagram or the "bad codes" OR wording.

Bank prompt (verbatim on the question card): "A code has \(4\) digits from \(0\) to \(9\), like \(0527\). How many codes have
smallest digit exactly \(2\) and largest digit exactly \(7\)?"
Choices (in this order, lettered A–E): 46, 256, 302, 671, 1040.

Hook pattern: **guess-first / which is bigger** (codes vs. the 365 days of a year). It is only a question; 365 is not a
choice and the hook names no method. Payoff in sol1-total L3.

## Global rules
- The full question card AND the choice row must be on screen by ~8 s (both enter on question L1, "Hi, I'm Vantee.").
- Never show 302, a ✓ on the 302 chip, "192 + 96 + 14", or the case totals' sum before sol1-total L2. 192 first appears in
  sol1-two L4; 96 in sol1-one L4; 14 in sol1-zero L2.
- Pre-pause scenes (intro, question, asked, try1) show no 1296, 625, 256 (except as the choice chip), no case split, no
  "middle digits" label.
- Never show the variant's answer 24, or 18 / 6 before variant-answer. The variant and try2 cards show only the variant
  question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Powers as `6^4` (KaTeX), not
  spelled. No chained false equations: write `4 × 3 = 12` and `12 × 16 = 192` as separate rows.
- Answer reveals (sol1-total L2, variant-answer L5): chime at the END of the line; the reveal line has the number alone,
  big (green `#21c45d`).
- Trap cards use error red `#ef4343`.
- Digit colours everywhere: 2 = teal `#0cc281`, 7 = purple `#7b61ff`, middle digits 3–6 = amber `#f5a524`, banned digits
  0, 1, 8, 9 = grey, struck.

## Shared visual: the code strip
Four big tiles in a row (~150 px each, 20 px gap), centre stage. Default content `0 5 2 7` (the example code). Reuse it
(scale ~0.6, top of stage, y ≈ 130) in every solution scene, filled with whatever example the line uses or with `?`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the code strip with four `?` tiles shimmering, and under it the 0–9 digit row with 2 (teal) and 7 (purple) ringed,
tags "smallest" under 2 and "largest" under 7. A name tag "Leah" on the strip. On "Guess:" a pill "More codes than 365
days?" with a small calendar icon (just "365", no other numbers). Numbers: 2, 7, 365 (365 shown on "a year has days").

### question, 4 lines
L1: strip slides up (scale 0.7, y ≈ 170), the full prompt card appears under it AND the five choice chips (A 46, B 256,
C 302, D 671, E 1040) at the bottom, both by L1.
- L2: highlight "4 digits from 0 to 9" and "0527"; the strip shows 0 5 2 7. Numbers: 4, 0, 9, 0527.
- L3: highlight "smallest digit exactly 2" and "largest digit exactly 7". Numbers: 2, 7.
- L4: each chip pulses as it is said. Numbers: 46, 256, 302, 671, 1040.

### asked, 2 lines
The 0–9 digit row, big (each digit a 90 px tile).
- L1: a band (bracket) from 2 to 7 lights up; 2 and 7 get "must appear!" stars. Numbers: 2, 7.
- L2: 0, 1, 8, 9 grey out and get struck (banned); 3, 4, 5, 6 turn amber with tag "free to use". Numbers: 0, 1, 8, 9, 3, 4, 5, 6.

### try1 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, prompt card + choice chips still visible.

### sol1-setup (chapter "Solution 1: sort by the middle digits"), 1 line
The amber tiles 3 4 5 6 slide together under a label "middle digits". Three empty case cards appear in a row
(headed "2 middle", "1 middle", "0 middle"). Numbers: 3, 4, 5, 6.

### sol1-two, 4 lines (case card "2 middle" active)
- L1: strip shows tiles `2 7 M M` style: one teal 2, one purple 7, two amber M tiles. Numbers: 2 (middle count), the
  digits 2 and 7.
- L2: animate the 2 hopping across the 4 spots (count 1-4), then the 7 across the 3 remaining spots. Row `4 × 3 = 12`.
  Numbers: 4, 3, 12.
- L3: each amber spot cycles 3/4/5/6; row `4 × 4 = 16`. Numbers: 4, 16.
- L4: row `12 × 16 = 192`; case card 1 shows "192". Numbers: 12, 16, 192.

### sol1-one, 4 lines (case card "1 middle" active)
- L1: one amber tile hops over 4 spots, cycles 4 values; row `4 × 4 = 16`. Numbers: 4, 16.
- L2: the other 3 tiles flip between 2 and 7; row `2 × 2 × 2 = 8`. Numbers: 3, 2, 8.
- L3: two small strips `2 2 2` and `7 7 7` (red, struck, tags "no 7" / "no 2"); row `8 − 2 = 6`. Numbers: 2, 7, 8, 6.
- L4: row `16 × 6 = 96`; case card 2 shows "96". Numbers: 16, 6, 96.

### sol1-zero, 2 lines (case card "0 middle" active)
- L1: all four tiles flip between 2 and 7; row `2^4 = 16`. Numbers: 2, 7, 4 (power), 16.
- L2: strips `2 2 2 2` and `7 7 7 7` struck red; row `16 − 2 = 14`; case card 3 shows "14". Numbers: 16, 2, 14.

### sol1-total, 3 lines
- L1: the three case cards line up; row `192 + 96 + 14 =` with an empty box. Numbers: 192, 96, 14.
- L2: box fills `302`, big green; the C chip turns green with ✓. Chime at line end. Numbers: 302.
- L3: the intro's calendar pill returns: `302 < 365` with "fewer!" tag. Numbers: 365 (302 already shown).

### sol2 (chapter "Solution 2: peel off one end at a time"), 7 lines
Left: the 2–7 band of digit tiles; right: a stack of rows built downward.
- L1: two step pills "1) need a 2" and "2) need a 7". Numbers: 2, 7.
- L2: band 2–7 lit; row `6^4 = 1296` ("digits 2 to 7"). Numbers: 2, 7, 6, 4, 1296.
- L3: the 2 tile dims → band 3–7; row `5^4 = 625` labelled "no 2", then `1296 − 625` (no result yet). Numbers: 3, 7, 5, 4, 625.
- L4: row `1296 − 625 = 671`, label "has a 2"; a small "but no 7?" tag. Numbers: 671, 7.
- L5: band 2–6 lit (7 dims); row `5^4 − 4^4 = 369`, label "has a 2, no 7". Numbers: 2, 6, 5, 4, 369 (don't show
  625 or 256 here: they aren't said on this line).
- L6: row `671 − 369 = 302` (green). Numbers: 671, 369, 302.
- L7: "When to use it" pill: "many cases, but 'only these digits' counts are quick". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by the choice letter + value; the voiced card full opacity, others dimmed.
- L1–L2 (A, 46): row `1296 − 625 − 625 = 46`. L2: band 3–6 highlighted with label "no 2 AND no 7: 256, removed twice";
  row `46 + 256 = 302` (green). Strike the 46 row only after `46 + 256 = 302` appears. Numbers L1: 46, 625, 1296. L2: 256, 2, 7, 302.
- L3–L4 (B, 256): row `4^4 = 256` with tiles 3 4 5 6; L4: tags "no 2" "no 7" and a red ✗ over the card. Numbers L3: 256, 3, 6. L4: 2, 7.
- L5–L6 (D, 671): row `1296 − 625 = 671`; L6: strip `2 2 3 3` with "no 7!" tag (red). Numbers L5: 671, 2. L6: 7, 2233.
- L7–L8 (E, 1040): row `1296 − 256 = 1040`; L8: strip `2 2 2 2` with "no 7!" tag. Numbers L7: 1040, 2, 7. L8: 2222, 7.
(verify.py checks every number and example here.)

### variant (chapter "Your turn: three-digit codes"), 2 lines
Three `?` tiles; digit row 0–9 with 1 and 5 ringed. L1: "3 digits, 0 to 9". L2: "smallest exactly 1, largest exactly 5".
Numbers: 3, 0, 9, 1, 5. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three-digit codes: the answer"), 5 lines
- L1: 2, 3, 4 turn amber, label "middle digits"; tag "3 spots → at most 1 middle digit". Numbers: 2, 3, 4, 3.
- L2: rows `3 × 2 × 3 = 18` (labels: spot for the 1, spot for the 5, middle value). Numbers: 3, 2, 3, 18.
- L3: rows `2^3 = 8` and `8 − 2 = 6` (two separate rows; struck mini strips `111`, `555`). Numbers: 2, 3, 8, 2, 6.
- L4: row `18 + 6 =` with empty box. Numbers: 18, 6.
- L5: box fills `24`, big green badge "24 codes". Chime at line end. Numbers: 24.

### recap (chapter "Recap"), 3 lines
- L1: card "Exact smallest + exact largest = stay in the range AND touch both ends". No numbers.
- L2: card "Count the range → remove codes missing an end → never remove one twice". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy cracking!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"More Than 365?"**. Figure: the code strip with four `?` tiles, big, and under it the
digit row with 2 (teal, "lowest") and 7 (purple, "highest") ringed. Never 302, no choice row, no case numbers.

## Titles (5 title + thumb pairs)
1. `Lowest Digit 2, Highest 7: How Many Codes? | AMC 8 Counting` (59) + thumb "More Than 365?" ← picked
2. `Smallest Digit 2, Largest 7: Count the Codes | AMC 8 Counting` (61, over) + "Guess First!"
3. `More Codes Than Days in a Year? | AMC 8 Counting` (48) + "Lowest 2, Highest 7"
4. `4-Digit Codes Between 2 and 7, Both Ends Used | AMC 8 Counting` (62, over; hints the method) + "How Many?"
5. `Min Digit 2, Max Digit 7: How Many Codes? | AMC 8 Counting` (58) + "Guess First!"
Pick 1 over 5: it uses the problem's own numbers in plain kid words ("lowest/highest" reads better than "min/max"), and the
thumb carries the 365 guess without repeating any title word.

## meta.json
Written at `videos/2026-12-01-lowest-two-highest-seven/meta.json` (builder adds chapter lines to the description, after
the kid lines, then `Sound effects: Freesound (CC0).`).
