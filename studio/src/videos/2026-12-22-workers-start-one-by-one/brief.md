# Builder brief: 2026-12-22-workers-start-one-by-one

Question `amc_practice_amc10_algebra_template:c6-102` (AMC 10, level 4). Identical workers finish in 4 h all together; they
start one at a time with equal gaps, everyone works until the job is done, the first works 3× as long as the last.
First worker's time T = 6 h, choice A (last works 2 h; works for ANY team size n ≥ 2, gap = 4/(n−1) h).
Hook pattern: trap-first (tempting 12 = 4 × 3, the bank's choice note). Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"`).
Variant: all together 6 h, first works 5× the last → 10 h (last 2 h). Checks: `verify.py` (exact event simulation over
team sizes 2–12 and a grid of gaps: ratio 3 happens only with T = 6; both methods; every trap average; the variant).
57 lines. Line indices below are 0-based.

## Packaging
- Title: "Workers Start One at a Time: Not 12 Hours! | AMC 10 Algebra" (59 chars).
  Pairs considered: (1) this / thumb "4 × 3? Nope!" (2) "Staggered Workers: Think It's 12 Hours? | AMC 10 Algebra" / "Who Works Longest?"
  (3) "4 Hours Together, One by One? | AMC 10 Work Rate Problem" / "Not 12!" (4) "Workers Start One by One: Not 12 Hours! | AMC 10 Algebra" / "Times 3?"
  (5) "First Worker Works 3x the Last: How Long? | AMC 10 Algebra" / "Late Starters?". (1) won: "one at a time" is the
  problem's own wording (search "workers start one at a time problem"), the trap number leads, and "work rate" / "arithmetic
  sequence" sit in description line 4; (4) was the runner-up but "one by one" is a weaker search phrase.
- **Thumb** (`Thumb` on `ThumbFrame`, chip "AMC 10 Practice"): hook **"4 × 3? Nope!"** at 96 px, "Nope!" in red #ef4343
  (shares no word with the title). Figure: the 5-bar staircase (below) big, green bars right-aligned at a vertical dashed
  "job done" line with a small checkered flag on top, a simple worker dot/icon at each bar's left end, and a red brace pair:
  top bar labelled "3×", bottom bar labelled "1×". No time axis, no numbers of hours, no answer, no choices.

## The figure (used in intro, sol1, thumb)
Horizontal Gantt bars, one row per worker, time going right. Scale 150 px per hour (T = 6 → 900 px).
Row k (k = 0..4, worker k+1): y = 220 + 110·k, height 80. Bar from x = 400 + 150·k to x = 1300 (all end at the dashed
"job done" line x = 1300). So bar lengths 900, 750, 600, 450, 300 (= 6, 5, 4, 3, 2 h; first = 3 × last, true to scale).
Bars primary green #0cc281, row labels "Worker 1"… on the left only where space allows (in sol1-flip the copy fills the
left, so move labels off or drop them). This is truthful for every n (the method doesn't use 5), but NEVER draw a time
axis, tick marks or hour numbers on it before sol1-solve L2 (tick counting would give 6 h). In sol1 call the rows "n workers":
put a small "n workers" brace on the left side, not "5".
Flipped copy (sol1-flip): secondary #7b61ff, row k from x = 100 to x = 400 + 150·k (its length = 300 + 150·k, i.e. the copy
is the staircase rotated 180°, fitting into the empty steps on the LEFT). Together: a 1200 × (5 rows) rectangle from x = 100
to x = 1300. Equation panel on the right, x 1340–1880 (keep rows short, ≥ 48 px; longest "n × 2T/3 = 4n").

## Global rules
- Never show 6 as the answer, mark choice A, or show any hour ticks/numbers on the staircase before sol1-solve L2.
- "4n" first appears sol1-hours L1. "4T/3" not before sol1-flip L2, "n × 2T/3" not before sol1-flip L3.
- Variant: show 3T/5 no earlier than variant-sol L1, T = 10 no earlier than variant-sol L2.
- Trap/wrong values in red #ef4343; correct 6 / check marks success #21c45d.

