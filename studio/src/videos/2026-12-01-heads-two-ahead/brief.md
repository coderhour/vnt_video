# Build brief: 2026-12-01-heads-two-ahead

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-915` (difficulty 5, concept probability).
Answer **3/8** (choice D, index 3). Variant (six flips, same question) answer **29/64**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides that write fractions as `1/4` etc.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down), stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Kira flips a fair coin \(4\) times and keeps count of the heads and tails so far.
What is the probability that at some moment she has \(2\) more heads than tails?"
Choices (in order, lettered A–E): \(\dfrac{1}{16}\), \(\dfrac{1}{4}\), \(\dfrac{5}{16}\), \(\dfrac{3}{8}\), \(\dfrac{1}{2}\). Use `\dfrac` everywhere (never `\tfrac`).

Hook pattern: **surprise claim** ("Heads can end up tied and still win Kira's coin race!", 10 words). True (HHTT), names no
method, makes no size claim and rules out no choice value. "Coin race" = the lead race of heads vs tails.

**No bank figure, nothing to scale.** Visuals: coin chips (H = green `#0cc281` coin with "H", T = purple `#7b61ff` coin
with "T"), a **lead chart**, a 16-order grid, and a probability tree. No lengths are drawn, so there is no off-scale concern.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L2–L4; the intro is one short line).
- Never show 3/8, "6 orders", "6/16", a ✓ on choice D or the green tally before sol1-total L1 ("6" first appears there;
  "3/8" only on sol1-total L2). Never show the variant's 29/64, "29", "16 + 8 + 5" or the five tied orders before variant-answer.
- Pre-pause scenes (intro, question, asked, try1) must not show HHTT, the dashed "+2 at flip 2 / 4" marks, parity, or any
  count of orders. The intro shows no coin order and no lead path (see below).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Never chain false equations (write `1/4 = 2/8` and
  `2/8 + 1/8 = 3/8` as separate rows, never `1/4 + 1/8 = 2/8 + 1/8 = 3/8` with an unequal link).
- Trap cards: error red `#ef4343`; correct: success `#21c45d`. Reveal lines (sol1-total L2, sol2 L7, variant-answer L6): chime at line end.
- Spoken orders like "heads, tails, heads, heads" appear on screen as a row of 4 coin chips (H T H H), never as words.

## Shared visual: the lead chart
Axes box at about x 1000–1820, y 140–760 (right half). x = flips 0, 1, 2, 3, 4 (ticks 160 px apart, label "flip");
y = lead (heads − tails) from −4 to +4 (gridlines 75 px apart, 0 line darker, label "lead"). A dashed green horizontal
line at lead +2 labelled "+2". A path starts at (0, 0) and steps up-right (H) or down-right (T) one diagonal per flip,
drawn segment by segment as each coin lands (step dot to dot, no smooth tween through between-values). Variant: 6 flips,
ticks 110 px apart.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: four coin slots (empty, face-down grey coins) in a row, center-left, and a "Heads vs Tails" scoreboard
(H 0 – T 0). On "end up tied" show the scoreboard as "H 2 – T 2" with a "tie" tag; on "still win" a small gold "win?" star
pops near H. No order of coins is shown. Numbers: 2 (scoreboard).

### question, 4 lines
- L1 ("Hi, I'm Vantee."): the prompt card fades in on the left (x 80–960) under a slim header; the coin slots shrink above it.
- L2: highlight "fair coin 4 times" and "keeps count … so far". Numbers: 4.
- L3: highlight "at some moment" and "2 more heads than tails". Numbers: 2.
- L4: five choice chips A–E slide in one per spoken value (1/16, 1/4, 5/16, 3/8, 1/2). Must be done by ~8 s.

### asked, 2 lines
"What we know" panel:
- L1: row "at some moment = after flip 1, 2, 3 or 4 (not just the end)". Numbers: 4 (plus 1, 2, 3 as small flip tabs).
- L2: row "Goal: orders where heads gets 2 ahead, even once". Numbers: 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-setup (chapter "Solution 1: sort by the first moment"), 4 lines
- L1: row `2 × 2 × 2 × 2 = 16` with a small `2^4` label above it. Then a faint 4×4 grid of the 16 orders (each a mini row of 4 coin chips, left half, x 80–900,
  y 200–820) fades in, all grey. Numbers: 2, 4, 16.
