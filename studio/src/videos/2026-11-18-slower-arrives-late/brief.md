# Build brief: 2026-11-18-slower-arrives-late

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-445` (difficulty 5). Answer **120 km, choice C**.
Variant answer **135 km** (never shown or said before `variant-answer` L4).
`narration.json` (50 lines) and `verify.py` are the contract. Don't change maths or meaning; reword only for TTS and list
every reworded line. `caption_digits` is on, and `captions` overrides lines with fractions (3/4, 1/3, 2/3), decimals
(22.5, 0.2, 0.6, 2.4), algebra (L/v, 3v) and "Plan 1/2". Keep them (if you reword a line, re-key its override).
Line numbers are 1-based within each scene. Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860.
Hook pattern: **real-world setup** (Lena's road trip, one slow patch).

The bank has **no figure**. Choices (letters fixed): **A 90, B 100, C 120, D 150, E 180**.
Question card text (plain, KaTeX for the fraction): "Lena drove from home to a city. After driving 1 hour at her usual speed,
she slowed to \(\tfrac34\) of that speed for the rest of the trip and arrived 1 hour later than usual. If she had slowed down
60 kilometers farther along, she would have arrived only 20 minutes later than usual. How many kilometers is it from her home to the city?"
Use `\dfrac{3}{4}` (≥ 48 px) wherever 3/4 is shown on its own.

## Global rules
- Never show 120 (or a road scale, tick marks or a counter that reveals it) before `sol1-plans` L6. 30 km/h first appears at
  `sol1-plans` L4. Never show 135 or 45 km/h-as-speed before `variant-answer` L3/L4 (45 km in the variant prompt is a distance, fine).
- No live counter that sweeps through choice values (90, 100, 150, 180).
- Shown == said: each line's list below is the full set of numbers that line must put on screen.

## Colours (one meaning each, shapes AND KaTeX)
- **usual speed** road = primary green `#0cc281`; **slow (3/4) road** = orange `#f59e0b`.
- **lateness / extra time** = violet `#7b61ff` (the "+20 min" chips, "+1 h", the extra 1/3 slice of a time block).
- Answer = success `#21c45d`. Traps = error `#ef4343` card border + ✗. Text `#333333`.

## Core visual: the road bars
A road is a thick rounded bar (height ~44 px) from a small house icon (left, x ≈ 220) to a city icon (right, x ≈ 1700),
with a small car marker. The bar is split by colour: green = driven at usual speed, orange = slowed.
Draw it NOT to a km scale until `sol1-plans` L5 (keep proportions as below so the final scale fits without a jump):
whole road = 4 equal "usual hours" of length 370 px (x 220 → 1700). First hour = x 220–590.
- **Plan 1** (y ≈ 330): green 220–590, orange 590–1700. Chip at right end: violet "+1 h late".
- **Plan 2** (y ≈ 470): green 220–1330, orange 1330–1700. Brace over 590–1330 (under plan 1, between bars), label "60 km".
  Chip at right end: violet "+20 min late".
