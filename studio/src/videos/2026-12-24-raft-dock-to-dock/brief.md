# Build brief: 2026-12-24-raft-dock-to-dock
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-094` (Level 4). Answer **15** (index 3, choice D). Variant answer **24**.
Nearest video: 2026-11-15-workers-wall (NEAR: another kind of rate problem; nothing reused).

Prompt (verbatim): "A boat goes downstream from dock A to dock B in 3 hours. Going back upstream from B to A takes 5 hours. The boat's speed in still water and the speed of the current stay the same. How many hours would a raft take to float from A to B with the current?"
Choices: 2, 4, 8, 15, 30.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based within each scene. `caption_digits` is on; some lines have `captions` overrides.
- NEAR video: new scenes, no parent scene is reused. Shown == said: numbers appear on the line that says them, and each list grows item by item.
- All five choice chips stay neutral until the traps scene: no tick, no colour. Traps in error red, the right chip in success green.
- question: the full prompt card and the five chips are on screen from line 1 ("Hi, I'm Vantee."); later lines only highlight.
- try1 / try2: pause card with a 5 s countdown; prompt (and chips for try1) stay visible.
- Reveal lines get the one strong motion beat plus a chime at the end of the line.

## Shared visual
A river seen from above, dock A at the left, dock B at the right, small current arrows flowing left to right. Boat = green #0cc281, raft = purple #7b61ff.
Off-scale: before the pause draw no mile marks, no speed arrows with comparable lengths and no moving raft beside a moving boat (their paces would hint at the ratio). The raft only bobs at dock A.

## Scenes
- intro: the raft bobbing at dock A, a "? hours" clock chip, current arrows. No boat yet.
- question: L2 boat A → B, "3 h". L3 boat B → A, "5 h". L4 tags "same boat speed", "same current". L5 raft with "? h". L6 chips pulse.
- asked: L1 "boat + current" on the downstream lane, "boat − current" on the upstream lane. L2 "raft speed = current".
- sol1-pick: L1 the A–B span is labelled "60 miles (our pick)". L2 a small side row "distance × 2, speeds × 2, same time". L3 60 ÷ 3 = 20 mph. L4 60 ÷ 5 = 12 mph.
- sol1-current: L1 boat + current = 20, boat − current = 12. L2 two speed bars, 20 and 12 to scale, the gap 8 split into two equal current pieces. L3 8 ÷ 2 = 4 mph. L4 boat 16: 16 + 4 = 20, 16 − 4 = 12. L5 60 ÷ 4 = ?. L6 reveal "15 hours".
- sol2: L1 a long river strip, "15 hours each". L2 downstream boat covers 5 A–B segments, upstream boat 3. L3 "boat + current" and "boat − current" tags. L4 the 2 extra segments split: "current, current", so 1 trip in 15 hours. L5 the raft crosses one segment, "15 hours".
- traps:
  - 2: 5 − 3, how much longer the trip back takes. L1
  - 4: the average of 3 and 5; 60 miles in 4 hours needs 15 mph, and the current is 4 mph. L2–L3
  - 8: 3 + 5, the boat's round trip. L4
  - 30: halves the current again, 4 to 2, and 60 ÷ 2 = 30. L5–L6
- variant: new river, "4 h" downstream, "6 h" upstream, raft "? h". Same off-scale rule as above.
- variant-answer: L1 "48 miles (our pick)", 48 ÷ 4 = 12, 48 ÷ 6 = 8. L2 gap 4, half is 2 mph. L3 48 ÷ 2 = ?. L4 reveal "24 hours".
- recap: L1 the two bars, gap = current twice; L2 "no distance? pick one"; L3 SignOff "Keep floating along!".

## Not on screen early
- Any distance or speed before sol1-pick. 15 outside its choice chip before sol1-current L6. 24 before variant-answer L4.

## Thumb
Hook "No Engine. Now What?". Figure: raft on the river between docks A and B, a boat with "3 h" and "5 h" arrows, "?" over the raft. No speeds, no miles.
