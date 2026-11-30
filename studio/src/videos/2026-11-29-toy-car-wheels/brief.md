# Build brief: 2026-11-29-toy-car-wheels

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-724` (difficulty 5). Answer **5** (choice C,
index 2). Variant (track curves only RIGHT, wheels 12 cm apart, radius 3 cm, extra turns of each LEFT wheel) answer **4**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; π lines have caption overrides. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A toy car drives once around a closed track and ends where it started,
facing the same way. The track only goes straight or curves to the left. The car's left and right wheels are 10 cm apart,
and every wheel has a radius of 2 cm. How many more full turns does each right wheel make than each left wheel?"
Choices (in this order, lettered A–E): (A) 0, (B) 1, (C) 5, (D) 10, (E) 20. The bank has no figure: draw ours (below).

Hook pattern: **person + guess-first** ("Kiran's toy car does one lap. Guess: how many extra spins on the right?").
"More … right wheels" is already in the question, so it rules nothing out; no size claim, no method named.

Neighbour: `2026-11-29-coin-racetrack-lap` (coin rolling around a track) is a different problem; keep this video's look
(top-down toy car, two wheel lanes) distinct from it.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (by question L2 at the latest; the intro is 1 line).
- Never show 5 / "5 turns" / a ✓ on choice C, `20π ÷ 4π = 5`, or `= 5` anywhere before sol1-wheel L3. The `20π` total first
  appears at sol1-total L3; `4π` (wheel rim) first at sol1-wheel L1.
- Never show 4 / `24π ÷ 6π = 4` before variant-answer L4; the variant and try2 cards show only the variant question
  (no choices). Don't show `24π` or `6π` before variant-answer L2.
- Pre-pause scenes (intro, question, asked, try1) show no π, no lane-length comparison, no "outside lane" labels.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write "× 2π × 10", "÷", fractions with `\dfrac`.
- Answer reveals (sol1-wheel L3, variant-answer L4): chime at the END of the line; they are their own short lines.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`. Right wheels / outside lane = primary `#0cc281`,
  left wheels / inside lane = secondary `#7b61ff` — keep these two colors for the two sides in every scene.

## Off-scale figure (checked in verify.py)
Top view. Real ratio wheel spacing : wheel radius is 10 : 2, which a kid could measure off the picture to get 5. Draw it OFF
scale: wheels as rounded rectangles **64 px long (= diameter) × 24 px wide**, left and right wheel centre lines **76 px
apart** (implied spacing/radius 2.375, nearest choice 1, not 5). Car body: rounded rect ~110 × 100 px (length × width),
toy-like, nose marked (headlights / arrow). Never draw a 10 cm or 2 cm ruler bar; the "10 cm" / "r = 2 cm" are labels
with thin dimension arrows only.

## Shared visual: the track (full-stage coordinates; scale the whole group to fit a box when a card shares the stage)
Convex rounded quadrilateral, driven **anticlockwise on screen** (along the bottom to the right, up the right side, left
across the top, down the left side), so every bend is a LEFT turn. Corner turns 114.2° + 74.7° + 102.2° + 68.9° = 360°.
- Centre line: `M 689 733 L 1259 775 A 80 80 0 0 0 1340 722 L 1426 482 A 130 130 0 0 0 1320 309 L 845 248 A 95 95 0 0 0 749 297 L 601 571 A 110 110 0 0 0 689 733 Z`
- Right-wheel (outside) lane, +38: `M 687 771 L 1256 813 A 118 118 0 0 0 1376 735 L 1462 495 A 168 168 0 0 0 1325 272 L 849 211 A 133 133 0 0 0 716 279 L 567 553 A 148 148 0 0 0 687 771 Z`
- Left-wheel (inside) lane, −38: `M 692 695 L 1262 738 A 42 42 0 0 0 1305 710 L 1390 469 A 92 92 0 0 0 1315 347 L 840 286 A 57 57 0 0 0 782 315 L 634 589 A 72 72 0 0 0 692 695 Z`
Road = grey band (stroke ~130 px, `#e6e8ec`) under the centre line; lanes as dashed thin lines, only shown from sol1 on.
Car starts at the bottom straight around (900, 750) heading right, moves along the centre line with `getPointAtLength`,
rotated to the tangent. The straights are not parallel and the corners differ on purpose (no accidental right angles).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the track (full size) with the car on the bottom straight; on "one lap" the car starts driving (one lap takes the
whole intro, ending back at the start facing right). A "Guess first!" pill on "Guess". Small "Kiran" name tag on the car.
Wheels: right ones outlined `#0cc281`, left ones `#7b61ff`. No numbers on screen.

