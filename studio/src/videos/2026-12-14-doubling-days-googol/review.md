# Review: 2026-12-14-doubling-days-googol (Opus, independent)

Math re-solved blind: product = 2^(n(n+1)/2); need n(n+1)/2 > 100·log2(10) ≈ 332.19 → n = 25 gives 325 (short),
n = 26 gives 351 → **26 (C)**. Variant: need > 166.1 → 17 gives 153, 18 gives 171 → **18**. `verify.py` passes.
All sol2 / variant inequalities true (2^350 = 1024^35 > 10^105; 2^325 = 8192^25 < 10^100; 2^170 > 10^51; 2^153 < 2^156 < 10^48).
No answer leak before the pauses (no ruler pre-pause, 26 / ✓ / 351 first at sol1-climb, 18 only at variant-answer L7, chimes at
line end). Intro 5.9 s, question + choices on screen at 5.9 s, duration 5:03, chapters all ≥ 10 s and match the timeline,
title 60 chars, thumb reads at phone size and shares no word with the title, meta.json valid, pinned_comment present.
No copied wording from the near-twin `2026-11-29-doubling-past-3-20` (only template lines shared).

Verdict: **FIXES 1 MUST + 6 NICE**

1. **MUST: sol1-climb L1–L3, no "where from" for 300 / 325 / 351.** The rows jump `n = 24 → 300` with no working; the kid has
   to apply n(n+1)/2 in their head right after it was derived. Fix: change the rows to
   `n = 24:\ \dfrac{24 \times 25}{2} = 300` and `n = 25:\ 300 + 25 = 325` (day 25 adds a column of 25 blocks; never `25 \times 26`, which shows 26 early) (KaTeX size 64, x 80, rows at
   y 90 / 200; the third row stays `\text{next } n \to 351` at y 310 until L5, so 26 is never written early). Move the
   number line (with its labels and band) down to y ≈ 580 and the choice row to y ≈ 740 (both above 860). Narration: L1 "Now try the exponents. With n equal to 24, that's 24 times 25, over 2: 300."
   L2 "Day 25 adds 25 more, so 325. That looks just short." (L3 unchanged, it must not say 26.) Re-TTS L1–L2, keep the
   captions map in sync.
2. NICE: **traps L2–L3, trap A story isn't quite what a careful kid would get.** If 10^100 "≈" 2^300 and the product must be
   *bigger*, n = 24 only ties, so that kid would pick 25. Reword L3: "Then the target looks like two to the three hundredth,
   and twenty-four seems to reach it." (caption "…looks like 2³⁰⁰, and 24 seems to reach it.") — screen unchanged.
3. NICE: **sol1-target L3, 333 has no visible working.** Add a small row under "every 10 doublings ≈ 3 more zeros" (y ≈ 330,
   56 px): `100 zeros ÷ 3 ≈ 33 groups of 10 doublings` and say it: "So every ten doublings add about three zeros. One hundred
   zeros is about thirty-three groups, so about three hundred thirty-three." (split into two lines if the caption passes
   2 lines). Don't show 33⅓.
4. NICE: **sol2 L3, where 35 comes from.** The 25 side says "325 is 13 times 25"; the 26 side never says 350 = 35 × 10. Add a
   row `350 = 35 \times 10` at L3 (left column, between `2^{350} = 1024^{35}` and the chips; shift chips to y 520) and say
   "350 is 35 tens, so that's 35 copies of 1024, and each copy beats 1000."
5. NICE: **sol2 L10, pill overlaps the dimmed rows** (`close estimate → trap it above and below` sits on `1024^{35} > 1000^{35}`
   and `8192^{25}` rows). Fade both columns to opacity ≤ 0.12 at L10 and give the pill a white backing card (padding 28 px,
   radius 24, shadow), or move the pill to y = 420 and fade columns the same way.
6. NICE: **captions mix glyph styles in superscripts** (full-size check, frame 4480: "2³⁵⁰" draws ³ in bold Nunito, ⁵ in a thin
   fallback serif, ⁰ bold again; same in 10¹⁰⁰, 2³²⁵, 10⁵⁰, 2¹⁵⁶). Nunito lacks U+2070–2079 except ¹²³. Fix in the caption
   renderer: wrap runs of superscript chars in `<sup>` with normal digits (font-size 0.6em, Nunito), or drop the superscript
   captions map and write "2^350" style. Likely affects the whole batch; fix once in lib.
7. NICE: **sol1-climb, "300" printed twice** (dot label above the line and tick label below). Drop the dot label when it equals
   a tick label (keep the 325 / 351 dot labels).

Also NICE (wording only, no fix item needed if time is short): the intro hook "Merritt starts at one, and each day doubles it…"
echoes the near-twin's hook "Start at one and keep doubling". If the intro is re-voiced anyway: "Day one, Merritt's number
doubles once. Day two, twice. Day three, three times." (no size claim, no method).
Variant-answer L3 shows `2^{171} > 2^{170}` without saying it; optional: "One hundred seventy-one beats one hundred seventy,
and two to the one hundred seventieth is 17 copies of 1024. That beats ten to the fifty-first." (check caption ≤ 2 lines).

## Fixed
1. MUST sol1-climb where-from rows: done (24×25/2 = 300, 300 + 25 = 325 rows; number line y 650, choices 740; L1-L2 re-voiced).
2. traps L3 reworded ("seems to reach it"): done (cue 'exactly' -> 'reach').
3. sol1-target 333 working: done (L3 split into two lines; "100 zeros ÷ 3 ≈ 33 groups" row; cues re-indexed).
4. sol2 L3 where 35 comes from: done (350 = 35 × 10 row, re-voiced).
5. sol2 L10 pill overlap: done (columns fade to 0.1, white backing card).
6. caption superscript font: skipped (orchestrator override, shared lib).
7. duplicate 300 dot label: done.
Optional intro / variant-answer rewording: skipped. Chapters re-copied into meta.json (new total about 5:15).
