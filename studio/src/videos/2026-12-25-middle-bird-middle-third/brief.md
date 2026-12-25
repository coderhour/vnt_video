# Builder brief: 2026-12-25-middle-bird-middle-third

Question `amc_practice_amc10_mock_test_template:c1-848` (AMC 10, level 4).
Prompt: Three points are chosen independently and at random on a segment of length \(1\). What is the probability that the middle one of the three points lies in the middle third of the segment?
Choices A 7/27, B 1/3, **C 13/27** (correct), D 1/2, E 20/27.
Core trick: the middle of three random points is in an end third exactly when at least two points are there; count 27 equally likely cases.
Variant: four equal parts, middle bird in one of the two inner parts → 44/64 = **11/16**. `verify.py` asserts every number below.
Nearest older video: `2026-10-30-middle-die` (middle of three sorted dice, AMC 8). Here the points are continuous, so turning them into 27 equal cases is the new step, and solution 2 is the mirror.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.
Hook pattern: **real-world setup** (three birds land on a wire). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Line numbers (L0…) are 0-based within a scene. `narration.json` has `caption_digits` plus a `captions` map: if you reword a line, change its key too.

## Packaging
Title "Middle of 3 Random Points: Not 1/3! | AMC 10 Probability" (56 chars). Thumb hook **"Equal Chances?"** (red).
Pairs considered (title hook / thumb hook):
1. "Middle of 3 Random Points: Not 1/3!" / "Equal Chances?" (chosen)
2. "3 Birds on a Wire: Where's the Middle One?" / "Not 1/3!"
3. "Three Random Points, One Middle Third" / "Fair Split?"
4. "Think the Middle Point Is 1/3? Nope!" / "Three Equal Parts?"
5. "Why the Middle Bird Loves the Middle" / "Who Sits Here?"
1 beats 2: it has the search words "random points" and names the trap, and the thumb adds the reason the trap tempts.

## Figure A: the wire
- Segment from x = 260 to x = 1660 (1400 px long), y = 560. Screen x = 260 + 1400p for position p from 0 to 1. Small end posts, labels 0 and 1 under the ends. Smaller copies keep the proportions.
- Cuts at p = 1/3 and 2/3 (x = 727 and x = 1193): dashed ticks. The three parts are EQUAL. Tints: left #7b61ff at 15%, middle #0cc281 at 20%, right #7b61ff at 15%. Labels "left", "middle", "right" ≥ 48 px BELOW the wire.
- Birds: simple round birds (body, wing, beak, eye), about 90 px, with feet and a small dot exactly on the wire (the dot is the point). Pink #ec4899, blue #3b82f6, gold #f5b301. No red or green birds: red is for traps, green for correct.
- "Middle bird" marker: a small arrow or crown ABOVE the bird. It marks the bird that is second from the left, never a fixed color.
- Birds land by dropping straight down to their spot. Never slide a bird along the wire across a cut.

Positions (all checked in `verify.py`: which part each one is in):

| use | p of birds, left to right | parts |
|---|---|---|
| intro, question, asked | 0.12, 0.42, 0.80 | left, middle, right |
| three in the middle part | 0.38, 0.50, 0.62 | M M M |
| two in the middle, third left | 0.15, 0.42, 0.58 | L M M |
| two in the middle, third right | 0.42, 0.58, 0.85 | M M R |
| one in the middle, others both left (fails) | 0.10, 0.24, 0.50 | L L M |
| one in the middle, others both right (fails) | 0.50, 0.76, 0.90 | M R R |
| two left, other in the middle / right | 0.08, 0.22, 0.60 / 0.08, 0.24, 0.80 | L L M / L L R |
| three left | 0.06, 0.17, 0.28 | L L L |
| only one left (contrast) | 0.12, 0.42, 0.80 and 0.20, 0.76, 0.92 | L M R, L R R |

## Figure B: the board of 27 cases
- Three 3×3 blocks, one per part of the PINK bird (block titles L, M, R in pink). In each block the rows are the BLUE bird's part (L, M, R top to bottom) and the columns the GOLD bird's part (L, M, R left to right).
- Tile 84 px, block 252 px, 30 px between blocks, about 820 px wide in all. Use it on the right (x ≥ 1000) with the wire shrunk on the left, or full width with larger tiles. Row/column letters ≥ 48 px, outside the tiles.
- Each tile is a mini wire seen as three lanes (L, M, R) with three dots: pink in the top row, blue in the second, gold in the third, each in the lane of its part.
- Good tiles (written pink, blue, gold), 13 in all:
  - M block (7): MMM; MML, MMR, MLM, MRM; MLR, MRL
  - L block (3): LMM; LMR, LRM
  - R block (3): RMM; RML, RLM
- By number of birds in the middle part: three (1): MMM. Two (6): MML, MMR, MLM, MRM, LMM, RMM. One (6): MLR, MRL, LMR, LRM, RML, RLM.
- Bad on the left (7): LLL; LLM, LLR, LML, LRL, MLL, RLL. Bad on the right (7): swap L and R in those: RRR; RRM, RRL, RMR, RLR, MRR, LRR.

## Global rules (never show X before line Y)
- No 27 before `sol1-setup` L3. No 13 and no highlight on choice C before `sol1-one` L4. Keep the running rows as 1, then 1 + 6, with no total ("7" would look like choice A) until L4.
- No count of the good tiles, and no 14 or 7, before their lines in solution 2.
- Variant: no 11/16 before `variant-a` L6; no 64 before L0.
- Green ✓ only for cases that work, red #ef4343 only for fails and traps.
- Use "part" on screen like the voice ("left part"), except in the question itself ("middle third").
- All maths ≥ 48 px, stage above y = 860, fractions with `\dfrac`.