- L2: "equally likely" tag on the grid. The lead chart appears (empty). Row `lead = heads − tails`. Numbers: 16.
- L3: on the chart: demo path H (+1) then T (back to 0), with "+1" / "−1" bubbles. Then erase it. Numbers: 1.
- L4: on the chart, x = 1 and x = 3 columns get a grey "odd" tint (only odd leads ±1, ±3 possible there); x = 2 and x = 4
  get green tabs on the +2 line. Numbers: 2, 4.

### sol1-flip2, 2 lines
- L1: on the chart, path H, H reaches the +2 line at flip 2: green dot. Then the path's flips 3–4 fan out as 4 faint
  branches (anything). Numbers: 2.
- L2: in the grid, the 4 orders starting HH (HHHH, HHHT, HHTH, HHTT) turn green with tag "first at flip 2". Row
  `2 × 2 = 4`. Numbers: 2, 4.

### sol1-flip4, 4 lines
- L1: tag "first time at flip 4 → 3 heads, 1 tail". Numbers: 2, 4, 3, 1.
- L2: four rows of coin chips: T H H H, H T H H, H H T H, H H H T (tail in position 1, 2, 3, 4). Numbers: 4.
- L3: the last two rows (HHTH, HHHT) get a grey "already counted" tag pointing at the green HH group. Do not strike them
  as wrong; just dim.
- L4: HTHH and THHH turn green; on the chart draw both paths: they touch +2 only at flip 4 (HTHH: 1,0,1,2; THHH: −1,0,1,2).
  Tag "first at flip 4", count "2". Grid: those two cells turn green too. Numbers: 2.

### sol1-total, 2 lines
- L1: rows `4 + 2 = 6` and `6/16` (as `\dfrac{6}{16}`) beside the grid (6 green cells of 16). Numbers: 4, 2, 6, 16.
- L2: row `\dfrac{6}{16} = \dfrac{3}{8}`, choice D turns green ✓ (strong motion beat). Chime at line end. Numbers: 3/8.

### sol2 (chapter "Solution 2: a probability tree"), 8 lines
Tree, left to right, from a root "start, lead 0" at (180, 480). Three branches after two flips:
top "HH, lead +2" (y 220), middle "HT or TH, lead 0" (y 480), bottom "TT, lead −2" (y 740), at x ≈ 620.
- L1: draw top branch, label `1/4`, node turns green "+2 ✓". Numbers: 2, 1/4.
- L2: draw bottom branch, label `1/4`, node "−2". Numbers: 2, 1/4.
- L3: from the bottom node, a short dashed arrow toward +2 with "needs +4 in 2 flips" and a red ✗ on the branch ("never wins").
  Numbers: 2.
- L4: draw middle branch, label `1/2`, node "lead 0". Numbers: 1/2, 0.
- L5: from the middle node a second-level branch "HH" to a green node at x ≈ 1080, label `1/4`; then a row
  `\dfrac{1}{2} × \dfrac{1}{4} = \dfrac{1}{8}`. Numbers: 0, 1/4, 1/2, 1/8.
- L6: rows `\dfrac{1}{4} = \dfrac{2}{8}` and `\dfrac{2}{8} + \dfrac{1}{8}` (open, no result yet). Numbers: 1/4, 2/8, 1/8.
- L7: the second row completes `= \dfrac{3}{8}`, green. Chime at line end. Numbers: 3/8.
- L8: "When to use it" pill: "many flips: follow the lead, don't list every order". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
Use the 4×4 grid (miniature) as the base for each card.
- L1–L2 (B, 1/4): grid with only the 4 HH cells green, row `\dfrac{4}{16} = \dfrac{1}{4}`. L2: HTHH and THHH flash amber with
  tag "missed". Numbers L1: 1/4. L2: none new (coin rows).
