# Build brief: 2026-11-19-trail-walkers-pass

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-082` (difficulty 5). Answer **25** (choice E,
index 4). Variant (Kim 9 min after, Leo 16 min after; when did they pass?) answer **12**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Kim and Leo start at the same time from opposite ends of a trail and walk
toward each other, each at a steady speed. They pass each other after \(20\) minutes. Kim reaches Leo's starting end
\(16\) minutes after they pass. How many minutes after they pass does Leo reach Kim's starting end?"
Choices (A–E, in order): 12, 16, 20, 24, 25.

**Hook pattern: real-world setup** (two hikers, stopwatches). Packaging theme = **stopwatches on a forest trail**, so it
looks nothing like `2026-10-30-meet-twice` (road between towns, km labels) or `2026-11-18-pool-swimmers-meet` (pool,
zigzag graph). No distances appear on screen before the pause: only stopwatch times. The hook names no choice, no
method and no size.

## The trail figure (reused in every scene)

- Trail: a gently curved-looking but drawn-straight path (thick rounded stroke, earthy green/brown, optional small tree
  icons above it). Endpoints: **Kim's end** at (260, 480), **Leo's end** at (1660, 480). Kim = dot/avatar in color A
  (e.g. brand primary), Leo = color B (e.g. orange). Label the ends "Kim's start" / "Leo's start" under them (y ≈ 540).
- Meeting point P: a small flag on the trail.
  - **OFF-SCALE before the pause** (intro, question, asked, try1, Thumb): P at **x = 988** (52% from Kim's end). Reading
    lengths off this picture would give 20 × 52/48 ≈ 21.7, nearest choice 20, not 25 (checked in verify.py). No length
    labels at all before the pause.
  - **True scale from sol1-parts on**: P at **x = 1038** (Kim's part : Leo's part = 5 : 4 = 2000 : 1600). Slide the flag
    there at the start of sol1-parts L2 (subtle, ~0.5 s).
- Stopwatch chips: a small stopwatch icon + time, e.g. "20 min". Place them above the trail segment they belong to.

## Scenes

### intro (L1, ~6 s)
Trail on screen from frame 0, Kim at left end, Leo at right end, both stepping toward each other (short walk-in, they
stop short of P). Two stopwatch icons pop next to the walkers, faces showing "?". A "?" floats over the whole trail
length (nobody knows the length). Numbers on screen: none.

### question (L1–L5)
Question card (bank prompt verbatim, KaTeX) + choice row (A 12, B 16, C 20, D 24, E 25) fully on screen by ~8 s; trail
figure shrinks to the top or sits beside the card (still off-scale, P at 52%).
- L2: flag at P appears, chip "20 min" (both walkers' stopwatches read 20).
- L3: arrow from P to Leo's end in Kim's color with chip "16 min".
- L4: arrow from P to Kim's end in Leo's color with chip "? min"; choice row highlights in turn as they are read
  (12, 16, 20, 24, 25).
- L5: "Hi, I'm Vantee." (no visual change needed).

### asked (L1)
Highlight on the card: "20 minutes" and "16 minutes" (Mark sweep), then the goal "Leo … after they pass" with the "? min"
chip pulsing. Shown numbers: 20, 16.

### try1 (pause, hold 5)
PauseCard with `<Countdown seconds={5}>`. Off-scale figure may stay dimmed behind.

### sol1-parts (chapter "Solution 1: swap the parts")
Trail big, centered; flag moves to true scale P (x = 1038) on L2.
- L1: Kim on left, Leo on right (labels).
- L2: color the left segment (260→1038) in Kim's color with label "Kim's part"; right segment (1038→1660) in Leo's
  color with label "Leo's part".
- L3: animate both walkers from their ends to P; stopwatch chips "20 min" above each segment.
- L4: **the swap**: Kim keeps walking right into Leo's part, Leo keeps walking left into Kim's part. Show two curved
  "swap" arrows above (Kim → Leo's part, Leo → Kim's part). This is the key visual of the video.

### sol1-compare
A comparison table builds on the right half (or below the trail), two columns "Leo's part" | "Kim's part", rows "Leo"
and "Kim":
- L1: Leo's part column: Leo 20 min, Kim 16 min. Shown: 20, 16.
- L2: tag "Kim is faster" (Kim's color).
- L3: show "16 : 20 = 4 : 5", then a row of tiles: Kim 4 min ↔ Leo 5 min ("for every 4 of Kim's, 5 of Leo's").
  Shown: 16, 20, 4, 5.

### sol1-answer
- L1: Kim's part column: Kim 20 min. Draw Kim's 20 as **five blocks of 4** (4 | 4 | 4 | 4 | 4). Shown: 20, 5, 4.
- L2: under it, Leo's bar = **five blocks of 5** (5 | 5 | 5 | 5 | 5), each block a bit longer. Shown: 5, 5. Do NOT show the
  total 25 yet.
- L3 (reveal): after the short pause, the Leo cell shows "25 min", the bar total "= 25", Answer + chime, choice E
  highlighted green. Nothing reading 25 before the short pause.
- L4: on the trail, Leo's arrow over Kim's (longer) part with "25 min > 20 min". Shown: 25, 20.

### sol2 (chapter "Solution 2: pick a length")
Same true-scale trail. Equation rows on the right panel, one per line.
- L1: label "Leo's part = ? m" with a "pick any length" tag.
- L2: Leo's part labelled "1600 m"; row "1600 ÷ 20 = 80 m/min" (Leo). Shown: 1600, 20, 80.
- L3: row "1600 ÷ 16 = 100 m/min" (Kim). Shown: 1600, 16, 100.
- L4: Kim's part labelled "2000 m"; row "100 × 20 = 2000". Shown: 100, 20, 2000.
- L5: row "2000 ÷ 80 = 25" (Leo, minutes). Shown: 2000, 80, 25.
- L6: check mark "matches!" next to 25; small faded note "any length → 25".
(Labels 2000 / 1600 match the true-scale figure: 778 px : 622 px = 5 : 4.)

### sol3 (chapter "Solution 3: the square shortcut")
Equation rows (KaTeX), left of center; the comparison table from sol1 can sit small on the right.
- L1: heading "Kim's time ÷ Leo's time: same on both parts".
- L2: \(\frac{16}{20}\) under "Leo's part", \(\frac{20}{x}\) under "Kim's part" (x = "Leo's mystery time"; write it as a
  box □ or "?" rather than x if that reads friendlier). Shown: 16, 20, 20.
- L3: \(\frac{16}{20} = \frac{20}{x}\) → \(16 \times x = 20 \times 20\) with cross arrows. Shown: 16, 20, 20.
- L4: \(20 \times 20 = 400\), \(x = 400 \div 16 = 25\). Shown: 20, 400, 16, 25.
- L5: rule card: "(time to meet) × (time to meet) = (Kim's after-time) × (Leo's after-time)" with
  \(20 \times 20 = 16 \times 25\). Shown: 20, 16, 25.
- L6: tag "timed test".

### traps (chapter "Common traps")
One trap card per choice, the wrong value struck through in red, a short reason underneath. Keep equations true after
strike-through (strike the whole expression, not only the result).
- L1 (A 12): "20, 16, 12 … counting down by 4" struck; reason "Leo is slower → more than 20". Shown: 12, 4, 20, 16, 12, 20.
- L2 (B 16): "16 = Kim's time, not Leo's" — arrow pointing to Kim's after-pass stopwatch. Shown: 16.
- L3 (C 20): "same speed → 20" struck; reason "then Kim would need 20, not 16". Shown: 20, 20, 16.
- L4 (D 24): "20 − 16 = 4", "20 + 4 = 24" (strike the whole "20 + 4 = 24" row). Shown: 24, 20, 16, 4, 20.
- L5: under D: "5 for every 4 → 25, not 24" (reuse the blocks from sol1-answer). Shown: 5, 4, 25, 24.
- L6: habit card: "When two walkers pass, ask: who walks which part next?"

### variant (chapter "Your turn: when did they pass?")
New trail (same style, different color tint), off-scale: put P at x = 960 (the midpoint) — no lengths shown. (True
ratio would be Kim's part : Leo's part = 4 : 3; the midpoint gives no hint of 12.)
- L1: flag at P with chip "? min" above both walkers.
- L2: arrow P→Leo's end, chip "9 min" (Kim); arrow P→Kim's end, chip "16 min" (Leo). Shown: 9, 16.
- L3: "? min to meet" pulses.

### try2 (pause, hold 5)
PauseCard, `<Countdown seconds={5}>`, the variant figure behind. Nothing showing 12 or 144.

### variant-answer
- L1: row "(time to meet) × (time to meet) = 9 × 16". Shown: 9, 16.
- L2: "9 × 16 = 144", then "? × ? = 144". Shown: 9, 16, 144.
- L3 (reveal): after the short pause, "? = 12" and chip "12 min" at P, Answer + chime. Nothing reading 12 before.
- L4: "12 × 12 = 144 ✓". Shown: 12, 144.

### recap (chapter "Recap")
- L1: trail with the two swap arrows from sol1-parts.
- L2: the comparison table (same part → same time pattern).
- L3: rule card in words: "Start together, opposite ends, steady speeds:
  time to meet × time to meet = after-pass time × after-pass time".
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Lace up and try it again!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"When Does Leo Arrive?"**. Figure, big: the off-scale trail (P at 52% from Kim's
end), Kim and Leo avatars at the flag, stopwatch chips "20 min" above the flag, "16 min" on Kim's arrow to Leo's end, and
a big "? min" on Leo's arrow back to Kim's end. Never 25, no choice row, no captions.

## TTS notes
- "cross-multiply", "after-pass" should read fine. "Sixteen hundred" must stay "sixteen hundred" (screen shows 1600).
- Never start a line with a bare "A"; "Choice A, twelve" is fine.

## meta.json (videos/2026-11-19-trail-walkers-pass/meta.json)
- `title`: `When Does Leo Reach the End? Two Hikers, One Trail | AMC 8 Rates` (64 chars)
- `description`:
  ```
  Kim and Leo walk toward each other on a trail and pass after 20 minutes. Kim reaches the far end 16 minutes later. How long does Leo need?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on rate, time and distance, solved with speed ratios, a pick-a-length check and a quick shortcut (Level 5 of 5)
  Vantee follows both hikers along the trail, checks the result with real distances, and explains every wrong choice.
  Then try the variant: find when they pass.

  <chapter lines from tts.py>

  Sound effects: Freesound (CC0).
  ```
- `pinned_comment`: `Kim and Leo start at the same time from opposite ends of a trail and walk toward each other at steady speeds. They pass after 20 minutes. Kim reaches Leo's starting end 16 minutes after they pass. How many minutes after they pass does Leo reach Kim's starting end: 12, 16, 20, 24 or 25? Comment your answer before you watch the solution!`
- `created`: `2026-11-19`, `question_id`: `amc_practice_amc8_mock_test_template:c2-082`, `posts`: [], `mp4`: `"pending"` (app-first).
