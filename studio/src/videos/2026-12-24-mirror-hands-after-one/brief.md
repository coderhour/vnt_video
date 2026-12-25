# 2026-12-24-mirror-hands-after-one (amc_practice_amc8_geometry_template:c1-173)
**Answer:** 50 10/13 minutes, choice C (index 2) = 660/13. **Variant** (between 7:00 and 8:00): 23 1/13 minutes = 300/13.

**Prompt (verbatim):** At a time between 1:00 and 2:00, the hour hand and minute hand are mirror images of each other across the line from 12 to 6. How many minutes after 1:00 is it?
**Choices:** A \(46\tfrac{2}{13}\), B \(49\tfrac{1}{11}\), C \(50\tfrac{10}{13}\), D \(54\tfrac{6}{11}\), E \(55\tfrac{5}{13}\) (draw with \dfrac, digits at least 48 px)

**Parent:** 2026-12-01-mirror-hands-after-two (TWIN, 1:00 instead of 2:00, mixed-number choices). Reuse its clock, fold line, layouts and trap cards;
drop the name tag. Minute hand green #0cc281, hour hand violet #7b61ff (the parent's dark hour hand and violet fold line change: fold line dark grey, dashed).

## Clock positions (center (960, 470), radius 300, hour hand 170 long, minute hand 250; angle clockwise from 12)
- 1:00: hour 30 deg, tip (1045, 323); minute 0 deg, tip (960, 220). The ONLY hands shown before the pause.
- Generic "t" (sol1-mirror:0-1): hour 50, minute 235, not a mirror pair, no time label.
- Answer: hour 55.38, minute 304.62. Variant start 7:00: hour 210, minute 0. Variant answer: hour 221.54, minute 138.46.
- Trap D: hour 57.27, minute 327.27 (90 apart). Trap B, after 12:00: hour 24.55, minute 294.55 (90 apart).

## Not on screen before
- 360 as a sum, "add to a full turn": sol1-mirror:2. 330: sol1-mirror:4. 660: sol1-mirror:7. Answer value, tick on C: sol1-mirror:6 (box empty in :5).
  Answer-time clock and 55 degrees: sol1-mirror:8.
- Variant: 210 in variant-answer:0, 150 in :3 (box empty), 23 1/13 and its clock in :4, 300 and 299 in :5.

## Scenes (scene:line, lines from 0)
- intro:0 clock at 1:00, big; dashed fold line draws from 12 to 6, half-fold shimmer that returns flat.
- question:0 full prompt card and A-E choices; :1 mark "between 1:00 and 2:00"; :2 mark "mirror images ... line from 12 to 6"; :3 chips A, B pulse; :4 chips C, D, E.
- asked:0 arc clockwise from 12 to the hour hand, arrow counterclockwise with an empty "?" slot; :1 fold line glows, icon of a half-folded clock with two
  hands of unequal length on one ray (no time), tag "direction only". try1:0 pause card.
- sol1-speeds:0-3 = parent; :2 wedge 12 to 1 labelled 30 degrees "head start"; :3 rows `hour hand: 30 + \dfrac{t}{2}`, `minute hand: 6t`.
- sol1-mirror:0-2 = parent (gap `360 - 6t`, flipped onto the hour hand, `360 - 6t = 30 + \dfrac{t}{2}`, "full turn"); :3 `6t + 30 + \dfrac{t}{2} = 360`;
  :4 `6t + \dfrac{t}{2} = \dfrac{13t}{2}`, then `\dfrac{13t}{2} = 330`; :5 tags "x 2", "÷ 13", `t =` empty box; :6 box fills `50\dfrac{10}{13}`, C ticks green, chime at line end;
  :7 rows `t = \dfrac{660}{13}`, `50 x 13 = 650`, `660 - 650 = 10`; :8 clock moves to the answer, equal arcs, about 55 degrees each.
- sol2:0-2 = parent; :3 1:00 clock, "mark 5"; :4 pairs 10 and 50, 15 and 45; :5 `t + 5 + \dfrac{t}{12} = 60`; :6 `\dfrac{13t}{12} = 55`, `13t = 660`,
  "same answer" tick; :7 pill "Skip degrees: count minute marks".
- traps:0 card E, head-start wedge vanishes; :1 `6t + \dfrac{t}{2} = 360`, mini clock at 12:00; :2 card A, red ghost hour hand at the 2;
  :3 60 degrees (red) against 30 degrees (green); :4 card D, mini clock at trap D angles; :5 square corner mark 90 degrees, arcs from 12 of
  unequal size, tag "not a mirror"; :6 card B, mini clock at trap B angles, square corner, tag "between 12:00 and 1:00".
- variant:0 clock at 7:00, "between 7:00 and 8:00"; :1 fold line, "mirror images: minutes after 7:00?". No choices. try2:0 pause card.
- variant-answer:0 long clockwise wedge 12 to 7, 210 degrees; :1 right half of the face glows "minute hand here", tag "full turn";
  :2 `6t + 210 + \dfrac{t}{2} = 360`; :3 `\dfrac{13t}{2} = 150`, tags, empty box; :4 `23\dfrac{1}{13}`, clock moves to the variant answer, chime;
  :5 `t = \dfrac{300}{13}`, `23 x 13 = 299`, `300 - 299 = 1`; :6 `t + 35 + \dfrac{t}{12} = 60`, hour hand's start at mark 35, tick.
- recap:0-1 = parent cards; :2 SignOff "Bye for now!".

## Traps
- A 46 2/13: hour hand started at the 2, `6t + 60 + t/2 = 360`. - B 49 1/11: right angle, but between 12:00 and 1:00.
- D 54 6/11: right angle after 1:00, not a mirror. - E 55 5/13: forgets the 30 degree head start, `6t + t/2 = 360`.

**Thumb:** chip "AMC 8 Practice", hook "Perfect Match?" (last word red), clock at 1:00 with the dashed 12 to 6 line. Never the answer-time or right-angle hands.
