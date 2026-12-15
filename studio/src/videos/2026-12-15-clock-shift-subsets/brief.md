# Build brief: 2026-12-15-clock-shift-subsets

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c2-036` (difficulty 5). Answer **316**
(choice C, index 2). Variant (subsets of 1..6, sum a multiple of 7) answer **10**. `verify.py` brute-forces all 2^12 subsets,
all 2^13 subsets of {0..12} (cycles of the shift), the ladder, and the variant (lists its 10 subsets).
`narration.json` (60 lines, `caption_digits: true`) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS, list every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on 1920x1080 (y down). Stage above y ~ 860. App-first: NO mp4 / full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "How many subsets of \(\{1,2,3,\ldots,12\}\), including the empty set, have a sum
that is a multiple of \(13\)?" Choices: A 312, B 315, C 316, D 320, E 328 (>= 48 px).

Hook pattern: **trap-first** ("The tempting answer is 315. It's wrong, and here's the trap."). Paid off in sol1-halve L3 + traps.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />` on recap L3.
Thumb hook: **"Think It's 315?"** (title "Which Subsets Sum to a Multiple of 13? | AMC 10 Counting"; no shared word).
Related older video (different trick, same family): `2026-11-30-subset-sums-by-three` (mod 3, sort-by-remainder table). Don't reuse its look 1:1.

## Global rules
- Full question card + chips A-E on screen by ~8 s (card enters at question L1).
- No "316", no check on chip C and no green answer badge before sol1-halve L2 (chime at END of L2). "632" first appears on sol1-count L6.
- 315 may show from intro L1 on, ALWAYS in red / with a red strike or "?" until sol1-halve L3, where it turns neutral as "every other pile".
- Never show a running pile counter that ticks up toward 316 (would pass through choice values 312/315).
- The clock is the hero figure for the whole of Solution 1 and reappears in recap + Thumb. Build it once as a component
  `Clock13({cx, cy, R, highlighted: number[], labels})`.
- Clock geometry (default, left stage): centre (560, 430), R = 300, spot i at angle 2*pi*i/13 clockwise from the top:
  x = 560 + 300 sin(2 pi i/13), y = 430 - 300 cos(2 pi i/13). Spots: 0 (560,130), 1 (699,164), 2 (807,260), 3 (858,394),
  4 (841,536), 5 (759,655), 6 (632,721), 7 (488,721), 8 (361,655), 9 (279,536), 10 (262,394), 11 (313,260), 12 (421,164).
  Spot = circle r 38, number 48 px inside. Equal spacing, nothing coincidental. Spot 0 is drawn dashed/grey until sol1-clock L2.
  The right panel (x 1000-1880) holds equations / sums.
- Chosen numbers = filled primary green `#0cc281` with white digit; unchosen = white with grey outline. Remainder marker on the
  remainder clock = purple `#7b61ff`.

## Scenes

### intro (chapter "The question"), 2 lines, <= 8 s
- Frame 0: the clock with 1..12 (no 0 spot yet), a few spots lit {2,5,9}, plus a big "315" at right with a red "?" then red strike on
  L1 "It's wrong". Text "4096 ÷ 13 ≈ 315" small under it.
- L2 "a clock and a shift": the lit spots step one place clockwise once ({3,6,10}) as a teaser.

### question, 5 lines
- L1: question card slides in (prompt in KaTeX), chips A-E row under it. L3/L4: highlight chips as read (A,B,C then D,E).
- L5 "Hi, I'm Vantee.": nothing new; card stays.

### asked, 3 lines
- L1: row of 12 small toggles 1..12 (in/out), "2^{12} = 4096" right.
- L2: list "13, 26, 39, …" and "∅ → sum 0 ✓".
- L3: 13 empty bins labelled remainders 0..12 with "≈ 315 each?" above; a "?" on the bins. Do NOT fill them with numbers.

### try1 (pause, hold 5): PauseCard with the question card visible, `<Countdown seconds={5}>`.

### sol1-clock (chapter "Solution 1: shift around a clock"), 3 lines
- L1: clock drawn (spots 1..12 pop in clockwise).
- L2: spot 0 at top turns solid; caption badge "set = {0, 1, …, 12}".
- L3: small note right "+0 never changes a sum"; a "undo at the end" sticky (grey) top right.

### sol1-shift, 5 lines
- L2: light {2,5,9}; each green dot slides ALONG THE ARC one spot clockwise (step dot to dot, never a straight tween across) to
  {3,6,10}. Right panel: "{2, 5, 9} → {3, 6, 10}".
- L3: right panel "2 + 5 + 9 = 16" → "3 + 6 + 10 = 19", "+3" in purple between, three small "+1" tags on the moving dots.
- L4: animate a separate dot on spot 12 stepping to 0; show "12 → 0 (think 13)" and "13 ≡ 0" next to the top spot.
- L5: rule box: "k numbers ⇒ each shift adds k to the remainder".

### sol1-cycle, 6 lines (+1 s hold)
- L1: "13 shifts → home" with a curved arrow around the clock.
- L2: second, smaller REMAINDER clock (centre (1420, 430), R 220, spots 0..12) appears at right. Start marker on 3 (16 mod 13).
- L3: the purple marker jumps +3 each beat: 3, 6, 9, 12, 2, 5, 8, 11, 1, 4, 7, 10, 0 (13 jumps visible ~0.25 s each, ghost
  trail stays lit). At the end, the left clock shows the 12th shift {1, 4, 8} lit and "1 + 4 + 8 = 13" ✓ in green.
  All 13 remainder spots now lit = "every remainder once".
