# Build brief: 2026-12-24-parking-spots-one-mark

AMC 8-style, `amc_practice_amc8_counting_template:c1-047`. Answer **42, choice C** (index 2). Variant answer **27**.
TWIN of `2026-12-01-two-skip-lists` (two skip-counting lists, exactly one). Reuse its tracks, Venn and trap cards; the lists become red and blue paint marks.
No bank figure.

Prompt (verbatim): "Parking spots are numbered \(1\) to \(100\). Ana paints a red mark on spots \(3, 6, 9, \ldots\) (every multiple of \(3\)). Ben paints a blue mark on spots \(1, 5, 9, 13, \ldots\), going up by \(4\). How many spots get exactly one mark?"
Choices A-E: 34, 41, 42, 50, 58.

## Colors and shared rules
Red #ef6a5a = Ana, blue #3c83f6 = Ben (always with the names, not color alone); correct = green #21c45d; traps = red #ef4343. Badge "AMC 8-style · Level 4". Numbers >= 48 px, one equation per row, no chained "=".
Nothing here is a length or an angle, so there is no scale risk. No "mod", "lcm" or "≡" on screen: write "smallest common multiple".
Reveal lines: chime at the END of the line. Lines are 1-based inside each scene.

## Must not show early
- Before try1 ends: only spots 3, 6, 9 and 1, 5, 9, 13, and spot 9 with both marks. No counts 33 / 25 / 8, no Venn, no painted 1-100 grid.
- Before sol1-venn L5: 42, a tick on C. 25 + 17 without a result on L4.
- Before variant-answer L7: 27. The variant card shows no counts and no spot 25.

## Scenes
- intro: a row of empty parking spots 1-8 (bird's eye), a red and a blue paint can, "1 mark?" pill. No marks painted yet.
- question: L2 prompt card + chips in, "1 to 100". L3 red marks on 3, 6, 9. L4 blue marks on 1, 5, 9, 13. L5 "exactly one" marked, chips pulse.
- asked: L1 "red or blue, not both". L2 spot 9 zooms in with both marks, struck out.
- try1: pause card, 5 s, question visible.
- sol1-sizes (parent sol1-sizes): L2 `3 × 33 = 99`, tag "Ana: 33". L3 blue track 1, 5, ..., 97, then 101 struck; bracket "24 steps of 4". L4 "24 steps → 25 spots", tag "Ben: 25".
- sol1-shared (parent sol1-shared): two value-aligned tracks 9-21. L2 red 12, 15, 18, 21; blue 13, 17, 21. L3 21 joined, "+12". L4 shared 9, 21, ..., 93; 105 struck. L5 `93 − 9 = 84`, "7 steps → 8 spots".
- sol1-venn (parent sol1-venn): two equal circles, Ana 33, Ben 25. L1 8 in the middle. L2 `33 − 8 = 25` red only. L3 `25 − 8 = 17` blue only. L4 25 + 17. L5 "42 spots", C ticks.
- sol2 (parent sol2): L1 `33 + 25 = 58`. L2 the middle 8 stamped "×2". L3 `8 × 2 = 16`. L4 `58 − 16 = 42`.
- traps: one card per choice; the spoken one bright, others dimmed.
- variant: L1 spots 1-90, red on 5, 10, 15. L2 blue on 1, 7, 13. No choices. try2: pause over it.
- variant-answer: L1 `5 × 18 = 90`, Ana 18. L2 1 to 85, 14 steps, Ben 15. L3 5, 10, 15, 20 grey, 25 both. L4 25, 55, 85 (+30). L5 115 struck, tag "3 shared". L6 `18 + 15 = 33`, minus 3, minus 3. L7 "27 spots".
- recap: L1 "add both, take shared away twice". L2 "find the first, then step" (not "spot one": spot 1 is Ben's). L3 SignOff "See you soon!".

## Traps
- E 58: 33 + 25, nothing removed. D 50: 58 − 8. A 34: 58 − 8 − 8 − 8. B 41: Ben given 24 (steps, not spots): 33 + 24 − 16.

## Thumb
Hook "Only One Mark?" Figure: a car park row, one spot red, one blue, one with both and a "?". No 42, 50 or 58; no Venn.

## As built
Composition.tsx = parent's Tracks/Venn/trap cards recoloured (Ana red #ef6a5a, Ben blue #3c83f6). Differences: asked and pause also show the question card, the choices and the tracks (no Spot-9 picture, a label instead);
sol1-sizes Ben row has 97 then a struck 101 (bracket under 1..97); trap B ends with Ben's track and "24 steps" / "the first spot counts too"; variant-answer scans Ana's 5-25 (grey, then 25 gold) before the +30 shared track.

After review: intro row is 1-6, …, 100; "red only" / "blue only" are written in the Venn; sol2 marks the middle ×2, then ×0; each trap comes in on its spoken number (the card before it stays until then);
the variant's shared row (25, 55, 85, "3 shared") stays up to the end; thumb spots read red / blue / both.
