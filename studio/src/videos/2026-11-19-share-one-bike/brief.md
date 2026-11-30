# Builder brief: 2026-11-19-share-one-bike

Question `amc_practice_amc8_mixed_template:c1-108` (no bank figure). Answer **C = 4 hours** (drop the bike at 12 km).
Variant: 36 km, Amy walks 4, Ben walks 6, both bike 12 → answer **5 hours** (drop at 24 km).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). **50 lines.** Hook pattern: **real-world setup**
(intro L0, 14 words; it narrows no choice and is not repeated in `question`). `caption_digits: true` is set.
TTS: keep "Amy" clear. No line opens with "Amy"; if `--check` mishears it anywhere, reword around it and report it.

Prompt on screen: "Amy and Ben must go 24 km and share one bike. Each walks at 4 km per hour and bikes at 12 km per hour.
They start together; Amy bikes part of the way, leaves the bike by the road, and walks the rest, while Ben walks to the
bike and then bikes. What is the shortest time, in hours, until both have arrived?"
Choices: A 2, B 3, C 4, D 5, E 6 (≥ 48 px).

## Global rules
- **Before `try1` ends: no 4, no 12 km drop, no times at all, no clock/time axis.** The only numbers on screen are 24 km,
  4 km/h, 12 km/h and the five choices. The 4 appearing as the answer is only at `sol1-balance` L5 (after the pause tag);
  C glows green + chime at the end of that line.
- **Off-scale before the pause (required).** The road figure is drawn with the bike icon (drop point) at **70 % of the
  road, unlabelled** (never at the middle). Measured against the "24 km" label that drop is 16.8 km → later arrival 4.8 h,
  nearest choice 5, not 4 (checked in verify.py). Don't draw any tick marks or km scale on the road before the pause.
- **Variant figure before `try2` ends:** 36 km road, bike icon at **40 %** (unlabelled; measured → 6.6 h, far from 5;
  checked). Never show 24 km, 5 h, ten/fifteen-minute numbers or a tie before `variant-answer`.
- Never let a moving readout pass through a choice value before its line (e.g. a sliding drop point with a live
  "later arrival" readout would sweep through 4 and 5: don't use a live readout before `sol1-balance` L4).
- Colors: Amy primary `#0cc281`, Ben secondary `#7b61ff`; biking legs solid thick, walking legs dashed; traps `#ef4343`;
  correct `#21c45d`.

## The road figure (reuse everywhere)
Horizontal road, left = Start, right = Finish, length label "24 km" under it. Two small figures (simple circles +
initials "A" (green) and "B" (violet), or tiny stick icons) at Start; a bike icon at the drop point. A **two-lane
strip diagram** above the road: Amy's lane (top) and Ben's lane (bottom), each split at the drop point into a bike
segment (solid) and a walk segment (dashed). Amy's lane: bike Start→drop, walk drop→Finish. Ben's lane: walk Start→drop,
bike drop→Finish. After the pause the road is to scale (e.g. 60 px per km → 1440 px for 24 km; for 36 km use 40 px/km).
Keep the stage above y ≈ 860.

## Scenes (what must be on screen; shown == said)

**intro** L0 — road figure (off-scale drop at 70 %), A and B at Start, bike icon at the drop. Short headline may show
the hook. No numbers except "24 km" under the road.

**question** — full prompt card beside/above the road by ~8 s.
- L0: "24 km" label pulses; both riders pulse; one bike icon.
- L1: chips "walk 4 km/h" and "bike 12 km/h" (shared by both).
- L2: Amy's token rides the bike from Start to the drop, the bike stays, Amy walks on (dashed trail) to Finish.
- L3: Ben's token walks Start → drop (dashed), picks up the bike, rides to Finish (solid).
- L4: choice row 2 / 3 / 4 / 5 / 6, each lights as said.

**asked**
- L0: name line only (no extra wordmark).
- L1: the bike icon slides left/right in **discrete steps** while a "?" sits on the drop point; two clock icons
  "Amy: ? h" and "Ben: ? h" (no numbers).
- L2: text "Done = LATER arrival" ; goal chip "make the later arrival as small as possible".

**try1** pause card, `<Countdown seconds={5}>`, the question + off-scale road still visible.

**sol1-try** (now to scale; drop at 18 km)
- L0: bike icon moves (one step, no readout) to **18 km**; label "18 km" on Amy's bike segment, "6 km" on her walk segment.
- L1: Amy's bike segment: `18 ÷ 12 = 1.5 h`.
- L2: Amy's walk segment "6 km": `6 ÷ 4 = 1.5 h`; then `Amy: 1.5 + 1.5 = 3 h`.
- L3: Ben's walk segment "18 km": `18 ÷ 4 = 4.5 h` (red-ish emphasis, it's long).
- L4: Ben's bike segment "6 km": `6 ÷ 12 = 0.5 h`; then `Ben: 4.5 + 0.5 = 5 h`.
- L5: "Done = later arrival": the 5 h clock is boxed: `plan takes 5 h`. (Keep these numbers for the traps.)

**sol1-balance**
- L0: arrow on the bike icon pointing back toward Start; small arrows "Amy ↑ later" (green) and "Ben ↓ earlier" (violet).
- L1: a seesaw graphic (plank on a pivot): Amy's time on one end, Ben's on the other; plank tilts, then levels on
  "tie". Text: "best = where they tie". No numbers on the seesaw yet.
