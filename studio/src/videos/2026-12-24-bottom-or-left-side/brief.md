# 2026-12-24-bottom-or-left-side (amc_practice_amc8_mixed_template:c1-569)
Answer **5/8**, choice D (index 3). Variant (10 wide, 4 tall) answer **4/5**.
Parent: none (nearest 2026-12-21-cube-center-twelve-rivals is only the same topic, NEAR). All scenes new. No bank figure.
Prompt: "A point is chosen at random inside a rectangle that is \(8\) units wide and \(6\) units tall. What is the probability that the point is closer to the bottom side than to the left side?"
Choices: (A) 3/8 (B) 1/2 (C) 9/16 (D) 5/8 (E) 3/4

## Global
- Line numbers are 0-based inside each scene. Colours: main shape #0cc281, second colour #7b61ff, traps #ef4343, correct #21c45d. Numbers ≥ 48 px.
- Prompt card and all five choices up by about 8 s. Shown == said. One equation per row. "Not to scale" tag on every pre-pause figure.
- Label every spoken result and keep it up ≥ 2 s. try1 / try2: `<Countdown seconds={5}>` with the question card (try2: variant card, no choices).

## Figure
- Pre-pause (intro to try1, Thumb): rectangle OFF-scale, 800 × 480 px, labels 8 (bottom) and 6 (right). A dot that hops about, dashed drops to the bottom and the left.
  Never the tie line. On this drawing the share would measure 7/10, nearest 3/4 (asserted). Bottom side green, left side purple throughout.
- From sol1-line:0 true scale: 8 by 6 at 80 px/unit = 640 × 480. Unit coordinates, y up, origin bottom left. Tie line (0,0) to (6,6); left part (0,0), (0,6), (6,6); bottom part (0,0), (8,0), (8,6), (6,6).
## Scenes
- intro:0 a dot drops in; both sides glow; "?".
- question:1 sizes; :2 dot hops; :3 the two distances drawn, "closer to the bottom: chance = ?"; :4 chips pulse.
- asked:0 the inside fills lightly, "chance = part of the area"; :1 one dot with a straight-down and a straight-across segment. Put that dot where neither is visibly the winner by much.
- sol1-line:0 corner glows, "tie"; :1 dot (1,1) with 1 and 1; :2 dot (2,2), then the line grows; :3 it reaches (6,6), marked 2 from the right corner.
- sol1-side:0 dot (5,1); :1 distances 1 and 5, part below fills green; :2 part above fills purple.
- sol1-area:0 purple triangle, 6 and 6; :1 6 × 6 = 36, half is 18; :2 8 × 6 = 48, 48 − 18 = 30; :3 30/48 = ?; :4 reveal 5/8, chip D green.
- sol2:0 slice at x = 6: square and strip; :1 strip all green; :2 square halved by the line; :3 18, 2 × 6 = 12, 30/48; :4 5/8; :5 text card.
- traps:0 A purple part 18/48; :1 B red line to (8,6); :2 labels 8 and 6 at that corner; :3 C 27/48 next to 30/48; :4 E whole square red; :5 36/48, then only half of the square plus the strip.
- variant:0 rectangle 10 by 4 (off-scale before the reveal, 800 × 400); :1 question. variant-answer:0 true scale, line (0,0) to (4,4); :1 half of 16 is 8 (say 8, show 4 × 4); :2 40 − 8 = 32; :3 32/40 = ?; :4 reveal 4/5.
- recap:0 the finished picture; :1 `<SignOff text="Happy measuring!" />`.
## Not on screen before
Tie line or coloured parts: sol1-line:2. 18 and 30: sol1-area:1 and :2. 5/8 as the answer: sol1-area:4. 4/5: variant-answer:4.
## Traps
A 3/8 the other part. B 1/2 the rectangle's diagonal used as the tie line. C 9/16 would need 27 of 48 (no natural slip). E 3/4 the whole 6 by 6 square.
## Thumb
Chip "AMC 8 Practice", hook **"Pick a Side!"**, off-scale rectangle, one dot, two dashed distances, "?". No tie line, no fraction.