- L4/L5: text "j jumps of k = multiple of 13?" → "13 is prime ⇒ only j = 13". Optional tiny inset: jumps of 3 drawn as chords.
- L6: a "cycle" card: 13 mini subset chips in a ring, one with remainder 0 circled green. Text "13 subsets, exactly 1 with remainder 0".

### sol1-count, 6 lines
- Right panel rows (one idea per row, KaTeX):
  - L1: "2^{13} = 8192"
  - L2: two chips "∅" and "{0,…,12}" with a "stays put" loop arrow (shift of the full set is itself).
  - L3: "8192 − 2 = 8190", "8190 ÷ 13 = 630 cycles"
  - L4: "630 with remainder 0"
  - L5: "∅: sum 0 ✓", "0 + 1 + … + 12 = 78 = 6 × 13 ✓"
  - L6: "630 + 2 = 632" (boxed).

### sol1-halve, 3 lines (+1 s hold)
- L1: pair two chips: "{2, 11}" and "{0, 2, 11}" with "same sum" bracket (both sum 13). Grey sticky "undo zero" checks off.
- L2: "632 ÷ 2 = 316"; answer reveal beat (shotcraft card), chip C ✓ green, chime at END of the line.
- L3: "630 ÷ 2 = 315 for every other remainder"; the 13 bins from `asked` return: bin 0 = 316 (green), bins 1..12 = 315 (neutral grey).

### sol2-rule (chapter "Solution 2: a size-by-size ladder"), 4 lines
- L1: ladder graphic with 13 rungs labelled size 0..12 (left x 140-700), counts blank.
- L2: "\binom{13}{k} ways, \dfrac{1}{13} of them sum to 0" (sizes 1..12 only, as the shift needs).
- L3: two branches: "skip 0: size k from 1..12" / "use 0: size k−1 from 1..12".
- L4: boxed rule: "a_k + a_{k−1} = \dfrac{\binom{13}{k}}{13}" (define a_k = good subsets of 1..12 of size k, on screen).

### sol2-climb, 4 lines — fill the ladder rung by rung, each with its subtraction on the right panel
- L1: rung 0 = 1 (∅); "13 ÷ 13 = 1, 1 − 1 = 0" → rung 1 = 0.
- L2: "78 ÷ 13 = 6, 6 − 0 = 6" → rung 2 = 6; flash the 6 pairs on the clock as chords: 1-12, 2-11, 3-10, 4-9, 5-8, 6-7
  (they're all parallel horizontal-ish chords; that's real symmetry, fine). Use the small clock at right (1420, 430).
- L3: "286 ÷ 13 = 22, 22 − 6 = 16"; "715 ÷ 13 = 55, 55 − 16 = 39".
- L4: "1287 ÷ 13 = 99, 99 − 39 = 60"; "1716 ÷ 13 = 132, 132 − 60 = 72".

### sol2-mirror, 4 lines (+1 s hold)
- L1: "1 + 2 + … + 12 = 78 = 6 × 13".
- L2: mirror arrows rung k ↔ rung 12−k; rungs 7..12 fill as mirrors: 60, 39, 16, 6, 0, 1. Small example "{1,12} ↔ the other 10".
- L3: "2 × (1 + 0 + 6 + 16 + 39 + 60) = 244", "244 + 72 = 316" ✓.
- L4: highlight rung 2 = 6 ("good pairs").

### traps (chapter "Common traps"), 5 lines — trap cards, red header
- L1: card B "315": "forgot ∅: 316 − 1 = 315".
- L2: same card adds "4096 ÷ 13 = 315.08… → 315" and "close ≠ equal".
- L3: the 13 bins: 0 → 316 (green), 1..12 → 315.
- L4: "4096 − 12 × 315 = 316" (and the reverse check "316 + 12 × 315 = 4096" small).
- L5: cards A 312, D 320, E 328, red cross on each, label "guess near the even split".

### variant (chapter "Your turn: a variant"), 1 line
- Card: "How many subsets of {1, 2, …, 6}, including ∅, have a sum that is a multiple of 7?" + a 7-spot clock
  (centre (560, 430), R 260, spots 0..6, same orientation rule with 7 in place of 13).

### try2 (pause, hold 5): PauseCard, variant card visible, `<Countdown seconds={5}>`.

### variant-answer, 4 lines (+1 s hold)
- L1: "2^7 = 128", "128 − 2 = 126".
- L2: "126 ÷ 7 = 18", "18 + 2 = 20".
- L3: "20 ÷ 2 = 10" boxed green (chime at end).
- L4: list grid of the 10: ∅ | {1,6} {2,5} {3,4} | {1,2,4} {3,5,6} | {1,2,5,6} {1,3,4,6} {2,3,4,5} | {1,2,3,4,5,6}, grouped by
  size with the labels "3 pairs", "2 triples", "3 groups of 4".

### recap (chapter "Recap"), 3 lines (+2 s hold)
- L1: the 13-clock with one subset shifting once more + key idea card: "Shift around a prime clock → each cycle hits every remainder once".
- L2: chips ∅ and {0..12} with "stay put → the zero pile's extra".
- L3: SignOff "Now go try the variant again without me!".

## Thumb (`<slug>-thumb`, `ThumbFrame`)
- Chip "AMC 10 Practice". Hook (96 px): "Think It's **315**?" with 315 in red `#ef4343`.
- Figure: the 13-spot clock big on the right half (centre ~ (900, 380) at 1280x720 scale, R ~ 230), spots 1..12 + 0 at top,
  subset {2, 5, 9} lit green and a curved "shift" arrow around the rim. Nothing else on it (no "13" text: the title already says it).
- No 316, no 632, no choices row, no captions.
