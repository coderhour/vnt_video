# Builder brief: 2026-12-01-odd-number-of-leaders

Question: amc_practice_amc10_counting_template:c2-068 (AMC 10, level 5). Answer C = 1/2. Variant answer 3/8.
verify.py asserts everything below (example orders, small-case counts, swap property, trap arithmetic, variant).
Hook pattern: surprise (checked fact: for 10 runners the most likely leader count is 3; counts 1..10 =
362880, 1026576, 1172700, 723680, 269325, 63273, 9450, 870, 45, 1). Sign-off: "Keep that pencil moving!"
Title: "Ten Runners: Odd or Even Leaders? | AMC 10 Probability". Thumb hook: "Bet on Three?"

All line numbers below are LOCAL to the scene (0-based, as in at(scene, i, t)).

## Core figure (reuse everywhere): the runner row
- Runners = rounded vertical bars (or simple pill "runner" figures) standing on one baseline, left to right,
  height proportional to their height label 1..10 (label the number inside/under each bar, >= 48 px).
  Ten bars: width ~110, gap ~30, baseline y ~ 720, height = 40 + 45*h px (h=10 -> 490 px, top at y=230). Keep stage above y 860.
- A leader gets a gold star above its bar + its bar fills primary green #0cc281; non-leaders grey/neutral.
- Stars must be awarded by a left-to-right sweep (a small "tallest so far" dashed horizontal line moving right
  at the current max height; a new star pops when a bar pokes above it). Never pop all stars at once.
