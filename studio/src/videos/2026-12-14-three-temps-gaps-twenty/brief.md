# Build brief: 2026-12-14-three-temps-gaps-twenty

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-786` (difficulty 5). Answer **8** (fourth
choice, index 3). Variant (list −5, −2, −1, 1, 4, 5, 7; three gaps add to 18) answer **7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and `captions` overrides turn every "negative N" into "−N".
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

Near-twin (same topic only, not the same problem): `2026-11-18-absolute-value-sum` (minimum of a sum of absolute values,
also on a number line) and `2026-11-19-triples-sum-0-abs-10`. Keep visuals different: no "distance bracket stack" under
the line like absolute-value-sum; here the signature visual is a WALK (an arrow going out and coming back).

Bank prompt (verbatim on the question card): "In how many ways can you choose three different numbers \(a\), \(b\), \(c\)
from \(-6, -4, -1, 0, 3, 4, 6\) so that \(|a - b| + |b - c| + |c - a| = 20\)? (The order of the three numbers does not matter.)"
Choices (in this order): 2, 4, 6, 8, 12.

Hook pattern: **real-world setup** (assigned). Caspian logged seven winter temperatures (the seven numbers). The hook
makes no size claim, names no method ("ends", "round trip", "coldest and warmest" are NOT said before the pause) and rules
out no choice.

## LETTER COLLISION
The puzzle's variables are a, b, c, and choices are normally lettered A–E. The narration never says "choice X".
Show the choice row as five value chips **without letters**; the reveal highlights the **8** chip by value. Variables
a, b, c are italic lowercase in `#7b61ff` everywhere.

## Number line (shared figure)
Horizontal line y = 560 (solution scenes; 620 in the intro), from x = 190 (value −7) to x = 1730 (value 7):
x(v) = 960 + 110·v. Ticks + labels only at the seven list values: −6 (300), −4 (520), −1 (850), 0 (960), 3 (1290),
4 (1400), 6 (1620); labels 56 px under the line. List dots: r = 18, grey `#9aa3ad` when idle. It IS to scale (a number
line must be); the answer is a count, so no length on screen can act as a ruler for it (no off-scale issue).
Pre-pause: do NOT show the number line (it would hint at the method). Show the seven numbers as evenly spaced chips
in a row (a "Caspian's log" card), not by value.

## TTS notes
- "a minus b, b minus c, and c minus a" (question L4): if `--check` hears the article "a" or "be"/"see", reword minimally
  ("the letter a minus the letter b, …" or "a minus b" → "the gap between a and b") and list the change. No line starts with a bare letter.
- "negative six" etc. are read as words; captions show "−6" via the `captions` map (keep it in sync if a line is reworded).

## Global rules
- Never show 8, a ✓ on the 8 chip, "4 + 4", "two pairs", "10 apart", "twice the gap" or the number line before sol1-walk.
- 8 first appears on sol1-middle L4 ("Eight!"). The lead-in L3 shows only `4 + 4 =` (no result).
- Never show the variant's answer 7, its pairs, "9 apart" or "3 + 4" before variant-answer; variant + try2 cards show only
  the new list and "gaps add to 18 · how many ways?" (no choices). 7 appears on variant-answer L5 only.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing unsaid appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac` if ever needed (never `\tfrac`).
  Never write chained equations (`4 − (−6) = 10` and `10 + 10 = 20` are two rows).
- Absolute value bars on screen: `|a − b|`, with real minus signs `−`. Negatives always `−6` (U+2212).
- Answer reveals (sol1-middle L4, variant-answer L5): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`. Walk arrows: out = `#0cc281`, back = `#7b61ff`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a "Caspian's log" card (small thermometer icon, a notebook look) with seven chips in a row:
−6, −4, −1, 0, 3, 4, 6 (with "°" is fine but no units are spoken; prefer no units). A "gaps add to 20?" pill fades in on
"gaps add to twenty". Numbers: 7 (as "7 readings" label on the card), 3, 20.

### question, 5 lines — full prompt card AND the choice row on screen by ~8 s
- L1 ("Hi, I'm Vantee."): the log card slides up/left (scale 0.7); the full prompt card appears beside/below it at once,
  so the whole question is on screen by ~5 s. Show the five choice chips immediately too (dimmed), so the row is visible by ~8 s.
- L2: highlight the seven numbers in the prompt; the log chips pulse one by one as read.
- L3: highlight "three different numbers a, b, c" and "(order does not matter)".
- L4: highlight `|a − b| + |b − c| + |c − a| = 20`.
- L5: choice chips light up one per value as said: 2, 4, 6, 8, 12.

