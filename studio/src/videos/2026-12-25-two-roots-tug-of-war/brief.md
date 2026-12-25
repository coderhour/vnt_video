# Builder brief: 2026-12-25-two-roots-tug-of-war

Question: `amc_practice_amc10_algebra_template:c6-064` (AMC 10, level 4)
Prompt: How many integers are values of \(f(x)=2\sqrt{x-1}+3\sqrt{9-x}\) for \(x\) from \(1\) to \(9\)?
Choices: A 2, B 3, C 4, **D 5 (correct, index 3)**, E 6.
Core trick: name the roots u, v (u² + v² = 8 always); (2u + 3v)² + (3u − 2v)² = 104 caps the value at √104, v = 0 gives the smallest value √32, and a gliding value hits every integer in between: 6, 7, 8, 9, 10.
Variant: √(x − 2) + 3√(12 − x), x from 2 to 12 → **7** (4 to 10; the cap 10 is reached exactly, at x = 3).

App-first (`"mp4": "pending"`): build Composition + Thumb, check stills, do NOT render video.mp4. Replace "CHAPTERS" in meta.json with the tts.py chapter lines.
`verify.py` asserts every number and coordinate below. 60 lines; L numbers are 0-based within a scene. If a line is reworded for TTS, move its key in `narration.json` `"captions"` too.
Hook pattern: **guess first** (assigned). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Packaging
Title: "Slide x From 1 to 9: How Many Integers? | AMC 10 Algebra" (56). Thumb hook: **"End or Middle?"**
Pairs considered (title hook / thumb hook):
1. Slide x From 1 to 9: How Many Integers? / End or Middle? (chosen)
2. Two Roots in a Tug of War: Who Wins? / Where's the Top?
3. 3 or 5? Integers Hit by Two Square Roots / Check the Ends?
4. The Clever Partner Trick for Two Roots / Swap and Square
5. It Looks Easy: Just Plug In 1 and 9? / Sure About That?
1 beats 2: it says what is asked, in search words, and the thumb adds the guess. 3 puts the answer beside one trap; 4 gives the method away; 5 rules the trap out.
Searches: "AMC 10 range of a function problem", "function with two square roots integers", "Cauchy-Schwarz AMC 10".

## Global rules (never show X before Y)
- No total, curve or peak in `intro`, `question`, `asked`, `try1`. The intro must not reveal where the value is biggest.
- f = 10 not before sol1-test L6. The list 6–10 as hits not before sol1-glide L1. `104`, `\sqrt{104}` not before sol1-high L4. Nothing above 10 on the graph (the curve left of x = 5) before sol1-high L5.
- Chip D stays neutral until sol1-high L6. The count "5" may appear at sol1-glide L2 only as "5 so far".
- No decimals and no live readout of f while the knob moves: a readout would sweep through integers. Dots show the hits instead.
- The peak is at x = 45/13, not at x = 4 or 5. Never label the peak's x and never say x = 5 is the maximum.
- Variant: no `\sqrt{10}`, 100 or 10 as a value before their lines.
- Colours: u and 2√(x−1) green `#0cc281`; v and 3√(9−x) purple `#7b61ff`; the value f / c orange `#f59e0b`; partner 3u − 2v blue; traps `#ef4343`, correct `#21c45d`.
- Maths ≥ 48 px, `\dfrac`, everything above y ≈ 860, right-hand rows x 1100–1880.

