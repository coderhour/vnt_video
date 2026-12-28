# Build brief: 2026-12-28-2026-over-n-distinct-floors

Question `amc_practice_amc10_mixed_template:c4-065` (level 4). Answer **D = 89** (index 3). Variant (300 over n) answer **33** (17 + 16).
Parent: `2026-11-30-floor-2026-over-k` (same question with the letter k, level 5). Copy its `Composition.tsx` and figures, then apply the changes below.
(Built: Composition.tsx keyed to words.json; FigA = tile strip, no split bar; all text >= 48 px.)
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge **"AMC 10-style · Level 4"**, both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many different values does \(\left\lfloor \frac{2026}{n} \right\rfloor\) take as \(n\) runs through \(1, 2, 3, \ldots, 2026\)?
(Here \(\lfloor y \rfloor\) is the greatest integer less than or equal to \(y\).)"
Choices: A \(44\), B \(45\), C \(88\), D \(89\), E \(90\).

## What differs from the parent
- The letter is **n everywhere**: `FLOOR`, table rows, drop box, axis label, "zoom: n = 20 to 90", number line, trap labels, tags. No `k` may be left on screen.
- Prompt wording ("runs through 1, 2, 3, ..., 2026"; second mark goes on that list). Badge level 4, not 5.
- New intro (a surprise, not "which side wins"). Parent's sol1-big L7 ("So the guess?") is gone: drop its `L(7)` block (Figure A with counts and "wins") and let Figure B run to the scene's end.
- Variant is 300, not 1000. Recap: the parent's `\lfloor n/k \rfloor` with `\sqrt{n}` would clash with our n, and its "every value below the root shows up" is dropped (see recap).
- Parent Figure A (split bar at 45) is NOT used before the pause: it gives the split away.

## Not on screen too early
- Before sol1-list: no 2026/1013/675 values, no split at 45, no square root, no drop formula, no dot plot. 44, 45, 88, 89, 90 only in the choice row.
- 1980 not before sol1-small L0, 2070 not before sol1-big L0, `45 + 44` and a tick on D not before sol1-big L6.
- Variant: 289, 17, 272, 306, 16 and 33 not before their variant-answer lines; 33 only at L5.

## Figures
- **Tile strip** (intro, question, thumb): five white cards 150 x 110 at x = 100, 280, 460, 640, 820, y = 430: captions above `n = 1`, `n = 2`, `n = 3`, `...`, `n = 2026`;
  each card shows `?` (the `...` slot has no card). Above it the floor expression, 80 px, centre (530, 230).
- **Figure B** = parent `FigB`: exact dots (n, floor(2026/n)) for n = 20..90, `PX = 120 + (n - 20) * 12.571`, `PY = 700 - (v - 20) * 6.4`. Compute the dots, don't type them.
  Green n <= 45, purple n >= 46, dashed divider x = 440 labelled `45^2 = 2025`. Check points: n 20 -> 101, 44 -> 46, 45 -> 45, 46 -> 44, 90 -> 22. Keep the "zoom" tag: it isn't the full range.
- **Number line** (sol2 L0-L3) = parent: n from 180 to 210, `KX = 120 + (n - 180) * 29.33`, window drawn from 184.18 to 202.6, 18 dots lit (185 to 202).

