# Builder brief: 2026-11-24-push-to-extreme (AMC 8 Core Strategies #3: Push to the extreme)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` (casework's 30-cent challenge) and `challenge` scenes are written by `challenges.py` (don't write them
by hand; they use `lib/Challenge.tsx`). Reuse the pilot `2026-11-22-casework` Composition.tsx for structure, captions,
SignOff, Thumb and PauseCard usage, and its helpers (`kit.tsx`, `parts.tsx`).

Voice: default (Achird). `caption_digits` is on; no caption overrides needed (no clock times). Run
`tts.py 2026-11-24-push-to-extreme --check` until clean, then `name_check.py` (only "Hi, I'm Vantee." says the name).
Then `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-11-24-push-to-extreme` (after the main session
has merged `challenge.json` / `challenge_verify.py` and the chain order is set) to write the challenge scenes, pinned
comment and chapter list.

TTS watch-outs: "inclusion-exclusion" (if misheard, say "the inclusion-exclusion formula"); "contest-style" should read fine.

## Visual language for this video

Stage 1920×1080, everything above y ≈ 860 (captions own the bottom). Font Nunito, ink #333333, background light.
Colours fixed for the whole video: **target** = #7b61ff (purple: the thing we want to make big or small), **pushed**
= #0cc281 (green: the things we shove to a limit), **limit / wall** = #333333 at 60% (a thick dashed bar), error #ef4343,
success #21c45d, amber #f59e0b for "what's left".