## Figures (screen px, y down; draw from the formulas)
**Slider**: horizontal track x 1…9 with ticks and a knob; under the formula, a green arrow (first root) and a purple arrow (second root).
**Graph**: `G(x, f) = (140 + 90(x − 1), 790 − 55 f)`. x-axis 1…9 on y = 790 (140 to 860), y-axis 0…11 (top 185), faint horizontal grid lines at the integers. Dots: x = 1 (140, 323), x = 5 (500, 240), x = 9 (860, 479). Sample the curve densely near both ends (it is vertical there).
**Circle**: `P(u, v) = (160 + 170u, 790 − 170v)`, u across to 5.4, v up to 3.6. Quarter circle radius √8 = 481 px, from the top end (160, 309), which is x = 1, to the right end (641, 790), which is x = 9. x = 5 is (500, 450).
Line 2u + 3v = c, drawn from (c/2, 0) to (0, c/3). First touch c = √32: (641, 790) to (160, 469). Graze c = √104: (1027, 790) to (160, 212), touch point (427, 390). Rows in this scene start at x 1100.

## Scenes
**intro** (≤ 8 s): from frame 0 the formula, big, and the slider with the knob near x = 1. L0: the knob glides a little; green arrow points up ("grows"), purple arrow points down ("shrinks"). L1: "?" pops at both ends of the track and over the middle.
**question**: full question card and five equal chips from its first frame. L0: mark sweep on "integers" and "x from 1 to 9". L1: the formula's two terms light up in turn. L2: chips pulse in turn. L3: calm.
**asked** L0: the knob stops at a spot between ticks; tag "x: any real number, 1 to 9". L1: arrow "x in → f(x) out"; tag "count integer outputs".
**try1**: `<Countdown seconds={5}>`, question and chips visible.

**sol1-test** (graph axes left, no curve; rows right)
L0 `f(1) = 2\sqrt{0} + 3\sqrt{8} = 3\sqrt8`. L1 `(3\sqrt8)^2 = 9 \cdot 8 = 72`, `64 < 72 < 81`. L2 `8 < f(1) < 9`, dot (140, 323).
L3 `f(9) = 2\sqrt8 + 3\sqrt0 = 2\sqrt8`. L4 `(2\sqrt8)^2 = 4 \cdot 8 = 32`, `25 < 32 < 36`, `5 < f(9) < 6`, dot (860, 479).
L5 `f(5) = 2\sqrt4 + 3\sqrt4`, `\sqrt4 = 2`. L6 `2 \cdot 2 + 3 \cdot 2 = 10`, dot (500, 240), small pop.
**sol1-glide** L0: the curve draws from x = 5 to x = 9 only, with a rider dot; tag "no jumps". L1: rider runs again; as it crosses each grid line 10, 9, 8, 7, 6 that line lights and gets a hit dot on the curve. L2: tag "5 so far"; grid lines 5 and 11 turn dashed with "?".
**sol1-low** (rows right, graph stays)
L0 `u = \sqrt{x-1}`, `v = \sqrt{9-x}`. L1 `u^2 = x-1`, `v^2 = 9-x`, then `u^2+v^2 = (x-1)+(9-x) = 8`, strike BOTH x's, box it; the box stays through sol1-high.
L2 `f = 2u+3v`, `(2u+3v)^2 = 4u^2+12uv+9v^2`. L3 9v² splits into `4v^2 + 5v^2`; `4u^2+4v^2 = 4 \cdot 8 = 32`. L4 `f^2 = 32 + 5v^2 + 12uv \ge 32 > 25`; tag "u, v ≥ 0"; the "?" at 5 becomes a red cross.
**sol1-high** (clear the old rows, keep `u^2+v^2=8` and f²)
L0 `11^2 = 121`, "?". L1 `2u+3v` and, below it, `3u-2v`: the 2 and 3 swap places along arrows. L2 `(3u-2v)^2 = 9u^2-12uv+4v^2`, lined up under `(2u+3v)^2 = 4u^2+12uv+9v^2`.
L3 strike +12uv and −12uv; sum row `13u^2+13v^2`. L4 `= 13 \cdot 8 = 104`; `f^2 + (3u-2v)^2 = 104` boxed. L5 `(3u-2v)^2 \ge 0`, so `f^2 \le 104 < 121`; the "?" at 11 becomes a red cross; the rest of the curve (x 1 to 5) draws, staying under 11. L6 `6, 7, 8, 9, 10` written out while those grid lines light and are counted 1–5; chip D green, chime at the END of the line.

