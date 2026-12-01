# Builder brief: 2026-12-01-ten-points-chord-crossings

Question `amc_practice_amc10_counting_template:c2-052` (AMC 10, level 5). Answer **D = 10/3** (correct_index 3).
`verify.py` brute-forces all 945 pairings of 10 points (and all 10395 for the 12-point variant) and asserts every number
below. 49 narration lines. Hook pattern: **surprise** ("four points joined at random: the chords cross only one time in
three", asserted: 3 joins, exactly 1 crosses). Title: "5 Random Chords: How Many Cross? | AMC 10 Probability".
Thumb hook: **"Half the Time?"** (no word shared with the title). Sign-off: `<SignOff text="Keep that pencil moving!" />`.
App-first: meta.json has `"mp4": "pending"`, description has a `CHAPTERS` placeholder line for the chapter list.

## Shared figures
**Big circle (10 points):** centre (960, 450), r = 300, stroke #333 at 4 px. Points 1..10 clockwise from the top,
θ_k = −90° + 36°(k−1): 1 (960,150), 2 (1136,207), 3 (1245,357), 4 (1245,543), 5 (1136,693), 6 (960,750), 7 (784,693),
8 (675,543), 9 (675,357), 10 (784,207). Dots r = 14; number labels (≥ 48 px) outside the circle, at radius 360.
Lowest label (point 6) sits at y ≈ 810, so keep it; nothing else below y 860.
**Sample pairing S** = {1–6, 2–4, 3–8, 5–7, 9–10}, chords in secondary #7b61ff, 6 px. Exactly 3 crossing pairs
(asserted): 1–6 × 3–8 (at the centre, two diameters: only these two pass through it), 1–6 × 5–7, 2–4 × 3–8.
Mark each crossing with a primary #0cc281 dot r = 12 + small burst. 5–7 does not cross 3–8; 9–10 crosses nothing.
**Four-point mini circle:** r = 170, points at angles −80°, 10°, 120°, 200° (offsets from centre: A (30,−167), B (167,30),
C (−85,147), D (−160,−58)), labels A B C D clockwise. Deliberately NOT a square, so the criss-cross chords A–C and B–D
are not perpendicular (dot product ≠ 0, checked). Three copies side by side: centres (480,430), (960,430), (1440,430).
Join 1 = A–B + C–D (next-door, miss), join 2 = B–C + D–A (next-door, miss), join 3 = A–C + B–D (criss-cross, crosses).
Misses drawn grey with a small "miss" tag; the crossing one in secondary with a green crossing dot.
Colours: trap red #ef4343, success #21c45d. Math ≥ 48 px, `\dfrac` everywhere.

## Scenes
**intro** (≤ 8 s, figure from frame 0): one big four-point circle (centre (960,430), r = 240, same angles). Line 0: chords
flicker through the 3 joins (step, no tween), landing on join 1. Line 1: three mini circles appear in a row with the
three joins, the criss-cross one glows; big chip "1 in 3" green, and a red struck-through "1 in 2". This is a fact, not
the answer.

**question**: big 10-point circle on the right (shift centre to x ≈ 1380, r ≈ 280 if the text needs room), prompt text on
the left (x < 1050). Line 0: 10 dots pop in clockwise. Line 1–2: S's 5 chords draw in one at a time; "5 chords" chip.
Line 3: crossing dots pulse (no count shown yet). Lines 4–5: choice row A 5/3, B 2, C 5/2, D 10/3, E 5 (`\dfrac`),
each chip lights as read. Never mark D here.

**asked**: line 0 = name line. Line 1: the 3 crossing dots of S appear one by one with a counter "crossings: 1, 2, 3".
Line 2: highlight point 1's single chord: "each point: 1 chord". Line 3: chip "expected = average over all pairings".

**try1**: pause card, `<Countdown seconds={5}>`, question + figure + choices visible.

**sol1-count**: 10-point circle, no chords. Line 1: point 1 with 9 faint arrows to the others, "9". Line 2: point 1's chord
drawn (to 6), next free point 2 shows 7 arrows "7", then step through "5", "3", "1" as more chords lock in.
Line 3: `9 \times 7 \times 5 \times 3 \times 1 = 945` big, "pairings" chip.

**sol1-four**: line 0: back to S, zoom the crossing 2–4 × 3–8; its 4 endpoints (2, 3, 4, 8) glow, other points dim;
"4 points" chip. Line 1: three mini circles (A B C D figures above). Line 2: joins 1 and 2 grey "miss", join 3 glows
"crosses" with the green dot.

**sol1-groups**: line 0: `\binom{10}{4} = 210` with a 10-point circle where 4 points glow (e.g. 2, 4, 7, 9).
Line 1: join those 4 criss-cross (2–7 and 4–9, they cross). Line 2: the other six points (1, 3, 5, 6, 8, 10) pair up
in faint chords, then step through a couple of other ways; `5 \times 3 \times 1 = 15`. Line 3: "each group of 4 →
15 crossings".

**sol1-answer**: line 0: `210 \times 15 = 3150` "total crossings". Line 1: `\dfrac{3150}{945}`. Line 2: show
`\div 315` on top and bottom, → `\dfrac{10}{3}`. Line 3: answer reveal, choice D glows, chime at the END of the line.

**sol2-split**: line 0: S with its 10 chord pairs as a 5-choose-2 grid / list of chip pairs (e.g. "1–6 & 2–4"), each
showing ✓ (cross) or ✗; three ✓ (the ones listed above). Line 1: "average count = sum of chances" row, written as
"chance(pair 1) + chance(pair 2) + … + chance(pair 10)" (avoid E[...] notation: clashes with choice E).
Line 2: `\binom{5}{2} = 10` pairs of chords.

**sol2-third**: line 0: pick the pair 2–4 & 3–8 on the big circle, its 4 endpoints glow; beside it the three joins
(mini circles). Line 1: swap animation: in the big circle, chords 2–4, 3–8 step to 2–3, 4–8 then 2–8, 3–4 while 1–6,
5–7, 9–10 stay drawn unchanged (highlight "stays put"). Step between valid states, no tween. Line 2: "3 equally likely,
1 crosses". Line 3: `\dfrac{1}{3}` big.

**sol2-add**: line 0: `10 \times \dfrac{1}{3} = \dfrac{10}{3}`, D chip glows again (soft, no second chime needed or a
light one). Line 1: chip "count = many yes/no pieces → add the chances".

**traps**: four red trap cards in order A, E, C, B, each with its arithmetic:
A `5 \times \dfrac{1}{3} = \dfrac{5}{3}` (red underline under the 5: "should be 10 pairs");
E `10 \times \dfrac{1}{2} = 5` (red under the 1/2: "only 1 of 3 joins crosses");
C `5 \times \dfrac{1}{2} = \dfrac{5}{2}` (both slips marked);
B `\binom{4}{2} \times \dfrac{1}{3} = 6 \times \dfrac{1}{3} = 2` ("4 chords, not 5").
D is the green card already shown.

**variant**: 12-point circle (r = 300, points every 30° from the top), 6 random-looking chords. Text: "12 points, 6 chords:
expected pairs that do NOT cross?".

**try2**: pause card, `<Countdown seconds={5}>`.

**variant-answer**: line 0: `\binom{6}{2} = 15`. Line 1: three mini joins, the two "miss" ones glow green this time:
`\dfrac{2}{3}`. Line 2: `15 \times \dfrac{2}{3} = 10`, chime at the end.

**recap**: one-line card: "Average count = add each piece's chance. A chord crossing only needs its 4 points." with the
three mini joins (1 of 3 crosses). Line 1: `<SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook "Half the Time?" in red #ef4343 at 96 px; figure = the big 10-point circle with S's
5 chords (secondary), crossing points as green dots. No answer, no numbers 10/3, no choice row.
