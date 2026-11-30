# Build brief: 2026-11-29-clock-right-angles

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-164` (difficulty 5). Answer **11** (choice B,
index 1). Variant (hands opposite at 6:00; after 6:00 up to and including midnight, how many more times opposite?) answer **5**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with explicit captions for times (3:16, 9:00), degrees (90°) and ×/÷ rows.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The hands of a clock form a right angle at 3:00. After 3:00, up to and
including 9:00, how many more times do they form a right angle?"
Choices (in this order): A 10, B 11, C 12, D 22, E 24.

Hook pattern: **real-world setup** (a person: "Kai"), then the question. Not trap-first: the tempting traps 10 and 12 sit
next to the answer. The hook makes no size claim and names no method.

## Shared visual: the clock face
An analog clock drawn by one helper `<Clock minutes={t} />` (t = minutes after 12:00, exact; hour hand angle = t/2 deg,
minute hand angle = 6t deg, clockwise from 12). Face radius 300 (intro/question), 12 tick marks, numerals 1–12 (Nunito,
≥ 48 px), hour hand short + thick dark `#333333`, minute hand long + thinner `#7b61ff`. When the hands make a right angle,
a small square right-angle marker in green `#21c45d` appears at the center between them (only from sol1 on, see rules).
Small clocks (radius ~90) reuse the same helper. Hands always at the true positions for the time shown: never draw a
"right angle" clock at a rounded time (e.g. use t = 3·60 + 360/11 for "about 3:33", not 3:33).

Exact times (minutes after 12:00, from verify.py): catch-ups c_k = 720k/11 → in range: 3:16.36, 4:21.82, 5:27.27,
6:32.73, 7:38.18, 8:43.64. Right angles = c_k ± 180/11 (≈ 16.36 min): 3:00, 3:32.73, 4:05.45, 4:38.18, 5:10.91, 5:43.64,
6:16.36, 6:49.09, 7:21.82, 7:54.55, 8:27.27, 9:00. Variant opposite times: 7:05.45, 8:10.91, 9:16.36, 10:21.82, 11:27.27.

## Global rules
- Never show 11, a ✓ on the 11 chip, "12 − 1", or a count of right angles before sol1-count L3. "6 catch-ups" first
  appears at sol1-catch L4; "12" (as a count) at sol1-count L1.
- **Pre-pause (intro, question, asked, try1): no clock at 9:00 with hands drawn**, no right-angle marker at 9:00, no
  timeline with tick marks/gaps, no "6/11", no 330, no 180. 9:00 appears only as text ("9:00") on the question card.
  (A drawn 9:00 right angle would settle 10 vs 11.) The only drawn clock is the 3:00 clock.
