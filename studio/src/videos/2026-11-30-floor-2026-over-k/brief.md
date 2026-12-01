# Build brief: 2026-11-30-floor-2026-over-k

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c4-123` (difficulty 5). Answer **89** (choice D,
index 3). Variant (floor of 1000/k) answer **62**. App-first: `meta.json` has `"mp4": "pending"` (description has a
`CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. Figures on the left (x 60-1000), equation rows
on a right panel (x 1040-1880). All maths in KaTeX >= 48 px; use `\left\lfloor \dfrac{2026}{k} \right\rfloor`.

Bank prompt (verbatim on the question card): "How many different values does \(\left\lfloor \dfrac{2026}{k} \right\rfloor\) take
as \(k\) runs over the integers from \(1\) to \(2026\)? (Here \(\lfloor y\rfloor\) is the greatest integer less than or equal to \(y\).)"
Choices A-E: 44, 45, 88, 89, 90.

Hook pattern: **which is bigger / guess first** (assigned; fits: k <= 45 gives 45 values, the other 1981 k's give only 44).
Sign-off "Keep exploring!" -> `<SignOff start={at(recap, 2, 0.1)} text="Keep exploring!" />`.
Title "Floor of 2026/k: How Many Values? | AMC 10 Number Theory". Thumb hook: **"Which Side Wins?"** (no shared words).

## Global rules
- Never show 89, 88, 90 (except in the choice row) or "45 + 44" before sol1-big L7. The boxed `89` + check on choice D +
  chime at END of sol1-big L7. sol2 L8 shows `44 + 45 = 89` again (chime at END of L8).
- Pre-pause scenes (intro..try1) must not show the drop formula, 1980, 2070, the staircase dot plot, or the value counts per group.
- Variant: never show 62, 930, 1056 or 31-values before variant-answer.
- Every spoken number on screen and vice versa. Only decimal on screen: the sol2 L3 side note (backs "185 to 202").

## Figure A: the split bar (intro, try1, thumb, recap)
A horizontal k-bar, NOT to scale (broken axis): y = 430, from x 100 to x 960, height 70.
Left block "k = 1 ... 45" x 100-330, filled primary `#0cc281` at 0.25, outline green; label above "k up to 45" (green, 52 px).
A zig-zag break mark at x 330-350. Right block "k = 46 ... 2026" x 350-960, purple `#7b61ff` at 0.25; label above "all bigger k".
Below each block a big "?" bubble "how many values?" (one per block). Above the whole bar: `\left\lfloor \dfrac{2026}{k} \right\rfloor`
at 80 px, centre (530, 230).

## Figure B: staircase dot plot (sol1, sol2)
Axes: k horizontal from 20 to 90, x = 120 + (k-20)*12.571 (so k=20 -> 120, k=45 -> 434.3, k=90 -> 1000).
Value vertical from 20 to 105, y = 820 - (v-20)*8 (v=101 -> 172, v=45 -> 620, v=44 -> 628, v=22 -> 804).
Axis labels "k" (bottom right) and "value" (top left), ticks at k = 20, 45, 70, 90 and v = 22, 45, 101 (48 px).
One dot per k (r 6): (k, floor(2026/k)). Exact values (from verify):
k20 101, 21 96, 22 92, 23 88, 24 84, 25 81, 26 77, 27 75, 28 72, 29 69, 30 67, 31 65, 32 63, 33 61, 34 59, 35 57, 36 56,
37 54, 38 53, 39 51, 40 50, 41 49, 42 48, 43 47, 44 46, 45 45, 46 44, 47 43, 48 42, 49 41, 50 40, 51 39, 52 38, 53 38, 54 37,
55 36, 56 36, 57 35, 58 34, 59 34, 60 33, 61 33, 62 32, 63 32, 64 31, 65 31, 66 30, 67 30, 68 29, 69 29, 70 28, 71 28, 72 28,
73 27, 74 27, 75 27, 76 26, 77 26, 78 25, 79 25, 80 25, 81 25, 82 24, 83 24, 84 24, 85 23, 86 23, 87 23, 88 23, 89 22, 90 22.
Dots k <= 45 green, k >= 46 purple. Dashed vertical divider at x = 440 (between k 45 and 46) labelled "45² = 2025" at top.
A "value ladder" on the left y-axis: a small tick lights up at each value hit (left group: spread out with gaps at the top;
right group: every integer 22..44 lit, several dots per tick). Note honestly: near k 40-45 the green values are consecutive
(45..50); the gaps are at the top (101, 96, 92...). Do not claim the plot shows the full range; tag it "zoom: k = 20 to 90".
Plot is exact (no misleading spacing): 8 px per value, so a drop of 1 is 8 px.

## Scenes
**intro** (chapter "The question"): Figure A from frame 0. L1: the floor expression writes on with a small "round down" tag (no example numbers: every number shown must be spoken). L2: the two blocks pulse
in turn (green on "k up to forty-five", purple on "all the bigger k"), then both "?" bubbles bounce on "Guess now!".

**question**: question card (prompt + choice row A-E) on the right panel by L1 (~5-8 s); Figure A shrinks left. L2 pulse the
floor expression. L3 tag "round down to a whole number" by the floor brackets (no example numbers). L4 highlight "from 1 to 2026" and "different values"
in the prompt. L5/L6 pulse choices as read (A, B, C on L5; D, E on L6).

**asked**: L1 a list strip of answer slots `k = 1, 2, 3, ..., 2026` (values hidden as grey boxes) with a "2026 answers" counter.
L2 a few slots at the end show repeats as matching grey boxes that fade, a "count DIFFERENT" tag in purple.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card + Figure A visible.

**sol1-list** (chapter "Solution 1: big jumps, then tiny steps"): left panel = a k -> value table.
L2 rows `k=1 -> 2026`, `k=2 -> 1013`; red down-arrow between them (no number on it until sol1-drop L4 labels it "-1013"). L3 row `k=3 -> 675`, tag "drops by hundreds".
L4 a second table block at the bottom: `k = 1014 -> 1`, `...`, `k = 2026 -> 1` (only spoken numbers).
L5 tag "over 1000 k's -> ONE value" on that block (1014..2026 is 1013 k's); between the blocks a "?" "the switch".
L6 right panel row `45^2 = 2025 < 2026 < 2116 = 46^2`, then `\sqrt{2026} \approx 45`.

**sol1-drop**: right panel rows, one per line:
L1 `\dfrac{2026}{k} - \dfrac{2026}{k+1}`.
L2 `= \dfrac{2026(k+1) - 2026k}{k(k+1)}` (the `2026k` terms cancel: strike both).
L3 boxed `= \dfrac{2026}{k(k+1)}` ("the drop").
L4 check row `k=1:\ \dfrac{2026}{1 \cdot 2} = 1013` and label the sol1-list arrow "-1013" (green check).

**sol1-small**: Figure B fades in on the left with ONLY the green dots (k 20..45) drawn one by one; the drop box stays top-right.
L1 row `k \le 44:\ k(k+1) \le 44 \cdot 45 = 1980`. L2 row `\dfrac{2026}{1980} > 1` -> "drop > 1" (green tag).
L3 the value ladder ticks light up for the green dots, each on a NEW tick (no two green dots share a tick).
L4 row "k = 1 to 45: 45 different values"; the dot (45, 45) pulses with tag `\lfloor 2026/45 \rfloor = 45`.

**sol1-big**: purple dots k 46..90 draw left to right.
L1 row `k \ge 45:\ k(k+1) \ge 45 \cdot 46 = 2070`. L2 row `\dfrac{2026}{2070} < 1` -> "drop < 1" (purple tag).
L3 zoom inset on k 52-53 (both 38) and k 53-54 (38 -> 37): "stays" / "down 1".
L4 dot (46, 44) pulses with tag 44; a far-right chip "k = 2026 -> 1".
L5 the ladder ticks 44 down to 22 light one after another (no gaps), then a chip "... down to 1"; tag "44 values: 1 to 44".
L6 brace: green group "45 and up" vs purple group "44 and below", divider line at value 44.5 (y = 624).
L7 boxed `45 + 44 = 89`, check on choice D (choice row mini at top-right), chime at END of the line.
L8 Figure A returns small: green block "45 values" vs purple block "44 values", green crown/"wins" tag.

**sol2** (chapter "Solution 2: flip it, find each value's k"): left = a k number line from 180 to 210 (x 120-1000, 29.3 px per k).
L1 flip icon: arrow "value -> k". L2 row `10 \le \dfrac{2026}{k} < 11`. L3 row `\dfrac{2026}{11} < k \le \dfrac{2026}{10}` with side note
`184.18... < k \le 202.6`. L4 window bracket on the number line from 185 to 202 shaded green (18 dots), label "window for 10".
L5 row `\text{width} = \dfrac{2026}{v} - \dfrac{2026}{v+1} = \dfrac{2026}{v(v+1)}`, tag "same formula!" pointing to the sol1 drop box.
L6 row `v \le 44:\ v(v+1) \le 1980 \Rightarrow \text{width} > 1`; a sliding window of width ~1.02 on a mini number line always
covers a dot (show the v = 44 window holding k = 46; no decimals). Tag "1 to 44 all appear".
L7 row `v \ge 45:\ k \le 45,\ \text{width} < 1`: a narrow window (v = 45: holds only k = 45; no decimals).
L8 row `44 + 45 = 89` boxed, chime at END of the line.
L9 tip card: "Pick this when: does a value appear at all?".

**traps** (chapter "Common traps"): four red cards, each with its sum, struck with a red X when explained:
L1 card A `44`: "only 1 to 44" (purple group only). L2 card B `45`: "only k = 1..45" (green group only).
L3-L4 card C `88 = 44 + 44`: "first group stopped at k = 44" + tag "missed 45 (only from k = 45)" with dot (45,45) pulsing on a mini plot.
L5-L6 card E `90 = 45 + 45`: "45 counted in both groups"; show "big k reach only 44" with `\lfloor 2026/46 \rfloor = 44`.
Card D stays green `89 = 45 + 44`.

**variant** (chapter "Your turn: 1000 over k"): big `\left\lfloor \dfrac{1000}{k} \right\rfloor,\ k = 1 \dots 1000` + "How many values?".
L2 pulse the expression. **try2** (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "1000 over k: the answer"): right panel rows, one per line:
L1 `31^2 = 961 < 1000 < 1024 = 32^2`. L2 `k \le 30:\ k(k+1) \le 30 \cdot 31 = 930 < 1000`.
L3 "k = 1 to 31: 31 values, smallest `\lfloor 1000/31 \rfloor = 32`" (green). L4 `k \ge 32:\ k(k+1) \ge 32 \cdot 33 = 1056 > 1000`.
L5 "`\lfloor 1000/32 \rfloor = 31` down to 1: 31 values" (purple). L6 boxed `31 + 31 = 62`, chime at END.
Optional small split bar like Figure A: green "k 1..31" vs purple "k 32..1000".

**recap** (chapter "Recap"): Figure A style card: `\lfloor n/k \rfloor` with divider at `\sqrt{n}`.
L1 divider drops in. L2 green side "every k: a new value", purple side "every value below the root shows up".
L3 "count both, middle value once" then SignOff at `at(recap, 2, 0.1)` text "Keep exploring!".

## Thumb (`Thumb` export, ThumbFrame, chip "AMC 10 Practice")
Hook text (96 px): **"Which Side Wins?"** Figure: Figure A, big: `\left\lfloor \dfrac{2026}{k} \right\rfloor` on top (~120 px),
the split bar below with green "k = 1 to 45" and purple "k = 46 to 2026" blocks and a big "?" over each. No counts, no 89/44/45-values.
