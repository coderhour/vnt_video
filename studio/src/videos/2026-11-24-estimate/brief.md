# Builder brief: 2026-11-24-estimate (AMC 8 Core Strategies #5: Estimate and eliminate)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` and `challenge` scenes are written by `challenges.py` (don't edit them by hand; they use
`lib/Challenge.tsx`). Reuse the pilot `2026-11-22-casework` for structure, captions, SignOff, Thumb, PauseCard and the
signal cards / step card (`kit.tsx`, `parts.tsx`): copy and adapt them rather than starting over.

Voice: default (Achird). `caption_digits` is on, and the lines with powers and fractions have caption overrides
(`10¹²`, `2⁴⁰`, `1/2 × 3/4 × … × 99/100`). Run `tts.py 2026-11-24-estimate --check` until clean, then `name_check.py`
(only "Hi, I'm Vantee." says the name). Then `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-11-24-estimate`
to refresh the chapter list in meta.json. Watch TTS on "two to the fortieth", "zero point zero one nine eight",
"zero point zero zero zero one" (must keep every "zero"), and "P squared" (the letter P, not "pee"; reword to "P times P" if it slips).

Every number said is on screen, and nothing on screen is a number that isn't said (no "real value" side notes).
All fractions on screen as stacked KaTeX fractions (`\dfrac`), all powers as real superscripts. Numbers ≥ 48 px,
the answer/key results ≥ 72 px.

## Visual language for this video

Colours: "over" (rounded up) #f59e0b with a small ▲; "under" (rounded down) #3b82f6 with a ▼; friendly numbers #0cc281;
P #7b61ff, Q #f59e0b, R #3b82f6 (fixed for all of Example 3); error #ef4343, success #21c45d.

