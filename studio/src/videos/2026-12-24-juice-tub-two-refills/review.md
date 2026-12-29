# Review

Checked by hand: the cells after every pour, refill and re-deal (tub juice/water 15/25, 12/20, 12/28, 9/21, 19/21; cooler 6/18, 4/12, 4/20, 3/15, 9/15) match the question, the voice and the counters.

1. MUST question + variant, first 9 s / 7 s: the whole right side is empty and the tub sits alone on the left. Fix: tub / cooler starts in the centre and slides left just before the first step card.
2. MUST sol1-second: "stirred: equal rows" is cryptic, and the same re-deal in sol2 and the cooler has no label at all, so squares jump about for no reason. Fix: "stirred: every row is the same", in all three places, up >= 2 s.
3. MUST traps E: the picture has 50 squares beside "22/40" and no count, so a kid can't connect them. Fix: Juice counter 12, 22, then 19 when the poured row leaves (back to 40 squares).
4. NICE intro: both refill cues come 5-6 frames late (audio: 26 and 91, coded 31 and 97).
5. NICE variant-answer L4: "9/24" appears 10 frames late (audio 127, words.json 137).
6. NICE sol1-second: right side empty for 1.8 s; "pour out" can come with "pours".
7. NICE traps D and E: the row under the fractions touches the denominators.
8. NICE sol1-first: "still 12" nearly touches the counter; the counter jumps 15 px into sol1-second.

## Fixed

1. Tub / cooler starts centred and slides left in the 20 frames before step card 1 (`useSlide`).
2. "stirred: every row is the same" shown at the re-deal in sol1-second, sol2 and variant-answer.
3. Counter added: 12, 22, then 19 as the poured row leaves.
4. Refill cues now 26 and 91. The five choice pulses were checked against the audio and are right (within 3 frames).
5. "9/24" cue moved 10 frames earlier.
6. "pour out" now comes with "pours".
7. Fractions moved up, rows below moved down.
8. "still 12" lowered; the counter stays at the same height across both scenes.
