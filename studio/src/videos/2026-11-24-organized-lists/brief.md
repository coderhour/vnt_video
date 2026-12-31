# Builder brief: 2026-11-24-organized-lists (AMC 8 Core Strategies #2: Organized lists and trees)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` / `challenge` scenes are added by `challenges.py` (don't write them by hand; they use `lib/Challenge.tsx`).
Reference video for structure, captions, SignOff, Thumb, PauseCard and the case-card helpers: `2026-11-22-casework`
(reuse its `kit.tsx` / `parts.tsx` pieces where they fit: card, chip, sum line, Choices).

Voice: default (Achird). `caption_digits` is on; 10 captions are overridden (box products as `1×2×18`, coin outcomes
as `HHH`, `3/8`). Run `tts.py 2026-11-24-organized-lists --check` until clean, then `name_check.py` (only
"Hi, I'm Vantee." says the name). Then `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-11-24-organized-lists`
to add the challenge scenes and refresh the chapter list in meta.json.

Pause lines are "Pause the video and try it." (no comment prompt), so the app cut needs no re-voicing.

## Visual language for this video

- **The list ladder** (signature visual for lists): rows stacked top to bottom, each row led by a coloured **key chip**
  on the left (its fixed-order key: "1 +", "edge 1", …). Items enter left to right as white rounded chips, one per
  spoken item, snapping into the row with a small overshoot (spring, ~10 frames) and a soft tick. A row ends with a
  grey **stop bar** (a short vertical line) when the row runs out. Row colours: #0cc281, #7b61ff, #f59e0b, #3b82f6.