(The 60 km brace is 2 usual hours wide here, which is true; don't label the hours until the narration says them.)

**Time blocks** (`sol1`, `variant-answer`): one "usual hour" = a green bar 480 px long split into equal road chunks,
with a time ruler under it; the slowed version below it is the same chunks re-drawn in orange, stretched in time
(see `sol1`).

## intro (1 line)
- L1: Road bar of Plan 1 builds left to right from frame 0 (house → car drives → turns orange at the slow patch, a small
  "slow" turtle/sign icon above the orange part, city icon at the end). Then a violet clock chip "late!" pops at the city.
  No numbers yet. Text: none besides captions.

## question (6 lines) — poster/frame-grab fallback: about 1 s into L5 (full card + choices visible)
- L1: Question card appears (top or right, ~1000 px wide); Plan 1 bar shrinks to the left/below. Show "1 hour" over the
  green part and `\dfrac34` speed over the orange part.
- L2: Mark-sweep "arrived 1 hour later than usual"; the "+1 h late" chip on Plan 1.
- L3: Plan 2 bar appears under Plan 1, with the "60 km" brace and "+20 min late" chip. Mark-sweep "60 kilometers farther along".
- L4: Mark-sweep "How many kilometers ... to the city?" with a "? km" tag over the whole road.
- L5: Choices row A–E: 90, 100, 120, 150, 180 (all on screen by poster time).
- L6: "Hi, I'm Vantee." — no new visual (gentle hold).

## asked (2 lines)
- L1: The two bars side by side, labelled "Plan 1" / "Plan 2". The start of the orange part pulses on each; an arrow shows
  it moving right between them. Everything else greyed slightly.
- L2: The "60 km" brace highlights; the two lateness chips "1 h" → "20 min" side by side with a down-arrow.
  Numbers on screen: 2 (Plan 2), 60 km, 1 hour, 20 minutes.

## try1 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`) with the question card + choices visible.

## sol1 — Solution 1: the cost of slowing (4 lines)
- L1: A green bar "1 usual hour" (480 px) split into **4 equal chunks** (numbered 1–4 small), time ruler under it: 0 → 1 h.
  Numbers: 4.
- L2: Below it: orange chunks drawn at the slow pace: the ruler shows 1 h covering only **3 chunks**. Label `\dfrac34` speed,
  "3 chunks / hour". Numbers: 3/4, 3.
- L3: The 4th orange chunk extends past the 1 h mark; the extra slice of the ruler is violet, labelled `\dfrac13` h.
  Equation row: `4 \text{ chunks} = 1\text{ h} + \dfrac13\text{ h}`. Numbers: 4, 1, 1/3.
- L4: The violet slice relabels `\dfrac13\text{ h} = 20\text{ min}`. Rule card (strong motion beat #1, keep it top-left,
  compact, for the rest of sol1-plans): "each usual hour driven slowly → **+20 min**". Numbers: 1/3, 20.

## sol1-plans (6 lines). Plan 1 and Plan 2 bars return (same layout as question), rule card stays.
- L1: Plan 1 orange part splits into **3** "usual hour" blocks (thin dividers), each with a violet "+20" chip; the three chips
  slide together into the "+1 h late" chip. Row: `60 \div 20 = 3` usual hours. Numbers: 60, 20, 3.
- L2: Plan 2 orange part = **1** block with one "+20" chip matching "+20 min late". Row: `20 \div 20 = 1`. Numbers: 20, 1.
- L3: The 60 km brace: highlight the part of Plan 1's orange that is green in Plan 2 — exactly 2 of Plan 1's 3 blocks.
  Row: `3 - 1 = 2` usual hours `= 60` km. Numbers: 60, 3, 1, 2.
- L4: Row: `60 \text{ km} \div 2 \text{ h} = 30` km/h; a green "usual speed 30 km/h" chip. Numbers: 60, 2, 30.
- L5: Whole road lights up as 4 usual-hour blocks: "1 h" (the green first hour) + "3 h" (the orange blocks). Row: `1 + 3 = 4` usual hours.
  Numbers: 1, 3, 4.
- L6: Row: `4 \times 30 = 120` km; Answer chip **C 120 km** (strong motion beat #2, chime at END of line). Now add a km
  scale under Plan 1: 0, 30, 60, 90, 120 at the block edges. Numbers: 4, 30, 120, C.

## sol1-check (4 lines). Plan 1 bar with km scale, then Plan 2.
- L1: First hour labelled "30 km"; orange part labelled "120 − 30 = 90 km". Numbers: 30, 90 (show the 120 − 30 working).
- L2: Orange speed chip: `\dfrac34 \times 30 = 22.5` km/h. Numbers: 3/4, 30, 22.5.
- L3: Two time chips on the orange part: `90 \div 22.5 = 4` h (slow) vs `90 \div 30 = 3` h (usual) → violet "+1 h ✓".
  Numbers: 90, 4, 3, 1.
- L4: Plan 2 bar: orange part labelled `90 - 60 = 30` km; chips `30 \div 22.5 = 1\text{ h }20\text{ min}` vs `1` h → "+20 min ✓".
  Numbers: 90, 60, 30, 1 h 20 min, 1 h, 20.

## sol2 — Solution 2: letters do the work (7 lines). Equation rows on a right panel (x ≈ 980–1880), small Plan 1/2 bars
on the left with letter labels: first hour "v km", orange part "L km" (Plan 2's orange: "L − 60").
- L1: Labels appear: usual speed `v`, slow part `L` km. 
- L2: Row: usual time `\dfrac{L}{v}`; slowed time `\dfrac{4}{3}\cdot\dfrac{L}{v}`; extra `= \dfrac13\cdot\dfrac{L}{v}` (violet).
  Numbers: 3/4 (on the bar), 4/3, 1/3 (the voice says "four thirds as long, one third longer").
- L3: Rows: `\dfrac13\cdot\dfrac{L}{v} = 1` → `\dfrac{L}{v} = 3` → `L = 3v`. Numbers: 1/3, 1, 3.
- L4: Row: `\dfrac13\cdot\dfrac{L-60}{v} = \dfrac13` (with "20 min = 1/3 h" note). Numbers: 60, 20, 1/3.
- L5: Rows: `\dfrac{L-60}{v} = 1` → `L - 60 = v`, then `3v - 60 = v` (the `3v` slides in where `L` was). Numbers: 60, 1, 3.
- L6: Rows: `2v = 60`, `v = 30`, `\text{trip} = v + L = 4v = 120` ✓ (green check, small chime at line end).
- L7: Small "when?" chip: "messy numbers → let equations keep track". No new numbers.

## traps (9 lines). One trap card at a time (red border + ✗), choice letter + value big, working rows inside.
- L1 (A 90): mini Plan 1 bar, only the orange part highlighted "90"; the green first hour flashes "+30 km". Numbers: 90, 30.
- L2 (B 100): card "B 100": `20 \text{ min} \ne 0.2 \text{ h}` — show "0.2 h" struck in red with "1/3 h" beside it. Numbers: 100, 20, 0.2.
- L3: Row (red, inside card, labelled "if 0.2 h"): `3 \times 0.2 = 0.6` usual hours (not 1). Numbers: 3, 0.2, 0.6, 1.
- L4: Rows: `3 - 0.6 = 2.4` h, `60 \div 2.4 = 25`, `4 \times 25 = 100`. Every row stays true (they're the "if" world; label the card
  "if 20 min = 0.2 h", don't strike these rows). Numbers: 60, 3, 0.6, 2.4, 25, 4, 100.
- L5 (D 150): card "D 150": real time `1 + 4 = 5` h (1 h green + 4 h orange). Numbers: 150, 1, 4.
- L6: Row `5 \times 30 = 150`, then a red note "but only the first hour was at 30!". Numbers: 5, 30, 150.
- L7 (E 180): card "E 180", label "if 1 h late = 1 usual hour slow" (and "20 min late = 20 usual min"). Numbers: 180, 1.
- L8: Rows: `60 - 20 = 40` min; "60 km in 40 min → 90 km/h". Numbers: 60, 20, 40, 90.
- L9: Row `(1 + 1) \times 90 = 180`, then the rule card from sol1 flashes: "slowing adds only 1/3 of the usual time". Numbers: 1, 90, 180, 1/3.

## variant (2 lines) — chapter "Your turn: a variant"
- L1: New road bar "Max": green first hour "1 h", orange part with `\dfrac23` speed. Numbers: 1, 2/3.
- L2: chips "+1 h late"; Plan 2 bar with brace "45 km" and "+30 min late"; "? km" over the road. Numbers: 1, 45, 30.

## try2 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`) with the variant card visible.

## variant-answer (4 lines)
- L1: Time blocks again: green "1 usual hour" split into **3** chunks; orange: 2 chunks per hour, so 3 chunks reach 1.5 h
  ("an hour and a half"). Numbers: 3, 2/3, 2, 1½ h.
- L2: Violet extra slice "+30 min" per usual hour; Plan 1's orange part splits into **2** blocks with "+30" each = "+1 h".
  Numbers: 30, 1 h, 2.
- L3: Plan 2's orange = **1** block "+30 min"; brace 45 km = `2 - 1 = 1` usual hour. Numbers: 30, 1, 45, 2.
- L4: Chip "usual speed 45 km/h"; rows `1 + 2 = 3` h, `3 \times 45 = 135` km; answer chip **135 km** (chime at line end).
  Numbers: 45, 3, 1, 2, 135.

## recap (3 lines) — chapter "Recap"
- L1: Rule card: "slow to 3/4 speed → +1/3 of that stretch's usual time" with the mini 4-chunk picture. Numbers: 3/4, 1/3.
- L2: The two plan bars with "change in lateness = 1/3 × usual time of the moved stretch" (the 60 km brace highlighted).
  Numbers: 1/3.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Drive safely!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"1 Hour Late. How Far?"** ("1 Hour Late" in violet or red).
- Figure: the Plan 1 road bar big across the frame: house → green → orange slow stretch with a turtle icon and `\dfrac34` speed
  label → city with a violet "+1 h" clock chip. Optionally a ghost Plan 2 bar under it with a "60 km later?" brace. No 120,
  no 30 km/h, no km scale, no choices, no captions.

## meta.json (step 7)
- **title** (65 chars): `An Hour Late From One Slow Stretch: How Far? | AMC 8 Rate Problem`
- **description**:
  ```
  Lena slows to 3/4 of her speed and arrives 1 hour late. If she had slowed 60 km later, she'd be only 20 minutes late. How far did she drive?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on distance, rate and time, solved by working out what slowing down costs, then again with two short equations. (Level 5 of 5)
  Vantee splits an hour of driving into road chunks, compares the two slow-down plans, checks the answer, and explains every wrong choice.
  Then try the variant: a slowdown to 2/3 speed.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Lena drives 1 hour at her usual speed, then slows to 3/4 of it and arrives 1 hour late. Slowing 60 km later, she'd be only 20 minutes late. How many km is the trip: 90, 100, 120, 150 or 180? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_arithmetic_template:c1-445"`, `"created": "2026-11-18"`, `"posts": []`, no `status`.
