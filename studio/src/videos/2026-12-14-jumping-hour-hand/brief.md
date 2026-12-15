# Build brief: 2026-12-14-jumping-hour-hand

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-167` (difficulty 5). Answer **24** (choice D,
index 3). Variant (same jumping clock, same 12 hours, hands exactly opposite) answer **12**.
`narration.json` (47 lines, `caption_digits` on, plus a top-level `captions` map that writes clock times as 3:00 / 4:05;
it is keyed by EXACT line text, so if you reword a line for TTS, update its key too, or "3o'clock" / "4 oh 5" come back)
and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list every reworded line).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**Near-twin (topic only, keep visuals different):** `2026-11-29-clock-right-angles` (smooth clock, right angles 3:00→9:00,
answer 11, uses catch-ups and "gains 330°/h"), `2026-11-29-clock-camera-snaps` (smooth clock, right angles on whole
minutes), `2026-12-14-hands-55-twice` (this batch). Ours is about the hour hand JUMPING. Don't reuse their layouts:
our signature visual is the **frozen hour hand + one minute-hand lap with two target spots lit**, and a **24-row-ish
time table** (12 rows × 2 times).

Bank prompt (verbatim on the question card): "On a certain clock, the hour hand does not move smoothly. It jumps to the
next number at the start of each hour, so at 4:40 it points exactly at the 4. The minute hand moves as usual. From 12:00
up to, but not including, the next 12:00, how many times do the hands form a right angle?"
Choices (in this order): A 11, B 22, C 23, D 24, E 44.

Hook pattern: **surprise claim** (true and checkable): "Opal's hour hand jumps, so at three, a right angle appears in a
snap!" (at 2:59 the gap is ~66°; at 3:00 the hour hand jumps 60°→90° while the minute hand reaches 12: the angle snaps
from 60° to 90°). It makes no size claim and rules out no choice. Opal is just the clock's owner (bank has no name).

## Clock colors (hard rule)
MINUTE hand green `#0cc281`, HOUR hand violet `#7b61ff`, everywhere (also thumb). Minute hand long (0.82 R), hour hand
short and thick (0.52 R). Right-angle wedge/marker: small square corner at the center in amber `#f5a524`; target spots on
the rim = amber dots. Error red `#ef4343` for traps, success `#21c45d` for the correct answer.

## Figure: the clock (shared component)
Clock face centered at (560, 470), R = 300 (scaled 0.7 in later scenes when a table/rows sit on the right, at (420, 480)).
12 numbers at 0.84 R, 60 minute ticks (every 5th long). No lengths, no areas anywhere, so there is no off-scale concern
(verify.py notes it). The hour hand must ALWAYS point exactly at a number (never between): when it changes, it JUMPS
(4–6 frame snap with a tiny overshoot wobble + a soft "tick" SFX), never a smooth tween. The minute hand moves smoothly.
Angle at time t (min after 12:00): minute = 6·(t mod 60)°, hour = 30·floor(t/60)°, both clockwise from 12.

## TTS notes
- "four oh five" must stay "oh". If `--check` hears "four o five" that's fine. "o'clock" lines: keep as is.
- "twenty minute mark" (no hyphen on purpose).

## Global rules
- Never show 24, a ✓ on the 24 chip, or "2 × 12 = 24" before sol1-count L5. "2 right angles" in one hour first appears in
  sol1-hour L5. The full list of 24 times first appears in sol2 (after the reveal).