- Star counter pill top-right: "Leaders: 4" with an ODD/EVEN tag (odd = secondary #7b61ff, even = neutral).

## intro (lines 0-1, figure from frame 0)
- Hook order: 5, 8, 2, 7, 10, 3, 1, 9, 4, 6 -> leaders 5, 8, 10 (3 stars). Sweep runs during line 0, counter lands on "3".
- Line 0 side text: "Most likely count: 3" (small, as a fact). Do NOT show any probability value.
- Line 1: big "Odd or even?" pill with the ODD side lightly pulsing.

## question (lines 0-6) — full question card by ~8 s
- Question text card (top) + the same runner row (smaller) + choices row via Choices with Tex:
  A 2/5, B 9/20, C 1/2, D 11/20, E 3/5 (\dfrac, >= 48 px). Highlight each choice as it is read (lines 4-5).
- Line 1 ("taller than every runner to their left"): draw a bracket over the bars to the left of one runner.
- Line 2: star on the leftmost bar.
- Line 6 = shared name line "Hi, I'm Vantee." (no extra visual).

## asked (lines 0-1)
- Line 0: the dashed "tallest so far" line sweeps the hook row again; star per new tallest.
- Line 1: goal box "P(number of stars is odd) = ?"

## try1: PauseCard, hold 5, <Countdown seconds={5}>, question + choices still visible.

## sol1-two (chapter "Solution 1: Shrink the problem")
- Two bars: short (1) and tall (2), shown on line 1. Line 2: order short,tall -> both starred -> tag "2 = even".
  Line 3: tall,short -> only tall starred -> "1 = odd". Line 4: "odd: 1 out of 2" -> Tex \dfrac{1}{2}.

## sol1-three
- Six mini rows (2 columns x 3) of three bars each, heights labelled:
  123 (3 stars), 132 (2), 213 (2), 231 (2), 312 (1), 321 (1).
  Line 1: 123 lights with 3 stars. Line 2: 312 and 321 light with 1 star each (the "3" bar first).
  Line 3: 132, 213, 231 with 2 stars each. Line 4: odd rows (123, 312, 321) outlined purple, "3/6 = 1/2".

## sol1-four
- 24 small dots/mini orders in a 6x4 grid grouped by colour into four groups with count labels:
  "1 leader: 6" (tallest first: show 4 _ _ _), "4 leaders: 1" (1 2 3 4), "2 leaders: 11", "3 leaders: 6".
  Line 1 shows the 1-leader and 4-leader groups, line 2 the 2- and 3-leader groups. Line 3: groups 1 and 3 outlined purple: "6 + 6 = 12 = half of 24".
- Line 4: a small table n=2,3,4 -> 1/2, 1/2, 1/2 with a "proof?" question mark.

## sol2-swap (chapter "Solution 2: The swap trick")
- Example order: 4, 7, 2, 9, 1, 10, 3, 8, 5, 6. Line 0: row appears, curved swap arrow over spots 1-2 (not yet swapped).
  Line 1: sweep -> stars on 4, 7, 9, 10, counter "4 (even)".
- Start of line 2: bars 4 and 7 trade places along the arc. Line 2: new order 7, 4, 2, 9, 1, 10, 3, 8, 5, 6 -> stars on 7, 9, 10, counter "3 (odd)". The 4 bar loses its star (fade red briefly).

## sol2-why
- Zoom on the first two spots: highlight the taller (7) with a green ring in both positions (two small panels
  "before" / "after"): line 0 introduces it, line 1 shows it leads in front AND in second place.
- Line 2: the shorter (4) starred only in the panel where it is first.
- Lines 3-4: bracket over spots 1-2 labelled "same two runners", arrow from spot 3+ bars saying
  "tallest so far = same"; stars on 9, 10 stay unchanged (tick marks).
- Line 5: big "+1 or -1" chip.

## sol2-pairs
- Line 0: ODD <-> EVEN toggle arrow.
- Line 1: two order cards linked by a double arrow "swap / swap back".
- Lines 2-3: a grid of paired cards, each pair = one purple (odd) + one grey (even); "half are odd".
- Line 4: Answer reveal (Answer component, chime at END of line): C = 1/2.
- Line 5: two small badges "Shrink: find the pattern" / "Swap: prove it, any number of runners".

## traps (chapter "Common traps") — red trap cards
- Line 0, E 3/5: show counts 1 2 3 4 5 with odd ones (1,3,5) circled: "3 of 5 = 3/5" with a red X "not equally likely".
  Line 1: overlay the real 10-runner bar chart of counts (heights from the numbers above; 1..10, note 3 is tallest
  bar) to show they're NOT equal. No probability numbers needed beyond the shape.
- Line 2, A 2/5: even ones (2,4) of the same list: "2 of 5 = 2/5".
- Line 3, D 11/20: scale tipped toward ODD; line 4, B 9/20: scale tipped toward EVEN. Both red X.
- Line 5: the bar chart again, odd bars purple, even grey; two stacked totals of equal height (both 1814400 orders,
  may show "1,814,400 = 1,814,400"). Line 6: balanced scale, green.

## variant (chapter "Your turn: a variant")
- Eight bars, random order e.g. 3, 6, 1, 8, 2, 5, 7, 4 (leaders 3, 6, 8 = 3; just decoration, don't dwell).
- Question card: "8 runners. P(odd number of leaders AND more than one) = ?" (no choices).
- try2: PauseCard hold 5, <Countdown seconds={5}>.
- variant-sol: line 0 "P(odd) = 1/2". Lines 1-2: order with tallest (8) first -> only one star; another order with 8 not
  first -> leftmost star + star on 8 (two different leaders). Line 3: "tallest first: 1/8". Line 4 equation row:
  \dfrac12 - \dfrac18 = \dfrac38, answer chip 3/8 (chime at end of line).

## recap (chapter "Recap")
- Key idea card: "Find a swap that turns one kind into the other — swapping back undoes it." with the ODD <-> EVEN arrows.
- Last line: <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />

## Thumb (ThumbFrame, chip "AMC 10 Practice")
- Hook (96 px): "Bet on Three?" (no word shared with title).
- Figure: the hook row 5, 8, 2, 7, 10, 3, 1, 9, 4, 6 big, leaders 5, 8, 10 green with gold stars, others grey.
  No answer, no fraction, no choices.

## Title / thumb pairs considered
1. "Ten Runners: Odd or Even Leaders? | AMC 10 Probability" + "Bet on Three?"  <- chosen
2. "Is the Leader Count Odd? 10 Runners | AMC 10 Probability" + "Stars: Odd?" (thumb repeats "odd")
3. "Ten Runners, One Swap | AMC 10 Probability" + "Odd or Even?" (title gives the method away)
4. "Three Leaders Is Most Likely. So Odd Wins? | AMC 10 ..." (over 60 chars)
5. "Random Lineup, Odd Leaders? | AMC 10 Probability" + "Count the Stars" (no number from the problem)
Chosen: #1 leads with the problem's number and the odd/even puzzle; the thumb echoes the surprise hook (3 is most likely) without sharing a word.