**sol2-picture** (Circle figure) L0: axes, then the full circle draws (clip outside the frame), radius label `\sqrt8`, row `u^2+v^2=8`. L1: only the quarter stays; dot runs along it from the top end "x = 1" to the right end "x = 9". L2: row `2u+3v=c`; the line appears at c = 3 and slides out to c = 5, tilt unchanged, no readout. L3: it stops at the right end; dot (641, 790) glows; `c = 2\sqrt8 + 0 = \sqrt{32}`.
**sol2-graze** L0: the line slides on to the graze position; radius to (427, 390), length `\sqrt8`, right-angle mark there. L1: triangle tints; legs `\dfrac{c}{2}` (across), `\dfrac{c}{3}` (up), right-angle mark at the center. L2 `\sqrt{\dfrac{c^2}{4}+\dfrac{c^2}{9}} = \sqrt{\dfrac{13c^2}{36}} = \dfrac{c\sqrt{13}}{6}` along the long side.
L3 `\dfrac{c}{2}\cdot\dfrac{c}{3} = \dfrac{c\sqrt{13}}{6}\cdot \text{distance}` with a small tag "both = 2 × area", then `\text{distance} = \dfrac{c^2}{6}\cdot\dfrac{6}{c\sqrt{13}} = \dfrac{c}{\sqrt{13}}`. L4 `\dfrac{c}{\sqrt{13}} = \sqrt8`, `c = \sqrt{13\cdot 8} = \sqrt{104}`, `100 < 104 < 121`. L5 row `\sqrt{32} \le c \le \sqrt{104}`, then `c = 6, 7, 8, 9, 10`; five faint parallel lines at c = 6…10, chime at the end. L6 two cards: "partner: fast", "picture: why"; the graze point pulses between the two ends of the quarter.

**traps** (graph left with full curve, one red card at a time right)
L0 B: only the two end dots, band between their heights, lines 6, 7, 8 lit, "3". L1: dot x = 5 at 10, above the band. L2 A: band from f(1) upward, lines 9, 10, "2". L3: end x = 9 drops below the band. L4 C: `6, 7, 8, 9` with 10 crossed out, "4"; then `f(5) = 10` ✓. L5 E: `5, 6, 7, 8, 9, 10`, "6"; then 5 crossed out, `\sqrt{32} > \sqrt{25} = 5`.
**variant** L0: card `\sqrt{x-2}+3\sqrt{12-x}`. L1: "x from 2 to 12", "how many integers?". **try2**: same card, `<Countdown seconds={5}>`.
**variant-sol** L0 `u=\sqrt{x-2}`, `v=\sqrt{12-x}`, `u^2+v^2=(x-2)+(12-x)=10`. L1 `(u+3v)^2 = u^2+6uv+9v^2 = (u^2+v^2) + 8v^2 + 6uv = 10 + 8v^2 + 6uv`, extra underlined. L2 `x = 12:\ v = 0`, smallest value `\sqrt{10}`, `9 < 10 < 16`.
L3 `(u+3v)^2 + (3u-v)^2 = 10u^2+10v^2 = 10\cdot 10 = 100`, value ≤ 10. L4 `x = 3:\ \sqrt1 + 3\sqrt9 = 1 + 9 = 10` ✓ (the caption's "roots are 1 and 3"). L5 number line 3 to 11, dots 4–10 counted 1–7, tag "glides from 10 down to √10, no jumps"; green badge "7", chime at the end.
**recap** L0: `\text{root} + \text{root} \to u, v \to \text{square it}`. L1: the graph, ends dim, top glows. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "End or Middle?" at 96 px, "Middle?" in red. Figure: `2\sqrt{x-1}+3\sqrt{9-x}` big, in green and purple, above the slider track with ends 1 and 9 and a "?" at each end and over the middle. No curve, no values, no choices.
