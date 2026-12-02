# Build brief: 2026-12-01-mirror-hands-after-two

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-594` (difficulty 5). Answer **600/13**
(choice C, index 2; ≈ 46.15 min). Variant (between 4:00 and 5:00) answer **480/13** (≈ 36.92 min).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin:** `2026-12-01-hands-race-to-twelve` (noon–1 PM, "closer to the 12") uses the same equal-angle idea with
"speed times time" and "work backwards from one". This video deliberately uses different routes: Solution 1 = the two
clockwise angles add to a full turn (360°), Solution 2 = minute marks (60 marks, no degrees). Don't copy that video's visuals.

Bank prompt (verbatim on the question card): "Between 2:00 and 3:00, there is one time when the hour hand and the minute
hand of a clock are the same distance from the 12, one on each side of it. How many minutes after 2:00 does this happen?"
Choices (in this order, lettered A–E): \(\dfrac{120}{11}\), \(\dfrac{540}{13}\), \(\dfrac{600}{13}\), \(\dfrac{600}{11}\), \(\dfrac{720}{13}\).

Hook pattern: **surprise claim** ("Fold Iris's clock through the twelve. Just once after two, the hands match up!").
Iris appears only in the intro (the bank prompt names nobody). No size claim, no method, rules out no choice.

## Global rules
- Never show 600/13, ≈46, "2:46", ≈83°, a ✓ on choice C, or the clock at the answer time before sol1-mirror L6.
  "300" and "13t/2" first appear in sol1-mirror L4; the full equation in L3.
- Never show the variant's answer 480/13, "240", "≈37" or the 4:00 answer-time clock before variant-answer L3/L4
  ("240" from L3, 480/13 from L4). The variant and try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): the clock shows **2:00 only** (hour hand on the 2, minute hand on the
  12). No 360, no "add to", no 13, no mirrored ghost hand at any other time.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` for every fraction (never `\tfrac`), longest row ends before x ≈ 1880.
  Never chain equations (`6t+60+t/2=360` and `13t/2=300` are separate rows). No "≡", no "mod".
- Answer reveals (sol1-mirror L6, variant-answer L4): chime at the END of the line; each is its own line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Angles are measured clockwise from 12 everywhere (write "clockwise from 12" as a small label once per scene that uses angles).

## Shared visual: the clock
Clock face center (960, 470), radius 300 (scale/move as needed; coordinates below are for this size), 12 numerals, 60
minute ticks (every 5th thicker). Hour hand length 170, thick, text color `#333333`; minute hand length 250, thinner,
primary `#0cc281`. Fold line: dashed vertical through the center from 12 to 6 (secondary `#7b61ff`).
Angle θ clockwise from 12 → tip (960 + r·sin θ, 470 − r·cos θ).
- 2:00: hour tip (1107, 385) [60°], minute tip (960, 220) [0°].
- Answer 2:46 2/13 (only from sol1-mirror L6): hour tip (1129, 450) [83.08°], minute tip (712, 440) [276.92°]. The two
  hands are exact mirror images across the fold line; draw two equal green arcs (from 12 to each hand).
- Generic "t" illustration (sol1-mirror L1–L2 only, labelled `t`, NOT a number): hour tip (1127, 440) [80°], minute tip
  (743, 595) [240°]. Clearly NOT mirror images (different arc lengths); don't label its time.
- Variant 4:00: hour tip (1107, 555) [120°]. Variant answer (variant-answer L4 only): hour (1073, 597) [138.46°],
  minute (794, 657) [221.54°].
No figure scale issue: no lengths are labelled; the only risk is showing the answer-time clock early (see global rules).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the clock at 2:00, big, center. The dashed fold line draws down through 12–6 on "Fold"; the left half of the face
does a gentle half-fold wobble (paper-fold shimmer, returns flat). A "Just once?" pill near "Just once". A small name tag
"Iris's clock". Numbers on screen: 12, 2 (clock numerals only).