- L2: bike icon steps to the **12 km** midpoint; labels "12 km" on all four segments (each lane: 12 bike + 12 walk).
- L3: rows `12 ÷ 12 = 1 h` (bike) and `12 ÷ 4 = 3 h` (walk).
- L4: `Amy: 1 + 3` and `Ben: 3 + 1` (no total yet); seesaw level.
- L5: totals `= 4 h` appear on the beat after `<short pause>`; choice C glows green, chime at line end.

**sol2**
- L0: a 1 km slice of the road highlighted (a narrow band) somewhere left of the drop.
- L1: in that band Amy's lane is solid (bike), Ben's dashed (walk); then a second band right of the drop: swapped.
  Tag "1 biker + 1 walker" on each band.
- L2: rows `60 ÷ 12 = 5 min` (bike 1 km) and `60 ÷ 4 = 15 min` (walk 1 km).
- L3: rows `5 + 15 = 20 min per km`, `20 × 24 = 480 min`, `480 min = 8 h`.
- L4: row `Amy + Ben = 8 h` (big, "ALWAYS" stamp); then `later ≥ 8 ÷ 2 = 4 h`.
- L5: halfway plan from sol1 shown again: `4 + 4 = 8` with a check mark: "can't beat 4".
- L6: chip "Pick it when you need to prove nothing does better."

**traps** (each card: the choice in red with its sum; road figure small above)
- L0: card A "2": `24 ÷ 12 = 2` with the bike carrying only one rider; red tag "only one bike".
- L1: card B "3": `(12 + 4) ÷ 2 = 8 km/h` …
- L2: … then `24 ÷ 8 = 3` crossed out, with each friend's real time bar: 3 h walking (long dashed bar) + 1 h biking
  (short solid bar). Strike the whole row `24 ÷ 8 = 3` (so the struck row isn't a false equation left standing).
- L3: card D "5": two mini roads: drop at 18 km (Ben walks 18 km → 5 h) and drop at 6 km (Amy walks 18 km →
  `6 ÷ 12 + 18 ÷ 4 = 0.5 + 4.5 = 5 h`). Tag "someone walks 18 km".
- L4: card E "6": `24 ÷ 4 = 6`, no bike icon.

**variant** — new road "36 km", bike icon off-scale at 40 % (unlabelled), chips "Amy walks 4 km/h", "Ben walks 6 km/h"
(Ben's chip highlighted on "faster"), "bike 12 km/h" on L1, then "shortest time = ? h". No other numbers.

**try2** pause card 5 s.

**variant-answer** (36 km road to scale)
- L0: drop at **18 km** (halfway); Amy: `18 ÷ 12 = 1.5 h`, `18 ÷ 4 = 4.5 h`, `Amy: 6 h`.
- L1: Ben: `18 ÷ 6 = 3 h`, `18 ÷ 12 = 1.5 h`, `Ben: 4.5 h`. Seesaw tilted (Amy's side heavy/late).
- L2: `gap = 6 − 4.5 = 1.5 h = 90 min`; arrow pushing the bike forward ("more bike for Amy").
- L3: per-km chip for Amy: `walk 15 min → bike 5 min: saves 10 min`.
- L4: per-km chip for Ben: `60 ÷ 6 = 10 min walking` vs `5 min biking`: `loses 5 min`.
- L5: `10 + 5 = 15 min per km`, `90 ÷ 15 = 6 km`; bike icon steps 18 → 24 km (6 km farther; label "24 km" at the drop).
- L6: Amy: `24 ÷ 12 = 2 h`, `12 ÷ 4 = 3 h`.
- L7: Ben: `24 ÷ 6 = 4 h`, `12 ÷ 12 = 1 h`.
- L8: `2 + 3` and `4 + 1`; seesaw levels on "tie".
- L9: `= 5 h` on both after `<short pause>`; answer badge "5 hours", chime at line end.
  (Note: L6/L7 captions show 2, 3, 4, 1 but not 5; the 5 appears only in L9.)

**recap**
- L0: the seesaw with Amy / Ben ends and the bike icon as the pivot slider; text "move the drop: one gains, one loses".
- L1: seesaw level, chip "best plan: they arrive together".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"One Bike, Two Riders"**. Figure: the off-scale road (bike at 70 %, unlabelled),
big, Amy (green) and Ben (violet) tokens at Start, "24 km" under the road, a bold "? hours" at Finish.
No answer, no choices, no 12 km mark, no times.

## meta.json
- title: `Two Friends, One Bike: Who Rides How Far? | AMC 8 Rate Problem` (62 chars)
- description:
```
Two friends, one bike, 24 km to go: how should they share the bike so both arrive as soon as possible?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on rate, time and distance with a shared bike, solved by balancing two arrival times and by adding up both travel times. (Level 5 of 5)
Vantee tries a drop point, times both riders, and finds the spot where neither friend waits on the other.
Plus every wrong choice explained, and a version with a faster walker for you to try.

<chapter lines from tts.py>
```
- pinned_comment: `Amy and Ben must go 24 km and share one bike. Each walks at 4 km/h and bikes at 12 km/h. Amy bikes part of the way and leaves the bike for Ben, who walks to it. What is the shortest time, in hours, until both have arrived? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_mixed_template:c1-108`, posts [].
