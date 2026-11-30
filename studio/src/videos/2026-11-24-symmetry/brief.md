# Builder brief: 2026-11-24-symmetry (AMC 8 Core Strategies #9)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` / `challenge` scenes are written later by `challenges.py` (don't add them by hand; `lib/Challenge.tsx`).
Reuse the pilot `2026-11-22-casework` (Composition.tsx structure, captions, SignOff, Thumb, PauseCard, kit helpers).

Voice: default (Achird). `caption_digits` is on; 4 captions are overridden (π, 11/32, 7 × 6 × … × 1).
Run `tts.py 2026-11-24-symmetry --check` until clean, then `name_check.py` (only "Hi, I'm Vantee." says the name).
Pause lines are "Pause the video and try it." (no comment prompt, so the app cut needs no re-voicing).

## Visual language for this video

- **The swap** (signature motion): two partner chips (Ann/Ben, Eva/Finn, H/T, roll 1/roll 2) trade places along two
  crossing arcs (~24 frames, ease in-out), over a thin dashed vertical **mirror line** between the two sides. Use it in
  `steps` (step one), `demo`, `ex1`, `ex3-ties`, `traps` and `tips`.
- **Pair brackets**: after a swap, each case on the left is joined to its partner on the right by a thin curved link
  (one colour per pair is too busy: use #7b61ff for all links). Left side = "Ann more" (#0cc281), right = "Ben more"
  (#3b82f6).
- **Ties sit ON the mirror line**, amber (#f59e0b), with a small self-loop arrow (they pair with themselves) and a
  "tie" chip. Setting the ties aside = they slide down into a tray labelled "ties". Then a "÷ 2" chip cuts the rest.
- **Quarter turn** (geometry): a piece rotates 90° clockwise about the square's centre, leaving a ghost outline at
  its start (~35 frames, one piece at a time). Error #ef4343, success #21c45d.

## Scenes (what must be on screen, on which line)

- **intro** (lines 0–1 ≤ 8 s): frame 0 = three kid avatars (Ann, Ben, Cy) and a pile of 8 candies; question text.
  Line 1: a fast stack of candy splits (e.g. `8 | 0 | 0`, `3 | 2 | 3`, …) flickering with a "45 ways" counter, then a
  big "÷ 2?" chip. Line 2 "Hi, I'm Vantee." Line 3: title card "Symmetry", subtitle "swap → pair → halve".
- **signals**: three signal cards, each a short question snippet with its trigger highlighted (Mark sweep):
  1. "…Ann gets **more than** Ben…" / "…Eva stands **in front of** Finn…";
  2. "A **fair** coin is flipped 6 times…" with a coin and a die;
  3. a small square-with-circle icon and its quarter-turn arrow, caption "same after a flip or turn".
- **steps**: four numbered steps: 1 find the swap, 2 check it keeps every rule, 3 set aside the ties, 4 split the rest
  evenly. Line 0: the swap motion on two chips; line 1: the pair link appears; line 2: an amber tie chip drops into the tray, then "÷ 2".
- **demo**: line 0 question. Line 1: the six orders as rows of three avatar chips:
  left column (Ann in front) `ABC, ACB, CAB`; right column `BAC, BCA, CBA`, mirror line between.
  Line 2: the swap on row ABC → BAC (A and B chips trade). Line 3: links ABC–BAC, ACB–BCA, CAB–CBA, each left row
  ticks green "Ann first". Line 4: empty "ties" tray with "0", then `6 ÷ 2 = 3`.
- **safe**: the three pairs as linked dots, a "1 ↔ 1" badge; line 1: "left = right" balance scale levels.
- **ex1**: question card, no choices. Line 3: `7 × 6 × 5 × 4 × 3 × 2 × 1 = 5040` built left to right.
  Line 4: one sample line of 7 avatars, E and F swap (E at spot 2, F at spot 5 → F at 2, E at 5). Line 5: `5040 ÷ 2 = 2520`, green.
- **ex2**: the bank figure re-drawn at 2.5× (bank viewBox units; square side 192 → 480 px), centred at (960, 560):
  square corners (720, 320)–(1200, 800), circle r 240 at the centre, both diagonals. Shading (#c9c2ff, not grey):
  top and bottom triangles = the circle part only (sector between the diagonals); left and right triangles = the part
  OUTSIDE the circle. Label "12" under the bottom side. Choices A–E: 36, 54, 72, 90, 108, right of the figure.
- **try2**: PauseCard, Countdown 5.
- **ex2-solve**: line 0 quarter-turn arrow over the figure. Line 1: the four triangles outline in turn (dashed).
  Line 2: highlight top/bottom inside pieces, then left/right outside pieces. Line 3: the top sector rotates 90°
  clockwise about (960, 560) onto the right triangle's empty inside piece (ghost left at the top). Line 4: right
  triangle now fully shaded, top empty; then the bottom sector rotates 90° clockwise onto the left triangle. Line 5:
  the two shaded triangles glow, `144 ÷ 2 = 72`, choice C green (success chime). Line 6: `18π + (72 − 18π) = 72`,
  the two π terms cross out.
- **ex2-check**: A 36 red "1 triangle", E 108 red "3 triangles", B 54 red "18π with π ≈ 3", D 90 red "144 − 54".
- **ex3**: question card with choices 10, 20, 25, 40, 45. **try3**: PauseCard, Countdown 5.
- **ex3-total**: a table "Cy | ways" filling row by row: 0 → 9, 1 → 8, …, 8 → 1 (line 1: row 0, showing the nine
  splits `0+8 … 8+0` small; line 2: rows 1–8 drop in). Line 3: `9 + 8 + … + 1 = 45`.
- **ex3-ties**: line 0: swap on a sample split (Ann 5, Ben 1 → Ann 1, Ben 5). Line 1–2: five amber tie chips on the
  mirror line: `0,0 | 1,1 | 2,2 | 3,3 | 4,4` (Cy 8, 6, 4, 2, 0). Line 3: ties drop into the tray, `45 − 5 = 40`, "÷ 2".
  Line 4: `40 ÷ 2 = 20`, choice B green (strong beat + chime).
- **ex3-check**: D 40 red "Ann more + Ben more", E 45 red "no rule", C 25 red "20 + 5 ties = at least as many",
  A 10 red "halved twice".
- **traps**: three red trap cards. Trap 1: 6 coins; a tempting "1/2" that gets crossed; "HHHTTT"-style tie chip
  amber with `\dbinom{6}{3} = 20`; `64 − 20 = 44`, `44 ÷ 2 = 22`, `\frac{22}{64} = \frac{11}{32} ≠ \frac{1}{2}`.
  Trap 2: a lopsided (weighted) coin icon, the swap arrows break (red ✗). Trap 3: "no swap? don't force it", then a
  chip "at least one → count the opposite" labelled "Probability and the complement" (Core Formula; label only).
- **tips**: tip 1: `20 + 20 + 5 = 45` with the three colours. Tip 2: 7 slots, A, B, C chips; the 6 orders of A, B, C
  listed small, one green; `5040 ÷ 6 = 840`. Tip 3: the square again with a fold line and the quarter-turn arrow.
- **summary**: summary card (screenshot frame): title "Symmetry", SIGNALS (3 short bullets: equal partners compared ·
  fair coins or dice · same after a flip or turn), STEPS (4 numbered), rule "the swap pairs every case with exactly one
  partner", memory hook "Count one side, and you know the other." Then `SignOff` text "Keep looking for mirrors!" on the
  last line.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "Half the Work?", Ann and Ben avatars on either side of a mirror line with swap arrows,
and a candy pile. No answer (never 20).

## Short (`short/`, math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! Ann, Ben and Cy line up. In how many orders
is Ann in front of Ben?" with the six orders from frame 0 → `steps` (15–18 s): the demo run through the steps (swap,
links, no ties, `6 ÷ 2 = 3`), the strongest motion → `use` (~8 s): Example 1 (`5040 ÷ 2 = 2520`, chip on the spoken
answer) → `reveal` (written by `challenges.py`: the candies question, "The answer is in the full video!"). Last frame
= frame 0's six orders. After writing `short/narration.json`, re-run `challenges.py --tts 2026-11-24-symmetry`.

## Render

`render.sh 2026-11-24-symmetry <poster s>` then `render.sh 2026-11-24-symmetry - short`, blocking on the markers.
Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"` on `Explainer` (not "AMC 8 Core Strategy"),
formula-video labels "Core Formula: <name>", short chip "Core Strategy", short hook "Math strategy! …". AMC 8 stays only
in the packaging: title, description, tags, playlist and the thumbnail chip "AMC 8 Strategy" (`Thumb`, not shown in the video).
