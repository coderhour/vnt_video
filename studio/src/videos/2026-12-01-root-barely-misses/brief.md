# Build brief: 2026-12-01-root-barely-misses

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-685` (difficulty 5). Answer **2501** (fourth
choice, index 3, "D"). Variant (cutoff one twentieth instead of one hundredth) answer **101**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "What is the smallest whole number \(n\) that is not a perfect square, but has
\(\sqrt{n}\) less than 0.01 away from a whole number?"
Choices (in this order, lettered A–E): 2401, 2402, 2499, 2501, 2601.

Hook pattern: **guess-first** ("Amina's square root must barely miss a whole number. Guess the smallest one!"). The assigned
"which is bigger" half was dropped: the natural comparison (root of 2499 vs root of 2501, or 99 vs 101) would hand over the
2499/2501 decision, which is the whole trap. The hook makes no size claim and names no method.

Near-twin note: `2026-11-29-root-past-a-million` teaches a related estimate (√(1,000,000.1) − 1000). This video is a
different problem; keep its visuals distinct (window on a number line + "gap × sum = 1" bar), no "grow the square" picture.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (question L2 starts ≈ 4–5 s; card + choice chips must be
  fully in by question L3 start at the latest, ≈ 8 s). Figure on screen from frame 0.
- Never show 2501 highlighted, a ✓, "50", "k/50", "1/98", "gap", "sum", "100" as a sum, or any window edge before the pause
  ends (intro, question, asked, try1 show only the question, choices and the intro figure). "1/100" may appear from
  question L3 (it is the question's 0.01; show it as "0.01 = 1/100" in `asked` L2 next to the meter-stick).
- Never show "2501" as an answer (green chip / ✓ / big number) before sol1-fifty L7. Sol1-fifty L5 shows `50² + 1 + 1/10000`,
  NOT `2501.0001` (the line deliberately doesn't say 2501). Sol1-fifty L6 ("So the smallest n is…") shows nothing new.
- Variant: never show 101, "near 10", 99 or "20" as a sum before variant-answer L1. The variant and try2 cards show only the
  variant question text: "Smallest whole number, not a perfect square, with \(\sqrt{n}\) less than \(\dfrac{1}{20}\) from a
  whole number?" (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`). One idea
  per row; never chain equations (`(50+1/100)² = 2500+1+1/10000` is ONE row; don't append `= 2501.0001`).
- Reveals (sol1-fifty L7, variant-answer L5): chime at the END of the line, answer number on its own big card.
- Traps in error red `#ef4343`, correct in success `#21c45d`. "Miss!" red, "Hit!" green.
- "crumb" = 1/10000: show it as a tiny grey `+ \dfrac{1}{10000}` tag, labelled "crumb" the first time (sol1-window L5).

## Intro figure (frame 0, scene `intro`)
A horizontal number line across the stage (x 160→1760, y 520) with 4 unlabelled whole-number ticks (big ticks, no numbers).
Small dots for square roots slide along it; one dot lands very close to (but visibly not on) the third tick. A magnifier
circle (center 1200, 330, r 170) zooms on that tick: the dot sits a hair to the right of the tick, with a tiny bracket
between them and a "?" above it. No numbers at all in the intro (none are spoken). Avatar/name card: "Amina" small label
near the magnified dot is fine.

## Scene by scene
- **question** L1 "Hi, I'm Vantee." shared clip; figure shrinks to top-right (scale 0.5). L2–L3: question card (the bank
  prompt verbatim, KaTeX \(\sqrt{n}\), "0.01"). L4: A–E choice chips 2401, 2402, 2499, 2501, 2601 in one row (y ≈ 760),
  each chip pulsing as it is read.
- **asked** L1: chip "not a perfect square" + chip "√n close to a whole number, not on it" (the magnifier dot from the
  intro). L2: meter stick (100 tiny cm marks) with one cm highlighted, label "0.01 = 1/100".
- **try1** pause card, `<Countdown seconds={5}>`, question + choices still visible.
- **sol1-window** (number line again, now labelled with `k` at the center tick):
  L1: tick labelled k (purple `#7b61ff`, italic). L2: two edge marks `k − 1/100` and `k + 1/100` (bracket around k; drawn
  wide, NOT to scale). L3: arrow "square both edges" to a second line below (the n-line). L4: row
  `\left(k + \dfrac{1}{100}\right)^2 = k^2 + \dfrac{2k}{100} + \dfrac{1}{10000}`. L5: `\dfrac{2k}{100} = \dfrac{k}{50}`, then
  top edge `k^2 + \dfrac{k}{50} + \text{crumb}`. L6: bottom edge `k^2 − \dfrac{k}{50} + \text{crumb}`. The n-line shows the
  window `[k² − k/50, k² + k/50]` shaded green around the tick k².
- **sol1-fifty** L1: on the n-line, ticks `k² − 1` and `k² + 1` appear just outside the window. L2: label "k < 50 →
  k/50 < 1"; the window stays strictly inside the two ticks (window half-width drawn ≈ 0.8 of the tick spacing). L3:
  relabel k → 50, k² → 2500, `\dfrac{50}{50} = 1`; the window grows so its edges reach the ±1 ticks. L4: zoom on the left
  edge: edge = `2499 + \dfrac{1}{10000}`, tick 2499 a hair LEFT of the edge → red "outside". L5: zoom on right edge: edge =
  `50^2 + 1 + \dfrac{1}{10000}`, tick "50² + 1" a hair LEFT of the edge, i.e. inside → green. L6: nothing new. L7: big
  green card **2501**, choice D chip ✓.
- **sol2-product** (new visual: two stacked bars, "gap" short bar and "sum" long bar, with "gap × sum = 1"):
  L1: 2402 on screen. L2: `\text{gap} = \sqrt{2402} − 49`, then `\times (\sqrt{2402} + 49)`. L3:
  `(\sqrt{2402} − 49)(\sqrt{2402} + 49) = 2402 − 49^2` (one row), then on the next row `2402 − 49^2 = 1`. L4:
  `\text{gap} = \dfrac{1}{\text{sum}}`, `\text{sum} \approx 98`, `\text{gap} \approx \dfrac{1}{98}`. L5:
  `\dfrac{1}{98} > \dfrac{1}{100}` with red "Too far!".
- **sol2-sides** L1: `\text{sum} > 100` → "near 50". L2: `50 + \sqrt{2499} < 100` (say "one below 50²", show 2499 under it)
  red "Miss!". L3: `50 + \sqrt{2501} > 100` green "Hit!". L4: tip card "next to a perfect square → gap × sum = 1".
- **traps-squares** L1: chip A 2401 = 49², root = 49 exactly (red). L2: chip E 2601 = 51², both stamped "perfect square".
- **traps-near** L1: chip B 2402 = 49² + 1. L2: gap ≈ `\dfrac{1}{98}` vs `\dfrac{1}{100}` ("a hair more"). L3: chip C
  2499 = 50² − 1, label "sneaky". L4: sum < 100 → gap > 1/100. L5: "misses by about one millionth" (show
  `\dfrac{1}{1\,000\,000}`).
- **variant** L1: "cutoff: 1/20" replacing "1/100". L2: variant card. **try2** pause card (5 s).
- **variant-answer** L1: `\text{sum} > 20` → "near 10". L2: `10 + \sqrt{99} < 20` red Miss. L3: `10 + \sqrt{101} > 20` green
  Hit. L4: nothing new. L5: big green **101**.
- **recap** L1: `\text{gap} = \dfrac{1}{\text{root} + \text{whole number}}`. L2: arrow "just above a square: bigger sum →
  closer". L3: `<SignOff start={at(recap, 2, 0.1)} text="Happy root hunting!" />`.

Sign-off line (exact): "Next time you meet a square root, peek at the closest perfect square. Happy root hunting!"

## Figures / off-scale
No bank SVG. The only figure is a number line with a window; it carries no labelled lengths before the pause, so nothing can
be read off as a ruler. After the pause, draw the window half-width schematically (NOT to scale; real widths are 0.98 vs
1.0 tick spacing, invisible) and zoom insets for the "a hair" comparisons.

## Thumb (SKILL §7)
`Thumb`: chip "AMC 8 Practice", hook **"Off by a Hair?"** (96 px), the intro number line + magnifier with the dot a hair off
the tick, and `\sqrt{n}` in purple near the dot. No answer, no choices, no 50.

## Title + thumb pairs
1. √n Within 0.01 of a Whole Number? | AMC 8 Square Roots — "Off by a Hair?"  ← picked
2. Almost a Perfect Square: Smallest n? | AMC 8 Square Roots — "So Close, Not On It"
3. So Close, Not a Square: Which n? | AMC 8 Square Roots — "Guess the Smallest!"
4. Root Within 0.01 of a Whole Number: Smallest n? | AMC 8 Roots — "Just Missed?"
5. Square Root 0.01 From a Whole Number? | AMC 8 Estimation — "Tiny Gap Hunt"
Pick 1 over 2: it carries the problem's own number (0.01) and "square roots" search words; 2 hints that the answer sits
near a square (the method).
