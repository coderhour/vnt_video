# Brief: 2026-11-30-car-and-yard-chores  (amc_practice_amc10_algebra_template:c7-014, answer D = 50 minutes)

59 lines. Contract: narration.json + verify.py (do not change maths or meaning). Hook pattern: real-world setup (Saturday-style chores: one car, one yard, three friends). Sign-off: "See you at the next one!" (SignOff text same).
Thumb hook (chosen): **"Think It's 48?"** ("48" in error red #ef4343 = choice C, the pooled-speeds trap).
Title: "Wash a Car, Rake a Yard: Least Minutes? | AMC 10 Work Rates" (59 chars; no shared word with the thumb).
Title + thumb pairs considered:
 (1) Wash a Car, Rake a Yard: Least Minutes? | AMC 10 Work Rates / Think It's 48?
 (2) 3 Friends, 2 Chores: Who Does What? | AMC 10 Work Rates / Beat 60 Minutes?
 (3) Not 48 Minutes! Two Chores, Three Friends | AMC 10 Work Rates / Who Switches? (trap spent in the title)
 (4) Ann, Bo and Cy vs Two Chores | AMC 10 Work Problem / Who Rakes?
 (5) Two Jobs, One Helper Switching | AMC 10 Work Rates / Under an Hour? (gives the method away)
Picked (1): concrete objects from the problem + the puzzle, and "work rates" for search; (2) was the runner-up but "chores" is vaguer than car + yard.
meta.json description has a literal `CHAPTERS` line: replace it with tts.py's chapter list. `"mp4": "pending"` (app-first, no full render).

## Maths in one place (all asserted in verify.py)
Times alone (hours) car / yard: Ann 1 / 2, Bo 2 / 3, Cy 4 / 1. Ann washes all the time, Cy rakes all the time, Bo splits.
After T minutes each job still needs (60 − T) "star minutes"; Bo needs 2(60 − T) washing + 3(60 − T) raking = T  →  5(60 − T) = T → T = 50.
Bo: washes 0–20 min, rakes 20–50 min. LP optimum over all plans = 50 (also brute-forced on a 1-minute grid).
Variant: Bo 4 h / 5 h → 9(60 − T) = T → 540 = 10T → T = 54; Bo washes 24, rakes 30 (6 star-minutes left on each job).

## Colours / cast
Ann primary #0cc281, Bo secondary #7b61ff, Cy amber #f5a524. Jobs: CAR (simple side-view car SVG, blue-grey) and YARD (rake + leaf pile SVG). Names as labels ≥ 48 px; no mascot avatars, use coloured name tags/circles with initials.

## Core figures (reused across scenes)
A. **Chore table** (left panel, x 100–720, y 200–700): header row icons CAR | YARD at columns x≈430 and x≈610; rows Ann (y≈330), Bo (y≈470), Cy (y≈610). Cells: "1 h | 2 h", "2 h | 3 h", "4 h | 1 h", ≥ 56 px.
B. **Work timeline (Gantt)** (right panel): time axis x = 780 → 1800 for 0 → 60 min (17 px per min), ticks every 10 min labelled 0…60 at y = 760 (labels ≥ 40 px; only 0 and 60 at first, see "never leak 50" below). Two lanes: CAR lane y 260–460 (sub-row 1 = Ann bar y 280–350, sub-row 2 = Bo bar y 380–450), YARD lane y 500–700 (sub-row 1 = Cy, sub-row 2 = Bo). Lane icons at x≈720. A vertical dashed "finish" line at the tested T with a label "T = 48" etc. above the lanes.
C. **Job meters**: a thin progress bar at the right end of each lane (x 1820–1860 vertical, or a horizontal bar under the lane label) filling to the fraction of the job done; split-coloured by who did it.
Keep everything above y ≈ 860 (captions own the bottom).

**Never leak 50 before sol1-test50 L0.** The finish line must JUMP (cut / fade) between tested values (60 → 48 → 50), never tween through numbers. No tick label "50" may be emphasised before then; plain axis ticks 0,10,…,60 are fine only from sol1-test50 on (before that show 0 and 60 only, plus the tested 48).

## Scenes
**intro** (L0–L1, ≤ 8 s): figure from frame 0: car icon + yard icon with three name tags Ann / Bo / Cy between them, arrows "?" from each tag to both jobs. L1: tags wiggle toward each job (question marks pulse).
**question**: full question card by ~8 s (L1–L6 text top-right or full width), the chore table A appears row by row on L2 (Ann), L3 (Bo, Cy). L4 a small "switch ↔" icon. L5 two tags on one lane "work together". L7 choices row: 40 · 45 · 48 · 50 · 60 (A–E), ≥ 48 px.
**asked**: highlight both column headers (L0), then the word BOTH / "least minutes" (L1) with Mark sweeps. Goal pill: "Finish BOTH jobs as early as possible".
**try1** (pause, hold 5, Countdown seconds={5}): chore table + choices still visible.

**sol1-who**: chore table left; right side "speed bars" per friend: two horizontal bars with length = hours × 150 px (Ann 150 / 300, Bo 300 / 450, Cy 600 / 150) car bar on top, yard bar below.
 - L1: Ann's row glows; label "washing: 2× faster" in green next to her bars.
 - L2: Cy's row; "raking: 4× faster".
 - L3: Bo's row; label "a bit better at washing" (NO "1.5×": the voice doesn't say it).
 - L4: assignment arrows: Ann → CAR, Cy → YARD, Bo ↔ both (purple double arrow, "helper").
 - L5: Gantt B appears: Ann bar 0–60 in car lane, Cy bar 0–60 in yard lane, finish line at 60 ("60 min"). No Bo bars.
