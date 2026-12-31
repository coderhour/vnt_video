# Builder brief: 2026-11-24-pairing (AMC 8 Core Strategies #10, the last of the chain)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The reference build is the pilot `2026-11-22-casework` (Composition.tsx, kit.tsx, parts.tsx, its case cards and lanes):
reuse its helpers, captions, `SignOff`, `Thumb` and `PauseCard` usage.

Before voice: the challenge entry is in `challenge.json` / `challenge_verify.py` beside this file (merged into
`.claude/skills/math-formula/challenges.json` / `challenges_verify.py` by the main session). Once merged and the row in
`strategies.md` has this slug, run `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-11-24-pairing`.
It adds the `last-answer` scene (row 9's challenge) and the `challenge` scene before `summary`. This is the LAST video
of the AMC 8 strategy chain, so its challenge promises the answer in the pinned comment. Don't write those scenes by hand.

Voice: default (Achird). `caption_digits` is on; 11 captions are overridden for exponents (2ˣ × 3ʸ, 144⁷, 12¹⁵, 1² − 2²…).
Run `tts.py 2026-11-24-pairing --check` until clean, then `name_check.py` (only "Hi, I'm Vantee." says the name).
TTS risks: "x plus y" (must not read as "ex-plus-why" mush; reword to "x, plus y" only if needed), "second-to-last".

## Visual language for this video

- **Term chips**: each term of a sum is a rounded chip (Nunito, ≥ 56 px), signs as their own small chips between them.
  A long sum is a row of chips with a `⋯` chip in the middle and the last terms at the right end.
- **The link**: the strategy's signature motion. Two chips slide together, a rounded bracket (pill outline) snaps around
  them, and the pair collapses into ONE value chip (e.g. `−1`) with a soft pop. Pairs link left to right, one every
  ~6 frames; after the first two, the rest link in a fast ripple. Use it in `steps`, `demo`, `ex1`, `ex2-solve`, `ex3-solve`,
  `tips` and the short.
- **Partner arcs** (divisors, Example 3): the 15 divisors in a row, ascending. Partners are joined by nested arcs above the
  row, outermost first (1–144, 2–72, …, 9–16), each arc labelled `× = 144` on its first appearance only. 12 sits in the
  middle under no arc, then gets a single small loop arc onto itself in amber (the leftover).
- **Leftover chip**: amber `#f59e0b` outline + "leftover" tag. Every leftover in the video uses it (101, 12, 3).
- **Pair counter**: a small pill top-right `pairs: 20` that counts up as pairs link.
- Colours: pair brackets #7b61ff, value chips #0cc281, leftover #f59e0b, accent #3b82f6; error #ef4343, success #21c45d.

## Scenes (what must be on screen, on which line; lines are 0-based)

- **intro** (≤ 8 s for lines 0–1): frame 0 = the 15 divisors of 144 as chips in a row with `×` between them, and the target
  `= 2ˣ × 3ʸ` and `x + y = ?` below. Line 1: a "15 numbers" tag, the chips jiggle (heavy), then partner arcs flash on
  for a beat (teaser, no values). Line 2 "Hi, I'm Vantee." Line 3: title card "Pairing", subtitle "pair → count → multiply".
- **signals**: three signal cards, each a snippet with the trigger highlighted (Mark sweep, like the pilot):
  0 `1 − 2 + 3 − 4 + ⋯` (highlight the alternating signs); 1 `1 + 2 + 3 + ⋯ + 100` with arcs 1–100 and 2–99 and
  `1 + 100 = 2 + 99` (highlight "climbs by the same step"); 2 "the product of all the divisors of 144" with a mini
  partner arc `2 × 72 = 144` (highlight "divisors").
- **steps**: four numbered step cards. Line 0: steps 1–2 appear; on step 1 a tiny `3 − 4` link plays. Line 1: steps 3–4,
  with the pair counter pill and an amber leftover chip as icons.
- **demo**: line 0 the row `1 − 2 + 3 − 4 + ⋯ + 39 − 40`. Line 1: the alternating signs pulse ("signal one" tag), brackets
  form around (1, 2), (3, 4). Line 2: those two collapse to `−1`, `−1`, then the ripple: all pairs become `−1` chips
  (show `(39 − 40) = −1` at the right end). Line 3: `40 ÷ 2 = 20 pairs`, counter = 20. Line 4: `20 × (−1) = −20` big.
- **safe**: line 0: the 40 chips each get a single bracket (no chip in two brackets, none outside). Line 1: chips
  shuffle order and the total `−20` stays fixed.
- **ex1**: line 0 the row `1 − 2 + 3 − 4 + ⋯ + 99 − 100 + 101`. Line 1 signal tag. Line 2: ripple to 50 `−1` chips,
  `50 × (−1) = −50`. Line 3: 101 turns into an amber leftover chip, alone. Line 4: `−50 + 101 = 51`, green (beat).
  Line 5: rule card "odd number of terms → one leftover; count it once".
- **ex2**: question card (question card, choices A −420, B −210, C −200, D 200, E 210):
  `(1² − 2²) + (3² − 4²) + (5² − 6²) + ⋯ + (19² − 20²)`. Line 1 highlights the last bracket.
- **try2**: pause card, `<Countdown seconds={5}>`.
- **ex2-solve**: line 0 the brackets get pair outlines ("each bracket is a pair"). Line 1: `1² − 2² = 1 − 4 = −3`, then
  `1 + 2 = 3` beside it with an arrow. Line 2: `3² − 4² = 9 − 16 = −7`, `3 + 4 = 7`. Line 3: rule chip
  `(n+1)² − n² = n + (n+1)` with a small label "Difference of squares (Core Formula)". Line 4:
  `= −(1 + 2 + 3 + ⋯ + 20)` (the squares row morphs into it). Line 5: `20 × 21 ÷ 2 = 210` with label
  "Arithmetic series (Core Formula)". Line 6: `−210`, choice B green (beat + chime).
- **ex2-check**: E red "sign backwards", A red `2 × (−210)`, C red with `−2, −6, …` vs `−3, −7, …` "off by one",
  D red "both slips". One per line in that order.
- **ex3**: question card, choices A 6, B 15, C 30, D 45, E 90. Line 0 "back to our opening question" (the intro's chip row
  slides in). Line 1 the full question.
- **try3**: pause card, 5 s.
- **ex3-solve**: the partner-arc visual. Line 0 signal tag "divisors come in partners", `d × (144 ÷ d) = 144`. Lines 1–2:
  arcs build one per spoken pair (1–144, 2–72, 3–48, 4–36 on line 1; 6–24, 8–18, 9–16 on line 2), counter `pairs: 7`.
  Line 3: 12 alone, self-loop, `12 × 12 = 144`, amber leftover chip, then a count chip `7 × 2 + 1 = 15 divisors`. Line 4: `144⁷ × 12`. Line 5: `144 = 12²` then
  `12¹⁴ × 12 = 12¹⁵`. Line 6: `12 = 2² × 3` → `2³⁰ × 3¹⁵`. Line 7: `x + y = 30 + 15 = 45`, choice D green (strongest
  beat of the video: arcs pulse once, chime).
- **ex3-check**: A red `144 = 2⁴ × 3² → 4 + 2 = 6`; B and C red "one exponent only" (15 is y, 30 is x); E red
  `144¹⁵ = 2⁶⁰ × 3³⁰ → 90` with "15 divisors ≠ 15 pairs".
- **traps**: three red trap cards, then the "when not" card. Line 0: Trap 1 "the leftover": ex1 row with 101 crossed
  out → `−50` red. Line 1: ex3's 12 paired with a ghost 12 → `144⁸` red, "one 12 too many". Line 2: Trap 2 `40 pairs` red
  crossed, `20 pairs` green. Line 3: Trap 3 `(1 − 2) = +1` red crossed, `= −1` green, "write the first pair out".
  Line 4: "When NOT to pair by hand" card: `1 + 2 + ⋯ + 100`. Line 5: `S = n(a₁ + aₙ) ÷ 2 = 50 × 101 = 5050`, label
  "Arithmetic series (Core Formula)". Line 6: `1 + 2 + 4 + 8`: the three ways to pair (1+8 = 9, 2+4 = 6;
  1+4 = 5, 2+8 = 10; 1+2 = 3, 4+8 = 12) each crossed, "no equal pairs".
- **tips**: Line 0: tip 1 row `1 + 2 − 3 + 4 + 5 − 6 + 7 + 8 − 9`, signs pulse in threes. Line 1: brackets of three
  collapse to `0`, `3`, `6`, then `0 + 3 + 6 = 9`. Line 2: tip 2 card `product of divisors = n^(k ÷ 2)`, k = divisor count,
  with `144^(15 ÷ 2) = 12¹⁵` small underneath. Line 3: tip 3 `1 − 2 + 3`. Line 4: `(−1) + 3 = 2`, then a ✓ `1 − 2 + 3 = 2`.
- **last-answer** / **challenge**: generated (`challenges.py`, Challenge card).
- **summary**: the summary card (screenshot frame): title "Pairing", SIGNALS (3 bullets: signs that flip / a list that
  climbs by the same step / partners like divisors), STEPS (4 numbered: pair, find one pair's value, count pairs, add
  the leftover), rule "every term in exactly one pair, or the one leftover", memory hook "Find the partners, and a long
  problem gets short." Then `SignOff` with text "Happy pairing!" on the last line.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "Multiply 15 Numbers?", the 15 divisor chips with the partner arcs and the amber 12 in the
middle. No answer (never 45, never 12¹⁵).

## Short (`short/`, follow math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! What is one minus two plus three minus four,
all the way to thirty-nine minus forty?" with the chip row from frame 0 → `steps` (15–18 s): the demo's link ripple
(the strongest motion): pairs snap into `−1` chips, counter to 20, `20 × (−1) = −20` → `use` (~8 s): Example 1,
the same ripple to 50 pairs, then 101 lights up amber as the leftover, answer chip `−50 + 101 = 51` on the spoken answer
→ `reveal` (written by `challenges.py`: "Save this for your next contest!", the divisors-of-144 question, "The answer is in
the full video!"). Last frame = frame 0's chip row. meta `short` is already written in `videos/2026-11-24-pairing/meta.json`.
After writing `short/narration.json`, re-run `challenges.py --tts 2026-11-24-pairing` so it fills the reveal.

## Render

`render.sh 2026-11-24-pairing <poster s>` then `render.sh 2026-11-24-pairing - short`, blocking on the markers.
Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"` on `Explainer` (not "AMC 8 Core Strategy"),
formula-video labels "Core Formula: <name>", short chip "Core Strategy", short hook "Math strategy! …". AMC 8 stays only
in the packaging: title, description, tags, playlist and the thumbnail chip "AMC 8 Strategy" (`Thumb`, not shown in the video).

## Built (as shipped)
Scenes live in `s1/s2/s3.tsx` (`kit.tsx` = PairRow chips + bracket/collapse, DivRow partner arcs, SqRow). Differences from the plan above: the
signals card for "climbs by the same step" shows `1 + 100 = 2 + 99` without mini arcs; card 3 uses `2 ↔ 72`; the thumb is a hand-drawn SVG (15 empty
chips, 7 nested arcs, amber 12); trap 1 has the ex1 and ex3 panels side by side; the `× = 144` arc label fades at ex3-solve line 3.
Voice: audio + `words.json` exist but `.bad` was written only because the Gemini voice-check key was invalid (API_KEY_INVALID), not misheard lines.
After review (see review.md): the "no equal pairs" sums are not struck out, trap 3 uses ✗ instead of a strike, trap 2 has a bracketed chip row, the thumb has no loop on the amber chip, the summary has
an EXAMPLES column, and long or half-digit captions are overridden in `narration.json` `captions` (the spoken lines are unchanged).
