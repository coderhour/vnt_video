# Build brief: 2026-12-01-hands-race-to-twelve

Question `amc_practice_amc8_arithmetic_template:c1-597` (AMC 8, Level 5, clock angles / rates + inequality). App-first:
`"mp4": "pending"` in meta. `narration.json` and `verify.py` (run: `python3 studio/src/videos/2026-12-01-hands-race-to-twelve/verify.py`)
are the contract. 48 lines.

- **Answer: 60/13 minutes = choice B (correct_index 1).** Minute hand is closer from t = 720/13 (55 5/13 min past noon) to t = 60.
- **Variant answer: 60/61 of a second** (second hand vs minute hand, 12:00:00 to 12:01:00).
- Hook pattern: **guess first** ("Guess first: between noon and one, how long is the minute hand nearer the twelve?"). Not trap-first
  (the main trap 60/11 is choice C, next to the answer).

Verbatim prompt (bank): "Between 12:00 noon and 1:00 p.m., for how many minutes is the minute hand of a clock closer to the 12 than
the hour hand is? Measure closeness by the angle to the 12."
Choices: (A) \(\dfrac{30}{13}\)  (B) \(\dfrac{60}{13}\)  (C) \(\dfrac{60}{11}\)  (D) \(\dfrac{72}{13}\)  (E) \(\dfrac{120}{13}\)

## Global rules
- **Full question card AND the 5 choice chips on screen by ~8 s** (card up on question L2, chips slide in on question L4 at the latest,
  one per spoken value). Clock figure on screen from frame 0.
- **Never show 60/13 as a result (badge, highlighted chip, "= 60/13") before sol1-total L2 ("Sixty over thirteen minutes!").** The
  choice chip is fine in the choice row. sol1-total L1 shows `780/13 − 720/13` with NO "=" result.
- **Never show 720/13 (the meeting time) before sol1-meet L4.** Never animate the clock hands into the final stretch (later than
  12:55) before sol1-meet L4: before the pause, hands stay at 12:20 (see figure) or move only between 12:00 and 12:40.
- **Never show the variant's 60/61 before variant-answer L6.** variant-answer L5 shows `61x = 60` only (no "x = 60/61").
- Every number on screen = the numbers spoken on that line (lists below). Captions use digits (`caption_digits`).
- Fractions with `\dfrac` (≥ 48 px), never `\tfrac`. Never chain equations: `360 − 6t = t/2` and `360 = 13t/2` are separate rows.
- Degrees with "°"; times "min" / "s". On screen the hour-hand speed is `1/2 °/min` (\dfrac{1}{2}), minute hand `6 °/min`.
- Colors fixed for the whole video: **minute hand = purple `#7b61ff`**, **hour hand = teal `#0cc281`**; their angle-to-12 arcs use
  the same colors (filled wedge, 25% opacity, stroke 4). Traps red `#ef4343`, correct green `#21c45d`.

## Figure: the clock (reused everywhere)
Clock face center (520, 440), radius 300, white fill, stroke `#333` 6 px. 60 minute ticks (short), 12 hour ticks (long);
numerals 12, 1, 2 … 11 at radius 245, 48 px (at least 12, 1, 3, 6, 9, 11 must read clearly). A small dot at the top marks "12".
Hand angles: θ measured CLOCKWISE from 12 → screen point (cx + L·sin θ, cy − L·cos θ).
- minute hand length 250, width 10; hour hand length 165, width 16; round caps; center hub r 14.
- At time t (minutes after noon): minute θ = 6t°, hour θ = t/2°.
- **Angle-to-12 arcs:** for each hand, a wedge from the 12-ray to the hand, going the SHORT way (θ ≤ 180 → clockwise wedge on the
  right; θ > 180 → wedge of 360 − θ on the LEFT side). Minute arc radius 120, hour arc radius 80, so they don't overlap.
- Intro / question / asked / try1 show **12:20** (minute θ = 120°, hour θ = 10°): both arcs drawn, each labelled "?" (no degree
  numbers before the pause). 12:20 is outside the answer stretch (verify.py checks); no duration is labelled anywhere pre-pause,
  so no ruler can land near 60/13. Label under the clock: "12:00 noon → 1:00 p.m.".
- A digital time pill above the clock ("12:20") whenever the hands are static.

## Timeline strip (sol1, sol2, traps)
Horizontal bar 0 → 60 min, x 1000 → 1840 at y 760 (scale 14 px/min), ticks at 0, 30, 60 labelled only when spoken.
Purple-shaded = "minute hand closer". The meeting mark at t = 720/13 sits at x ≈ 1775 (55.38 min).

## Scenes (line numbers 1-based within the scene)

