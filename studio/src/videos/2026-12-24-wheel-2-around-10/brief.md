# Build brief: 2026-12-24-wheel-2-around-10
AMC 8-style, `amc_practice_amc8_geometry_template:c1-168` (level 5). Answer **6** (choice C, index 2). Variant (wheel radius 3, circle radius 21): **8**.
Parent: `2026-10-30-rolling-ring` (ring INSIDE a hoop → wheel OUTSIDE a circle). TWIN, app only.
Prompt (verbatim): "A wheel of radius 2 rolls without slipping once around the outside of a fixed circle of radius 10. How many full turns does the wheel make?"
Choices A–E: 4, 5, 6, 10, 12. No bank figure. The lengths have NO unit: don't add cm.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920×1080, stage above y ≈ 860.

## Figures (reuse the parent's Ring, Hoop with `plate`, Path, Radius, Counter, Eq; its hoop becomes a filled plate `#f1f3f5`)
- **Pre-pause, OFF-scale** (intro, question, asked, try1): circle radius 190 px, wheel radius 130 px sitting on TOP. Labels "10" and "2" on the
  radii, chip "Not to scale". Scale only uniformly (verify.py: no ruler reading lands nearest 6).
- **After the pause, TRUE scale** (path, watch, slide, traps): 25 px per unit, circle center (500, 474), circle radius 250, wheel radius 50, center path radius 300 (clears the chapter pill).
- **Variant, OFF-scale** (variant, try2, variant-answer): circle radius 180 px, wheel 110 px, labels "21", "3", chip "Not to scale".
- Pose at lap angle t (0 → 2π, wheel starts on top, center goes CLOCKWISE): center = O + 12·(sin t, up cos t); the arrow starts pointing straight DOWN
  at the contact point and turns clockwise by 6t (glued: by t). The parent's `outside` pose starts at the bottom and goes counterclockwise: change both.
- Arrow is down again at t = 60°, 120°, … 360° (6 times); the glued arrow only at 360°. Off-scale figures never show a full lap or a counter.

## Not on screen before
- `path` L1: the center path. Pre-pause: 12 as a radius, 24π, 4π, any turn counter. `path` L6: 6 as a result, ✓ on C.
- `variant-answer` L5: 8 as a result; 24, 48π, 6π only as spoken. Variant and try2 cards: question only.

## Scenes (parent scene → change)
- **intro** (Intro): off-scale figure from frame 0; the wheel rolls a short way (≤ 1/8 lap) and fades back; "?" badge.
- **question** (Question): L2 card + choice row; labels 2 and 10 pulse; "fixed" gets a small pin. L3 highlight "once around the outside", "without slipping",
  "How many full turns". L4 chips pulse in order.
- **asked** (Asked): L1 tire on a road; L2 arrow drawn on a demo wheel; L3 the demo wheel spins once in place, ghost arrow stays.
- **try1**: PauseCard, countdown 5; card + figure + choices stay.
- **floor** (Floor): wheel radius 100 px, rolls 628 px right (clockwise). L3 rim laid flat on the floor = center's move. L4 `2 × π × 2 = 4π`.
  L5 rule card "1 full turn = center moves 1 rim length". L6 the floor bends up into an arc, rule card stays.
- **path** (PathScene): L2 bracket "2" from the circle's edge to the wheel's center. L3 row `10 + 2 = 12`, path draws at radius 12. L4 `2 × π × 12 = 24π`.
  L5 `24π ÷ 4π =`. L6 `= 6` big, C green ✓, strong beat, chime at line end.
- **watch** (Watch): L2 one full lap, counter ticks 1…6 each time the arrow is down again; ghost wheels stay at the six spots. L3 counter pulses at 6.
- **slide** (Slide, plus the rim row of Five2): L2 rows `circle's rim: 20π`, `20π ÷ 4π = 5`. L3 small counter card "arrow: 6" beside "rims: 5", gap marked "?".
  L4 glue drop on the contact spot. L5–L6 glued wheel slides one lap, dot on the touching spot, arrow counter 0 → 1 on returning to the top.
  L7 two clockwise arrows, roll and trip (same way, so add), then row `5 + 1 = 6` ("rolling" purple, "trip" green). L8 pill "Fast check".
- **traps** (Traps + TrapPic): L1 B `20π ÷ 4π = 5`, "+1 trip" missing. L2 A `10 − 2 = 8`, `16π ÷ 4π = 4`, picture: wheel inside, path radius 8.
  L3 the inside wheel ✗, outside wheel ✓, "+" not "−". L4 E `24π ÷ 2π = 12`. L5 small wheel radius 1 → `2π`, ours radius 2. L6 D `20π ÷ 2π = 10`.
- **variant** / **try2** (Variant): L1 label 3, L2 label 21 and "How many full turns?". Countdown 5.
- **variant-answer** (VariantAnswer): L2 `21 + 3 = 24`. L3 `2 × π × 24 = 48π`, `1 turn → 6π`. L4 `48π ÷ 6π =`. L5 `= 8` green, chime at line end. L6 `21 ÷ 3 = 7`, `7 + 1 = 8` ✓.
- **recap** (Recap): L1 rule card. L2 circle + wheel + path, "path radius = big + small". L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps, one line each
A 4 = path radius 10 − 2 (rolling inside) · B 5 = rims only, 20π ÷ 4π · D 10 = 20π ÷ 2π · E 12 = 24π ÷ 2π (rim of a radius-1 wheel).

## Thumb
Chip "AMC 8 Practice", hook **"Once Around…?"** (last word red). Off-scale circle + wheel on top with its arrow, labels "10" and "2", a curved "?" arrow.
No center path, no turn counter, no number of turns. The parent's thumb draws the wheel INSIDE (trap A here): don't reuse its figure.

## As built (differences)
- Question, asked and try1 share one layout: card + choice row on the left, off-scale figure on the right; demo wheel / countdown below the choices.
- floor L6: the floor bends down into a hill (a track like the circle's rim) and the wheel rolls back up to its top.
- traps: no five cards; one choice row on top (chips struck as spoken), one picture + equation per trap at 20 px per unit.
- variant-answer stays off-scale (180 / 110 px) with the center path drawn, chip "Not to scale" top left.
- watch: the lap starts in L1 ("watch") so that turn 6 lands on "Six" in L3.
- slide L2 and traps L2 show where 20π and 16π come from (2 × π × 10, 2 × π × 8).
