# Builder brief: 2026-11-24-symmetry (AMC 8 Core Strategies #9)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` / `challenge` scenes are written later by `challenges.py` (don't add them by hand; `lib/Challenge.tsx`).
Reuse the pilot `2026-11-22-casework` (Composition.tsx structure, captions, SignOff, Thumb, PauseCard, kit helpers).

Voice: default (Achird). `caption_digits` is on; the overrides in `captions` cover π, fractions, "Step 1"-style numbers, and shorten long lines to 2 caption lines.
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
- **signals**: three signal cards, each a short question snippet whose trigger is highlighted (yellow sweep) on its spoken word, with a
  violet tag: "two equal partners" · "equally likely" (coin + die) · "same after a flip or turn" (square-with-circle icon).
- **steps**: four numbered steps, each on its spoken word. A and B trade places over the mirror line at "trade"; the sides are labelled
  "one side" / "the other" (NOT Ann / Ben more: the chips have already swapped) and linked at "matches"; the tie chip drops into the
  tray; "÷ 2" at "split".
- **demo**: line 0 question + three avatars. Line 1: the six orders, left column (Ann in front) `ABC, ACB, CAB`, right column
  `BAC, BCA, CBA`, mirror line between. Line 2: row ABC is ringed, its A and B fly over and land in BAC at "becomes". Line 3: three links, the column
  heads "Ann in front" / "Ben in front", a green tick per left row (no "Ann first" label: in CAB Cy is first). Line 4: "ties: 0", `6 ÷ 2 = 3`.
- **safe**: the three pairs as linked dots, a "1 ↔ 1" badge; line 1: "left = right" balance scale levels.
- **ex1**: question card, no choices; the row of 7 kids stays on screen the whole scene (E at spot 2, F at spot 5: "not always right in front").
  Line 2: "in front of" highlighted, "Eva and Finn: same role". Line 3: `7 × 6 × … × 1 = 5040` built left to right under the row.
  Line 4: E and F swap. Line 5: "never the same spot: no ties", `5040 ÷ 2`, then `= 2520` on its word.
- **ex2**: the bank figure at 2.19× (side 192 → 420 px), centre (620, 520), r 210 (`FX/FY/FR` in `kit.tsx`), so the 2-line question card
  fits above it and nothing goes below y 860. Square and circle in line 0, both diagonals and the shading in line 1. Shading #c9c2ff:
  top and bottom triangles = the circle part only; left and right = the part OUTSIDE the circle. "12" with a bracket on the LEFT side. Choices A–E in a column at x 1080.
- **try2**: PauseCard, Countdown 5.
- **ex2-solve**: line 0: the shading fades out (only the LINES look the same after a quarter turn) + turn arrow. Line 1: the four triangles
  light up in turn, shading back at "each has". Line 2: inside pieces (green), then outside pieces (blue). Line 3: the top sector turns 90° clockwise onto
  the right triangle, dashed ghost behind. Line 4: the bottom sector onto the left triangle (its own arrow, bottom → left). Line 5: the
  two full triangles glow, `12 × 12 = 144`, `144 ÷ 2 = 72`, choice C. Line 6: both pieces go back to the start, inside then outside
  pieces light up with `18π + (72 − 18π)`; the π terms cross out at "cancel", then `= 72`.
- **ex2-check**: A 36 "1 triangle", E 108 "3 triangles", B 54 = the two shaded sectors outlined, "18π, with π ≈ 3", D 90 = everything except
  those sectors tinted red, "144 − 54".
- **ex3**: question card with choices 10, 20, 25, 40, 45. **try3**: PauseCard, Countdown 5.
- **ex3-total**: line 0: "more than" highlighted, A and B trade places, "same role". Line 1: the column Cy = 0 … 8 drops in at "split by Cy's
  candies", the nine splits `0+8 … 8+0`, count 9. Line 2: counts 8 … 1, the last one at "down to one way". Line 3: `9 + 8 + ⋯ + 1 = 45`.
- **ex3-ties**: line 0: Ann 5, Ben 1 → Ann 1, Ben 5; this sample leaves before the ties. Lines 1–2: "tie: Ann = Ben", five amber chips on the
  mirror line with Cy 8, 6, 4, 2, 0 and a self-loop. Line 3: ties drop into the tray, `45 − 5 = 40`, "Ann more" linked to "Ben more", `40 ÷ 2`.
  Line 4: `= 20`, 20 under each side, choice B green.
- **ex3-check**: D 40 red "Ann more + Ben more", E 45 red "no rule", C 25 red "20 + 5 ties = at least as many",
  A 10 red "halved twice".
- **traps**: trap 1: "1/2 ?" crossed out, "tie: HHHTTT", "choose 3 of the 6 flips: 20 ways", "all ways: 2^6 = 64", `64 − 20 = 44`, `44 ÷ 2 = 22`,
  `22/64 = 11/32 ≠ 1/2`. Trap 2: a big H and a small T, the link crossed out at "aren't". Trap 3: "don't force it", then "at least one?" →
  "count the opposite, subtract", labelled "Core Formula: Probability and the complement".
- **tips**: tip 1: 20 + 20 + 5 = 45 as a column sum. Tip 2: 7 kids with A, B, C; the 6 orders, ABC green; `5040 ÷ 6 = 840`. Tip 3: a square with
  a fold line; the shaded piece folds over onto its matching spot at "move pieces"; turn arrow.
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
