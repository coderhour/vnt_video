# Build brief: 2026-12-14-last-ant-off

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-148` (difficulty 5). Answer **55 seconds**
(choice C, index 2). Variant (100 cm stick, ants 20R, 35L, 60R, 85L, 5 cm/s) answer **17 seconds**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-ants-on-stick`** (same ants-bounce-on-a-stick topic, but it COUNTS meetings; this one asks
WHEN the stick is empty). Keep visuals different: that video used grey "ghost" ants; this one uses **coloured hats**
(Solution 2 = "swap the hats"), a horizontal ruler-style stick, and a big running clock. Never say or show "ghost".

Bank prompt (verbatim on the question card): "Four ants stand on a \(120\) centimeter stick, at the marks \(10\), \(40\),
\(70\) and \(100\) centimeters from the left end. At the same moment the ants at \(10\) and \(70\) start walking right,
and the ants at \(40\) and \(100\) start walking left, all at \(2\) centimeters per second. When two ants meet, each
turns around at once and keeps its speed. An ant falls off when it reaches an end of the stick. After how many seconds
have all the ants fallen off?"
Choices (in this order): (A) 20 (B) 50 (C) 55 (D) 60 (E) 110.

Hook pattern: **guess-first / which is bigger** ("Which ant falls off last? Blythe bets on the one at ten."). Blythe is a
character (not in the bank prompt); she is right about the path length, wrong about the ant (the real ant from 10 is
the FIRST off). The hook names no value, no method, so it rules out no choice.

## Global rules
- **The full question card AND the choice row (A–E) must be on screen by ~8 s** (end of question L2 at the latest).
- **Never show or say 55 before sol1-middle L6.** Careful: the ants from 40 and 70 meet at the 55 cm mark (sol1-middle
  L2). Mark that meeting point with a star/burst only, NO position label and no tick at 55 on the ruler. The running
  clock in sol1 must stop at 22½ in L2, jump to 50 on L3, and reach 55 only on sol1-middle L6 (the reveal). Before
  the pause the clock is not shown at all (or shows 0).
- Never show the variant's answer 17 (or "85 ÷ 5") before variant-answer L3; "85 ÷ 5 =" appears on L3, "17 s" on L4.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
  Fractions of seconds: show `7½`, `12½`, `17½`, `22½`, `27½`, `32½` (never 7.5). Numbers ≥ 48 px. No `\tfrac`.
- Answer reveals (sol1-middle L6, variant-answer L4): soft chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. No chained equations (`110 ÷ 2 = 55`
  is fine; never `30+25=55÷2=…`).