### asked, 2 lines
- L1: under the expression, a small label "|a − b| = how far apart a and b are". Numbers: none new.
- L2: pick chips 3, −1, 6 in that order as a = 3, b = −1, c = 6 (purple outline). Three rows: `|3 − (−1)| = 4`,
  `|−1 − 6| = 7`, `|6 − 3| = 3`, then `4 + 7 + 3 = 14` and a grey "≠ 20 ✗" tag. Do not lay these on a number line and
  don't sort them. Numbers: 3, −1, 6, 4, 7, 3, 14, 20.

### try1 (pause, hold 5)
`<PauseCard>` with `<Countdown seconds={5}>`, the prompt card + choice chips still visible.

### sol1-walk (chapter "Solution 1: take a walk"), 5 lines
- L1: the number line draws in (left to right); the seven dots drop onto it at their values. A small note
  "sort: smallest → middle → largest". Numbers: the 7 tick labels.
- L2: a schematic walk on generic dots S < M < L (labels "smallest", "middle", "largest" above three of the list dots,
  NO numbers yet): arrow S→M, arrow M→L (green, drawn just above the line), then a long arrow L→S back (purple, drawn
  below the line). Label the legs "gap 1", "gap 2", "gap 3".
- L3: real example: −6, 0, 4 light up. Green arrow −6→0 with "6", green 0→4 with "4", purple 4→−6 with "10".
  Then rows `6 + 4 + 10 = 20` and a green ✓ "works". Numbers: −6, 0, 4, 6, 4, 10, 20.
- L4: the two green out-arrows merge into one green bracket over −6..4, the purple back-arrow highlights under it:
  "covered twice". (The aha beat.) No new numbers.
- L5: rule card: `total = 2 × (largest − smallest)` and a "middle doesn't matter" tag; the 0 dot slides to −1 and 3
  and back (the walk length label stays 20) to show the middle is free. Numbers: 2.

### sol1-ends, 3 lines
- L1: rows `2 × (gap) = 20` → `gap = 10` (two rows). Numbers: 20, 10.
- L2: brackets above the line: −6 to 4 with label "10" and row `4 − (−6) = 10`; then −4 to 6 with "10" and row
  `6 − (−4) = 10`. Color the pairs: pair 1 teal, pair 2 amber. Numbers: −6, 4, 10, −4, 6.
- L3: from each of −1, 0, 3, 4, 6 a faint dashed arrow runs right and off the end of the line (clip at x ≈ 1800, the
  targets 9–16 are off-frame), each ending in a red ✗ "not on the list"; no target labels. Keep it quick.
  Numbers: −1, 0, 3, 4, 6, 10.

### sol1-middle, 4 lines
- L1 ("Now the middle number. Between negative six and four sit…"): pair 1 (−6, 4) teal bracket; the dots strictly
  between, −4, −1, 0, 3, light teal one by one as said. Numbers: −6, 4, −4, −1, 0, 3.
- L2 ("That makes four choices. Between negative four and six…"): badge "4 choices" on pair 1; then pair 2 (−4, 6) amber
  bracket; −1, 0, 3, 4 light amber one by one; badge "4 more". Numbers: 4, −4, 6, −1, 0, 3, 4.
- L3 ("Four plus four. The number of ways is…"): the two badges side by side and the row `4 + 4 =` (no result). Numbers: 4.
- L4 ("Eight!"): `= 8` completes the row, the 8 chip in the choice row turns green ✓. Chime at line end.

### sol2 (chapter "Solution 2: the middle cancels"), 8 lines
No number line arrows here (different look): algebra on the left, a counting table on the right.
- L1: three slots labelled `S < M < L` ("small, middle, large"). No numbers.
- L2: row `(M − S) + (L − M) + (L − S)`; each term pops in as said.
- L3: the `+M` and `−M` glow, then strike through together (these are cancelling terms, so the strike is right).
- L4: rows `2 × (L − S) = 20` then `L − S = 10` and a "same rule" tag. Numbers: 2, 20, 10.
- L5: a table "middle M → how many pairs": columns for the list values −4, −1, 0, 3, 4. L5 fills −4: "1"
  (teal pair −6…4 shown as a mini chip). Numbers: −4, −6, 4, 1 (the "1" is shown; the line says "only").
