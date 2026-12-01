# Builder brief: 2026-11-30-random-pairs-gaps

Question `amc_practice_amc10_counting_template:c3-013` (AMC 10, level 5). Answer **E = 12/5** (correct_index 4).
`verify.py` asserts everything below (all 105 pairings brute-forced). 60 narration lines. Hook pattern: **surprise**
(gap 3 can never be covered exactly twice; true for every pairing, asserted by the parity loop in verify.py).
Thumb hook: **"Crossed Twice?"** (title: "Pair 8 Points at Random: Expected Gaps? | AMC 10 Probability"; no shared words).
Sign-off: `<SignOff text="Keep that pencil moving!" />`.

## Shared figure (use everywhere; one helper component)
- Number line y = 560, from x = 180 to x = 1740. Points P1..P8 at x = 260 + 200(k-1): 260, 460, 660, 860, 1060, 1260, 1460, 1660.
  Dots r = 14, labels "P_1".."P_8" (KaTeX, ≥ 48 px) below at y ≈ 620.
- Gap k = the stretch between P_k and P_{k+1}, centre x = 360 + 200(k-1). Gap number chips "gap k" (or just k in a small
  circle) at y ≈ 700, under the P labels. Counter badges ("×1", "×2", "×0") sit on the gap, just above the line at y ≈ 520
  only when the script is counting crossings.
- Segments = arcs ABOVE the line from P_a to P_b (quadratic/elliptic arc, apex height = 0.42 × span px, so nested arcs never
  touch: span 200 → 84 px, 400 → 168, 800 → 336). Two arcs crossing each other means nothing; the only thing that matters is
  which gaps lie under an arc. Highlight a covered gap by tinting the line segment between the two points.
- Colours: segments secondary #7b61ff; a gap covered exactly twice ("scores") glows primary #0cc281; impossible / failing
  gaps grey or red #ef4343 (traps only).
- Sample pairing S = {P1–P3, P2–P6, P4–P5, P7–P8}. Crossings per gap 1..7 = 1, 2, 1, 2, 1, 0, 1 (asserted). Gaps 2 and 4 score.
- Keep the stage above y ≈ 860.

## Scenes
**intro** (≤ 8 s, figure from frame 0): 8 points + S arcs drawing in on line 0. Line 1: gap 3 pulses with a big "never ×2"
label (red pill above gap 3); do NOT show counts for other gaps.

**question**: question card top (prompt text, KaTeX), figure shrunk below (or keep figure and put text above, y < 360).
Line 4–5: choice row A 12/7, B 72/35, C 74/35, D 76/35, E 12/5 (`\dfrac`, ≥ 48 px), each chip lights as read. Never mark E here.

**asked**: line 0 = name line. Line 1: badges ×1 ×2 ×1 ×2 ×1 ×0 ×1 appear gap by gap on S; gaps 2 and 4 glow green,
"score = 2" chip. Line 2: "average over all 105 pairings" chip ("105" stacked-card icon is fine).

**try1**: pause card, `<Countdown seconds={5}>`, question + figure visible.

**sol1-tally**: a grid of small thumbnails (e.g. 3×5 mini number lines with different pairings, plus "… 105 pairings")
where tally marks drop onto green gaps. Line 2: big formula `\text{average} = \dfrac{\text{total marks}}{105}`.

**sol1-parity**: back to the big figure, use pairing {P1–P2, P3–P7, P4–P5, P6–P8} (gap 3 crossers: only P3–P7 → 1;
illustration only, not in verify.py beyond the parity loop). Line 0: shade left side of gap 3 (P1–P3) in a soft box,
"3 on the left". Line 1: the crossing arc P3–P7 highlights. Line 2: the P1–P2 arc highlights as "stays left", the two
dots grouped with a bracket "pair". Line 3: on-screen rule: "left count 3 − pairs of 2 → crossers odd" e.g.
`3 - 2 = 1`, chip "odd". Line 4: gaps 1, 3, 5, 7 get grey "odd" stamps (odd left count = k). Line 5: gaps 2, 4, 6 stay
lit with green outlines: "only these can score". This is the payoff of the hook: echo the intro's gap-3 pill.

**sol1-outer**: line 0: gap 2, "2 on the left → 0 or 2 crossers". Line 1: arc P1–P2 drawn, gap 2 shows ×0 (red).
Line 2: remaining six points P3..P8, `5 \times 3 = 15` ("P3 has 5 partners, then 3"). Line 3: `105 - 15 = 90` with
tally "gap 2: 90". Line 4: mirror: flip animation across the centre (x = 960), "gap 6: 90", arc P7–P8 example.

