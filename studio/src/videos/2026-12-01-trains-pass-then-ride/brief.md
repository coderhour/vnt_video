# Build brief: 2026-12-01-trains-pass-then-ride

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-107` (difficulty 5). Answer **30** (choice C,
index 2). Variant (240 km, 1 h and 4 h after meeting, speed of the train from Y) answer **40**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Two trains leave cities \(X\) and \(Y\) at the same time and travel toward
each other. The cities are \(300\) km apart. After they meet, the train from \(X\) takes \(4\) more hours to reach \(Y\),
and the train from \(Y\) takes \(9\) more hours to reach \(X\). What is the speed of the train from \(X\), in km per hour?"
Choices (in this order): A 20, B 25, C 30, D 36, E 45. Bank has no SVG: draw the route yourself (below).

Hook pattern: **real-world setup** (one story line, then the question): "Hana's train passes another, then rides four
more hours. How fast is her train?" Hana rides the train from X (said in asked L1). No size claim, no method, no choice ruled out.

Near-twin: `2026-11-19-trail-walkers-pass` uses the same key idea (hikers, 20/16 min → 25). This video deliberately uses
different routes (compare the parts train by train → t² = 36; then test a choice) and different visuals (a rail route
with two colored parts, not a trail). Don't reuse that video's layout or wording.

## Global rules
- **Full question card AND the five-choice row on screen by ~8 s**: bring the prompt card and the choice chips in at the
  start of `question` (L1 "Hi, I'm Vantee."), then highlight each phrase/chip as it is spoken.
- Never show 30, a ✓ on the 30 chip, "10 hours", "t = 6", "6 hours", 180, 120 or 20 km/h before sol1-answer. 36 / "t × t"
  first appear in sol1-answer L1; "6" first in sol1-answer L2; "10" in L3; 30 in L5 (the reveal).
- Never show the variant's answer 40, "t = 2" or "6 hours" before variant-answer.
- Pre-pause scenes (intro, question, asked, try1): no t, no green/purple coloring, no meeting time, no part lengths.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (write `t × t = 4 × 9` then a new row `= 36`, never `t×t=4×9=36` with extra pieces). Fractions with `\dfrac`, never `\tfrac`.
- Answer reveals (sol1-answer L5, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. Green part = primary `#0cc281`, purple
  part = secondary `#7b61ff` (the narration calls them "green" and "purple", so these colors are mandatory).