- L6: fill −1, 0, 3 with "2" each (both pair chips), and 4 with "1" (amber chip). Numbers: −1, 0, 3, 4, −4, 6, 2, 1.
- L7: row `1 + 2 + 2 + 2 + 1 = 8`, green "8 again ✓". Numbers: 1, 2, 8.
- L8: "When to use it" pill: "a quick check that counts each pick once". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice (value chip as the header); the voiced card full opacity, others dimmed.
- L1–L2 (2): card "2 end pairs, no middle?" showing chips (−6, 4) and (−4, 6) only; L2: a gap appears between each
  pair with a "+ middle" slot and badge "4 each". Numbers L1: 2. L2: 4.
- L3–L4 (4): card with pair (−6, 4) only and "4 picks"; L4: the second pair (−4, 6) slides in with a green
  "10 apart too!" tag. Numbers L3: 4, −6, 4. L4: −4, 6, 10.
- L5–L6 (6): card: pair 1's middle list −4, −1, 0, 3 with −4 greyed "used?"; pair 2's list −1, 0, 3, 4 with 4 greyed;
  row `3 + 3 = 6`. L6: the greyed chips turn back to normal with a green "separate picks: allowed" tag; strike the
  `3 + 3 = 6` row (a trap sum, so the strike is right). Numbers L5: 6, −4, 4. L6: 3.
- L7–L8 (12): card: chips −6, −6, 4 (the repeated −6 in red). L8: rows `|−6 − (−6)| = 0`, `0 + 10 + 10 = 20`, then a
  red "must be different" stamp; small note "4 repeat picks: 8 + 4 = 12" is NOT said, so don't show it.
  Numbers L7: 12, −6, −6, 4. L8: 0, 10, 10, 20.

### variant (chapter "Your turn: a new list"), 2 lines
Card "New list": chips −5, −2, −1, 1, 4, 5, 7 (L1, each as said). L2: "3 different numbers · gaps add to 18 · how many ways?".
Numbers: the seven values, 3, 18.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New list: the answer"), 5 lines
A new number line for this list: x(v) = 960 + 110·(v − 1), ticks at −5, −2, −1, 1, 4, 5, 7 (x = 300 … 1620).
- L1: rows `2 × (gap) = 18`, `gap = 9`; badge "2 pairs" (pairs not yet drawn). Numbers: 18, 9, 2.
- L2: teal bracket −5…4 ("9"); −2, −1, 1 light up; badge "3 picks". Numbers: −5, 4, −2, −1, 1, 3.
- L3: amber bracket −2…7 ("9"); −1, 1, 4, 5 light up; badge "4 picks". Numbers: −2, 7, −1, 1, 4, 5.
- L4: row `3 + 4 =`. L5 ("Seven ways!"): `= 7`, green badge "7 ways", chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "|a − b| + |b − c| + |c − a| = 2 × (largest − smallest)" with a tiny out-and-back walk icon. Numbers: 2.
- L2: card "Only the ends matter → find the end pairs → count the middles". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Stay warm!" />`. Sign-off line: "Check the weather this week, and hunt
  for your own gaps of twenty. Stay warm!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Spot the Trios"**. Figure: the seven value chips big (−6, −4, −1, 0, 3, 4, 6),
three of them circled with "?" marks (circle −1, 0, 3, NOT an answer triple), and `|a − b| + |b − c| + |c − a| = 20`
under them. Never 8, no choice row, no number line, no "10 apart".

## Title options (title + thumb hook)
1. **Pick 3, Gaps Total 20: How Many Ways? | AMC 8 Absolute Value** (60) + "Spot the Trios" ← picked
2. Three Gaps That Add to 20 | AMC 8 Absolute Value (48) + "Which Three?"
3. |a−b|+|b−c|+|c−a| = 20: How Many? | AMC 8 Absolute Value (57) + "Count the Trios"
4. Seven Temperatures, Gaps Add to 20 | AMC 8 Absolute Value (59) + "Pick Three?"
5. How Many Trios Make 20? | AMC 8 Absolute Value (46) + "Gaps Add Up?"
Why #1: the number 20 and "how many ways" read as a puzzle in the first 40 chars and "Absolute Value" is what a parent
types; #3 is exact but symbol-heavy for search and phones.
Query test: "AMC 8 absolute value problem", "absolute value sum three numbers 20" → "Absolute Value" in the title,
"absolute values", "three different numbers", "20" in description line 1.

## meta.json
Written at `videos/2026-12-14-three-temps-gaps-twenty/meta.json` (no chapters; add them from tts.py, then
"Sound effects: Freesound (CC0)." as usual).
