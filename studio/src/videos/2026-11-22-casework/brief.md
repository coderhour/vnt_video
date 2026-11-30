# Builder brief: 2026-11-22-casework (AMC 8 Core Strategies #1, the series pilot)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `challenge` scene was written by `challenges.py` (don't edit it by hand; it uses `lib/Challenge.tsx`, see any
formula video with a `challenge` scene, e.g. `2026-11-19-pigeonhole-principle`). Look at that video's Composition.tsx
for structure, captions, SignOff, Thumb and PauseCard usage, and reuse its helpers.

Voice: default (Achird). `caption_digits` is on, and 4 captions are overridden for clock times (12:34, 00:00, :34).
Run `tts.py 2026-11-22-casework --check` until clean, then `name_check.py` (only "Hi, I'm Vantee." says the name).
Then run `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-11-22-casework` to refresh the chapter
list in meta.json (it keeps the description text and replaces the "0:00 …" block).

## Visual language for this video

- A **case card**: rounded card with a coloured left edge + a header chip ("Case 0", "Tens digit 3"…) and its count in a
  green pill on the right. Cases appear one at a time, stacked; the sum line `7 + 12 + 15 + 16 = 50` builds term by term
  as each card's pill flies into it. Use one colour per case consistently within an example
  (case colours: #0cc281, #7b61ff, #f59e0b, #3b82f6; error #ef4343, success #21c45d).
- A **split** motion beat: the whole set (a cloud of items, or the problem chip) splits into N lanes, one per case.
  This is the strategy's signature visual; use it in `steps` (step two), `demo`, `ex1`, `ex2-solve`, and `ex3-split`.
- A **clock face** (digital, 7-segment style or big Nunito digits in a dark rounded box) for the hook and Example 3.

## Scenes (what must be on screen, on which line)

- **intro** (≤ 8 s for lines 0–1): frame 0 = the digital clock showing `12:34`, digits stepping up (each digit pops
  higher like stairs). Line 1: a fast blur of times rolling (00:00 → 23:59, a "1440 minutes" counter), then it freezes.
  Line 2 "Hi, I'm Vantee." Line 3: title card "Casework", subtitle "split → count → add".
- **signals**: three signal cards, each a short question snippet with the trigger phrase highlighted (Mark sweep):
  1. "…the first digit **can't be 0**…" (line 1); 2. "…sum of **all the different possible** sizes…" (line 2);
  3. "…the **first digit** is 0, 1 or 2…" (line 3), with "deciding feature" label appearing on the highlighted part.
- **steps**: a numbered 4-step card builds one step per line: ① Pick the deciding feature ② Split into cases
  ③ Count each case ④ Add. Keep this card visible (small, top-right) through `demo`.
- **demo**: question "How many two-digit numbers have digits that add up to 10 or more?". A 9×10 grid of the numbers
  10–99 (rows = tens digit 1–9, columns = units 0–9), small but readable (≥ 32 px numbers is fine here; the counts and
  the sum must be ≥ 48 px). Line 1: the tens-digit column highlights. Lines 2–5: row by row, the qualifying cells turn
  green (row 1: only 19; row 2: 28, 29; row 3: 37–39; … row 9: 91–99), forming a staircase; each row's count appears at
  the right end. Speed up rows 4–8 during line 4 ("each step adds one"). Line 6: the sum `1 + 2 + ⋯ + 9 = 45` with 45
  as the strong beat.
- **safe**: same grid; each row flashes in turn with "exactly one tens digit"; a label "no number missed, none counted
  twice" with a check.
- **ex1**: isosceles triangle diagrams. Show the question + the 5 choices (65°, 80°, 115°, 130°, 145°) as a choice row.
  Line 3 highlights "all the different possible sizes". Line 4: split into two lanes, "50° on top" | "50° at the base".
  Lines 5–6: left triangle with apex 50°, base angles 65° each (arcs + labels), "largest: 65°". Lines 7–8: right
  triangle with base angles 50°, 50°, apex 80°, "largest: 80°". Draw each triangle to its real angles. Line 9:
  `65° + 80° = 145°`, choice E lights green (chime at line end). Line 10: 65 and 80 marked red "one case only".
  Line 11: 115 = 65 + 50 and 130 = 80 + 50, red, "added the 50°".
- **ex2**: question with "3553" shown as four digit tiles, and the choice row (216, 243, 270, 324, 378).
- **try2**: PauseCard (5 s), question visible.
- **ex2-solve**: line 0 highlights "0 can't go first" (a 0 tile tries the first slot and bounces off, red ✗).
  Line 1: split into lanes "no zero" | "uses a zero". Case one: `\dbinom{9}{2} = \dfrac{9 \times 8}{2} = 36` pairs, then
  four slots with two of them filled by the smaller digit — show the 6 patterns as small `aabb`-style rows (AABB, ABAB,
  ABBA, BAAB, BABA, BBAA), `36 × 6 = 216`. Case two: `x` in slot 1 (forced, lock icon), then the second x hops through
  slots 2, 3, 4 (3 ways; the zeros fill the rest), `9 × 3 = 27`. Line 6: `216 + 27 = 243`, choice B green.
- **ex2-check**: A = 216 red "forgot the 0 case"; C = 270 red with `9 × 6` crossed to `9 × 3`; D, E faded "more than
  270, too many".
- **ex3**: the clock card again + "00:00 to 23:59", the question, the choice row (50, 78, 84, 87, 210).
- **try3**: PauseCard.
- **ex3-split**: four digit slots `_ _ : _ _`; line 0 splits on the first slot into three lanes 0 / 1 / 2. Line 1: the
  third slot gets a "≤ 5" tag.
- **ex3-case0**: lane 0 grows into a sub-split by the third digit (2, 3, 4, 5), four case cards:
  `1 × 7 = 7`, `2 × 6 = 12`, `3 × 5 = 15`, `4 × 4 = 16`, each with the "before × after" shown as digit chips
  (third digit 2: before = {1}, after = {3,…,9}). Line 5: `7 + 12 + 15 + 16 = 50`.
- **ex3-case1**: hour chips 12, 13, 14 (and 15–19 crossed out because the third digit is ≤ 5). Line 2: for 12, the
  minute times as a grid of chips (12:34…12:39, 12:45…12:49, 12:56…12:59 = 15). Line 3: 13 → 9, 14 → 4, sum 28.
- **ex3-case2**: hour 23 (20–22 crossed: second digit must exceed 2; 24 doesn't exist). The nine times as chips.
  Line 2: `50 + 28 + 9 = 87`, choice D green (strong beat + chime).
- **ex3-check**: 50 red "case 0 only", 78 red "forgot case 2", 84 red "3 short", 210 red "`\dbinom{10}{4}`: not all are times".
- **traps**: three trap cards in red. Trap 2 visual: numbers 1–60, the units-5 set {5,15,25,35,45,55} and the tens-5
  set {50,…,59} as two overlapping rings with 55 in the overlap: 6 + 10 = 16 crossed, `6 + 10 − 1 = 15`. Trap 3: a
  "24:__" clock chip crossed out. Last line: a "Casework?" chip turns into "Count the opposite" with the label
  "at least one → the complement" (it's the AMC 8 Core Formula "Probability and the complement" idea; just the label).
- **tips**: tip 1: first-digit slot with "can't be 0" badge. Tip 2: the demo grid again, the green staircase (45) and
  the rest (45) in purple: `45 + 45 = 90`.
- **challenge**: generated (Challenge card).
- **summary**: the summary card (screenshot frame): title "Casework", SIGNALS (3 short bullets), STEPS (4 numbered),
  rule "every item in exactly one case", memory hook "Break one big count into small ones you can trust." Then
  `SignOff` with text "Keep splitting!" on the last line.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "How Many a Day?", the big digital clock `12:34` with the digits climbing, and a small
"split into cases" fork graphic. No answer (never 87).

## Short (`short/`, follow math-short + math-formula "Short" with math-strategy's differences)

Chip "AMC 8 · Core Strategy", 30–40 s: `hook` (~3 s): "AMC eight strategy! How many two-digit numbers have digits adding
to ten or more?" with the grid from frame 0 → `steps` (15–18 s): the demo staircase built row by row (the strongest
motion), the four steps as a small tag → `use` (~8 s): Example 1 in two lanes (65 + 80 = 145, chip on the spoken
answer) → `reveal` (written by `challenges.py`: "Save this for the AMC eight!", the clock question, "The answer is in
the full video!"). Last frame = frame 0's grid. meta `short`: title "Split It Into Cases: The AMC 8 Casework Trick
#Shorts", description per math-formula with `#math #amc8 #mathstrategy`, tags ["AMC 8", "Math Strategy", "MathTok",
"Math Tips"]. After writing `short/narration.json`, re-run `challenges.py --tts 2026-11-22-casework` so it fills the reveal.

## Render

`render.sh 2026-11-22-casework <poster s>` then `render.sh 2026-11-22-casework - short`, blocking on the markers.
Report: lines reworded, length, any issue you couldn't fix.
