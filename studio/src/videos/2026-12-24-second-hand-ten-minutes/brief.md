# Brief: 2026-12-24-second-hand-ten-minutes
Question `amc_practice_amc8_geometry_template:c1-166`. Answer **A = 9** (index 0). Variant (up to 12:30) **29**.
Prompt (verbatim): "How many times does the second hand pass the minute hand after 12:00:00 and up to 12:10:00?"
Choices: A 9, B 10, C 11, D 59, E 60. No bank figure.
NEAR. Listed parent `2026-11-29-clock-right-angles` (clock face component only). `2026-11-15-second-minute-hands` is the same idea
over 12 hours (720 traps); borrow its smooth clock, not its story. Lines are 0-indexed. `narration.json` + `verify.py` are the contract.

## Global
- Clock face with 60 small marks, numbers 12/3/6/9. Minute hand green #0cc281 (short, thick), second hand violet #7b61ff (long, thin):
  the violet normally means the hour hand; here there is no hour hand on screen, so label both hands.
- Hands move by formula: second hand 360t degrees, minute hand 6t degrees (t in minutes). Never draw them ticking.
- Passes happen at t = 60k/59 min: 1:01.0, 2:02.0, 3:03.1, 4:04.1, 5:05.1, 6:06.1, 7:07.1, 8:08.1, 9:09.2, then 10:10.2 (too late).
- Before the pause: hands sit together at 12:00; no pass counter, no time-lapse, no "start" tag.
- Never show 9 (outside the choice row and the clock numerals) as a count before sol1-later L5; never show 29 before variant-answer L3.

## Scenes
- intro: clock big, both hands at 12, small "10 minutes" chip; second hand may turn a few degrees and return. No pass shown.
- question: prompt card + choice row by L1. L2 highlights "after 12:00:00" and "up to 12:10:00".
- asked: L0 labels "second hand", "minute hand"; hour hand faded out with a small note. L1 generic zoom: violet approaches green from behind, moves ahead.
- try1: Countdown 5, card and choices stay.
- sol1-first: L0 second hand makes one lap. L1 minute hand moves one mark ("+1 mark"). L2 freeze at 12:01, gap of 1 mark shaded.
  L3 second hand closes it: "pass at about 12:01:01", dot 1 on a timeline 12:00 to 12:10.
- sol1-later: L0 freeze 12:02 with a 2-mark gap. L1 dot at 12:02:02. L2 dots for the following passes appear without a running count,
  no label on the last one. L3 red dot "12:10:10" past the end line. L4 bracket over the dots, "= ?". L5 "9 passes", chime at line end; choice A turns green.
- sol2: circle seen as a race track. L1 "1 lap gained = 1 pass". L2 "second hand: 10 laps". L3 "10/60 = 1/6 lap". L4 "10 - 1/6 = 9 5/6".
  L5 "9 whole laps = 9 passes", the 5/6 piece greyed. L6 tip card "long time: count laps".
- traps (one red card per value): B 10 = start counted (L0) or minute hand frozen (L1); C 11 = both, 10 + 1; D 59 = 60 - 1, a whole hour;
  E 60 = laps in an hour. Show "whole hour" clearly on D and E.
- variant / try2: new card "after 12:00:00, up to 12:30:00", hands together at 12, no choices.
- variant-answer: L0 "30 laps", "1/2 lap". L1 "30 - 1/2" (do NOT print 29 1/2). L2 "= ?". L3 "29 passes", chime. L4 red dot "12:30:30".
- recap: L0 card "1 whole lap gained = 1 pass". L1 SignOff "Happy watching!".

## Off-scale
Nothing to measure: the question gives no lengths or angles, and before the pause both hands are together.

## Thumb
Chip "AMC 8 Practice". Hook "Catch Me!" Figure: clock with the violet hand just behind the green hand, both between 1 and 2.
Never 9, 10 or 11 as a big number, no choices, no dots.