## Scenes
- **intro**: tile strip and floor expression from frame 0, tag "round down". L0 counter "2026 divisions", then on "Fewer than" a purple tag "fewer than 100 different answers". All under y 860. No exact count.
- **question**: strip stays left, question card right by L0. L1 floor expression pulses. L2 tag "round down to a whole number". L3 marks "different values" and "1, 2, 3, ..., 2026". L4 choices A, B, C pulse, L5 D, E.
- **asked**: as parent (`n = 1, 2, 3, ..., 2026`). L0 grey answer slots, "2026 answers". L1 repeats fade, tag "count DIFFERENT".
- **try1**: countdown left, question card and choice row right.
- **sol1-list**: as parent. L1 `n = 1 -> 2026`, `n = 2 -> 1013`. L2 `n = 3 -> 675`, tag "drops by hundreds". L3 `n = 1014 -> 1`, dots, `n = 2026 -> 1`. L4 tag "over 1000 choices of n -> ONE value", then "? the switch". L5 `45^2 = 2025 < 2026`, `\sqrt{2026} \approx 45`.
- **sol1-drop**: as parent. L0 `\dfrac{2026}{n} - \dfrac{2026}{n+1}`. L1 `\dfrac{2026n + 2026 - 2026n}{n(n+1)}`, both `2026n` cancelled. L2 boxed `\dfrac{2026}{n(n+1)}`, "the drop". L3 `n = 1: \dfrac{2026}{1 \cdot 2} = 1013`, tick, and "-1013" on the table arrow.
- **sol1-small**: drop box top right, Figure B green dots. L0 `n \le 44: n(n+1) \le 44 \cdot 45 = 1980`. L1 `\dfrac{2026}{1980} > 1`, tag "drop > 1". L2 ladder ticks, each green dot on its own tick. L3 "n = 1 to 45: 45 different values", dot (45, 45) pulses with `\lfloor 2026/45 \rfloor = 45`.
- **sol1-big**: purple dots. L0 `n \ge 45: n(n+1) \ge 45 \cdot 46 = 2070`. L1 `\dfrac{2026}{2070} < 1`, tag "drop < 1". L2 zoom inset (n = 52, 53, 54 -> 38, 38, 37): "stays", "down 1". L3 dot (46, 44) with tag 44, chip `n = 2026 -> 1`.
  L4 ladder ticks 44 down with no gap, chip "... down to 1", "44 values: 1 to 44". L5 divider between 45 and 44: "45 and up" / "44 and below". L6 boxed `45 + 44 = 89`, tick on D, chime.
- **sol2**: as parent. L0 arrow value -> n, number line. L1 `10 \le \dfrac{2026}{n} < 11`. L2 `\dfrac{2026}{11} < n \le \dfrac{2026}{10}`, side note `184.18... < n \le 202.6`. L3 window 185 to 202, "window for 10". L4 `\text{width} = \dfrac{2026}{v(v+1)}`, "same formula!" beside `\dfrac{2026}{n(n+1)}`.
  L5 `v \le 44: width > 1`, a window slides in and always holds a dot, stopping as "window for 40" (n = 50). L6 `v \ge 45: n \le 45`, `width < 1`, "window for 50" holds only n = 40. L7 boxed `44 + 45 = 89`, chime. L8 card "Pick this when: does a value appear at all?".
- **traps**: parent's five cards. L0 card A. L1 card B. L2-L3 card C, dot for 45 pulses alone. L4-L5 card E, "every bigger n: 44 or less". Card D green.
- **variant**: card `\left\lfloor \dfrac{300}{n} \right\rfloor, n = 1 ... 300`, "How many values?"; pulse on L1. **try2**: same card and countdown.
- **variant-answer**: one row per line. L0 `17^2 = 289 < 300`. L1 `n \le 16: n(n+1) \le 16 \cdot 17 = 272 < 300`. L2 green `n = 1 to 17: 17 values, smallest \lfloor 300/17 \rfloor = 17`. L3 `n \ge 17: n(n+1) \ge 17 \cdot 18 = 306 > 300`.
  L4 purple `new values: 16 down to 1, 16 values`. L5 boxed `17 + 16 = 33`, chime.
- **recap**: parent's green and purple bars, top expression `\left\lfloor \dfrac{\text{number}}{n} \right\rfloor`, divider label `\sqrt{\text{number}}`. L0 divider drops in. L1 green "every n: a new value", purple "steps down to 1, no skips".
  L2 tag "count both, middle value once", then `<SignOff start={at(scene, 2, 0.6)} text="Happy solving!" />` (starts on the sign-off words, so the tag can be read).

## Traps in one line each
A 44: small values 1 to 44 only · B 45: n = 1 to 45 only · C 88 = 44 + 44: first group stopped at n = 44, 45 lost · E 90 = 45 + 45: 45 in both groups.

## Thumb
Chip "AMC 10 Practice", hook **"Spot the Repeats"** ("Repeats" red; shares no key word with the title). Figure: `\left\lfloor \dfrac{2026}{n} \right\rfloor` big, below it four tiles
`n = 1`, `n = 2`, `...`, `n = 2026`, each with a "?". No split, no 45, no counts.
