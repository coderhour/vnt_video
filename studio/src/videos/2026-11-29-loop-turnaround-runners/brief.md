# Build brief: 2026-11-29-loop-turnaround-runners

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-159` (difficulty 5). Answer **4** (choice B,
index 1). Variant (300 m loop, Ben 150 m ahead, Ann 4 m/s, Ben 2 m/s, first 8 minutes) answer **5**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Ann and Ben run clockwise on a \(400\) meter loop. Ben starts \(200\) meters
ahead of Ann. Ann runs \(5\) meters per second and Ben runs \(3\) meters per second, and they start at the same moment.
Each time they are at the same spot, Ann at once turns around and runs the other way, while Ben keeps running clockwise.
In the first \(9\) minutes, how many times are they at the same spot?"
Choices (in this order, lettered A–E): 3, 4, 5, 6, 7.

Hook pattern: **guess-first** opened by a claim ("She turns around every time they meet. Guess: how many meetings in nine
minutes?"). Not trap-first: the tempting wrong choice 5 sits next to the answer 4. No size claim, no method named.

## Figure: the loop (no bank SVG)
A circular track, center (560, 470), radius 270, track stroke 28 px light grey with a thin dashed center line. Small
clockwise arrow chevrons on the track (screen clockwise). Ann = green dot `#0cc281` (r 22, label "Ann" outside the track),
Ben = purple dot `#7b61ff` (label "Ben"). Positions are metres clockwise from Ann's start S; angle = −90° + 360°·(m/400)
(S at the top, 12 o'clock). Ann starts at the top (0 m), Ben at the bottom (200 m), diametrically opposite.
**Off-scale rule does not bite here:** the answer is a count, not a length, and Ben really is exactly halfway (that is
the true layout and line asked L2 says so). Don't "fix" it. Mark S with a small tick "start".
Meeting spots (verified in verify.py, m clockwise from S): 1st at 100 m (3 o'clock), 2nd at 250 m (≈ 7:30), 3rd at 50 m
(≈ 1:30), 4th at 200 m (6 o'clock). The next (600 s) would be at 0 m. Use these when animating the dots; each leg's
dots move at true relative speeds (Ann 5, Ben 3 metres per sim-second), sped up to fit the line.
Ann's running direction: show a small arrow on her dot; it flips (quick spin) at each meeting.

## Time axis (Solution 1 onwards)
Right half: a horizontal axis from 0 to 600 s, x 1000 → 1860 (1.433 px per s), y 760. Ticks only at labelled values.
A red dashed end line at 540 labelled "540 s = 9 min". Meeting dots on the axis appear exactly when their time is spoken.
**No running count labels on the dots** (no "1st, 2nd…", no tally) — the count is only said on sol1-count L4.
Wait arcs between dots: head-on arcs amber, chase arcs purple, each labelled with its wait ("50 s", "200 s").

## Global rules
- Never show 4 as the count, a ✓ on the 4 chip, or "4 meetings" before sol1-count L4. Never show 600 before sol1-count L2.
- Never show the variant's answer 5, its waits 75 / 50 / 150, its times, or 525 before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) show no times (100, 150, …), no "5 − 3", no "5 + 3".
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for "over" (e.g. `\dfrac{200}{2} = 100`).
- Answer reveals (sol1-count L4, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- The letter TTS check: "Choice A: three" etc. are fine; if `--check` mishears, reword minimally and list it.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the loop, big (scale 1.15, centered at 960, 480), Ann at top, Ben at bottom, both moving clockwise slowly. On
"turns around" Ann's dot meets Ben's (a quick demo loop not to scale in time, no numbers) and spins with a flip arrow.
"Guess first!" pill fades in on "Guess". Numbers on screen: 9 ("9 minutes" chip). No choices yet.

### question, 5 lines
Loop shrinks to its standard spot (center 560, 470); the full prompt card appears on the right (x 1000–1860) on L1
("Hi, I'm Vantee."), so the full question is on screen by ~5–6 s, and the choice row (A 3, B 4, C 5, D 6, E 7) appears
under the card by L1's end too (≈ 8 s) — dim at first, each chip pulsing on L5 as it is said.
- L2: highlight "400 meter loop", "200 meters ahead"; loop gets a "400 m" label, an arc S→Ben labelled "200 m". Numbers: 400, 200.
- L3: speed tags on the dots "5 m/s" (Ann), "3 m/s" (Ben). Numbers: 5, 3.
- L4: highlight "Ann at once turns around…Ben keeps running clockwise"; Ann's arrow icon shows a flip symbol. No numbers.
- L5: highlight "first 9 minutes"; choice chips pulse 3, 4, 5, 6, 7. Numbers: 9, 3, 4, 5, 6, 7.

### asked, 2 lines
Right panel "What we know".
- L1: row `9 × 60 = 540 seconds` + "time limit". Numbers: 9, 60, 540.
- L2: row `200 = half of 400` and a dashed diameter from Ann to Ben on the loop. Numbers: 200, 400.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-chase (chapter "Solution 1: follow the gap"), 5 lines
Loop on the left (scale 0.85), time axis appears on L1 (0, 540 marks only).
- L1: both arrows clockwise, highlighted. No numbers.
- L2: row `5 − 3 = 2 m each second` ("gains"). Numbers: 5, 3, 2.
- L3: the 200 m gap arc (Ann → Ben clockwise) glows; row `\dfrac{200}{2} = 100 s`. Numbers: 200, 2, 100.
- L4: run the leg: Ann's dot travels with a distance counter to "500 m", Ben's to "300 m"; they land on the SAME spot
  (3 o'clock). Do not write the subtraction/remainder arithmetic. Numbers: 500, 300.
- L5: a meeting burst on the track at 3 o'clock; axis dot at 100 labelled "100". Numbers: 100.

### sol1-headon, 4 lines
- L1: Ann's arrow flips to counterclockwise. No numbers.
- L2: row `5 + 3 = 8 m each second` ("close in"). Numbers: 5, 3, 8.
- L3: from the meeting spot, Ann's arc (ccw, green) and Ben's arc (cw, purple) grow until they cover the whole circle;
  label "together: 400 m". Numbers: 400.
- L4: row `\dfrac{400}{8} = 50 s`; run the leg (they meet at ≈ 7:30); axis: amber arc "50 s" from 100 to a new dot "150".
  Numbers: 400, 8, 50, 150.

### sol1-chase2, 3 lines
- L1: Ann flips back to clockwise; label "a FULL lap" over the whole circle (Ann must gain 400 m), and a faint struck
  "half" tag. No new numbers.
- L2: row `\dfrac{400}{2} = 200 s`; run the leg (Ann laps around; they meet at ≈ 1:30); axis: purple arc "200 s",
  dot "350". Numbers: 400, 2, 200, 350.
- L3: flip, head-on run (meet at 6 o'clock); axis: amber arc "50 s", dot "400". Numbers: 50, 400.

### sol1-count, 4 lines
- L1: the axis arcs pulse in order with labels 50, 200, 50, 200 (only the realised waits up to 400 s). Numbers: 50, 200.
- L2: a purple dashed arc "200 s" from 400 overshoots the red 540 line to a ghost dot "600" (red, hollow); row
  `400 s + 200 s = 600 s > 540 s`. Numbers: 400, 200, 600, 540.
- L3: the four solid axis dots glow one by one (no numbers on them). No new numbers.
- L4: big "4" pops, the B chip (4) turns green with a ✓ (strong motion beat). Chime at line end. Numbers: 4.

### sol2 (chapter "Solution 2: the 250-second cycle"), 5 lines
Axis stays (0–700 now, end line 540 kept), loop small at top-left.
- L1: bracket over one amber + one purple arc: `50 + 200 = 250 s`. Numbers: 50, 200, 250.
- L2: a "repeat" loop icon on the bracket; two list headers appear: "Chase meetings" (purple), "Head-on meetings" (amber).
- L3: purple list `100, 350, 600` built with "+250" hops on the axis. Numbers: 100, 250, 350, 600.
- L4: amber list `150, 400, 650`; items past 540 greyed/struck; tags "2" under each list. Numbers: 150, 400, 650, 540.
  (The "2 + 2" is not said — don't write it.)
- L5: "When to use it" pill: "long time limit (like an hour) → use the 250 s cycle". Numbers: none besides 250 in the pill
  (already shown); keep "an hour" as words.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed "C: 5", "A: 3", "D: 6", "E: 7". The voiced card is full opacity.
- L1–L2 (C, 5): axis 0–600 with the 4 dots plus a red dot at 600; row `600 s = 10 min` beyond the 540 line.
  Numbers L1: 5, 600. L2: 600, 10, 9.
- L3–L4 (A, 3): loop with Ann never flipping; axis dots 100, 300, 500, all clockwise chases (purple). Numbers L3: 3.
  L4: 100, 300, 500. Then strike the "3" result.
- L5–L6 (D, 6): L5 row "every chase: a 200 m gap?" (red, then struck). Numbers L5: 6, 200. No axis dots for this trap
  (their times aren't said). L6: on the loop, Ann's and Ben's dots side by side right after a meeting, then a green
  "full lap" arc around the whole track. No new numbers.
- L7 (E, 7): row `9 min → 900 s ✗`, correct `9 × 60 = 540 s ✓`. If you show the axis to 900, show only 7 dots ending at 850
  and NO dot at 900 (a meeting falls exactly at 900; a dot there invites "8?") — or skip the axis. Numbers: 7, 9, 900, 540.

### variant (chapter "Your turn: a smaller loop"), 2 lines
Smaller loop (same drawing, label "300 m"), Ann top, Ben bottom ("150 m" arc), speed tags 4 m/s and 2 m/s, chip "8 minutes".
L1 Numbers: 300, 150. L2: 4, 2, 8. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A smaller loop: the answer"), 5 lines
Variant axis 0–540, red end line at 480.
- L1: rows `8 × 60 = 480 s` (show "8 minutes = 480 s"), `\dfrac{150}{2} = 75 s` with a small `4 − 2 = 2`. Numbers: 8, 480, 150, 2, 75 (4 shown as the speed already on screen).
- L2: rows `\dfrac{300}{6} = 50 s` (with `4 + 2 = 6`) and `\dfrac{300}{2} = 150 s`. Numbers: 300, 6, 50, 2, 150.
- L3: axis dots 75, 125, 275, 325, 475 appear as said. Numbers: 75, 125, 275, 325, 475.
- L4: hollow red ghost dot 525 past the 480 line. Numbers: 525.
- L5: big green "5 meetings" badge, chime at line end. Numbers: 5.

### recap (chapter "Recap"), 3 lines
- L1: two cards: "Same way → subtract the speeds", "Head-on → add the speeds" (no numbers).
- L2: card "Right after every meeting, the gap = one whole loop" with the loop icon (no numbers).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you around the bend!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"She Turns Back!"**. Figure: the loop big, Ann (green) with a red U-turn arrow
icon next to Ben (purple) at the meeting spot, "400 m" label, clockwise chevrons. Never 4, no choice row, no times.

## Title + thumb pairs (title ≤ 60)
1. `400 m Loop: How Many Meetings in 9 Min? | AMC 8 Rate Problem` (60) + "She Turns Back!" ← **pick**
2. `Turn Around at Every Meeting: How Many? | AMC 8 Rate Problem` (59) + "9 Minutes, 400 m"
3. `Two Runners, One Loop: How Many Meetings? | AMC 8 Rates` (54) + "Every Time, a U-Turn"
4. `5 m/s vs 3 m/s, She Turns Back: Count It! | AMC 8 Rates` (55) + "Meet, Turn, Repeat?"
5. `Chase, Turn, Chase: How Many Meetings? | AMC 8 Rate Problem` (59) + "In 9 Minutes?"
Pick 1: a number from the problem leads, and "loop" + "meetings" match what a parent searches ("AMC 8 runners loop meeting
problem", "running track how many times meet"); runner-up 2 hides the track and the time limit.

## meta.json (videos/2026-11-29-loop-turnaround-runners/meta.json)
Written by the solver: title, description (chapters left for the builder), pinned_comment, created, question_id, posts, mp4.