### question, 5 lines
Clock shrinks to the left (center ≈ (420, 470), radius ≈ 230). The full prompt card appears on the right on L1 ("Hi, I'm
Vantee.") WITH the A–E choice row underneath, so the full question and choices are on screen by ~8 s.
- L2: highlight "Between 2:00 and 3:00". Numbers: 2, 3.
- L3: highlight "same distance from the 12, one on each side". Numbers: 12.
- L4–L5: choice chips pulse one at a time as read: A 120/11, B 540/13 (L4); C 600/13, D 600/11, E 720/13 (L5).

### asked, 2 lines
- L1: on the clock (2:00), a green arc from 12 clockwise to the hour hand, then a matching arc counterclockwise from 12
  with an empty hand slot "?" (no specific position, just the arc direction arrows: "clockwise" / "counterclockwise"
  labels). Numbers: 12.
- L2: the fold line glows; label "mirror twins". Numbers: 12, 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-speeds (chapter "Solution 1: angles make a full turn"), 4 lines
Clock left (center ≈ (480, 480), r ≈ 260), equation rows on the right (x ≈ 1000–1860).
- L1: minute hand sweeps once around (ghost trail); rows `360° per hour`, `360 ÷ 60 = 6° per minute`. Numbers: 360, 6.
- L2: hour hand nudges from 2 toward 3 (30° wedge shaded); rows `30° per hour`, `\dfrac{1}{2}° per minute`. Numbers: 30, 1/2.
- L3: 2:00 clock, a shaded wedge 12→2 labelled `60°` "head start". Numbers: 60, 2.
- L4: rows `hour hand: 60 + \dfrac{t}{2}` and `minute hand: 6t` (clockwise from 12). Numbers: 2, 60, 6.

### sol1-mirror, 7 lines
- L1: clock at the generic `t` illustration (see above). Minute hand's angle `6t` drawn as a long clockwise arc; then
  the short gap arc from the minute hand back up to 12 highlighted, labelled `360 − 6t`. Numbers: 360, 6.
- L2: the gap arc is copied, flips across the fold line and lands on the hour hand's side; row
  `360 − 6t = 60 + \dfrac{t}{2}`, then the note "the two angles add to a full turn" with a 360° ring. No new numbers.
- L3: row `6t + 60 + \dfrac{t}{2} = 360`. Numbers: 6, 60, 360.
- L4: `− 60` on both sides; new row `\dfrac{13t}{2} = 300` (separate row). Numbers: 60, 13, 300.
- L5: tags `× 2` and `÷ 13` beside the row; then `t = ` with an empty box. Numbers: 2, 13. (No 600 yet.)
- L6: box fills `\dfrac{600}{13}` minutes; choice chip C turns green ✓ (strong motion beat); chime at line end.
  Numbers: 600, 13.
- L7: clock animates to the answer time (hands at the answer coordinates); row `≈ 46 minutes`; two equal green arcs
  labelled `≈ 83°` each side of the fold. Numbers: 46, 83.

### sol2 (chapter "Solution 2: count minute marks"), 8 lines
Clock with the 60 minute ticks emphasized; equation rows on the right.
- L1: ticks light up around the face with a counter to `60 marks`. Numbers: 60.
- L2: minute hand steps one tick; row `minute hand: 1 mark per minute`. Numbers: 1.
- L3: rows `hour hand: 5 marks per hour` and `\dfrac{1}{12} mark per minute`. Numbers: 5, 1/12.
- L4: 2:00 clock, hour hand's tick labelled `mark 10` (minute hand on mark 0). Numbers: 10.
- L5: mirror pairs across the fold line: ticks 10 ↔ 50 joined by a horizontal bracket, then 15 ↔ 45; rows `10 + 50 = 60`,
  `15 + 45 = 60`. Numbers: 10, 50, 15, 45, 60.
- L6: row `t + 10 + \dfrac{t}{12} = 60`. Numbers: 10, 12, 60.
- L7: row `\dfrac{13t}{12} = 50` (own row), then `t = \dfrac{600}{13}` with a small "same answer" check mark. Numbers: 13, 12, 50, 600.
- L8: "When to use it" pill: "Skip degrees: count minute marks". No numbers.

### traps (chapter "Common traps"), 9 lines
One red trap card per wrong choice, headed by the choice letter and value; voiced card full opacity, others dimmed.
- L1–L3 (D 600/11): L1 row `300 ÷ \dfrac{11}{2} = \dfrac{600}{11}` (red). Numbers: 600, 11, 300, 2.
  L2: tag "catch-up speed: one hand chasing the other", row `6 − \dfrac{1}{2} = \dfrac{11}{2}`. Numbers: 11, 2.
  L3: two arrows converging on the 12 from opposite sides; green row `6 + \dfrac{1}{2} = \dfrac{13}{2}`; strike the red
  `300 ÷ \dfrac{11}{2}` row. Numbers: 6, 1/2, 13, 2.
- L4–L5 (E 720/13): L4 the 60° head-start wedge flashes then vanishes (red "missing"). Numbers: 720, 13, 60.
  L5: row `6t + \dfrac{t}{2} = 360` with tag "a clock starting at 12:00, not 2:00". Numbers: 6, 2, 360, 12.
- L6–L7 (A 120/11): L6 row `\dfrac{120}{11} ≈ 10.9` → show as "just under 11 minutes". Numbers: 120, 11.
  L7: mini clock with both hands overlapping just past the 2 (same side of the fold line, tag "same side ✗").
  No new numbers.
- L8–L9 (B 540/13): L8 hour hand drawn at the 3 (red ghost). Numbers: 540, 13, 3.
  L9: rows `90° head start?` (red) vs `60°` (green); then `6t + 90 + \dfrac{t}{2} = 360` gives `\dfrac{540}{13}` — show
  only the red 90° row and the green 60° row (don't add the 540 derivation; it is verified, not spoken). Numbers: 90, 2, 60.

### variant (chapter "Your turn: after four o'clock"), 2 lines
Clock at 4:00 (hour hand on the 4, minute hand on the 12), fold line dashed. L1 label "between 4:00 and 5:00"
(Numbers: 4, 5). L2: "same distance from 12, one on each side · minutes after 4:00?" (Numbers: 12, 4). No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "After four o'clock: the answer"), 5 lines
- L1: 120° head-start wedge 12→4 shaded. Numbers: 4, 120.
- L2: row `6t + 120 + \dfrac{t}{2} = 360`. Numbers: 6, 120, 2, 360.
- L3: row `\dfrac{13t}{2} = 240`; tags `× 2`, `÷ 13`; `t = ` empty box. Numbers: 13, 2, 240.
- L4: box fills `\dfrac{480}{13}` minutes, green badge; clock moves to the variant answer coordinates with equal green
  arcs; chime at line end. Numbers: 480, 13.
- L5: rows `t + 20 + \dfrac{t}{12} = 60` and `\dfrac{13t}{12} = 40` (separate rows), green check. Numbers: 20, 12, 60, 13, 40.

### recap (chapter "Recap"), 3 lines
- L1: card "Mirror across the 12 → clockwise angles add to 360°" with the folded clock icon. Numbers: 12, 360 (the voice
  says "full turn": show "a full turn (360°)").
- L2: card "angle = head start + speed × time" (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Fold the Clock?"** (no title words). Figure: the 2:00 clock, big, with the dashed
fold line through 12–6 and a small "2:?? " tag. Never 600/13, never the answer-time hands, no choice row.

## Title + thumb pairs (picked: 1)
1. `Mirror Hands Between 2 and 3: When? | AMC 8 Clock Angles` (56) / "Fold the Clock?"
2. `Clock Hands Mirror After 2:00: When? | AMC 8 Clock Angles` (57) / "Same Distance?"
3. `Same Distance From 12, After 2:00? | AMC 8 Clock Problem` / "One Each Side?"
4. `2:00 to 3:00: When Do the Hands Mirror? | AMC 8 Clock` / "Fold It?"
5. `Hour and Minute Hands Mirror Once | AMC 8 Clock Angles` / "When Exactly?"
Pick 1 over 2: "Between 2 and 3" carries the problem's numbers in plain words and reads as the puzzle; 2 repeats "After 2:00"
with nothing new. Query test: "AMC 8 clock angle problem", "clock hands mirror image", "hour minute hand same distance
from 12" → "clock", "hands", "mirror", "AMC 8", "12" all in title or description line 1.

## meta.json
Written at `videos/2026-12-01-mirror-hands-after-two/meta.json`; the builder adds the chapter lines to the description.
