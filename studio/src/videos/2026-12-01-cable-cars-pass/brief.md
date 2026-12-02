# Build brief: 2026-12-01-cable-cars-pass

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-137` (difficulty 5). Answer **8** (choice B,
index 1). Variant (trip 10 min, wait 4 min at each end, first 100 minutes) answer **7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Two cable cars hang on one cable, so one goes up while the other goes down.
A trip from one end to the other takes \(6\) minutes, and each car waits \(2\) minutes at each end before its next trip.
Both cars start their first trips at the same moment from opposite ends. During the first \(60\) minutes, how many times
do the cars pass each other?"
Choices (in this order): (A) 7 (B) 8 (C) 9 (D) 10 (E) 15.

Hook pattern: **surprise claim** ("These two cable cars always pass at the very same spot. Every single trip!"). True
(same speed, same start time → always the midpoint), says nothing about how many passes, rules out no choice. No character
(the assigned name "Lucia" is already used in this batch's hooks, so it was left out).

## Global rules
- The full question card AND the choice row (A–E chips) are on screen by ~8 s (question L1–L2 bring in the card; chips
  can sit on the card from L2 and light up one by one on L6).
- Pre-pause scenes (intro, question, asked, try1): **no timeline, no pass times, no 8-minute cycle, no "3"/"halfway" label,
  no count of passes**. The cable figure has no lengths and no tick marks (nothing to measure, so no off-scale issue; there is
  no bank SVG).
- Never show 8 as a pass count, a ✓ on chip B, or a "×8" counter before sol1-meet L7. Pass marks on the timeline may appear
  one by one in L4–L5 (each labelled with its minute, said on that line) but no running counter.
- Never show the variant answer 7, the "7 r 2" division, or a counter of variant passes before variant-answer L5. The
  variant card and try2 show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `1/2` or `\dfrac`, never `\tfrac`. No chained
  equations (one equation per row; `60 ÷ 8 = 7 r 4` is fine).
- Reveals (sol1-meet L7, variant-answer L5): soft chime at the END of the line, strong motion beat on the answer.
- Trap cards red `#ef4343`; correct count green `#21c45d`. Car 1 = primary `#0cc281`, car 2 = secondary `#7b61ff`.

## Shared visuals
**Cable figure** (CableFig): a straight cable from the bottom station at (260, 700) to the top station at (1660, 260)
(slope chosen so it isn't 45°). Stations = small grey platform blocks at each end, labelled "bottom" / "top" (no numbers).
Two cars hang from the cable on short stems: car 1 green, car 2 purple, ~110×80 rounded boxes with windows.
Position along the cable is a parameter p ∈ [0,1] (0 = bottom). The midpoint is (960, 480).

**Timeline** (Timeline, solution scenes only): axis 0→60 min from x = 160 to x = 1760 (26.67 px/min), y ≈ 640,
ticks every 8 min labelled 0, 8, 16, … 56 only when said (see lines); 60 labelled at the end with a red "stop" flag. Two
bar rows above the axis: car 1 at y ≈ 470, car 2 at y ≈ 550; each ride = solid bar 6 min long in the car's colour with a
small arrow (car 1: ↑ on even trips, ↓ on odd; car 2 opposite), each wait = 2-min grey hatched block. Pass marks = yellow
dots + vertical dashed line through both rows at minute 3 + 8k, with the minute label below the axis.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: CableFig, big. Both cars glide from opposite stations toward the middle and pass at the midpoint (a small sparkle
where they cross), then continue. No labels. "Every single trip!" — they reach their ends; a faint ghost sparkle stays at the
crossing spot. Numbers on screen: none.

### question, 6 lines
CableFig shrinks to the top-left (scale ~0.55, cars parked at their start ends: car 1 bottom, car 2 top). The prompt card
slides in on the right on L1 ("Hi, I'm Vantee.") with the verbatim prompt, and the five choice chips (A 7, B 8, C 9, D 10,
E 15) under it. Full card + chips by ~8 s.
- L2: highlight "one cable … one goes up while the other goes down"; on the figure, small arrows ↑ by car 1, ↓ by car 2.
- L3: highlight "6 minutes" and "2 minutes at each end". Numbers: 6, 2.
- L4: highlight "same moment from opposite ends".
- L5: highlight "first 60 minutes" and "how many times … pass". Numbers: 60.
- L6: chips light up one by one as said. Numbers: 7, 8, 9, 10, 15.

### asked, 2 lines
"What we know" panel (prompt card stays, dimmed).
- L1: row "ride 6 min → wait 2 min → ride 6 min → …" with a small loop arrow. Numbers: 6, 2.
- L2: row "count passes out on the cable, minute 0 to minute 60". Numbers: 0, 60.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chips visible, calm.

### sol1-cycle (chapter "Solution 1: draw the timeline"), 4 lines
CableFig small at top-left corner (scale 0.4) for the rest of Solution 1; Timeline takes the stage.
- L1: axis appears; car 1's first ride bar (0–6) grows, then its first wait block (6–8). Labels "ride 6", "wait 2".
  Numbers: 6, 2.
- L2: row `6 + 2 = 8`; ticks 0, 8, 16 labelled as said, then car 1's bars fill out to 60 quickly (the last ride bar
  56–62 is clipped at the 60 flag). Numbers: 6, 2, 8, 0, 16.
- L3: car 2's row fills with the same pattern (arrows opposite). In the corner figure, the cars sit at opposite ends.
- L4: corner figure grows briefly to mid-stage: both cars move toward each other at the same pace, meet at the midpoint;
  a label "halfway" appears at the meeting point. Then it shrinks back.