## Scenes
**intro** from frame 0: the wire is up with its cuts already faint. L0: three birds drop in at 0.12, 0.42, 0.80. L1: marker on the middle bird, the middle third glows, a "?" above it.

**question**: the full question card with all five choices, complete from the start of the scene, small wire beside it. L1: highlight "independently and at random" and "length 1". L2: highlight "middle one" and "middle third". L3: pulse the choices together, none singled out.

**asked** L0: birds on the wire, name line. L1: tag "segment = wire", "point = bird". L2: the two cuts draw, the labels left / middle / right appear, with a "1/3" bracket on each part. L3: marker on the middle bird, one thin arrow to the bird on each side; goal pill "middle bird in the middle part?".

**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-setup** L0: the birds take their colors (gray until now). L1: three equal brackets; one bird with three equal arrows to the three parts. L2: three rows, one per bird, each with three slots L M R: "3", "3", "3".
L3: 3 × 3 × 3 = 27 and the board builds, block by block (pink), then rows (blue), then columns (gold). L4: a bird right on a cut, fades out; tag "exactly on a cut: chance 0".

**sol1-more** (wire on the left, board on the right, tally column "birds in the middle part: 0, 1, 2, 3")
- L0: the tally column with empty slots. L1: slot 0 gets "0 cases", the 8 tiles with no M go gray.
- L2: birds at 0.38, 0.50, 0.62, marker on the middle one ✓; tile MMM turns green; slot 3 gets "1".
- L3: birds at 0.15, 0.42, 0.58; the bird that is off gets a ring. L4: marker on the second bird ✓, then the mirror picture 0.42, 0.58, 0.85 ✓.
- L5: "3 birds × 2 sides = 6"; tiles light in pairs, one pair per bird that is off: pink LMM, RMM; blue MLM, MRM; gold MML, MMR. Slot 2 gets "6".

**sol1-one** L0: slot 1 pulses. L1: birds at 0.10, 0.24, 0.50, then 0.50, 0.76, 0.90; the marker sits on the second bird, which is NOT in the middle part, ✗; the 6 tiles with one M and a matching pair go gray (MLL, MRR, LML, RMR, LLM, RRM).
L2: birds at 0.12, 0.42, 0.80, marker ✓. L3: "3 birds × 2 ways = 6"; tiles light in pairs: pink in the middle MLR, MRL; blue LMR, RML; gold LRM, RLM. Slot 1 gets "6".
L4: 1 + 6 + 6 = 13, then 13/27, choice C green, chime at the END of the line. This is the strong motion beat.

**sol2-left** (board reset to neutral) L0: "all cases − bad cases". L1: the left part glows, birds at 0.08, 0.22, 0.60, marker on the second bird, tag "at least 2 birds in the left part".
L2: number the birds 1, 2, 3 from the left; bird 2 is in the left part. Beside it the contrast 0.20, 0.76, 0.92: bird 2 is not in the left part.
L3: "3 birds × 2 parts = 6"; tiles in pairs: pink is the other bird MLL, RLL; blue LML, LRL; gold LLM, LLR. L4: birds at 0.06, 0.17, 0.28; tile LLL; 6 + 1 = 7.

**sol2-mirror** L0: the wire flips left to right (a horizontal flip through its center, birds included), the 7 mirror tiles light, "right: 7". L1: 7 + 7 = 14, tag "never both". L2: 27 − 14 = 13, 13/27 ✓; the 13 unmarked tiles turn green: the same 13 as in solution 1. Chime at the end.
L3: card "Two matching ends? Count one, then double it."

**traps** (one card at a time)
- L1: card A 7/27: left part glows, 7/27 there, "middle part?" in red.
- L2: card B 1/3: only the pink bird, three equal arrows, "one bird, picked BEFORE landing: 1/3" ✓ true for that bird.
- L3: all three birds land, the marker appears only after landing; bars for the middle bird's part: left 7, middle 13, right 7 (out of 27).
- L4: card D 1/2: the wire with one cut at the center (p = 0.5), each half tagged 1/2. L5: the wire with the two thirds cuts back, the middle part does not match a half ✗.
- L6: card E 20/27: "27 − 7 = 20", then the missing "− 7" for the right part in a dashed red slot.

**variant-q**: new wire with cuts at p = 1/4, 1/2, 3/4, parts numbered 1, 2, 3, 4 below. L2: parts 2 and 3 glow green, question text on screen: "P(middle bird in part 2 or 3) = ?".
**try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-a** L0: 4 × 4 × 4 = 64. L1: part 1 glows, two birds at p = 0.08 and 0.18, the third at 0.60, marker on the second. L2: "3 birds × 3 parts = 9", three arrows from the third bird to parts 2, 3, 4. L3: three birds in part 1 (0.05, 0.13, 0.21), 9 + 1 = 10.
L4: mirror to part 4, 10 + 10 = 20. L5: 64 − 20 = 44. L6: 44/64 = 11/16 (÷ 4 on top and bottom), chime at the end.

**recap** L0: the three-part wire, two birds in the left part, marker on the second. L1: "all − 2 × one end": 27 − 2 × 7 = 13. L2: SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Equal Chances?" at 96 px, red. Figure: the wire, thick, with three equal parts and the three birds at 0.12, 0.42, 0.80; the middle bird is about 1.4× bigger with a "?" above it, and the middle part glows. No fractions, no numbers.