### question, 5 lines
L1 ("Hi, I'm Vantee."): track group shrinks to the left (box ~x 60–860), prompt card appears on the right with the A–E choice row
under it (full card + choices on screen here, ≈ 5–6 s).
- L2: highlight "once around a closed track … facing the same way"; the car does a quick ghost lap.
- L3: highlight "straight or curves to the left" and "10 cm apart"; on the car a dimension arrow between left and right wheel
  centre lines labelled `10 cm`. Numbers: 10.
- L4: highlight "radius of 2 cm"; zoom inset of one wheel (side view circle) with radius label `r = 2 cm`. Numbers: 2.
- L5: choice chips pulse one by one as read: 0, 1, 5, 10, 20.

### asked, 3 lines
"What we know" panel, rows appear per line:
- L1: "1 lap · back at the start · facing the same way" (the car icon with a ↺ loop). Numbers: 1.
- L2: "Every bend turns LEFT" with a left-curving arrow, and a struck-out right arrow "no right turns".
- L3: goal row: "right wheel turns − left wheel turns = ?" (green and purple words).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choices still visible, calm.

### sol1-straight (chapter "Solution 1: bend by bend"), 2 lines
Track back to full stage, lanes now drawn (outside lane green dashed, inside purple dashed).
- L1: highlight the bottom straight; the car drives along it.
- L2: two equal bars (green and purple) grow beside the straight with an "=" between them; tag "gap 0". No other numbers.

### sol1-bend, 6 lines
Switch to a zoom panel: ONE half-circle bend (a separate diagram, NOT the track): centre O, inside arc radius 30 (purple),
outside arc radius 40 (green), the car mid-bend. Draw these off-scale-safe (they are an example, not the question).
- L1: two runners on a curved running track, outside lane longer (small icon). No numbers.
- L2: the car on the bend; the outside arc lights green: "right wheels: outside lane".
- L3: half-circle bend appears; label `r = 30` on the purple arc. Numbers: 30 (and "half").
- L4: row `left: ½ × 2π × 30 = 30π`. Numbers: 2, 30, 30π.
- L5: radius line extends by a green `+10` to `r = 40`; row `right: ½ × 2π × 40 = 40π`. Numbers: 10, 40, 2, 40π.
- L6: row `gap: 40π − 30π = 10π = ½ × 2π × 10`; the 30 fades/greys, the 10 glows. Numbers: 10π, 2, 10, 30.

### sol1-total, 3 lines
Back to the track. Each of the 4 corners gets a small wedge showing its share of a turn (no degree numbers needed).
- L1: generic row `gap on a bend = (its share of a full turn) × 2π × 10`. Numbers: 2, 10.
- L2: the four wedges fly to the centre and join into one full circle labelled "1 full turn" (motion beat). Numbers: 1.
- L3: row `1 × 2π × 10 = 20π` beside the outside lane: "right wheels roll 20π cm farther". Numbers: 1, 2, 10, 20π.

### sol1-wheel, 3 lines
- L1: side-view wheel (r = 2) rolls one turn along a line, unrolling its rim as a green segment labelled `2π × 2 = 4π`.
  Numbers: 2, 4π.
- L2: row `20π ÷ 4π = ?` with the 20π strip cut into 4π pieces (pieces appear but are NOT counted out loud / no count label).
  Numbers: 20π, 4π.
- L3: `= 5` lands; choice C (5) chip turns green with ✓ (strong motion beat), chime at line end. Numbers: 5.