- Never show the variant's answer 5, "5½", or any opposite-hands clock other than 6:00 before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Degrees with "°". Use ×, ÷, −; no "mod".
- No figure lengths/areas exist, so there is no off-scale issue; just keep hand positions exact.
- Answer reveals (sol1-count L3, variant-answer L7): chime at the END of the line. Traps red `#ef4343`, correct green `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the clock at 3:00, big (radius 300, center (560, 460)), with a small name tag "Kai's clock". On "square corner"
the corner between the hands softly glows (a light shaded quarter-sector, NOT a numbered angle). On "How many more by
nine?" a "?" badge pops at the right (x ≈ 1300). Numbers on screen: 3, 9 (as "3:00" and "by 9:00?").

### question, 4 lines (full card + choice row by ~8 s)
Clock shrinks to radius 200 at left (center (330, 420)); the full prompt card appears at right (x 680–1860) on L1
("Hi, I'm Vantee."), so the question is on screen by ~4 s. The choice row (A 10, B 11, C 12, D 22, E 24, chips across the
bottom, y ≈ 760) also comes in on L1, all chips visible by ~8 s.
- L2: highlight "right angle at 3:00" in the prompt.
- L3: highlight "After 3:00" and "up to and including 9:00".
- L4: each chip pulses as its value is said.

### asked, 2 lines
Right panel "What we know" with two rows.
- L1: row "Right angle = hands 90° apart". On the 3:00 clock, show the 90° mark at the center. Numbers: 90.
- L2: two rows: "AFTER 3:00 → 3:00 is out" (3:00 struck grey, not red) and "INCLUDING 9:00 → a right angle at 9:00
  would count" (text only, no 9:00 clock). Numbers: 3, 9.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-catch (chapter "Solution 1: pair them up"), 4 lines
Big clock left (radius 260, center (420, 450)); right side: a row of six small clocks fills in on L4.
- L1: animate the big clock from 3:00 forward; the minute hand sweeps until it lands on top of the hour hand (3:16.36);
  flash "catch-up!" there. Numbers: none.
- L2: replay 3:00 → 4:00 slowly: the hour hand moves from the 3 toward the 4 (shade that 30° wedge pale), the minute hand
  does one full lap. Numbers: 3, 4 (on the clock face).
- L3: freeze at 3:16.36, label "≈ 3:16". Numbers: 3:16.
- L4: six small clocks in a row (x 1000–1860, y ≈ 380), each at its catch-up time, labelled by hour only: "3 o'clock hr",
  "4", "5", "6", "7", "8" (one appears per spoken hour: 4, 5, 6, 7, 8; the 3 one is there from L3). Then a counter
  "6 catch-ups before 9:00". Numbers: 4, 5, 6, 7, 8, 6, 9.

### sol1-pair, 5 lines
Big clock zoomed on the 3:16 catch-up.
- L1: rewind a little to minute hand a quarter turn behind (= 3:00 exactly, but don't label the time yet); green
  right-angle marker; tag "¼ turn behind". Numbers: none.
- L2: move forward past the catch-up to 3:32.73; green marker; tag "¼ turn ahead". Numbers: none.
- L3: a small horizontal timeline under the clock: [corner] —16 min— [catch-up] —16 min— [corner], equal brackets
  with "same time" (no number on the brackets: unspoken). Numbers: none.
- L4: label the "before" corner "3:00" and the catch-up "≈ 3:16"; the 3:00 corner flashes green. Numbers: 3:16, 3:00.
- L5: switch to the 8:43.64 catch-up ("≈ 8:44"): its "after" corner lands on 9:00, label "9:00", green flash.
  Numbers: 8:44, 9:00.

### sol1-count, 3 lines
The six small clocks again; under each, its two corner clocks (12 tiny clocks total, two per catch-up), stepping in pair by
pair (Slide-style, not all at once). First tiny clock labelled 3:00, last 9:00.
- L1: row `6 × 2 = 12`, bracket "3:00 → 9:00". Numbers: 6, 2, 12, 3, 9.
- L2: the 3:00 tiny clock greys out and is struck ("AFTER 3"). Row `− 1`. Numbers: 3, 1.
- L3: row `12 − 1 = 11`; the B 11 chip turns green with ✓ (strong motion beat, chime at line end). Numbers: 12, 1, 11.

### sol2 (chapter "Solution 2: count the degrees"), 9 lines
Clock left (radius 220), a "gain" meter right: a horizontal bar from 0° to 1980° with marks every 180°, revealed late.
- L1: arrow showing the minute hand pulling ahead of the hour hand. Numbers: none.
- L2: rows `minute hand: 360° per hour`, `hour hand: 30° per hour`. Numbers: 360, 30.
- L3: row `360 − 30 = 330° gained per hour`. Numbers: 360, 30, 330.
- L4: 3:00 clock: "90° behind"; then a ghost minute hand 90° ahead of the hour hand; arrow "+180°". Numbers: 90, 180.
- L5: on the gain bar: marks at 180, 360, 540, … (unlabelled ticks), each with a tiny green corner icon. Number: 180.
- L6: rows `3 → 9: 6 hours`, `6 × 330 = 1980°`; the gain bar extends to 1980 (label 1980 at its end). Numbers: 3, 9, 6, 330, 1980.
- L7: row `1980 ÷ 180 = 11`; the 11 tick marks on the bar light up one by one. Numbers: 1980, 180, 11.
- L8: the last tick sits exactly on the bar's end; a 9:00 clock with a green right-angle marker; "no remainder". Number: 9.
- L9: "When to use it" pill: "messy moments, equal gaps". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its choice letter + value; voiced card full opacity, others dimmed.
- L1 (C 12): label "12 = counting 3:00 too" beside the 3:00 clock (tag "counted"); then the "AFTER 3:00" phrase
  highlighted. Numbers: 12, 3 (no 11 here: not said).
- L2 (C 12 again): row `6 hours × 2 = 12`. Numbers: 2, 6, 12.
- L3: an hour strip 3|4|5|6|7|8|9 with tally dots: hour 3 → one dot (≈ 3:33, label "1"), hour 8 → one dot ("1").
  Numbers: 3, 8, 1.
- L4: hours 4–7 get two dots each (bracket "8"), 9:00 gets one dot; row `1 + 8 + 1 + 1 = 11`; strike `6 × 2 = 12`.
  Numbers: 4, 8, 9, 1, 11.
- L5 (A 10): row `10 = leaving out 9:00`; then a 9:00 clock with a green right-angle marker and "included ✓".
  Numbers: 10, 9.
- L6 (D 22): a 12-hour ring (whole clock face) with 22 small dots around it; then the arc 3 → 9 highlighted. Numbers: 22, 12, 6, 3, 9.
- L7 (E 24): row `2 × 12 = 24`. Numbers: 24, 2, 12.
- L8: row "12 hours → 11 catch-ups", `11 × 2 = 22`, strike `2 × 12 = 24`. Numbers: 12, 11, 2, 22, 24.

### variant (chapter "Your turn: opposite hands"), 2 lines
Clock at 6:00 (hands in one straight vertical line), big, left. L1: highlight the straight line. L2: card "After 6:00, up
to and including 12:00 midnight: how many more times opposite?" Numbers: 6, 12 (midnight). No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Opposite hands: the answer"), 7 lines
- L1: row `opposite = 180° apart`; 6:00 clock "180° behind". Numbers: 180.
- L2: row `each new opposite: +360°`. Numbers: 360.
- L3: row `6 × 330 = 1980°`. Numbers: 6, 330, 1980.
- L4: row `1980 ÷ 360 = 5½`; gain bar with 5 full-turn ticks lit, the half turn in grey. Numbers: 1980, 360, 5½, 5.
- L5: 12:00 clock, hands together pointing up; red tag "together, NOT opposite". Number: 12 (on the face).
- L6: five small clocks (the exact opposite times above) step in one by one, unlabelled count.
- L7: green badge "5 times" (chime at line end). Number: 5.

### recap (chapter "Recap"), 3 lines
- L1: card "Find how often the moment repeats → count the repeats in your time span." No numbers.
- L2: card "Check each end: included? Does it really happen there?" No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep ticking!" />`.

## Title + thumb options (picked: #1)
1. `3:00 to 9:00: How Many Right Angles? | AMC 8 Clock Angles` (57) · thumb **"Square Corners?"**
2. `After 3:00, How Many Right Angles by 9? | AMC 8 Clock Angles` (60) · thumb "Count the Corners"
3. `Clock Hands at Right Angles, 3 to 9 | AMC 8 Clock Problem` (57) · thumb "How Many More?"
4. `Kai's Clock: Right Angles Until 9:00? | AMC 8 Clock Problem` (59) · thumb "Count the Ls?"
5. `Right Angles From 3:00 to 9:00: How Many? | AMC 8 Clock Problem` (63, too long) · thumb "Square Corners?"
#1 beats #2: the two times lead (numbers from the problem), shorter, and "Clock Angles" matches the parent search
"AMC 8 clock angle problem"; the thumb's "Square Corners?" shares no word with the title.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Square Corners?"**. Figure: the 3:00 clock big, with a green right-angle marker,
and a faint "→ 9:00" arrow on the rim. Never 11, no 9:00 right-angle clock, no choice row.

## meta.json
Written at `videos/2026-11-29-clock-right-angles/meta.json` (builder adds chapters to the description).