- **The push bar** (signature motion, used in `steps`, `demo`, `ex1`, `ex2-solve`, `ex3-*`, `trap1`, `trap2`): each
  quantity is a vertical bar on a track (bar width 110, gap 40, baseline y = 760, 1 unit = a fixed px scale per scene).
  A limit is a dashed horizontal wall across the track. PUSH = the green bars slide to the wall with a spring (overshoot
  ~6 px, settle in 12 frames, a soft "thunk" SFX at 0.2) while the purple target bar shrinks or grows by the same amount
  at the same time (it's a fixed total: draw a bracket over all bars with the total, e.g. `= 360`, that never changes).
  The value sits on top of each bar in ≥ 48 px.
- **The check stamp**: after every extreme case, the case is written out as a row of number chips (64 px), then a
  round stamp lands on it: green ✓ "it works" or red ✗ "can't happen" (scale 1.4 → 1, 10 frames). This is the strategy's
  second half; it must appear on EVERY "check" line.
- **The rule badge**: when a rule kills a case ("must be different", "90 is even", "12 must win"), the rule shows as a
  red pill pinned to the offending chips.

## Scenes (what must be on screen, on which line)

- **intro** (lines 0–1 ≤ 8 s): frame 0 = seven empty slots (chips 120×120, x from 300 to 1620, y = 360) with labels
  under them "mean 10", "median 9" (under slot 4, which shows 9), "12 most often"; the first slot has a purple "?" that
  pulses up and down (bigger? smaller?). Line 1: a fast flicker of random lists through the slots (~10 lists, 3 frames
  each; never show 8 in slot 1), then freeze on blanks. Line 2 "Hi, I'm Vantee." Line 3: title card "Push to the
  Extreme", subtitle "push → what's left → check", with a green bar sliding into a dashed wall behind the title.
- **signals**: three signal cards stacked (each 1400×170, x = 260, y = 120 / 330 / 540), a short question snippet with
  the trigger highlighted (Mark sweep): 1. "What is the **least possible** score?" (line 0); 2. "…each score is **at
  most** 100…" (line 1), the highlighted words get a small dashed wall icon; 3. "…the **mean is 90**…" (line 2) with a
  tiny 3-bar seesaw: one bar up, one down, total fixed.
- **steps**: numbered 4-step card builds one step per half-line: ① Name your target ② Push everything else to its limit
  ③ Work out what's left ④ Check it can happen. Keep it small top-right (scale 0.55) through `demo` and `safe`, the
  current step highlighted.
- **demo**: question card top. Four push bars (tests 1–4), track 0–100 (1 point = 4 px, so 100 = 400 px tall from
  y = 760 up), dashed wall at 100 labelled "max 100". Line 2: bracket over all four with `4 × 90 = 360`. Line 3: bars 1–3
  (green) PUSH to the wall, bar 4 (purple) shrinks in step. Line 4: `360 − 300 = 60` and bar 4 reads 60 (amber
  "what's left" label). Line 5: check-stamp row `100, 100, 100, 60` → `mean = 360 ÷ 4 = 90` ✓ green.
- **safe**: bar 1 dips to 95 (red ghost arrow down) and bar 4 rises to 65 (arrow up) in sync, then both return. Label
  "any drop elsewhere → the last score goes UP". Line 1: a floor line at 60 under bar 4: "60 is the floor, and the
  check reached it" ✓.
- **ex1**: question card, NO choices (Example 1). Visual = a 100-cell strip (10×10 grid of student squares, 40 px cells,
  centred at x = 960, y = 420). Line 2: two coloured bands: pizza 70 cells (orange) from the left, tacos 80 cells (blue)
  from the right, pushed APART (the push animation: the two bands slide to opposite ends of the strip). Line 3: the 30
  non-pizza cells (right end) all get the taco colour. Line 4: tacos still need 50 more cells, which must sit inside the
  pizza band: those 50 turn striped (both), `80 − 30 = 50`. Line 5: big `at least 50%`. Line 6: check-stamp row
  `50 both + 20 pizza only + 30 tacos only = 100` ✓. Line 7: push the other way: the taco band slides over the whole
  pizza band, overlap = 70, label "70% = the LARGEST overlap" (grey, not red).
- **ex2**: question card + choice row (7, 8, 9, 10, 45).
- **try2**: PauseCard (5 s), question visible.
- **ex2-solve**: line 0: "fit the most → make each one small". Line 1: odd chips 1, 3, 5, 7, … slide in from the left,
  smallest first. Line 2: running totals under them 1, 4, 9, 16 (each total shown as a growing square of dots, 1×1,
  2×2, 3×3, 4×4 — the "square numbers" picture). Line 3: jump to 9 chips (1…17) total 81 ✓ ≤ 90, and 10 chips (1…19)
  total 100 ✗ red, a wall at 90. Line 4: "at most 9" then "can 9 happen?" with a "?" stamp. Line 5: rule badge "9 odd
  numbers → odd total", `90` is even → red ✗ stamp on 9. Line 6: chips 1, 3, 5, 7, 9, 11, 13 `= 49`, then a 41 chip
  joins, `49 + 41 = 90` ✓ (count badge "8 numbers"). Line 7: choice B (8) green, strong beat + chime at line end.
- **ex2-check**: C 9 red "no check", D 10 red "≥ 100", A 7 red "odd total", E 45 red `90 ÷ 2`.
- **ex3**: the intro slots again + full question + choice row (5, 6, 7, 8, 9).
- **try3**: PauseCard.
- **ex3-nine**: line 0: the purple "?" in slot 1 pushes UP. Line 1: slot 4 = 9 ("median", wall over slots 1–4 at 9),
  slot 1 rises to 9. Line 2: slots 1–4 all 9 (four 9 chips) "four 9s". Line 3: slots 5–7 = 12, 12, 12 labelled "3
  spots", tally "12 × 3 < 9 × 4" → red ✗ stamp "can't happen".
- **ex3-eight**: line 0: slot 1 = 8, bracket `7 × 10 = 70`. Line 1: slots 5–7 = 12 (`36`), slot 4 = 9. Line 2:
  `70 − 36 − 9 = 25` over slots 1–3. Line 3: `25 − 8 = 17 = 8 + 9`, slots 2–3 fill 8, 9.
- **ex3-check**: line 0: chip row `8, 8, 9, 9, 12, 12, 12`, `70 ÷ 7 = 10`, median 9 highlighted. Line 1: tally
  "8 ×2, 9 ×2, 12 ×3" ✓ stamp, choice D green (strong beat + chime at line end). Line 2: E 9 red "breaks the 12 rule".
  Line 3: A, B, C faded with "< 8".
- **trap1**: line 1: 5 slots, median slot 10, bracket `5 × 12 = 60`. Line 3: chips 1, 1, 10, 10 push down, then a red
  rule badge "must be different" on the repeated 1 and 10. Line 4: `60 − 22 = 38` red, crossed. Line 5: `1, 2, 10, 11`
  (`= 24`), `60 − 24 = 36` ✓.
- **trap2**: line 0: 6 slots, first = 4, bracket `6 × 10 = 60`. Line 1: the largest slot is purple; the four middle bars
  push UP to just under it (arrows up, green). Line 2: largest = 13, middle = 9, 10, 11, 12. Line 3:
  `4 + 9 + 10 + 11 + 12 + 13 = 59` red "< 60" ✗. Line 4: `4, 9, 10, 11, 12, 14 = 60` ✓, "14".
- **trap3**: line 0: a "Push?" chip next to the pizza strip from ex1 (small). Line 1: `70 + 80 − 100 = 50` with the
  label "Inclusion–exclusion (Core Formula)". Line 2: "How many values?" chip → arrow → "Casework (Core Strategy
  #1)".
- **summary**: the summary card (screenshot frame): title "Push to the Extreme", SIGNALS (least/greatest possible · at
  most/at least · a fixed total), STEPS (4 numbered), rule "The push finds the limit. The check proves it's real."
  with a small push bar + ✓ stamp icon. `SignOff` with text "Push it to the edge!" on the last line.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "How Big Can It Be?", the seven slots with a big purple "?" in slot 1 and a green bar
slamming into a dashed wall. No answer (never 8).

## Short (`short/`, follow math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! Four tests average ninety. How low can one
score go?" with the four bars from frame 0 → `steps` (15–18 s): the demo run through the four steps (bars push to the
100 wall, 360 − 300 = 60, check stamp; the strongest motion) → `use` (~8 s): Example 1 strip (push apart → 50%, chip
on the spoken answer) → `reveal` (written by `challenges.py`: "Save this for your next contest!", Example 3 as a question,
"The answer is in the full video!"). Last frame = frame 0's bars. meta `short` is filled in (title, description, tags).
After writing `short/narration.json`, re-run `challenges.py --tts 2026-11-24-push-to-extreme` so it fills the reveal.

## Render

`render.sh 2026-11-24-push-to-extreme <poster s>` then `render.sh 2026-11-24-push-to-extreme - short`, blocking on the
markers. Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"` on `Explainer` (not "AMC 8 Core Strategy"),
formula-video labels "Core Formula: <name>", short chip "Core Strategy", short hook "Math strategy! …". AMC 8 stays only
in the packaging: title, description, tags, playlist and the thumbnail chip "AMC 8 Strategy" (`Thumb`, not shown in the video).

## As built
Demo/safe bars show values inside the bars, "max 100" label left of the wall; ex1 shows a sample overlap (66) first, hides the stripes at the push, and stripes the 50 only when "fifty" is said; trap1/2 use left-aligned slots with a "fixed total" panel on the right; the 12-tally in ex3-nine is "needs 5 copies / only 3 spots" (no `12×3<9×4`). Reason: 12×3 = 9×4 = 36, so the planned inequality is false read as arithmetic. trap1 marks 38 with a ✗ beside it (60 − 22 = 38 is true arithmetic, so no strike). ex3-check says "two 8s, two 9s, three 12s".