- **Cross-out**: a repeat or a rule-breaker gets a red (#ef4343) strike line drawn left to right (8 frames), then the chip
  dims to 35 % opacity. Never remove it: the kid must see what was crossed out.
- **The tree** (signature visual for trees): nodes are circles (r = 34, Nunito 800, 34 px) joined by lines that DRAW
  from parent to child (stroke-dashoffset, 12 frames per edge). A level grows only on the line that says it. Good ends
  get a green (#21c45d) ring + check; bad ends a red X.
- Keep one count tally pill (top-right, green) that updates as items are counted.

## Scenes (what must be on screen, on which line)

- **intro** (≤ 8 s for lines 0–1): frame 0 = a "number machine" card centre-left: two rules stacked,
  `even → ÷ 2` and `odd → ×3 + 1`, and the question "How many starts give 1 after step 6?". Right side: a column
  of number chips 1, 2, 3, 4, 5… scrolling up endlessly. Line 1: the scroll speeds into a blur with a "∞ starts?" tag,
  then freezes. Line 2 "Hi, I'm Vantee." Line 3: title card "Organized Lists & Trees", subtitle "fixed order → nothing missed",
  with a tiny 3-row ladder and a tiny tree drawing in beside the title.
- **signals**: three signal cards, each a short question snippet with the trigger phrase highlighted (Mark sweep):
  1. "(A) 5 (B) 7 (C) 8 (D) 9 (E) 36" with "5 7 8" highlighted + tag "small count".
  2. "A coin is flipped **three times**…" + a mini 2-level tree icon, tag "a choice at each step".
  3. "…in a different order **count as the same**" + tag "order doesn't matter → smallest first".
- **steps**: four numbered step rows: ① Pick a fixed order ② List or branch, one choice at a time ③ Cross out repeats
  & rule-breakers ④ Count what's left. Steps 1–2 on line 0, 3–4 on line 1.
- **demo**: line 0: the four number chips 1 2 3 4 and the question. Line 1: ladder row "1 +" with `1+2`, `1+3`, `1+4`
  (one chip per spoken pair). Line 2: rows "2 +" (`2+3`, `2+4`) and "3 +" (`3+4`), tally "6 pairs". Line 3: each chip
  flips to its sum: 3, 4, 5 | 5, 6 | 7. Line 4: the second 5 (row "2 +") is crossed out; tally becomes "5 different sums".
- **safe**: the demo ladder stays; line 0: each row's key chip pulses in turn ("smaller number = row"); line 1: each
  row's stop bar flashes at 4, then a banner "nothing missed · nothing twice".
- **ex1**: question card (no choices). Line 2: the tree's root dot appears at left. Line 3: the tree grows left to right
  (root x=260; level 1 x=640, level 2 x=1000, level 3 x=1360; level-3 ends at y = 170, 270, …, 870 (8 rows, 100 apart),
  level 2 at the mid-points of their pairs, level 1 at the mid-points of those); a counter "2 → 4 → 8" under the levels.
  Line 4: a column of the 8 outcome strings appears right of the leaves (x = 1560), top to bottom
  HHH, HHT, HTH, HTT, THH, THT, TTH, TTT (H in #0cc281, T in #7b61ff). Line 5: HHH, HHT, THH get green rings, the HH run
  underlined in each. Line 6: HTH gets a red X with the tag "two heads, not in a row". Line 7: HTT, THT, TTH, TTT get
  grey X's. Line 8: `P = 3/8` big (Tex `\tfrac{3}{8}`), green answer pill.
- **ex2**: question card with choices (A) 5 (B) 7 (C) 8 (D) 9 (E) 36, a small 3D box sketch labelled a, b, c.
- **try2**: PauseCard, `<Countdown seconds={5}>`.
- **ex2-solve**: rule chip "smallest edge first: a ≤ b ≤ c". Line 1: ladder row "edge 1" with "b × c = 36". Line 2: five
  chips `1×1×36`, `1×2×18`, `1×3×12`, `1×4×9`, `1×6×6`, one per spoken product, then a "5" pill. Line 3: row "edge 2",
  "b × c = 18, b ≥ 2". Line 4: `2×2×9`, `2×3×6`, pill "2". Line 5: row "edge 3", "b × c = 12, b ≥ 3", chip `3×3×4`, pill "1".
  Line 6: row "edge 4" with `4×4×4 = 64 > 36` in red and a stop bar across the whole ladder. Line 7: the three pills fly
  into `5 + 2 + 1 = 8`, choice C green (strong beat + chime).
- **ex2-check**: wrong-choice tags in red: A 5 "stopped after edge 1", B 7 "forgot 3×3×4", D 9 "divisors of 36: one edge,
  not a box" (show the 9 divisors 1 2 3 4 6 9 12 18 36 as small chips), E 36 "every order counted" (`1×2×18` and `2×1×18` side by side, one crossed).
- **ex3**: the intro's machine card again + choices (A) 1 (B) 2 (C) 3 (D) 4 (E) 5.
- **try3**: PauseCard, `<Countdown seconds={5}>`.
- **ex3-rule**: line 0: an arrow "forward ∞" crossed, a reversed arrow "backward from 1". Line 1: back-rule card 1
  `n ← 2n` "always". Line 2: back-rule card 2 `n ← (n − 1) ÷ 3`. Line 3: badge on card 2 "only if odd and whole".
- **ex3-tree**: the backward tree grows RIGHT to LEFT: "1" at x=1680 (centre y=540); step-back columns at
  x = 1460, 1240, 1020, 800, 580, 360, labelled "1 step back"…"6 steps back" along the top. Doubling edges are green,
  "(n − 1) ÷ 3" edges purple (#7b61ff) with a small "×3+1" label.
  Line 0: 2, then 4. Line 1: from 4: 8 (green edge) and 1 (purple edge, with `3·1 + 1 = 4`). Line 2: a loop arrow
  1 → 4 → 2 → 1 drawn as a small curved cycle beside the purple 1, tag "keep it!". Line 3: 16 (from 8) and 2 (from 1).
  Line 4: 32 and 5 from 16 (`3·5 + 1 = 16`), 4 from 2. Line 5: 64 (from 32), 10 (from 5), 8 and 1 (from 4).
  Suggested y for the last column, top to bottom: 64 at 240, 10 at 440, 8 at 640, 1 at 840. Line 6: the four leaves
  pulse and drop into a tally "64, 10, 8, 1 → 4", choice D green (strong beat + chime, Confetti).
- **ex3-check**: line 0: a forward run strip for 1: `1 → 4 → 2 → 1 → 4 → 2 → 1`, with step numbers 1–6 above the arrows.
  Then red tags: C 3 "forgot 1 itself", B 2 "missed the loop at 4" (dim the branch under the purple 1), A 1 "doubling
  only: 64", E 5 "too many: 4 leaves".
- **traps** (chapter "Common traps"): three trap cards in red. Trap 1: `1×2×18` and `2×18×1` both on a ladder, the
  second crossed, "same box twice". Trap 2: the demo sums 3 4 5 5 6 7, the duplicate 5 circled red, "6 pairs ≠ 6 sums".
  Trap 3: the ex3 tree with the purple branch flashing, "follow every branch". Line 3: a "List it?" chip and the
  question "three-digit numbers, all digits odd?". Line 4: the chip turns into `5 × 5 × 5 = 125` with label
  "Multiplication principle" (the Core Formula video's name; just the label).
- **tips**: tip 1: `a ≤ b ≤ c ⇒ a³ ≤ 36`, `3³ = 27 ✓`, `4³ = 64 ✗`. Tip 2: the 8-leaf coin tree small, with
  `P = good ends ÷ all ends`.
- **summary**: the summary card (screenshot frame): title "Organized Lists & Trees", SIGNALS (small count · a choice at
  each step · order doesn't matter), STEPS (4 numbered), rule "a fixed order gives every option one spot", memory hook
  "Make the list, then trust the list." Then `SignOff` with text "Keep it tidy!" on the last line.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "Back to 1 in 6 Steps?", the backward tree (from 1, first 4 columns, green + purple edges)
big. No answer (never "4", never the leaves 64, 10, 8, 1).

## Short (`short/`, follow math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! Pick two numbers from one to four and add.
How many different sums?" with the chips 1 2 3 4 from frame 0 → `steps` (15–18 s): the demo ladder built row by row
(the strongest motion), chips flip to sums, the repeat 5 crossed out, tally "5", the four steps as a small tag →
`use` (~8 s): the box ladder for volume 36 in fast-forward (5 + 2 + 1 = 8, chip on the spoken answer) →
`reveal` (written by `challenges.py`: "Save this for your next contest!", the number-machine question, "The answer is in
the full video!"). Last frame = frame 0's chips. meta `short` is already written. After writing
`short/narration.json`, re-run `challenges.py --tts 2026-11-24-organized-lists` so it fills the reveal.

## Render

`render.sh 2026-11-24-organized-lists <poster s>` then `render.sh 2026-11-24-organized-lists - short`, blocking on the markers.
Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"` on `Explainer` (not "AMC 8 Core Strategy"),
formula-video labels "Core Formula: <name>", short chip "Core Strategy", short hook "Math strategy! …". AMC 8 stays only
in the packaging: title, description, tags, playlist and the thumbnail chip "AMC 8 Strategy" (`Thumb`, not shown in the video).

## As built (app-first, no short / no mp4)
Scenes: intro, signals, steps, demo, safe, ex1, ex2, try2, ex2-solve, ex2-check, ex3, try3, ex3-rule, ex3-tree, ex3-check, traps, tips, (last-answer, challenge), summary.
Differences from the plan above: tree nodes r=40 with 48 px letters (text >= 48); coin tree columns x=200/520/840/1160 with leaf rows 84 px apart; ex2-solve shows one rule banner above the ladder; ex3-tree ends with choice D green + tally; Thumb shows the backward tree with "?" nodes after 2 (the numbers 4, 8, 1 would hint at the answer).
After the review (see review.md): every reveal is keyed to words.json (`wf` in parts.tsx, throws when a phrase isn't spoken); `safe` shows the six pairs, not the sums; the box sketch has a, b, c on its edges; ex3-rule shows "before n: 2n / (n - 1)/3" with a check from 4 and from 2; trap 3's tree runs in the same direction and colours as ex3-tree; the tally reads "4 starting numbers"; captions of 28 lines are overridden (two lines at most, digits), voice unchanged.