### sol1-meet, 7 lines
- L1: row `6 ÷ 2 = 3`; first pass mark at minute 3 on the timeline (label 3). Numbers: 6, 2, 3.
- L2: the grey wait blocks (6–8, 14–16…) flash; corner figure shows the cars resting at opposite ends; tag "no pass".
- L3: second pass mark at 11 (label 11), arrow "3 min into trip 2". Row `8 + 3 = 11`. Numbers: 3, 11, 8.
- L4: marks 3, 11 pulse, then 19 and 27 appear as said; a small "+8" hop arrow between consecutive marks. Numbers: 8, 3,
  11, 19, 27.
- L5: marks 35, 43, 51, 59 appear as said; a ghost mark at 67 past the 60 flag, red, crossed out with "too late".
  Numbers: 35, 43, 51, 59, 67.
- L6: the marks pulse left to right (no counter numbers shown yet).
- L7: big "8 passes" badge (green), chip B turns green with ✓. Chime at line end. Numbers: 8.

### sol2 (chapter "Solution 2: whole cycles plus the leftover"), 6 lines
Timeline stays, cycles shaded as alternating light bands of 8 minutes.
- L1: bands 0–8, 8–16, … appear; label "one cycle = 8 min". Numbers: 8.
- L2: row `60 ÷ 8 = 7 r 4`; bands numbered 1–7 quickly (said as "seven"), leftover band 56–60 in amber labelled "4 min left".
  Numbers: 60, 8, 7, 4.
- L3: each of the 7 full bands shows its one pass dot; tag "1 pass each → 7". Numbers: 1, 7.
- L4: zoom on the amber leftover band: a mini ride bar starting at 56, the pass at "minute 3 of the trip" (= 59).
  Numbers: 4, 3.
- L5: row `4 ≥ 3 → +1`, then row `7 + 1 = 8`. Numbers: 4, 3, 1, 7, 8.
- L6: pill "long time limit → count cycles".

### traps (chapter "Common traps"), 9 lines
One red trap card per choice, left; worked rows right. Chip row at the top, the discussed chip highlighted red.
- L1 (A 7): row `60 ÷ 8 = 7 r 4` and a tag "round down → 7" (no decimal on screen), plus the timeline's leftover band with the
  59 mark circled "missed". Numbers: 7, 60, 8, 4.
- L2 (C 9): row `1 + 8 = 9`, with a mark at minute 0 labelled "start?". Numbers: 9, 0. (Say "that's what you'd get if" —
  the card title reads "What if you count minute 0?")
- L3: corner figure: cars at opposite ends at minute 0; the minute-0 mark gets a red ✗. Numbers: 0.
- L4 (D 10): card "forgot the waits". Numbers: 10, 2.
- L5: a second timeline with no waits (6-min rides back to back), marks at 3, 9, 15 … 57 appearing as said (3, 9, 15,
  then the rest fast to 57). Numbers: 6, 3, 9, 15, 57.
- L6: "10 passes" in red under that timeline, then a green tag "waits matter". Numbers: 10.
- L7 (E 15): card "count each car's trips". Numbers: 15.
- L8: rows `60 ÷ 8 = 7 1/2 trips per car` (use `7\dfrac{1}{2}`) and `7 1/2 × 2 = 15`. Numbers: 60, 8, 7½, 2, 15.
- L9: one pass drawn with both cars touching, two red tally marks on it → "counted twice".

### variant (chapter "Your turn: a new cable"), 2 lines
Fresh card: CableFig with car colours swapped to a lighter tint and the card "Trip: 10 min · Wait: 4 min at each end ·
First 100 minutes · How many passes?".
- L1: numbers 10, 4. L2: numbers 100.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, the variant card visible. No answer, no timeline.

### variant-answer (chapter "New cable: the answer"), 6 lines
New timeline 0→100 (x 160→1760, 16 px/min), ride bars 10 min, waits 4 min.
- L1: rows `10 + 4 = 14` and `10 ÷ 2 = 5`. Numbers: 10, 4, 14, 5.
- L2: marks 5, 19, 33, 47 as said; "+14" hops. Numbers: 14, 5, 19, 33, 47.
- L3: marks 61, 75, 89; ghost mark 103 past the 100 flag, red "too late". Numbers: 61, 75, 89, 103.
- L4: marks pulse left to right (no counter).
- L5: big green "7 passes". Chime at line end. Numbers: 7.
- L6: row `100 ÷ 14 = 7 r 2`, then `2 < 5 → no extra pass`. Numbers: 100, 14, 7, 2, 5.

### recap (chapter "Recap"), 3 lines
- L1: card "1. Find one cycle and the moment the event happens in it".
- L2: card "2. List the moments, or count whole cycles + check the leftover".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Enjoy the view!" />`.

## Thumb (`Thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"When Do They Cross?"** (shares no key word with the title). Figure: CableFig big,
the two cars close to the midpoint about to pass, a small "6 min ride · 2 min wait" tag. No 8, no timeline marks, no choices.

## Title / thumb-hook pairs (picked #1)
1. "Two Cable Cars, 60 Minutes: How Many Passes? | AMC 8 Rate Problem" → too long; trimmed version picked:
   **"2 Cable Cars, 60 Minutes: How Many Passes? | AMC 8 Rates"** (56 chars) / thumb "When Do They Cross?"
2. "Cable Cars Pass Each Other: How Often? | AMC 8 Rates" / "6 Up, 2 Wait"
3. "Ride 6, Wait 2: When Do Cable Cars Meet? | AMC 8 Rates" / "Count the Crossings"
4. "60 Minutes on One Cable: How Many Passes? | AMC 8 Rates" / "Up and Down…"
5. "Two Cars, One Cable, One Hour | AMC 8 Rate Problem" / "How Many Meetings?"
#1 beat #3: it carries the problem's two numbers and the exact search phrase "how many passes"; #3 hints at the method.