## Shared visual: the stick (to scale is OK)
The answer is a TIME, not a length, so the stick is drawn to scale: x = 160 + 13·(cm) → 0 cm at x 160, 120 cm at
x 1720 (1560 px). Stick: a 26 px tall wooden bar (#d9b98a, darker edge) at y ≈ 470, ruler ticks every 10 cm (small,
unlabelled), labels only at 0, 10, 40, 70, 100, 120 (48 px, under the bar). Ends get a small "drop" shadow so falling
off reads clearly. Ants: simple side-view ant icons (~70 px) standing on the bar, each with a direction arrow above
(right-walkers green #0cc281, left-walkers violet #7b61ff). Ant identities = small name tags "10", "40", "70", "100"
(their START mark) carried with the ant. Speed: 13 px/cm × 2 cm/s = 26 px/s at real time; animate the motion sped up
but always step through valid states (meetings happen exactly at the meeting points, never overlap or pass).
Clock: a pill top-right, "t = 0 s", updates only at the moments the narration names.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the stick with all four ants and arrows, big (center stage). Name tags on. A "Who's last?" pill.
On "Blythe bets on the one at ten": a small Blythe speech-bubble pill "My pick: the ant at 10!" points to ant 10.
"Guess yours!" → a "Guess first!" pill. Numbers: 10.

### question, 7 lines
Stick shrinks/slides to top (y ≈ 170, scale 0.7). The full prompt card + choice row appear on L1 (by ~8 s).
- L1: highlight "120 centimeter stick"; label 120 pulses. Numbers: 120.
- L2: highlight the marks; tags 10, 40, 70, 100 pulse in turn.
- L3: highlight directions; arrows flash (10, 70 right; 40, 100 left).
- L4: highlight "2 centimeters per second" and "turns around at once". Numbers: 2.
- L5: highlight "falls off when it reaches an end".
- L6: highlight the question sentence.
- L7 "Hi, I'm Vantee.": nothing new.

### asked, 2 lines
Right-side "What we know" rows: L1 "Same speed: 2 cm/s for everyone" + mini icon of two ants bumping and both flipping.
L2 "Goal: the time the LAST ant drops off" (LAST in bold).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible, calm.

### sol1-first (chapter "Solution 1: follow every meeting"), 8 lines
Full-width stick at y ≈ 470, clock pill top-right.
- L1: clock "t = 0 s".
- L2: two facing ants with a gap bracket; label "gap shrinks 2 + 2 = 4 cm every second". Numbers: 4 (and 2, 2).
- L3: bracket 10→40 "30 cm"; ants 10 and 40 walk to the 25 mark (burst, label "25"); row `30 ÷ 4 = 7½ s`; clock 7½.
- L4: at the same time ants 70 and 100 meet at 85 (burst, label "85"). (Animate L3+L4 together on L3, highlight on L4.)
- L5: all four arrows flip. Ant 10 now at 25 heading left; bracket 0→25 "25 cm".
- L6: row `25 ÷ 2 = 12½ s`, `7½ + 12½ = 20`; ant 10 walks off the left end and drops; clock 20; tag "OFF at 20 s".
- L7: Blythe's pill from the intro returns with a red "FIRST off!" stamp on it.
- L8: ant 100 (at 85, heading right), bracket 85→120 "35 cm", row `35 ÷ 2 = 17½`, `7½ + 17½ = 25`; it drops; clock 25.
  While explaining ant 100, keep ants 40/70 frozen at their 7½ s spots (25 and 85); resume them in sol1-middle.

### sol1-middle, 6 lines
- L1: ants 40 (at 25, heading right) and 70 (at 85, heading left); bracket 25→85 "60 cm".
- L2: `60 ÷ 4 = 15 s`, `7½ + 15 = 22½`; they meet at a STAR (no number label, no tick at that spot); clock 22½; both flip.
- L3: ant 40 walks left: two brackets "30" (back to the 25 mark) + "25" (to the end); row `(30 + 25) ÷ 2 = 27½ s` and
  `22½ + 27½ = 50`; it drops; clock 50. (Do NOT write the sum 30+25 as a number.)
- L4: ant 70 walks right: brackets "30" (back to 85) + "35" (to the end); `30 + 35 = 65 cm`.
- L5: `65 ÷ 2 = 32½ s`, then `22½ + 32½ = ?` with the clock ticking toward the end but NOT showing 55 yet.
- L6: the last ant drops; clock "55 s" in success green, the C chip lights up ✓, chime at end. Numbers: 55.
  Under the stick a timeline strip of the four drops: 20 (ant 10), 25 (ant 100), 50 (ant 40), 55 (ant 70).

### sol2-hats (chapter "Solution 2: swap the hats"), 3 lines
Reset to t = 0. Each ant wears a coloured hat: hat on ant 10 = orange #ff9f1c, ant 40 = sky #3aa0ff, ant 70 = pink
#ff5fa2, ant 100 = gold #f2c200 (hats, not ants, are the stars now; ants turn grey-ish).
- L1: zoom inset on one meeting: two ants meet, turn, and the hats hop across to the other ant.
- L2: play the motion again; the ants bounce, but the HATS travel in straight lines (draw each hat's straight trail
  as a dashed line in its colour). Arrow on each hat never flips.
- L3: callout "a hat is always on an ant → stick empty when the last HAT falls off".

### sol2-walks, 6 lines
Hat trails as four horizontal bars (Gantt style), one per hat, length = distance walked.
- L1: hat 40: bar 0←40 "40 cm → 40 ÷ 2 = 20 s"; hat 70: bar 70→120 "50 cm → 50 ÷ 2 = 25 s". Numbers 40, 50, 20, 25.
- L2: hat 100: bar 0←100 "100 cm → 100 ÷ 2 = 50 s".
- L3: hat 10: bar 10→120, the longest, "110 cm".
- L4: `110 ÷ 2 = 55 s` (green) and a small note "20, 25, 50, 55: same times as Solution 1" with the sol1 timeline strip
  faded beside it. "no bounces" stamp.
- L5: Blythe's pill again: "right path ✓ / wrong ant ✗": the orange hat (started on ant 10) ends on ant 70 at the end.
- L6: callout "same speed + bouncing → follow the hats".

### traps (chapter "Common traps"), 4 lines
One red card per wrong choice, left to right:
- L1: A 20: "first ant off, not the last" (timeline strip with 20 marked first).
- L2: B 50: "100 ÷ 2: the hat from 100".
- L3: D 60: "120 ÷ 2: whole stick, but no hat walks all 120".
- L4: E 110: "110 cm is a distance → ÷ 2".

### variant (chapter "Your turn: a new stick"), 3 lines
New stick 0–100 cm (x = 160 + 15.6·cm), ants at 20 (R), 35 (L), 60 (R), 85 (L), tags 20/35/60/85, speed "5 cm/s".
L1 stick 100, L2 ants + arrows, L3 "5 cm/s · turn when they meet · when is the stick empty?". No choices, no answer.

### try2 (pause, hold 5)
Countdown 5, variant card visible.

### variant-answer (chapter "New stick: the answer"), 4 lines
- L1: hat bars for right-walkers: 20→100 "80 cm", 60→100 "40 cm".
- L2: left-walkers: 35→0 "35 cm", 85→0 "85 cm"; the 85 bar highlights as the longest.
- L3: `85 ÷ 5 =`.
- L4: `17 s` in green, chime at end.

### recap (chapter "Recap"), 2 lines
L1: one card: "Same-speed bounces? Pretend they walk right through each other." with the hat icon.
L2: `<SignOff start={at(scene, 1, 0.1)} text="Act out the hat swap!" />` — spoken sign-off is
"Line up four coins on a ruler tonight, and act out the hat swap. Have fun!".

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Last One Off?"** (shares no word with the title). Figure: the stick with the four
ants and their direction arrows (tags 10/40/70/100), a small "?" over the stick end. No times, no 55, no hats trail.

## Title + thumb-hook candidates
1. "4 Ants Bounce: When Is the Stick Empty? | AMC 8 Logic Puzzle" + "Last One Off?" ← **picked**
2. "Ants Turn at Every Bump: When Are All Gone? | AMC 8 Logic" + "Which Ant Is Last?"
3. "Blythe Picks the Ant at 10. Is She Right? | AMC 8 Logic" + "Who Drops Last?"
4. "120 cm Stick, Bouncing Ants: How Many Seconds? | AMC 8 Rates" + "Last One Off?"
5. "Bouncing Ants on a Stick: Time to Fall Off | AMC 8 Logic" + "Who's Last?"
Picked 1 over 4: it carries the puzzle's tension ("when is it empty") in the first 40 chars and keeps the search words
"ants", "stick", "AMC 8 Logic Puzzle"; 4 starts with a number that reads as a measurement, not a hook.