### intro (1 line, chapter "The question")
Clock at 12:20 with both "?" arcs from frame 0; big text right: "Minute hand nearer the 12: how long?" Chips "noon" and "1 p.m.".
Numbers spoken: 12 (the clock's 12 is on the figure).

### question (4 lines)
Clock shrinks to the left half (center ~ (480, 440), r 280); prompt card on the right from L2.
- L1 "Hi, I'm Vantee." (shared name clip): no new visual.
- L2: card shows the verbatim prompt; highlight "12:00 noon and 1:00 p.m.". Numbers: 12, 1.
- L3: highlight "closer to the 12 than the hour hand is" and "how many minutes". Numbers: 12.
- L4: choice chips A–E slide in one per value: 30/13, 60/13, 60/11, 72/13, 120/13. Numbers: those five.

### asked (2 lines)
- L1: highlight "Measure closeness by the angle to the 12"; on the clock, demo the short way: briefly show the minute hand at 12:40
  (θ = 240°) with its wedge on the LEFT (120°, not 240°), labelled "short way", then back to 12:20. No degree numbers.
- L2: the two arcs pulse in turn (purple, then teal) with tags "minute hand's angle" / "hour hand's angle". Numbers: 2 (say "two
  angles": show the two tags; no digit needed).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice chips visible, clock at 12:20.

### sol1-speeds (4 lines, chapter "Solution 1: speed times time")
Clock left; right panel equation rows.
- L1: minute hand sweeps a full turn (fast, 1 s); row `360° in 60 min` then row `6°/min` (purple). Numbers: 360, 6.
- L2: hour hand creeps from 12 to 1, its 30° wedge shaded; rows `30° in 60 min`, `1/2 °/min` (teal). Numbers: 30, 1/2.
- L3: rows `minute: 6t°` and `hour: t/2 °`; a "t min after noon" pill. Numbers: 6t, t/2.
- L4: hands animate 12:00 → 12:30 (time pill counts), both wedges grow, purple far wider; row `6t = 12 × t/2` ; tag
  "minute hand farther" over the first half of the timeline strip (0–30 shaded grey, "farther"). Numbers: 6, 12, t/2.

### sol1-meet (5 lines)
- L1: hands animate 12:30 → 12:45 (stop there); the minute wedge switches to the LEFT side; row `360 − 6t` (purple). Numbers: 360, 6t.
- L2: row `360 − 6t = t/2`. Numbers: 360, 6t, t/2.
- L3: row `360 = 13t/2` (separate row). Numbers: 6t, 360, 13t/2.
- L4: row `t = 720/13`; the meeting mark drops on the timeline at 720/13 with label "55 < t < 56"; hands jump to t = 720/13
  (both wedges equal, ~27.7°, a "=" tag between them). Numbers: 720/13, 55, 56.
- L5: the timeline stretch 720/13 → 60 fills purple, tag "minute hand closer"; hands animate 720/13 → 60 showing the purple wedge
  smaller than the teal one. No new numbers (60 not spoken: label the end "1:00").

### sol1-total (2 lines)
- L1: rows `60 = 780/13`, then `780/13 − 720/13` (no "= …"). Numbers: 60, 780/13, 720/13.
- L2: `= 60/13 min` appears, green answer badge "60/13 minutes", choice chip B turns green ✓ (strong motion beat; chime at line
  END). Numbers: 60/13.

### sol2 (6 lines, chapter "Solution 2: work backwards from one")
Clock at 1:00 (both hands: minute on 12, hour on 1), then rewound a little to show "x min before 1".
- L1: clock at 1:00, minute hand on the 12 (pulse). Numbers: 1, 12.
- L2: minute hand rewinds to the left of 12, purple wedge labelled `6x°` (LEFT side). Numbers: 6x, 12.
- L3: hour hand just short of the 1, teal wedge (right side) labelled `30 − x/2 °`; a faint marker at the 1 with "30°". Numbers: 30, x/2.
- L4: two arrows pointing from both wedges toward the 12 ("closing in"); row `6x + x/2 = 30`. Numbers: 6x, x/2, 30.
- L5: rows `13x/2 = 30` and `x = 60/13` (green, answer already revealed); tag "same answer". Numbers: 13x/2, 30, 60/13.
- L6: card "Pick it when the action is just before a hand reaches the 12". No numbers.

### traps (10 lines, chapter "Common traps")
One red trap card per wrong choice, headed by its chip; voiced card full opacity, others dimmed.
- L1 (C): card "C  60/11". Numbers: 60/11.
- L2: rows `6 − 1/2 = 11/2` then `30 ÷ 11/2 = 60/11` (red). Numbers: 30, 11/2.
- L3: two mini clocks: "chase" (both hands going the same way, arrows same direction → "subtract") vs "ours" (wedges closing on the
  12 from both sides → "add"), the "add" one green. No numbers.
- L4 (A): card "A  30/13", note "= half of 60/13". Numbers: 30/13.
- L5: row `13x/2 = 30`; a ×2 arrow on the left side only → `13x = 30` (red) → `x = 30/13`; strike the row. Numbers: 13x/2, 30.
- L6 (E): card "E  120/13", note "= 2 × 60/13". Numbers: 120/13.
- L7: timeline with a red ghost stretch just after 0 ("after noon?"), struck; mini clock at 12:05 showing the purple wedge (30°)
  much wider than the teal (2.5°, but NO numbers on it). No numbers.
- L8 (D): card "D  72/13"; row `72/13 > 5` ("starts more than 5 min before 1"). Numbers: 72/13, 5, 1.
- L9: clock at 12:55: purple wedge on the LEFT labelled `30°`. Numbers: 30, 12 (and "five minutes before one" → pill "12:55").
- L10: teal wedge labelled `27½°`; row `30° > 27½°`, tag "minute hand still farther" ✗; strike D. Numbers: 27½.

### variant (3 lines, chapter "Your turn: the second hand")
New clock (same style) with a thin RED-ORANGE second hand (`#f5a524`, length 270, width 5) and the purple minute hand; hour hand
hidden or faint. Pill "12:00:00 → 12:01:00".
- L1: pill appears; second hand and minute hand highlighted. Numbers: (noon / one minute) → pill only.
- L2: question card "For how many seconds is the second hand closer to the 12 than the minute hand is?" Numbers: 12.
- L3: rows `second hand: 6°/s`, `minute hand: 1/10 °/s`. Numbers: 6, 1/10.
No hint at the answer; no "less than 1 s" anywhere.

### try2 (pause, hold 5)
PauseCard over the variant card.

### variant-answer (6 lines, chapter "The second hand: the answer")
- L1: second hand sweeps 0 → ~10 s, its wedge far wider than the minute hand's tiny wedge; tag "races away". No numbers.
- L2: clock at 12:01:00: minute hand at 6° (wedge labelled `6°`), second hand on 12. Numbers: 6, 12.
- L3: second hand rewound "x s before": orange wedge LEFT labelled `6x°`. Numbers: 6x, 12.
- L4: minute wedge labelled `6 − x/10 °`; row `6x + x/10 = 6`. Numbers: 6, x/10, 6x.
- L5: rows `×10` then `61x = 60` (no "x = …"). Numbers: 10, 61x, 60.
- L6: `x = 60/61 s`, green badge "60/61 of a second" (chime at line END). Numbers: 60/61.

### recap (3 lines, chapter "Recap")
- L1: card "Angle = speed × time → find when the two angles are equal". Numbers: none (say "two" → show "two").
- L2: two mini icons: "closing in from opposite sides → ADD speeds" (green) / "one chases the other → SUBTRACT" (purple). No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy timekeeping!" />` (full line: "Next time you glance at a clock near the
  hour, race the hands in your head. Happy timekeeping!").

## Thumb (`<slug>-thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Race to the Top?"**. Figure: the clock, big, at 12:40 (minute hand purple on the left,
hour hand teal at 20°), both angle-to-12 wedges with "?" labels. No answer, no choice row, no fractions.

## Title + thumb options (picked #1)
1. `Noon to 1 PM: Minute Hand Closer to 12? | AMC 8 Clock Angles` (60) — thumb "Race to the Top?"  ← picked
2. `Minute Hand Closer to 12 Than the Hour Hand? | AMC 8 Clocks` (59) — thumb "Who Wins, and How Long?"
3. `Which Hand Is Nearer 12, and for How Long? | AMC 8 Clocks` (57) — thumb "Race to the Top!"
4. `Noon to 1: How Long Is the Minute Hand Closer? | AMC 8 Clocks` (61, too long) — thumb "Race to the 12?"
5. `Clock Hands Race to the 12: For How Long? | AMC 8 Clock Angles` (62, too long) — thumb "Who's Nearer?"
#1 beats #2: concrete "Noon to 1 PM" + the search words "Clock Angles" (matches the other clock-angle videos), still ≤ 60.
Query tests: "AMC 8 clock angle problem minute hand", "minute hand closer to 12 than hour hand" → title + description line 1.

## Note
Related (not twins): `2026-11-15-second-minute-hands` (second/minute hand relative speed — the variant here also uses the second
hand; keep its look distinct), `2026-11-17-clock-hands-angle`, `2026-11-29-clock-camera-snaps`, `2026-11-29-clock-right-angles`.
Bank concept tag `arithmetic_expressions` is loose for a clock-rate/inequality problem.