- **Round snap** (the strategy's signature motion): an ugly number chip (e.g. `59.8`) shakes once, then morphs into
  its friendly number (`60`) with a `≈` sliding in between and a ▲/▼ badge on the corner saying which way it moved.
  Use it in `signals` (line 2), `demo`, `ex1`, `ex2-solve`, `traps`, `tips`.
- **Cross-out row**: the five choices sit in a row (A–E) along the bottom. Eliminated choices get a red strike that
  draws left to right, then fade to 35 %. The winner turns green with the strong beat + chime. Use it in every example.
- **Number line with a trap** (Example 3 only): a horizontal log-scale number line from 0.0001 to 1 with the five
  choices as ticks; a green bracket closes in from both sides until it holds only 0.08.

## Scenes (what must be on screen, on which line)

- **intro** (≤ 8 s for lines 0–1): frame 0 = the long product `1/2 × 3/4 × 5/6 × … × 99/100` as a train of fraction
  tiles running off the right edge of the screen, with a "?" chip. Line 1: the tiles scroll fast (a "50 fractions"
  counter ticks up), then freeze. Line 2 "Hi, I'm Vantee." Line 3: title card "Estimate and Eliminate", subtitle
  "round → check → cross out".
- **signals**: three signal cards (pilot style), each a short question snippet with the trigger highlighted (Mark sweep):
  1. "Which is **closest to** …?" (line 0); 2. "… × **59.8** …" with 59.8 doing a round snap to 60 (line 1);
  3. a choice row **6 · 60 · 600** with "×10" hops drawn between them (line 2).
- **steps**: numbered 4-step card, one step per half-line: ① Look at the gaps between choices ② Round to friendly
  numbers ③ Work out the easy version ④ Over or under? Cross out. Keep it small, top-right, through `demo` and `safe`.
- **demo**: `\dfrac{3.1 \times 59.8}{0.298}` big, choice row 6 · 60 · 200 · 600 · 6000. Line 1: three round snaps:
  3.1 → 3 (▼), 59.8 → 60 (▲), 0.298 → 0.3 (▲, on the bottom); the expression becomes `\dfrac{3 \times 60}{0.3}`.
  Line 2: `= \dfrac{180}{0.3} = 600`, choice D green. Line 3: B (60) red with `180 ÷ 3`, E (6000) red with `180 ÷ 0.03`,
  A and C red "too small".
- **safe**: a "< 4 %" badge on each of the three rounded numbers; then the choice row with arrows "×3" from 200 to 600
  and "×10" from 600 to 6000 (the "×10" arrow is drawn but not stressed: the line names only the nearest one, ×3).
- **ex1**: question card (1,187 students, 0.24 L each a day, 3.8 L jugs, 5 school days) and choice row
  75 · 285 · 375 · 1424 · 5700. Line 2: round snaps 1,187 → 1,200 (▲), 0.24 → ¼ (▲). Line 3: a chain of chips
  `1200 × ¼ = 300 L/day` → `× 5 = 1500 L`; line 3 end: jug 3.8 → 4 (▲) and `1500 ÷ 4 = 375`. Line 4: two ▲ badges, one
  on top labelled "top up a little", one on the jug labelled "jug up a little", with a balance icon settling level;
  choice C green. Lines 5–6: A red "1 day of jugs", B red "1 day of liters", D red "5 days of liters", E red "more jugs
  than liters".
- **ex2**: `\dfrac{10^{12}}{2^{40}}` big, choice row 0.5 · 0.8 · 0.9 · 1 · 1.1 (note how close they are: draw the five
  ticks on a short number line from 0.4 to 1.2 under the row).
- **try2**: PauseCard (5 s), question visible.
- **ex2-solve**: line 0: the number line from `ex2` zooms in, "close together → track over/under" label. Line 1:
  `2^{10} = 1024 ≈ 1000` (round snap, ▼ badge: we rounded DOWN). Line 2: `2^{40} = (2^{10})^4 ≈ 1000^4 = 10^{12}`, the
  fraction becomes `≈ 1`. Line 3: the ▼ badge flips the arrow on the answer: "bottom too small → real bottom bigger →
  answer < 1" (three small chips appearing in turn). Line 4: D and E struck red; `1.024^2 ≈ 1.05`. Line 5:
  `1.05^2 ≈ 1.1`, `2^{40} ≈ 1.1 \times 10^{12}`, `\dfrac{1}{1.1} ≈ 0.91`, choice C green.
- **ex2-check**: D red "2¹⁰ = 1000 exactly?", E red "flipped", A and B red "bottom would be 2× / 1.25× — it's 1.1×".
- **ex3**: the fraction train from the intro, now as `P = \dfrac{1}{2} \times \dfrac{3}{4} \times \cdots \times \dfrac{99}{100}`
  in P purple; choice row 0.0001 · 0.01 · 0.08 · 0.5 · 1 and the log number line under it.
- **try3**: PauseCard.
- **ex3-cut**: line 0: `\dfrac{1}{2} \times \dfrac{3}{4} = \dfrac{3}{8}`, the rest of the train labelled "each < 1 → smaller".
  Line 1: D and E struck; the label "P" fixes on the train.
- **ex3-upper**: two rows of tiles. Row P (purple): 1/2, 3/4, 5/6, …, 99/100. Line 0: row Q (amber) appears under it,
  each tile one notch bigger: 2/3, 4/5, 6/7, …, 100/101, with `<` signs between matching tiles. Line 1: label "Q".
  Line 2: the two rows zip together into one row: 1/2 · 2/3 · 3/4 · 4/5 · … · 99/100 · 100/101. Line 3: domino cancel:
  each numerator and the denominator before it strike out pairwise left to right (fast after the first three), leaving
  `\dfrac{1}{101}`. Line 4: `P \times P < P \times Q = \dfrac{1}{101} < \dfrac{1}{100}` → `P < \dfrac{1}{10}`; on the number
  line the right side of the green bracket slides in to 0.1.
- **ex3-lower**: row R (blue): 1/2, 2/3, 4/5, …, 98/99 under row P, with `>` signs (P's tile is the bigger one;
  the first pair 1/2 = 1/2 shows `=`). Line 1: zip + domino cancel again: `\dfrac{1}{2} \times \dfrac{1}{100} = \dfrac{1}{200}`,
  "R < P". Line 2: `P^2 > \dfrac{1}{200} = 0.005`. Line 3: `0.07^2 = 0.0049 < 0.005` → `P > 0.07`; the bracket's left side
  slides in to 0.07.
- **ex3-check**: the bracket [0.07, 0.1] holds only the 0.08 tick: choice C green (strongest beat of the video +
  chime). Line 1: B red "bound for P², not P", A red "far too small".
- **traps**: three red trap cards, one at a time.
  Trap 1 (lines 0–1): `\dfrac{1}{0.0198} ≈ \dfrac{1}{0.02} = 50` in green; then `0.002` with its extra zero circled red and
  `\dfrac{1}{0.002} = 500` crossed. Trap 2 (lines 2–3): `1.01^{10}` with a red `≈ 1 ✗`, then ten "+1 %" chips stacking
  into `≈ 1.1`. Trap 3 (lines 4–5): chips 24 · 25 · 26 squeezed together with a "?" and a
  "too close to estimate" label, then a formula card "average speed = total distance ÷ total time" with the label
  "Distance, Rate and Time" (the Core Formula video; just the label).
- **tips**: tip 1: two choice rows side by side, "far apart → round hard" (6 · 60 · 600) and "close → keep digits"
  (0.8 · 0.9 · 1). Tip 2: `49 × 61` → 49 ▲ 50, 61 ▼ 60 → `50 × 60` (show only the numbers that are said: 49, 61, 50, 60).
- **last-answer / challenge**: generated (Challenge card).
- **summary**: the summary card (screenshot frame): title "Estimate and Eliminate", SIGNALS (closest to · ugly numbers ·
  choices far apart), STEPS (4 numbered, as in `steps`), rule "close choices → keep more digits", memory hook "You don't
  need the exact answer, just the closest one." Then `SignOff` with text "Round smart!" on the last line.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "Closest to What?", the fraction train `1/2 × 3/4 × … × 99/100` big with a "≈ ?" chip.
No answer (never 0.08).

## Short (`short/`, math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! Which is closest to three point one times
fifty-nine point eight, over zero point two nine eight?" with the demo expression from frame 0 → `steps` (15–18 s): the
demo run through the four steps (round snaps with ▲/▼ badges, `180 ÷ 0.3 = 600`, the cross-out row striking 6, 60,
200, 6000; strongest motion) → `use` (~8 s): Example 1's `1200 × ¼ × 5 ÷ 4 = 375`, answer chip on the spoken answer
→ `reveal` (written by `challenges.py`: "Save this for your next contest!", the fifty-fractions question, "The answer is in
the full video!"). Last frame = frame 0's expression. meta `short` is filled in (title, description, tags). After
writing `short/narration.json`, re-run `challenges.py --tts 2026-11-24-estimate` so it fills the reveal.

## Render

`render.sh 2026-11-24-estimate <poster s>` then `render.sh 2026-11-24-estimate - short`, blocking on the markers.
Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"` on `Explainer` (not "AMC 8 Core Strategy"),
formula-video labels "Core Formula: <name>", short chip "Core Strategy", short hook "Math strategy! …". AMC 8 stays only
in the packaging: title, description, tags, playlist and the thumbnail chip "AMC 8 Strategy" (`Thumb`, not shown in the video).

## As built (app-first, no short / mp4)
Scenes: intro, signals, steps, demo, safe, ex1, ex2, try2, ex2-solve, ex2-check, ex3, try3, ex3-cut, ex3-upper, ex3-lower, ex3-check, traps, tips,
last-answer/challenge (lib), summary. Steps strip (4 circles, top-right) through `demo`; the signals snap 59.8→60 and the "×10" hops follow the scene list
(60 / ×10 are not spoken there). Number lines: linear 0.4–1.2 (ex2), log 0.0001–1 (ex3) with the green bracket left edge → 3/8 → 0.1, then up to 0.07.