## Scenes
**intro** (figure from frame 0): the staircase (no axis). L0: big red "12 h?" chip appears with the word "tempting"; L1: row
`4\text{ h} \times 3 = 12\text{ h}` appears, then a red strike/question mark over it ("hides a mistake"). Do not say what the mistake is.
**question**: full question card by ~8 s (text: "A team of identical workers would finish a job in 4 hours if they all
started together. Instead they start one at a time, with equal time gaps between starts, and each keeps working until the job
is done. The last worker starts before the job is done, and the first worker works exactly 3 times as long as the last worker.
For how many hours does the first worker work?") + choice row A 6, B 8, C 9, D 10, E 12 (≥ 48 px). L0 name line.
Highlight the matching phrase as it is read (L1 "4 hours … all started together", L2 "one at a time, equal gaps", L3 "until the
job is done", L4 "3 times as long"), L6 highlight each choice as read.
**asked**: small staircase. L0: two grey "?" tags: "how many workers? ?" on the n-brace, "gap = ?" on the step between rows 0
and 1. L1: the dashed "job done" line pulses; all bar right ends glow. L2: label "T" over bar 0 (brace), "T/3" over bar 4.
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-hours** (chapter Solution 1: Count Worker-Hours):
L0: one bar 1 h long × 1 worker icon = "1 worker-hour" (a small square block).
L1: a block of n rows all starting together, each 4 h long (grey, x 400→1000 scale only, no numbers besides "4 h" label):
`n \times 4 = 4n` worker-hours.
L2: text "job = 4n worker-hours, always" (box it; it stays top-right for the rest of sol1).
L3: the grey block fades; the staircase bars grow from their start points to the "job done" line, one after another.
L4: brace each step "gap" between consecutive left ends (rows 0–1 and 1–2 at least); caption word "staircase".
L5: "T" brace on bar 0, "T/3" brace on bar 4.
**sol1-flip**: L0: a purple copy rises, rotates 180° and slides into the left steps (final coordinates above); end with the
full rectangle outline. L1: highlight row 0 and row 1: on row 1 tag the green bar "−gap" and the purple bar "+gap".
L2: every row gets a length brace "T + T/3"; then row `T + \tfrac{T}{3} = \dfrac{4T}{3}`. L3: shade the green half;
row `\text{staircase} = \tfrac12 \cdot n \cdot \dfrac{4T}{3} = n \cdot \dfrac{2T}{3}`.
**sol1-solve**: equation rows morph: L0 `n \cdot \dfrac{2T}{3} = 4n`; L1 the two n's get a strike (`\cancel` on both) →
`\dfrac{2T}{3} = 4`; L2 `T = 6` (green). Only now a time axis 0–6 h may appear under the staircase (green part from x 400
to 1300 → ticks 0..6 at 150 px/h; purple copy hidden by now). L3: answer badge "6 hours = A" + chime at line end.
L4: a dashed horizontal "average" marker: the middle bar (row 2, 4 h) highlighted, label "average = 2T/3 = 4 h".

**sol2-two** (chapter Solution 2: Try Two Workers): new clean figure, 2 bars right-aligned at a job-done line (lengths 900
and 300 px, no axis). L0: text "team size not given → answer can't depend on it". L1: "n = 2". L2: `2 \times 4 = 8` worker-hours.
L3: labels "T" and "T/3" on the two bars. L4: rows `T + \tfrac{T}{3} = 8` then `\dfrac{4T}{3} = 8`. L5: `T = 6` green, "same answer".
**sol2-check**: L0: five bars with a time axis 0–6 h (ticks every hour), starts at 0, 1, 2, 3, 4, all ending at 6.
L1: each bar labelled 6, 5, 4, 3, 2 h as said. L2: row `6+5+4+3+2 = 20 = 5 \times 4` ✓ then `6 = 3 \times 2` ✓.
L3: small card "missing number? pick an easy one".

**traps** (chapter Common traps): a table, columns "first | last = first ÷ 3 | average of the two", target "must be 4".
L0: header + target "average = 4 h" + green reference row 6 | 2 | 4 ✓ (answer already revealed).
L1: row E: 12 = 4 × 3 (red). L2: fill 12 | 4 | 8, red "2× the job".
L3: row B: a mini staircase whose last bar shrinks to zero (a triangle); `\tfrac{8}{2} = 4` label "if last = 0 h".
L4: fill 8 | 8/3 | 16/3 red "too big" (16/3 > 4). L5: 9 | 3 | 6 red. L6: 10 | 10/3 | 20/3 red.
Check: (8 + 8/3)/2 = 16/3, (9 + 3)/2 = 6, (10 + 10/3)/2 = 20/3, (12 + 4)/2 = 8, (6 + 2)/2 = 4.

**variant** (chapter Your turn: a variant): card: "All together: 6 hours. Start one at a time, equal gaps. First works 5× as
long as the last. First worker: ? hours". Small staircase icon (no numbers). **try2**: pause card, `<Countdown seconds={5}>`.
**variant-sol**: L0: "average = 6 h". L1: `\dfrac{T + T/5}{2} = \dfrac{3T}{5}`. L2: `\dfrac{3T}{5} = 6 \Rightarrow T = 10` (green).
L3: `10 + 2 = 12 = 2 \times 6` ✓.

**recap** (chapter Recap): L0: staircase icon "even starts → staircase". L1: "average = (longest + shortest) ÷ 2".
L2: "average = all-together time → team size cancels". L3: `<SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />`.