**sol1-test48**: Gantt with finish line at 48 ("T = 48").
 - L1: Ann bar 0–48; the remaining car piece 48–60 shown hatched/ghost green, labelled "12 min".
 - L2: that 12-min ghost STRETCHES to double length into Bo's car sub-row as a purple bar 0–24 ("24").
 - L3: Cy bar 0–48, ghost 48–60 "12 min" in yard lane, stretches ×3 into Bo's yard sub-row as a purple bar starting at 24 and running to 60 ("36").
 - L4: row "24 + 36 = 60 > 48" (KaTeX); the part of Bo's yard bar past the 48 line turns red #ef4343 with ✗ "Too slow!".
**sol1-test50**: cut to finish line at 50 ("T = 50").
 - L0: Ann 0–50, ghost 50–60 "10"; Cy 0–50, ghost "10".
 - L1: Bo car bar 0–20 ("20"), Bo yard bar 20–50 ("30"); row "20 + 30 = 50".
 - L2: Bo's yard bar ends exactly on the finish line: green Check. Job meters both full exactly at 50.
 - L3: small side note: "T smaller → more work left, less time for Bo" with two arrows (↑ work, ↓ time).
 - L4: animate a playhead 0 → 50 sweeping the Gantt: Bo's tag moves from car lane to yard lane at 20; both meters fill to 100% at the same moment.
 - L5: Answer reveal "50 minutes — D" (Answer, chime at the END of the line).
**sol2**: right panel equation rows (one idea per row, ≤ x 1880); small Gantt kept on the left at reduced scale with symbolic labels.
 - L0: "finish time = T minutes".  L1: car lane ghost labelled "60 − T".  L2: row `2(60 - T)` under Bo-car.
 - L3: yard ghost "60 − T", row `3(60 - T)`.  L4: row `2(60 - T) + 3(60 - T) = T`.
 - L5: rows `5(60 - T) = T` then `300 - 5T = T`.  L6: rows `6T = 300`, `T = 50` (green box).  L7: pill "No choices? Messy numbers? → equation".
**traps**: one red trap card per choice (title "Choice X: n" in red, its working below):
 - L0–L1 (E, 60): fixed plan Gantt: Ann + Bo both on car (car done at 40), Cy alone on yard (done at 60). Card: "every fixed plan ≥ 60 min".
 - L2–L5 (C, 48): rows `1 + 1/2 + 1 = 5/2` jobs per hour (colour each term by person; label the first two terms "washing", the third "raking"), then `2 ÷ 5/2 h = 48 min`. L4–L5: car meter overflowing past 100% (extra washing = grey "wasted"), yard meter short. ✗.
 - L6–L7 (A, 40): car lane: Ann + Bo finish the car at 40 (`1 + 1/2 = 3/2` cars per hour is optional; only show what is spoken: "40 min" on the car), yard meter at 2/3 (no label), "not done" ✗.
 - L8 (B, 45): row `2·15 + 3·15 = 30 + 45 = 75 > 45` ✗. (Voice says 75 and 45; showing 30 + 45 as Bo's two parts is fine as the working.)
 - L9: mini Gantt alt plan: Bo on car, Cy on yard, Ann switching: label "best ≈ 51.4 min > 50" (voice: "a bit over fifty-one minutes"; exact 360/7).
**variant** (chapter "Your turn: a slower Bo"): chore table with Bo's row changed to "4 h | 5 h" (highlight the changed cells in purple). Ann and Cy rows unchanged.
**try2** (pause, hold 5, Countdown seconds={5}): variant table visible.
**variant-answer**: L0: assignment arrows as before (Bo = helper). L1: rows `4(60 - T)` and `5(60 - T)`. L2: `9(60 - T) = T`, `540 = 10T`. L3: answer "T = 54 min" (Answer, chime at end of line) + Gantt: Ann 0–54, Cy 0–54, Bo car 0–24, Bo yard 24–54.
**recap**: three short rule cards appearing on L0, L1, L2: "Stars on their best job (compared with their other job)", "One helper switches", "Both jobs finish together". L3: `<SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's 48?" at 96 px, "48" in red. Figure: the chore table (car + yard icons as column heads, rows Ann / Bo / Cy with 1 h 2 h / 2 h 3 h / 4 h 1 h), big, right/centre. No answer, no choices, no captions.