### sol2 (chapter "Solution 2: spin in place"), 5 lines
- L1: three different tracks (small thumbnails: the quad, a stadium, a blob — all left-turning) side by side, each
  with a "same answer" tag. Numbers: 1 ("Solution 1" label).
- L2: a circle track that shrinks smoothly until the inside lane radius is 0; the car ends pivoting on its left wheels.
- L3: left wheels stay on a dot (purple), right wheels trace a green circle; radius arrow `10`. Numbers: 10.
- L4: row `2π × 10 = 20π`, `20π ÷ 4π = 5` (allowed: after the reveal). Numbers: 2, 10, 20π, 4π, 5.
- L5: "When to use it" pill: "The answer can't depend on the shape → try the simplest case". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1–L2 (A, 0): card "same distance on both sides → 0". L2: green ✓ on the straight ("true here"), then a bend where the
  outside green arc is visibly longer; strike the "→ 0". Numbers: 0.
- L3–L4 (B, 1): card "the car turns 1 time → 1?". L4: a car with a ↺ "1 turn" next to a tiny wheel rolling along a 20π strip
  (no count shown); strike. Numbers L3: 1. L4: 1, 20π.
- L5–L6 (D, 10): row `20π ÷ 2π = 10` (red). L6: wheel rim `2π × 2 = 4π` and a half-wheel showing `2π = ½ turn`; strike the
  red row. Numbers L5: 10, 20π, 2π. L6: 2, 4π, 2π, ½.
- L7–L8 (E, 20): `20π` with the π crossed out → `20` (red). L8: label "20π cm = a distance", arrow to `÷ 4π`. Numbers L7:
  20, 20π. L8: 20π, 4π.

### variant (chapter "Your turn: a right-turn track"), 2 lines
Mirror the track left-right (so it is driven clockwise on screen: every bend a RIGHT turn); car heading right on the
bottom straight. L1: "RIGHT turns only" + dimension `12 cm`. L2: wheel inset `r = 3 cm`, question "Extra turns of each LEFT
wheel?". Numbers: 12, 3. No answer, no 24π, no 6π.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Right-turn track: the answer"), 4 lines
- L1: the left (purple) lane is now the outside one; corner wedges join into "1 full turn". Numbers: 1.
- L2: rows `2π × 12 = 24π` and `2π × 3 = 6π`. Numbers: 2, 12, 24π, 3, 6π.
- L3: row `24π ÷ 6π = ?`. Numbers: 24π, 6π.
- L4: `= 4`, green badge "4 more turns", chime at line end. Numbers: 4.

### recap (chapter "Recap"), 3 lines
- L1: card "1 full lap → the outside wheels roll 1 extra circle". The pivot picture (green circle round a purple dot).
  Numbers: 1.
- L2: card "radius = wheel spacing · ÷ one wheel's rim · the shape never matters". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy driving!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Left vs Right?"**. Figure: the track, big, with the car on a bend, its right
wheels green and left wheels purple, a "?" by each side. Off-scale car (as above). Never 5, no choice row, no π.

## Title options (title + thumb hook)
1. **Toy Car Track: How Many Extra Wheel Turns? | AMC 8 Geometry** (58) + "Left vs Right?"  ← picked
2. Wheels 10 cm Apart, One Lap: Extra Turns? | AMC 8 Geometry (58) + "Left Turns Only!"
3. Kiran's Toy Car: Extra Turns on the Right? | AMC 8 Geometry (59) + "One Lap. Which Wheel?"
4. Toy Car Laps a Track: Which Wheels Spin More? (62, too long) + "Count the Spins"
5. One Lap, Left Turns Only: Extra Wheel Spins? | AMC 8 Geometry (61, too long) + "Same Spins?"
Picked 1 over 2: "toy car", "wheel" and "turns" are the words a parent/kid searches ("AMC 8 car wheel turns problem"),
and it reads on its own in ~40 chars; 2 leads with a number that means nothing before you know the puzzle.

## meta.json — written at videos/2026-11-29-toy-car-wheels/meta.json (builder appends the chapter lines from tts.py to
the description, before "Sound effects: Freesound (CC0)." if SFX are used).
