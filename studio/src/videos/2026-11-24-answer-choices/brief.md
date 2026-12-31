# Builder brief: 2026-11-24-answer-choices (AMC 8 Core Strategies #4: Use the answer choices)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` and `challenge` scenes are written by `challenges.py` (never by hand). Reuse the pilot
`2026-11-22-casework` for structure, captions, SignOff, Thumb, PauseCard and the challenge cards.

Voice: default (Achird). `caption_digits` is on; 3 captions are overridden (−5, 6½, 1.2 × 0.8 = 0.96).
Run `tts.py 2026-11-24-answer-choices --check` until clean, then `name_check.py` (only "Hi, I'm Vantee." says the
name). Listen for "C" / "B" / "D" being read as letters, "k" in the challenge,.

## Visual language for this video

- The **choice row**: five rounded bubbles in a row, each with its letter chip (A–E) above and the value big
  (≥ 64 px) inside. It's the strategy's "formula card": it sits at the bottom third in every example and the demo.
  - **Cross out** (signature motion 1): a red slash draws across the bubble (≈ 10 frames), the bubble drops 8 px,
    fades to 35 % and a small red tag under it names the broken rule ("ends in 0", "odd", "45 apart").
  - **Test** (signature motion 2): the bubble lifts out of the row onto a "test bench" panel above it; the facts of
    the question are listed there as rows, each gets ✓ (green) or ✗ (red) in turn. A failing test shows a direction
    arrow ("too many → older", "too big → younger") and a pointer slides along the row to the next choice.
  - **Correct**: the bubble turns green with the strong beat + chime; the others stay as they are.
- **Work backward chain** (Example 2): a horizontal chain of number tiles with step labels between them
  (`÷2, −1` going right). Going backward, the arrows flip direction with a rewind whoosh, and each step label flips
  to its opposite (`+1, ×2`) before the new tile appears on the left.
- Colours: choice bubbles neutral; cross out #ef4343; test bench accent #7b61ff; working backward #f59e0b; success
  #21c45d. Ana = #3b82f6, dad = #0cc281 (fixed for the video, including trap one). Grandpa = #7b61ff, grandson = #f59e0b.

## Scenes (what must be on screen, on which line)

- **intro** (lines 0–1 ≈ 14 s): frame 0 = two age cards side by side, Grandpa `?? ` and grandson `??`, with a curved
  "swap" arrow between their digit slots and a "+54 years" brace. Line 1: "next year ×4" tag; then a messy algebra
  line (`10a + b − (10b + a) = 54`, `10a + b + 1 = 4(10b + a + 1)`) appears and gets crossed out, and the choice row
  (60, 71, 72, 82, 93) slides up. Line 2 "Hi, I'm Vantee." Line 3: title card "Use the Answer Choices", subtitle
  "cross out → test → move", with a tiny "1 of 5" badge.
- **signals**: three signal cards, each a short question snippet with the trigger phrase highlighted (Mark sweep):
  1. "**Which of these** numbers is in the list?" (line 0) + mini icons "test / cross out";
  2. "How old is **Ana** now?" with a mini choice row under it (line 1) + "plug in";
  3. "…**she has 1 egg left.** How many did she start with?" (line 2) + a reversed arrow "work backward".
- **steps**: a numbered 4-step card builds one step per line pair: ① Read the 5 choices ② Cross out what breaks a rule
  (line 0) ③ Test the middle choice ④ Too big / too small → move, test again (line 1). Keep it small, top-right,
  through `demo`.
- **demo**: question card "Ana + dad = 50. Ten years ago, dad = 5 × Ana. How old is Ana now?" and the choice row
  (5, 12, 14, 15, 20). Line 2: 5 crossed, tag "10 years ago: −5". Line 3: 14 lifts onto the bench: "Ana 14, dad
  50 − 14 = 36". Line 4: "10 years ago: 4 and 26", `26 ÷ 4 = 6½`, ✗ "need 5". Line 5: arrow "dad's share too big →
  Ana older", pointer slides right to 15. Line 6: "5 and 25", `25 = 5 × 5` ✓, 15 turns green. Line 7: 12 tag
  "28 ÷ 2 = 14 times", 20 tag "20 ÷ 10 = 2 times", both crossed; "Ana is 15" chip.
- **safe**: the choice row with a bracket "the answer is one of these 5". Line 1: a checklist "fits fact 1 ✓, fits
  fact 2 ✓ … → the answer" and the words "every fact".
- **ex1**: question "3, 8, 13, 18, … (each +5). Which is in the list?" + choice row (50, 62, 73, 85, 97). Line 2:
  highlight "which of these"; a long list starting to unroll gets stopped ("don't write it out"). Line 3: the last
  digits of the list blink 3, 8, 3, 8 (each +5 arrow), rule chip "ends in 3 or 8". Line 4: 50 crossed "ends in 0",
  then 62, 85, 97 crossed in quick succession (one SFX each, ~8 frames apart on "Out, out, out!"). Line 5: 73 green,
  choice C (chime). Line 6: `3 + 5 × 14 = 73` ✓.
- **ex2**: question card + choice row (8, 11, 15, 22, 46); the forward chain drawn as `? → buyer 1 → buyer 2 →
  buyer 3 → 1`, each arrow labelled "½ + 1 egg".