## Shared visual: the route
A horizontal track from X (x = 260) to Y (x = 1660) at y ≈ 360, thick grey line (10 px) with city dots/labels "X" and
"Y" (≥ 56 px) at the ends, "300 km" brace under the full track. Two small train icons (simple rounded rectangles
with windows; Hana's train has a small "Hana" tag) start at X (facing right) and at Y (facing left).
Meeting point M: **before the pause draw M at 45 % of the track from X (x = 890)**, NOT at the true 60 % (x = 1100).
verify.py checks that the 45 % drawing doesn't point at 30. M slides to the true 60 % at sol2 L3 (when 180/120 are spoken),
and stays there for traps.
After-meeting arrows: from M to Y an arrow labelled "+4 h" (above the track, Hana's train), from M to X an arrow labelled
"+9 h" (below the track, other train). Keep these labels in their own slots above/below the track.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the route, both trains already moving toward each other (gentle motion only; they meet at M at ~2 s, then
Hana's train continues toward Y and a "+4 h" tag pops beside it). Numbers on screen: 4. No 9, 300 or choices yet
(they come in the question scene, by ~8 s).

### question, 7 lines
Route shrinks to the top (y ≈ 180, scale 0.7); prompt card below it and the choice row (chips A–E) under the card,
both in on L1.
- L1 "Hi, I'm Vantee.": card + chips appear.
- L2: highlight "leave cities X and Y at the same time". Numbers: none new (the "2" in "two trains" stays as text).
- L3: highlight "toward each other" and "300 km"; the 300 km brace on the route lights up. Numbers: 300.
- L4: highlight the X-train sentence; "+4 h" arrow pulses. Numbers: 4.
- L5: highlight the Y-train sentence; "+9 h" arrow appears/pulses. Numbers: 9.
- L6: highlight the question sentence.
- L7: chips 20, 25, 30, 36, 45 pulse one by one as spoken.

### asked, 2 lines
Right panel "What we know".
- L1: "Hana = train from X" tag on her train; rows "300 km apart", "+4 h (from X)", "+9 h (from Y)". Numbers: 300, 4, 9.
- L2: rows "meeting time: ?" and "each part: ?" in grey, then a goal pill "speed of Hana's train = ?".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-parts (chapter "Solution 1: compare the parts"), 5 lines
Route big, center (y ≈ 300). M still at x = 890.
- L1: M dot + label "M" drops in.
- L2: segment X→M recolors green, M→Y purple (labels "green", "purple" in their colors under each part).
- L3: a clock chip "t hours" appears at M; Hana's train slides X→M along green, the other train Y→M along purple,
  side by side in time. Variable t in italic.
- L4: Hana's train continues M→Y along purple; tag "purple: 4 h" (Hana). Numbers: 4.
- L5: the other train continues M→X along green; tag "green: 9 h" (other). Numbers: 9.

### sol1-ratio, 4 lines
Route at top (scale 0.7). Two-column table below: columns "green" | "purple", rows "Hana's train" and "other train".
- L1: Hana row fills: green `t h`, purple `4 h`. Numbers: 4.
- L2: row `\dfrac{\text{green}}{\text{purple}} = \dfrac{t}{4}` (in Hana's row color). Numbers: 4.
- L3: other-train row fills: green `9 h`, purple `t h`; then row `\dfrac{\text{green}}{\text{purple}} = \dfrac{9}{t}`. Numbers: 9.
- L4: both fractions slide together into one big row `\dfrac{t}{4} = \dfrac{9}{t}` (the aha beat). Numbers: 4, 9.

### sol1-answer, 5 lines
- L1: cross-multiply arrows on the big row; new row `t × t = 4 × 9`, then next row `t × t = 36`. Numbers: 4, 9, 36.
- L2: row `6 × 6 = 36`, then `t = 6`; the clock chip at M now reads "6 h". Numbers: 6, 36.
- L3: under Hana's train: "6 h + 4 h = 10 h" along the full track, 300 km brace highlighted. Numbers: 6, 4, 10, 300.
- L4: row `speed = \dfrac{300}{10}` (no result yet). Numbers: 300, 10.
- L5: `= 30 km/h`; chip C (30) turns green with ✓ (strong motion beat). Chime at line end. Numbers: 30.

### sol2 (chapter "Solution 2: test a choice"), 6 lines
Route center-top; a "Test: 30 km/h" pill.
- L1: pill appears on chip 30. Numbers: 30.
- L2: rows `\dfrac{300}{30} = 10 \text{ h}`, then `10 − 4 = 6 \text{ h}` (meet at hour 6). Numbers: 30, 300, 10, 4, 6.
- L3: **M slides from 45 % to the true 60 % (x = 1100)**; green labelled "180 km", purple "120 km"; row `30 × 6 = 180`.
  Numbers: 6, 180, 120 (30 already on screen).
- L4: row `\dfrac{120}{6} = 20 \text{ km/h}` on the other train. Numbers: 120, 6, 20.
- L5: row `\dfrac{180}{20} = 9 \text{ h}` with a green ✓ next to the "+9 h" arrow. Numbers: 180, 20, 9.
- L6: "When to use it" pill: "friendly choices → test one". No new numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, others dimmed. The route
(M at 60 %, 180/120 labels) stays small at the top for reference.
- L1 (A, 20): card "A: 20 = other train's speed" with the other train highlighted; arrow to the question's "train from X".
  Numbers: 20.
- L2 (B, 25): rows `\dfrac{300}{6} = 50` (closing speed), then `\dfrac{50}{2} = 25`. Numbers: 25, 50 (300, 6 already shown
  in this video; you may show them in the row). Strike the 25 row red.
- L3: the two leftover tags "4 h" vs "9 h" side by side, unequal; tag "not equally fast". Numbers: 4, 9.
- L4 (D, 36): row `4 × 9 = 36` with a red "stopped here" tag. Numbers: 36, 4, 9.
- L5: relabel: `t × t = 36` → `t = 6 h` (green). Numbers: 36, 6.
- L6 (E, 45): green part (180) flashes with Hana's train on it; row `\dfrac{180}{4} = 45` in red. Numbers: 45, 180, 4.
- L7: Hana's train jumps to purple (120) with "+4 h"; strike the `180/4` row. No new numbers.

### variant (chapter "Your turn: one hour and four"), 3 lines
New small route: X—Y "240 km", "+1 h" arrow (from X train) and "+4 h" arrow (from Y train); M drawn at the midpoint
(true point is 2/3 from X; the midpoint is fine as it isn't a ruler for 40). No choices.
- L1: route + "240 km". Numbers: 240.
- L2: "+1 h", "+4 h". Numbers: 1, 4.
- L3: goal pill "speed of the train from Y = ?".

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One hour and four: the answer"), 4 lines
- L1: rows `t × t = 1 × 4`, then `t × t = 4`, then `t = 2 h`. Numbers: 1, 4, 2.
- L2: "2 h + 4 h = 6 h" under the Y train across the whole route. Numbers: 2, 4, 6, 240.
- L3: row `speed = \dfrac{240}{6}`. Numbers: 240, 6.
- L4: `= 40 km/h` in green (motion beat), chime at line end. Numbers: 40.

### recap (chapter "Recap"), 2 lines
- L1: big card: `(\text{meeting time})^2 = (\text{after-meeting time 1}) × (\text{after-meeting time 2})`, with the
  example `6 × 6 = 4 × 9` underneath. Numbers: 6, 4, 9.
- L2: `<SignOff start={at("recap", 1, 0.1)} text="All aboard!" />`.
  Sign-off line exact text: "Next time you ride a train, picture where it meets the one coming back. All aboard!"

## Thumbnail (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"How Fast?"** (shares no word with the title). Figure: the route, big, with the
two trains, M at 45 % (off-scale), "+4 h" and "+9 h" arrows, "300 km". No answer, no t = 6, no choices, no captions.

## Titles (title + thumb hook pairs)
1. "Two Trains Meet, Then 4 h and 9 h More | AMC 8 Rate Problem" + "How Fast?" ← **picked**
2. "Trains Pass, Then 4 h and 9 h to Go | AMC 8 Rate Problem" + "Her Speed?"
3. "300 km Apart, Trains Meet: Then 4 h vs 9 h | AMC 8 Rates" + "Find the Speed"
4. "Two Trains Toward Each Other: 4 h, 9 h Left | AMC 8 Rates" + "How Fast, Hana?"
5. "4 More Hours, 9 More Hours: Train Speed? | AMC 8 Rate Problem" (61 chars, too long) + "Who's Faster?"
Why #1 over #2: "Trains Meet" matches what parents search ("two trains meet problem"), and "Rate Problem" is the stronger
search tail; the thumb "How Fast?" carries the question the title leaves open.
Query test: "AMC 8 two trains meet problem", "trains toward each other speed 4 hours 9 hours" → "Two Trains Meet", "4 h",
"9 h", "AMC 8 Rate Problem" in the title; "toward each other", "speed" in description line 1.