- L3–L4 (C, 5/16): grid with the 5 cells of 3+ heads (HHHH, HHHT, HHTH, HTHH, THHH) outlined, row `\dfrac{5}{16}`.
  Numbers L3: 5/16, 3, 4. L4: the HHTT cell pops amber, its path on a mini lead chart: up, up (touches +2), down, down to 0,
  tag "ends tied" and "missing 6th" → row `5 + 1 = 6`. Numbers L4: 2, 6 (+ 5, 1 in the row).
  (Spoken "the missing sixth": 5 + 1 = 6 is the on-screen form.)
- L5–L6 (E, 1/2): L5: two groups `4` (HH...) and `4` (3 heads), row `4 + 4 = 8` → `\dfrac{8}{16} = \dfrac{1}{2}` (two separate
  rows). Numbers: 1/2, 4, 3. L6: HHHT and HHTH appear in both groups, linked by red "twice" lines; row `8 − 2 = 6`.
  Numbers: 8, 2, 6. Then strike the `8/16 = 1/2` row (a trap result).
- L7 (A, 1/16): only HHHH lit, row `\dfrac{1}{16}`, tag "too strict: HH already counts". Numbers: 1/16, 4.
(Choice-note backed: B and C. Stories for A and E are worded "what you'd get if you…"; all checked in verify.py.)

### variant (chapter "Your turn: six flips"), 2 lines
Variant card: six empty coin slots, the lead chart with 6 flips and the +2 line. Text: "Kira flips a fair coin 6 times.
Probability that at some moment she has 2 more heads than tails?" L1 numbers: 6. L2: 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card, Countdown 5.

### variant-answer (chapter "Six flips: the answer"), 7 lines
Three columns: "first at flip 2", "first at flip 4", "first at flip 6".
- L1: column 1: H H + 4 "?" coins; row `2^4 = 16` → "16 orders". Numbers: 2, 4, 16.
- L2: column 2: rows H T H H + ? ? and T H H H + ? ?. Numbers: 4.
- L3: row `2 × 4 = 8` (2 starts, 4 endings each) → "8 orders". Numbers: 4, 8.
- L4: column 3 header "first 4 flips tied, then H H". Numbers: 6, 4, 2.
- L5: the 6 tied orders HHTT, HTHT, HTTH, THHT, THTH, TTHH; HHTT struck red ("2 ahead at flip 2"), others + "H H" green;
  `6 − 1 = 5`. Numbers: 4, 6, 2, 5.
- L6: rows `16 + 8 + 5 = 29` and `2^6 = 64` (separate rows). Numbers: 16, 8, 5, 29, 2, 6, 64.
- L7: big `\dfrac{29}{64}`, green badge. Chime at line end. Numbers: 29/64.

### recap (chapter "Recap"), 3 lines
- L1: card "Sort the orders by the FIRST moment the lead reaches 2." with the lead chart and a green first-touch dot. Numbers: 2.
- L2: card "Each order counted once, none missed." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Grab a coin tonight, track the lead after every flip, and enjoy the ride!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Pull Ahead?"**. Figure: the lead chart big with a zigzag path (use H, T, H, T:
it never touches +2, so it shows nothing about the answer) and the dashed green +2 line with "+2", plus 4 coin chips.
Never 3/8, no choice row.

## Title + thumb pairs
1. `4 Flips: Ever 2 More Heads Than Tails? | AMC 8 Probability` (58) + "Pull Ahead?" ← picked
2. `Kira's Coin Race: Heads Up by 2, Ever? | AMC 8 Probability` (58) + "Tied Yet Winning?"
3. `Heads Ahead by 2 at Any Moment? 4 Flips | AMC 8 Probability` (59) + "Ever in Front?"
4. `Two Heads Ahead, Even Once: The Odds? | AMC 8 Probability` (57) + "4 Flips, 1 Moment"
5. `Flip 4 Coins: Can Heads Lead by 2? | AMC 8 Probability` (53) + "Up by Two?"
Pick 1 over 2: it carries the search words a parent types ("coin flips", "more heads than tails", "AMC 8 probability")
and the numbers from the problem; the thumb hook shares no word with it.

## meta.json
Written at `videos/2026-12-01-heads-two-ahead/meta.json` (title, description without chapters, pinned_comment). The builder adds chapter lines.