- Pre-pause scenes (intro, question, asked, try1): no target spots, no 3:30, no lap animation; the intro may show the
  3:00 snap (that's the hook) but no counter and no second right angle.
- Never show the variant answer 12, "1 per hour", or a ✓ before variant-answer L5. The variant and try2 cards show only
  the variant question (no choices).
- Shown == said: numbers appearing on a line are the numbers spoken on that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, one equation per row, no chained equations. Use `\dfrac` if any fraction (none
  planned).
- Answer reveals (sol1-count L5, variant-answer L5): chime at the END of the line.
- Full question card AND the answer-choice row on screen by ~8 s (the choice row is visible from question L2, even
  though the values are read on L5; on L5 each chip pulses as it's said).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the clock, big, center-left, showing 2:58 (hour hand on 2, minute hand near the 12). A small "Opal's clock" tag
above it. On the line: minute hand glides to the 12 (2:58 → 3:00) and at "three" the hour hand SNAPS from 2 to 3;  the
square-corner marker pops at the center (no "90°" label: the line says "right angle") with a "snap!" spark. Numbers: 3. Right side: empty, ready for the card.

### question, 5 lines
Clock shrinks to (420, 480) scale 0.7; the full prompt card slides in on the right (x 900–1860) on L1; the five choice
chips (A 11 · B 22 · C 23 · D 24 · E 44) sit under the card from L2 on (by ~8 s).
- L2: highlight "does not move smoothly". Clock: hour hand on 4.
- L3: highlight "jumps to the next number…" and "at 4:40 it points exactly at the 4". Clock shows 4:40: minute hand on
  the 8, hour hand exactly on the 4 (a faint dashed ghost of where a normal hour hand would be, at 4⅔ of the way, with a
  small "normal clock" label in grey; numbers on screen: 4:40, 4).
- L4: highlight "minute hand moves as usual" and "From 12:00 up to, but not including, the next 12:00". Clock to 12:00.
- L5: chips pulse one by one as said.

### asked, 2 lines
Right panel "What we know", two rows (card collapses to a strip at top):
- L1: "Right angle = a quarter turn = 90°, either way" with two tiny clock icons: minute hand a quarter turn clockwise of
  the hour hand, and a quarter turn anticlockwise. Numbers: 90.
- L2: "The hour hand only jumps: it sits on one number all hour". Main clock: hour hand on 5, minute hand moves only the
  last few ticks (5:55 → 6:00), then the hour hand snaps to 6. No full lap (that is solution 1's picture), no right-angle
  markers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-hour (chapter "Solution 1: one hour at a time"), 5 lines
Clock big again at (560, 470), R = 300. Right side: an "hour" label chip "3 o'clock hour".
- L1: clock at 3:00. Chip "3 o'clock hour". Numbers: 3.
- L2: hour hand on the 3 gets a violet glow + a small padlock/"frozen" frost icon near its tip. Numbers: 3.
- L3: the minute hand sweeps one full lap smoothly (a green trail arc grows behind it), stopping JUST SHORT of the 12
  (about 3:59; never draw the minute hand on the 12 with the hour hand still on the 3 at the lap's end: that would be a
  third square corner, 4:00, which belongs to the next hour where the hour hand is on the 4). Lap counter "1 lap" in green.
- L4: two amber target dots light up on the rim at the 12 and the 6, each joined to the 3 by a dashed quarter-turn arc
  with a square-corner marker. Numbers: 3, 12, 6.
- L5: replay the lap from 3:00: at the start (minute hand on the 12) a ✓ and time tag "3:00" pop; as it passes the 6,
  "3:30" pops; the replay again stops just short of the 12 (same rule as L3). Counter "2 right angles" (amber). Numbers: 3:00, 3:30, 2.

### sol1-count, 5 lines (hold 1.2)
Left: clock at (420, 480) scale 0.7. Right: a 12-cell row of hour tiles (12, 1, 2, …, 11), two rows of 6, each tile
~140 px.
- L1: the hour hand snaps from number to number (12 → 1 → 2 … quickly, 0.3 s each, tick SFX), each tile lights in violet
  as its hour plays. Numbers: none new.
- L2: each lit tile gets "×2" in amber (two dots appear in it). Numbers: 2.
- L3: a timeline bar under the tiles, split into 12 equal pieces; each piece has a solid left end and an open right end
  (bracket "[ )" style: solid start, open end), with a small unlabelled clock pair at the 2|3 boundary (hand on the 2
  just before, snapped to the 3 at the boundary). Text "counted once". No times or numbers on this line (none are said).
- L4: row `12 × 2` (no "= 24" yet). Numbers: 12, 2.
- L5: row completes `12 × 2 = 24`; the D 24 chip flies in with ✓ in success green. Chime at line end. Numbers: 24.

### sol2 (chapter "Solution 2: list the times"), 8 lines
Clock left (420, 480) scale 0.7 with the minute marks labelled 0, 5, 10 … 55 outside the numbers in small grey (only
from L2). Right: a table "hour | right angles", rows 12, 1, 2, …, 11.
- L1: empty table header. No numbers.
- L2: the minute-mark ring labels fade in (0…55), "1 number = 5 min", "quarter turn = 15 min". Numbers: 5, 15.
- L3: hour hand on 4; its tip label "20" highlights. Row "4 o'clock: hour hand on the 20 mark". Numbers: 4, 20.
- L4: two arrows from the 20 mark: +15 → 35, −15 → 5. Table row 4 fills "4:05 · 4:35". Numbers: 15, 35, 5, 4:05, 4:35.
- L5: rows fill fast for the other hours (top to bottom, each row = 2 times) EXCEPT row 11 stays blank; then the 11 row:
  hour hand on 11, "55 + 15 = 70" then "70 → 10" (wrap past 60, a small arc arrow over the 12). Show the two as separate
  rows, never `55 + 15 = 70 = 10`. Numbers: 55, 15, 70, 10.
- L6: row 11 fills "11:10 · 11:40" (times only, no unsaid equation). Numbers: 11:10, 11:40.
- L7: all 12 rows show 2 times each (the full verified list: 12:15 12:45, 1:20 1:50, 2:25 2:55, 3:00 3:30, 4:05 4:35,
  5:10 5:40, 6:15 6:45, 7:20 7:50, 8:25 8:55, 9:00 9:30, 10:05 10:35, 11:10 11:40). A brace on one row "½ hour apart"
  (the line says "half an hour"). Total chip "24 in all". Numbers: 2, 24.
- L8: card "Pick it when: you want every moment, not just the count."

### traps (chapter "Common traps"), 9 lines
Trap cards in red `#ef4343`, one per wrong choice, left; right: a small clock for each.
- L1–L3 (22): "B 22: a normal clock". Right: a SMOOTH clock (grey label "normal clock"), hour hand gliding slowly while the
  minute hand laps it; a lap counter for the minute hand passing the hour hand counts to 11 over 12 hours (fast). L2
  numbers: 11, 12. L3: row `11 × 2 = 22` then a contrast row "jumpy clock: a full lap every hour" in green. Numbers: 11,
  2, 22.
- L4–L5 (11): "A 11: one per lap?" Row `11 × 1 = 11` in red; L5: the minute hand passing BOTH sides of the hour hand
  (two amber spots), "2 per lap". Numbers: 11, 1, 2.
- L6–L7 (23): "C 23: minus one for the end?" Row `24 − 1 = 23` in red; L7: clock at 12:00, both hands up together,
  angle 0°, "no right angle here". Numbers: 23, 24, 1, 12:00, 0. (L6 says "twelve": show "next 12:00".)
- L8–L9 (44): "E 44: a whole day" Row `22 × 2 = 44` in red; L9: "we stop at the next 12:00" stamp. Numbers: 44, 22, 2.

### variant (chapter "Your turn: a straight line"), 2 lines
Variant card: "Same jumpy clock, from 12:00 up to, but not including, the next 12:00. How many times do the hands point
in exactly opposite directions?" Clock shows the frozen hour hand on 2 only (no minute-hand position that's opposite).

### try2 (pause, hold 5)
Pause card with the variant card visible.

### variant-answer (chapter "Straight line: the answer"), 5 lines
- L1: "opposite = half turn = 180°" with a straight-line icon. Numbers: 180.
- L2: big clock, hour hand frozen on 2, minute hand laps once from the 12, stopping just short of the 12 again (no
  false marker at the end).
- L3: from the 2, a half turn clockwise and a half turn anticlockwise both land on the 8: two dashed arcs meeting at ONE
  amber dot. Numbers: none new.
- L4: tiles 12, 1, …, 11 each get "×1". No total.
- L5: "12 times" chip with ✓ in green, chime at end. Numbers: 12.

### recap (chapter "Recap"), 3 lines
- L1: key-idea card line 1 "Split time into pieces where one hand sits still." with the frozen violet hand icon.
- L2: line 2 "Count how often the moving hand reaches each target." with the green lap + two amber dots.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy clock spotting!" />`

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Stuck on the 3?"** (no word shared with the title). Figure: the clock big on
the right, hour hand (violet) on the 3 with a frost/"stuck" glow, minute hand (green) mid-sweep with a motion trail; a
small amber square-corner marker. No answer, no counter, no times.

## Title + thumb options
1. "Jumpy Hour Hand: How Many Right Angles? | AMC 8 Clock Angles" (60) + "Stuck on the 3?"  ← picked
2. "Hour Hand Only Jumps: Count the 90s | AMC 8 Clock Angles" (56) + "Frozen All Day?"
3. "Jumpy Clock, 12 Hours: How Many 90°? | AMC 8 Clock Angles" (57) + "Not a Normal Clock"
4. "This Clock Jumps: How Many Right Angles? | AMC 8 Clock Angles" (61, too long)
5. "A Clock That Jumps: How Many 90° Angles? | AMC 8 Clock Angles" (61, too long)
Pick 1 over 2: "right angles" is what parents search ("clock hands right angles 12 hours"), and "90s" reads oddly.