**sol1-middle**: gap 4, 4 points each side boxed. Example {P1–P2, P3–P5, P4–P6, P7–P8}. Line 1: P1–P2 left pair highlighted.
Line 2: `\binom{4}{2} = 6`. Line 3: right pair P7–P8, `\binom{4}{2} = 6`. Line 4: P3,P4 crossing to P5,P6: swap animation
between {P3–P5, P4–P6} and {P3–P6, P4–P5}, label "× 2" (step, don't tween through invalid states). Line 5: `6 \times 6 \times 2 = 72`, "gap 4: 72".

**sol1-answer**: tally board: gap 2: 90, gap 4: 72, gap 6: 90 → `90 + 72 + 90 = 252` (line 0). Line 1:
`\dfrac{252}{105} = \dfrac{12}{5}` (show `\div 21` both). Line 2: answer reveal, choice E glows, chime at END of line 2.

**sol2-chances**: line 0–1: `E[\text{score}] = P(\text{gap 2}) + P(\text{gap 4}) + P(\text{gap 6})` (write as
"expected score = chance(gap 2) + chance(gap 4) + chance(gap 6)" in words if KaTeX gets wide; avoid notation E[...] which
clashes with choice E; use "average score"). Line 2: P1 with 7 arrows to its 7 possible partners, the one to P2 red.
Line 3: `1 - \dfrac{1}{7} = \dfrac{6}{7}` for gap 2, mirror → gap 6.

**sol2-middle**: line 0: "105 − bad". Line 1: all-cross example {P1–P5, P2–P6, P3–P7, P4–P8}, `4! = 24`. Line 2: none-cross
example {P1–P2, P3–P4, P5–P6, P7–P8}, `3 \times 3 = 9`. Line 3: `105 - 24 - 9 = 72`. Line 4: `\dfrac{72}{105} = \dfrac{24}{35}`.

**sol2-add**: `\dfrac{6}{7} + \dfrac{24}{35} + \dfrac{6}{7} = \dfrac{30}{35} + \dfrac{24}{35} + \dfrac{30}{35} = \dfrac{84}{35} = \dfrac{12}{5}`
(split over 2 rows so it ends before x ≈ 1880). Line 1: "pick it when bad cases are easier" card.

**traps** (red cards, one per line, each with its sum):
- A `\dfrac{6}{7} + \dfrac{6}{7} = \dfrac{12}{7}` (middle gap crossed out / missing).
- B `\dfrac{6}{7} + \dfrac{12}{35} + \dfrac{6}{7} = \dfrac{72}{35}`, note `6 \times 6 = 36`, `\dfrac{36}{105} = \dfrac{12}{35}` (the ×2 missing).
- C `\dfrac{5}{7} + \dfrac{24}{35} + \dfrac{5}{7} = \dfrac{74}{35}`, with "should be 6/7".
- D `4! \times 2! = 48`, `\dfrac{6}{7} + \dfrac{16}{35} + \dfrac{6}{7} = \dfrac{76}{35}` (48/105 = 16/35), "should be 72".
- Finish with E 12/5 green check.

**variant**: 6 points at x = 460 + 200(k-1) (460..1460), 5 gaps. Text: "6 points, 15 pairings, expected gaps covered by
exactly ONE segment?". No answer shown.
**try2**: pause card `<Countdown seconds={5}>`.
**variant-answer**: line 0: gaps 2, 4 greyed "even left side". Line 1: gaps 1 and 5 ×1 always (P1's own segment / P6's own
segment), "1 + 1". Line 2: gap 3, left pair `3` ways × leftover to `3` right points. Line 3: `\dfrac{9}{15} = \dfrac{3}{5}`.
Line 4: `1 + 1 + \dfrac{3}{5} = \dfrac{13}{5}` (green, chime at end of line).

**recap**: key-idea card: "Average = add it up gap by gap" + "Odd/even rules gaps out". Line 1: `<SignOff text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export, ThumbFrame, chip "AMC 10 Practice")
Hook "Crossed Twice?" at 96 px. Figure: the 8 points with the 4 arcs of pairing S, big, gap 4 with a glowing "?" badge
(no counts, no fractions, no answer).

## Chapters
The question (0:00) / Solution 1: Tally every gap / Solution 2: Add the chances / Common traps / Your turn: a variant / Recap.
Put the chapter lines into meta.json's description where it says "CHAPTERS". meta.json has `"mp4": "pending"` (app-first).