- **try2**: PauseCard (5 s), question visible.
- **ex2-solve**: line 0: highlight "1 egg left" at the end of the chain. Line 1: the arrows flip (rewind whoosh),
  labels flip to "+1, then ×2". Line 2: `1 → +1 → 2 → ×2 → 4` (tile "before buyer 3"). Line 3: `4 → 5 → 10`, then
  `10 → 11 → 22`. Line 4: 22 green, choice D (chime). Lines 5–6: forward check, three rows: `22 − (11 + 1) = 10`,
  `10 − (5 + 1) = 4`, `4 − (2 + 1) = 1` ✓. Line 7: 11 and 15 crossed with tag "odd: half isn't a whole egg".
- **ex2-check**: 8 red `1 × 2 × 2 × 2` "forgot the +1"; 15 red `1 → 3 → 7 → 15` "×2 then +1: wrong order";
  11 red `10 + 1` "forgot ×2"; 46 red `(22 + 1) × 2` "4 buyers".
- **ex3**: the intro's age cards again + question card + choice row (60, 71, 72, 82, 93).
- **try3**: PauseCard.
- **ex3-cross**: line 0: highlight "how old is Grandpa"; the bench appears with two fact rows "54 years older" and
  "next year: 4 times". Line 1: 72 crossed, `72 − 27 = 45` tag "45 apart". Line 2: the other four show their pairs
  60 / 6, 71 / 17, 82 / 28, 93 / 39, each `= 54` ✓ on fact 1.
- **ex3-test**: line 0: 82 lifts to the bench. Line 1: `83` and `29`, `4 × 29 = 116` ✗ "way too big". Line 2:
  arrow "too big → grandson younger", pointer slides left to 71. Line 3: `72` and `18`, `4 × 18 = 72` ✓, choice B
  green (strong beat + chime).
- **ex3-check**: 60 red `4 × 7 = 28 ≠ 61`; 93 red `4 × 40 = 160 ≠ 94`; 72 red "Grandpa next year".
- **traps**: four trap cards in red, one per pair of lines. Trap 1: Ana's five choices each with its dad
  (5 + 45, 12 + 38, 14 + 36, 15 + 35, 20 + 30), all "= 50" ✓, then a stamp "proves nothing". Trap 2: "Which is
  **NOT** possible?" with NOT highlighted, a failing bubble turning green. Trap 3: the egg chain with the wrong
  order `×2, +1` crossed and the right one `+1, ×2`. Trap 4: `+20%` then `−20%`, the shortcut `1.2 × 0.8 = 0.96`
  with the chip "Formula: Percent and percent change"; last line: "How many…?" chip with a "test = count it all" tag.
- **tips**: tip 1: choice row with C lifted and two arrows "too small → D, E" / "too big → A, B". Tip 2: an answer
  chip dropping back into the question with a ✓. Tip 3: a crossed-out pair + a guess.
  Line 3: rule card "wrong answer = no penalty? → never leave a blank" (check the contest's rules; no contest named).
- **summary**: the summary card (screenshot frame): title "Use the Answer Choices", SIGNALS (3 short bullets: "which
  of these", "one hidden number + 5 choices", "a known end"), MOVES (cross out / test from the middle / work backward),
  rule "fits EVERY fact", memory hook "Make the choices do the work." Then `SignOff` with text "Let the choices help!"
  on the last line.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "How Old Is Grandpa?", the two age cards with the swap arrow, and the choice row with
ONLY 72 crossed out (never mark 71).

## Short (`short/`, follow math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! Don't solve it. Test the choices!" with the
Ana question + choice row from frame 0 → `steps` (15–18 s): the demo run through the steps (5 crossed, 14 tested ✗ with
the "move up" pointer, 15 ✓) → `use` (~8 s): Example 1's rapid cross-outs (ends in 3 or 8; 73 chip on the spoken
answer) → `reveal` (written by `challenges.py`: the Grandpa question, "The answer is in the full video!"). Last frame =
frame 0's question + choice row. After writing `short/narration.json`, re-run `challenges.py --tts 2026-11-24-answer-choices`.

## Render

`render.sh 2026-11-24-answer-choices <poster s>` then `render.sh 2026-11-24-answer-choices - short`, blocking on the
markers. Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"` on `Explainer` (not "AMC 8 Core Strategy"),
formula-video labels "Core Formula: <name>", short chip "Core Strategy", short hook "Math strategy! …". AMC 8 stays only
in the packaging: title, description, tags, playlist and the thumbnail chip "AMC 8 Strategy" (`Thumb`, not shown in the video).

## Build notes (app-first build)
No short, no mp4. Scenes ended up as planned, with these differences: no "1 of 5" badge; steps card has a small 5-bubble demo instead of staying through `demo`; ex3 has no age cards (facts bench instead); ex3-cross/-test/-check replace the old ex3-* ids; `tips` and `traps` are windowed scenes; after review, reveals are keyed to `words.json` phrases (`wordsOf` in parts.tsx, throws on a missing phrase); ex2-solve shows each buyer's two sums under its arrow and flips the arrows back for the forward check; 21 long or mixed captions are shortened in `narration.json` `captions` (voice unchanged).
