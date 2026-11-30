# Review: 2026-11-29-divisor-reciprocals

Verdict: **FIXES 1 MUST + 6 NICE**. The math is correct. I re-solved it without looking at the build: σ(60)=168, σ(90)=234, σ(96)=252,
σ(120)=360=3·120, σ(144)=403. Variant: σ(24)=60, σ(28)=56=2·28, σ(30)=72, σ(36)=91. `verify.py` passes (answer 120, variant 28).
Every trap story is true as spoken. The chapters are 0:00 / 0:56 / 3:08 / 4:11 / 5:06 / 5:28 / 6:08 and all of them are 10 s or longer. The video runs 6:29.
The intro is 7.9 s, and the question card with its choices is up at 7.9 s. Title: 57 chars. Thumb hook "Mystery Number?" shares no
word with the title. Description has "(Level 5 of 5)". `pinned_comment` is present. The hook is different from the other hooks in hooks.txt.
Copied wording: the only copies of other videos are the template lines (pause prompt, "When would you pick this one?") and #6 below.
I found no answer leak: n = 120 first appears as the second candidate the method tests, and the ✓ waits for "One hundred twenty!".
In the variant, the 28 disc and ✓ wait for "Twenty-eight!".

1. **MUST**, traps L1–L2 (`RedHead` "trap: 120 (D)"). The red "trap" header names the correct answer, and a red strike
   goes through a big "120" disc. A kid skimming the screen reads "120 is a trap". Change the header text to
   `trap: forgetting n itself`. Keep both strikes (they show the missing divisor).
2. NICE, variant-answer L4: "The last one has divisors…" is unclear. The choices were read in the order 24, 28, 30, 36, so "the last
   one" sounds like 36. New line: "The one left has divisors one, two, four, seven and fourteen, plus itself. They add to
   fifty-six, exactly double!" Update the caption to match ("The one left has divisors 1, 2, 4, 7 and 14, plus itself. They add to 56, exactly double!").
3. NICE, variant-answer: after 28 is revealed, the equation still reads `1 + 2 + 4 + 7 + 14 + ? = 56`. From frame `g`, swap the
   `vc('?')` for `gc(28)` (render the EqSplit's first part conditionally on `f >= g`).
4. NICE, sol2 brackets: the leading "1" in each bracket sits above the fraction terms, because it is top-aligned while the `\dfrac`s are
   taller (sheet 7). In `Bracket`, give each term cell `display:flex; alignItems:center; height:150` (or offset the plain
   "1" by about +30 px) so all the terms share one centre line. In L4 the amber ring boxes (`ringTerm`) also cut through the
   denominators. Make the ring `height: 190`, `top: y - 20`.
5. NICE, sol2 L4: the claim "every divisor's reciprocal shows up exactly once" needs one worked product. Change the
   label at y=535 to `↑ 1/4 × 1/3 × 1/5 = 1/60, one divisor's reciprocal` (or add a 54 px Tex
   `\frac14\times\frac13\times\frac15=\frac1{60}` under it) so the ringed terms visibly make a divisor of 120.
6. NICE, sol2 L2: "Make one bracket per prime." copies the formula video (`2026-11-19-sum-of-divisors`, "Make one
   bracket per prime: …") word for word. New line: "Give each prime its own bracket. For the twos: one, plus one over two, plus one over
   four, plus one over eight." Caption: "Each prime gets a bracket. For the 2s: 1 + 1/2 + 1/4 + 1/8."
7. NICE, layout polish:
   - sol1-six: the `Label` "the same divisors, backwards" is `size={46}`, under the 48 px minimum. Make it 48.
   - sol1-six: the violet denominators "6" sit on the bottom border of the `SixBox` (sheet 3). Make the box `height: 180` (and the GlowBox `h={184}`).
   - sol2 L7: the chip "lots of divisors → one bracket per prime" (y=765) touches the top of the 2-line caption. Move it to
     `x={1400} y={600} center` (the empty space right of the 360/120 row).
   - sol1-rule L1: "Divisors come in pairs" isn't exactly true for 144 or the variant's 36 (12 and 6 pair with themselves). This is optional.
     The rule still holds, but you could add a 48 px side note `(a square's middle divisor pairs with itself)` at the end of the L2 window.
     No narration change is needed.

Thumbnail is OK. It shows "Mystery Number?", 1/1 + 1/2 + 1/3 + ⋯ = 3 and the pill n < 150. There is no answer and no choice row, and it reads at phone size.

## Fixed
1. MUST trap header: done (`trap: forgetting n itself`, strikes kept).
2. variant-answer L4 reworded ("The one left has divisors…") + caption: done.
3. variant-answer equation: `?` becomes green 28 from frame g: done.
4. Bracket terms centred (flex, height 150), ring 190 tall at y-20: done.
5. sol2 L4 label now `↑ 1/4 × 1/3 × 1/5 = 1/60, one divisor's reciprocal`: done.
6. sol2 L2 reworded ("Give each prime its own bracket…") + caption: done.
7. Layout: label 48 px, SixBox 180 / GlowBox 184, sol2 L7 chip moved to x=1400 y=740 (y=600 hit the "= 3"), square-divisor side note added in sol1-rule (x=760 y=560): all done.
Voice check all match, name_check ok, words.json regenerated, verify.py passes, stills 0 FAILED; chapters unchanged (duration 389.6 s).
