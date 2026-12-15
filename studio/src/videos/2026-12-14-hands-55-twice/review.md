# Review: 2026-12-14-hands-55-twice (independent, Opus)

**Math: correct.** Re-solved blind: at 7:00 the gap is 210°, closing at 5½°/min; 155/5½ = 28 2/11, 265/5½ = 48 2/11, both before 8:00,
difference 20 (B). Shortcut 110/5½ = 20. Variant: 5:00 gap 150°, 106/5½ ≈ 19.27, 194/5½ ≈ 35.27, difference 88/5½ = 16. `verify.py` passes.
All trap stories are true as spoken (A 55/5½ = 10; C 110/5 = 22, and ½ × 20 = 10° is really lost; E 220/5½ = 40; D 30 × 5½ = 165 > 110).
No leaks found: before the pause the clock stays at 7:00 and nothing shows 20/110/150/210; no readout ticks through 20; the variant shows only
the 5:00 clock until try2 ends. Packaging is fine: intro 6.97 s; question card + choices up at 6.97 s; total 5:01; chapters 0:00/0:50/2:32/3:08/
3:55/4:15/4:42 match timeline.json, each ≥ 10 s; title is 57 chars, ends "| AMC 8 Clock Angles", no answer; thumb "Minutes Apart?" shares no word
with the title, reads at phone size, shows 7:00 only; description has "(Level 5 of 5)"; pinned_comment is present; meta.json is valid.
The hook (Hiro, real-world setup) doesn't clash with hooks.txt. Near-twin `2026-11-29-clock-right-angles`: different visuals (gap wedge +
race strip), no copied wording.

## Fixes

1. **MUST: sol1-first L6, overlap.** The "11" denominator of `310 ÷ 11 = 28 2/11` (row y=575, it ends at about y=720) is cut by the top
   of the "1st moment 7:28 + 2/11 min" chip (y=715). In `First` (Composition.tsx ~l.436–450), tighten the rows: `155 \div 5½` y=335 → 320,
   `= 310 \div 11` y=490 → 470, `310 \div 11 = 28 2/11` y=575 → 545, the 1st-moment Chip y=715 → 705 (it ends about y=837 < 860).
   Check with `--frames 3580`.
2. **MUST: recap L2, clipped pill.** In the `then ÷ 5 1/2` Chip (Recap, ~l.669) the `\dfrac{1}{2}` sticks out of the pill outline, top and
   bottom. Replace the Tex with plain text like the pill above it: `<span>then ÷ 5½</span>` (Chip size 56), or keep the Tex and give the
   Chip vertical padding of at least 40 px. Check with `--frames 8855`.
3. **MUST: traps L4 (C 22 card), clipped row.** The "2" of `\dfrac{1}{2} × 20 = 10° lost!` sits on the card's red bottom border (card is
   340 px tall, row y=190, the row is about 150 px tall). Move that `R` from y=190 to y=172 (it ends about y=322, inside the 334 px inner
   edge). Leave "5½ → 5 ?" at y=115. Check with `--frames 6470`.
4. **MUST: sol1-first L1 caption reads "At 7o'clock".** caption_digits dropped the space. In narration.json add
   `"captions": {"At seven o'clock, the minute hand points at the twelve, and the hour hand points at the seven.": "At 7 o'clock, the minute hand points at the 12, and the hour hand points at the 7."}`
   and rebuild only the timeline with tts.py (no new voice).
5. **NICE: sol1-first L6 caption "just after 7 28".** Add a caption override in the same `captions` block:
   `"That's twenty-eight and two over eleven minutes, just after seven twenty-eight."` → `"That's 28 and 2/11 minutes, just after 7:28."`
6. **NICE: sol1-second L4–L5, the cancel doesn't read as a cancel.** The red strikes on the two `2/11` lie exactly on the fraction bars,
   so they look like red fraction bars. Make each strike a diagonal slash across the whole fraction (rotate about −55°, length about 1.4× the
   fraction height, centred on the fraction), or render both terms as `\cancel{\dfrac{2}{11}}`.
7. **NICE: traps, struck rows read as ":".** The horizontal strike (`top: 50%`, rotate −2°) hides the bar of every ÷, so the struck rows read
   "55 : 5½ = 10", "110 : 5 = 22". Rotate the strike to −6° (so it crosses the ÷ at an angle) or set `top: '42%'`.
8. **NICE: recap L3 sign-off is nearly a copy of `2026-12-01-hands-race-to-twelve`** ("Next time you glance at a clock near the hour,
   race the hands in your head"), and "Happy chasing!" echoes "Enjoy the chase!" (`2026-12-01-hands-opposite-after-four`). Three clock
   videos in two weeks with the same closer reads as a template. Re-voice recap L3 as "Wind a toy clock to seven, and race the hands
   yourself. See you at the next tick!" and set `SignOff text="See you at the next tick!"`.
9. **NICE: sol2 L6, crowded.** "When to use it" wraps to 2 lines, and "themselves" ends about 35 px above the "1st moment" chip. Shorten the
   text to "time BETWEEN two moments, not the moments", which is what the voice says and fits on one line.
10. **NICE: variant-answer layout.** In L1–L4 everything sits in the left third (x 40–700) and the right two-thirds are empty. In L5 the
    "inside 5:00–6:00 ✓" label floats top-left (x=560, y=330), far from the clock and its tags. Move that label to centre x=1480, y=170
    (above the clock, whose top is at y=240), so the check reads as one group: clock + ≈5:19 + ≈5:35 + ✓.

## Fixed
1. done (First rows tightened, chip y=705)
2. done (recap pill is plain text "then ÷ 5½")
3. done (C 22 row y=172)
4. done (caption override, no new voice)
5. done (caption override)
6. done (slash diagonal across each 2/11 via `slash` flag in R)
7. done (strike rotation -6deg)
8. done (recap L3 re-voiced, SignOff "See you at the next tick!", hooks.txt row updated)
9. done (sol2 L6 label shortened to one line)
10. done (variant-answer check label moved to x=1480, y=170)
Duration 302.3 s (unchanged chapters), voice check + name_check pass, words.json rebuilt, all 12 sheets read, no FAILED.
