# Build brief: 2026-11-29-third-lap-average

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-436` (difficulty 5). Answer **12 m/s**
(fourth choice, D, index 3). Variant (Jade: laps at 3 and 4 m/s, target average 4) answer **6 m/s**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with overrides in `captions` for fractions (1/4, 1½, 1⅕, ¾) and "one"→"1".
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Pia runs 3 laps of a track. She runs the first lap at 4 meters per second and
the second lap at 6 meters per second. How fast must she run the third lap so that her average speed for all 3 laps is
6 meters per second?"
Choices (in this order, lettered A–E, unit "m/s" on the row label, not on each chip): A 6, B 8, C 10, D 12, E 16.

Hook pattern: **person + question** ("Pia started her run slow. How fast must her last lap be to average six?"). It makes no
size claim, rules out no choice and names no method.

## Global rules
- Never show or say 12 (as anything) or put a ✓ on D before sol1-reveal L2. Solution 1 uses a **36 m** lap on purpose so
  that "twelve" is first heard in the reveal; the 12 m lap only comes in sol1-any-lap (after the reveal).
- The pre-pause scenes (intro, question, asked, try1) show NO lap length, no times, no speed bars, nothing about 8 being
  wrong. The definition row in `asked` L2 is fine.
- Never show the variant's answer 6 m/s, "2 s left" or the 9 s budget before variant-answer. The variant / try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` for fractions. Rows end before x ≈ 1880.
- Answer reveals (sol1-reveal L2, variant-answer L4): chime at the END of the line, strong motion beat.
- Trap cards red `#ef4343`; correct green `#21c45d`.
- Units: speeds "m/s", times "s", lengths "m".

## Figure: the track (not to scale on purpose, no lengths)
A stadium-shaped track (two straights + two semicircles), centre (960, 430), straight length 700, radius 200 (outer edge),
lane width 60, light grey `#e8e8e8` with a white lane line, a start/finish line on the bottom straight at x = 960.
Three lap tags float around it: "Lap 1: 4 m/s" (top-left, (420, 190)), "Lap 2: 6 m/s" (top-right, (1500, 190)),
"Lap 3: ? m/s" (bottom-right, (1500, 700), purple `#7b61ff`, pulsing "?"). A target pill "Average: 6 m/s" at (960, 430)
inside the track. A small runner dot (primary `#0cc281`) on the start line.
**No speed bars or time bars before the pause**: bar lengths for 4 and 6 would act as a ruler for "?". The track has no
lengths. Nothing else to keep off-scale.

## Shared visual after the pause: the time strip
A horizontal timeline at y ≈ 760, x 260 → 1660, **to scale**. Solution 1 (36 m lap): 1 s = 50 px, segment Lap 1 = 9 s
(450 px, teal), Lap 2 = 6 s (300 px, purple), budget bracket 18 s (900 px), Lap 3 = the 3 s rest.
From sol1-any-lap on (12 m lap): 1 s = 150 px, Lap 1 = 3 s, Lap 2 = 2 s, budget 6 s (900 px). Tick labels in seconds.
The 12 m strip is reused in traps (the lap 3 segment changes length per trap; the budget bracket stays).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the track figure big (scale 1) with the three lap tags and the target pill. The runner dot jogs slowly along lap 1.
A small "Guess first?" feel: the "?" on lap 3 pulses on "How fast". Numbers: 6 (target pill; 4 and 6 on the lap tags are
on screen from frame 0 as part of the figure).

### question, 5 lines
L1 ("Hi, I'm Vantee."): track shrinks to the left half (scale 0.6, centre (520, 380)); the **full prompt card** appears on
the right (x 1000–1860) AND the **choice row** (A 6 · B 8 · C 10 · D 12 · E 16, "m/s") under it at y ≈ 800, both by ~6 s
(full question + choices on screen by ~8 s).
- L2: highlight "3 laps". Numbers: 3.
- L3: highlight "first lap at 4 meters per second" and "second lap at 6 meters per second". Numbers: 4, 6.
- L4: highlight "average speed for all 3 laps is 6 meters per second". Numbers: 3, 6.
- L5: each chip pulses as it is read: 6, 8, 10, 12, 16.

### asked, 2 lines
"What we know" panel.
- L1: the three laps of the track glow in turn with an "=" between three identical lap arcs; tag "length: ?".
- L2: row `average speed = \dfrac{\text{total distance}}{\text{total time}}`. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-budget (chapter "Solution 1: pick a lap length"), 6 lines
Track (small, top-left) gets a "36 m" tag per lap from L2.
- L1: "lap length = ?" tag on the track blinks. No numbers.
- L2: the "?" becomes "36 m"; two small ✓ next to "4" and "6" ("both go into 36"); don't show the quotients yet.
  Numbers: 36, 4, 6.
- L3: row `36 m ÷ 4 m/s = 9 s`; the time strip appears with the Lap 1 segment (9 s). Numbers: 36, 4, 9.
- L4: row `36 m ÷ 6 m/s = 6 s`; Lap 2 segment (6 s) appended. Numbers: 36, 6.
- L5: rows `3 × 36 = 108 m`, `108 ÷ 6 = 18 s`; the "budget 18 s" bracket draws over the strip. Numbers: 3, 108, 6, 18.
- L6: row `9 + 6 = 15 s`; the leftover 3 s gap on the strip glows purple with label "3 s left!". Numbers: 9, 6, 15, 3.

### sol1-reveal, 3 lines
- L1: the runner dot zips round the whole lap-3 arc in one quick beat; row `36 m in 3 s` (already shown numbers). No 12.
- L2: big `12 m/s`; the D chip turns green with ✓ (strong motion beat, chime at line end). Numbers: 12.
- L3: row `108 m ÷ 18 s = 6 m/s` with a green ✓. Numbers: 108, 18, 6.

### sol1-any-lap, 3 lines
Swap to the 12 m strip (1 s = 150 px).
- L1: lap tag "12 m"; segments Lap 1 = 3 s, Lap 2 = 2 s. Numbers: 36, 12, 3, 2.
- L2: rows `3 × 12 = 36 m`, `36 ÷ 6 = 6 s` (budget bracket), leftover 1 s glows. Numbers: 3, 36, 6, 1.
- L3: row `12 m in 1 s = 12 m/s` green. Numbers: 12, 1.

### sol2 (chapter "Solution 2: seconds per meter"), 8 lines
Visual: three equal lap bars stacked (Lap 1/2/3), each cut into many 1 m tiles; one tile per lap is highlighted.
- L1: title pill "seconds per meter". No numbers.
- L2: rows `4 m/s → \dfrac14 s per meter`, `6 m/s → \dfrac16 s per meter`. Numbers: 4, 1/4, 6, 1/6.
- L3: the three highlighted tiles (one per lap) lift out and join into a 3-tile "piece"; ghost copies show the run = many such
  pieces. Numbers: 1.
- L4: row `3 m at 6 m/s: \dfrac36 = \dfrac12 s`. Numbers: 3, 6, 3/6, 1/2.
- L5: row `\dfrac14 + \dfrac16 = \dfrac5{12}`. Numbers: 1/4, 1/6, 5/12.
- L6: row `\dfrac12 = \dfrac6{12}`, then `\dfrac6{12} − \dfrac5{12} = \dfrac1{12}` on the Lap 3 tile. Numbers: 1/2, 6/12, 1/12.
- L7: row `1 m in \dfrac1{12} s → 12 m/s` green. Numbers: 1/12, 12.
- L8: "When to use it" pill: "equal laps, no friendly length". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its chip ("B 8" etc.); the voiced card at full opacity, others dimmed. Use the
6 s budget strip (Lap 1 = 3 s, Lap 2 = 2 s) and redraw only the Lap 3 segment per trap, to scale; the part past the budget
line is red.
- L1–L3 (B, 8; bank note): L1 row `(4 + 6 + 8) ÷ 3 = 6` labelled "average of the speeds" (the sum is true: never strike the row; at the end of L3 strike the B chip / card header instead). Numbers: 8, 4, 6.
  L2: the strip's Lap 1 segment (3 s) vs Lap 2 (2 s) pulse: "more time at 4 m/s". No new numbers.
  L3: Lap 3 segment `12 ÷ 8 = 1½ s`; total `6½ s` overshoots the 6 s budget in red; strike the B chip. Numbers: 8, 12, 1½, 6½.
- L4–L6 (A, 6): L4 card "run at the target = on target?". Numbers: 6.
  L5: a ghost runner (grey) at 6 m/s: its lap 1 = 2 s vs Pia's 3 s, gap "1 s behind". Numbers: 6, 12, 2, 1, 3.
  L6: Lap 3 at 6 = 2 s; total `3 + 2 + 2 = 7 s` past the budget in red; the 1 s gap never closes. Numbers: 6, 7, 3, 2.
  (Spoken: "seven seconds in all"; showing `3 + 2 + 2` reuses numbers already on screen.)
- L7 (C, 10): Lap 3 `12 ÷ 10 = 1⅕ s`, a thin red sliver past the budget line, "> 1 s". Numbers: 10, 12, 1⅕.
- L8 (E, 16): Lap 3 `12 ÷ 16 = ¾ s`, the strip ends before the budget line (amber gap), tag "average > 6". Numbers: 16, ¾, 6.
  (Showing `12 ÷ 16` adds no new number: 12 and 16 are on screen.)

### variant (chapter "Your turn: Jade's bike laps"), 2 lines
A new track (same shape, amber accent), bike icon. Tags "Lap 1: 3 m/s", "Lap 2: 4 m/s", "Lap 3: ? m/s", target pill
"Average: 4 m/s". L1: lap tags; L2: target pill. Numbers: 3, 4 / 4. No choices, no time strip, no lengths.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Jade's laps: the answer"), 5 lines
Time strip to scale (1 s = 100 px, budget 9 s = 900 px).
- L1: "12 m" lap tag; segments `12 ÷ 3 = 4 s`, `12 ÷ 4 = 3 s`. Numbers: 12, 4, 3.
- L2: rows `3 × 12 = 36 m`, `36 ÷ 4 = 9 s` budget bracket. Numbers: 3, 36, 4, 9.
- L3: row `9 − 4 − 3 = 2 s`, the 2 s gap glows; "12 m in 2 s". Numbers: 9, 4, 3, 2, 12.
- L4: big `6 m/s` green, chime at line end. Numbers: 6.
- L5: red row `(3 + 4 + 5) ÷ 3 = 4` labelled "averaging speeds → 5 (trap)"; strike a "5 m/s" tag, not the true row. Numbers: 5 (3, 4 already on screen).

### recap (chapter "Recap"), 3 lines
- L1: card "A target average speed fixes the total time." No numbers.
- L2: card "time budget − time used = time for the last lap" (the 6 s strip in miniature, no numbers on it).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep running!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Slow Start. Fix It?"**. Figure: the track, big, with lap tags "4 m/s", "6 m/s",
"? m/s" (purple) and the target pill "avg 6 m/s". Never 12, no choice row, no time strip.

## Title / thumb pairs (picked: #2)
1. `Pia's Slow Start: How Fast Must Lap 3 Be? | AMC 8 Average Speed` (63, too long) / "Target: 6 m/s"
2. **`4 m/s, Then 6 m/s: How Fast Is Lap 3? | AMC 8 Average Speed`** (59) / **"Slow Start. Fix It?"**
3. `Average 6 m/s Over 3 Laps: Last Lap Speed? | AMC 8 Average Speed` (64, too long) / "Slow Start?"
4. `Think the Last Lap Is 8 m/s? | AMC 8 Average Speed` (50) / "Average the Speeds?"
5. `Save Pia's Average: How Fast Is Lap 3? | AMC 8 Average Speed` (60) / "4, 6, then ?"
#2 beat #5: the problem's own numbers lead (concrete beats a name), and it fits 60 with "AMC 8 Average Speed" intact;
#4 names the trap but puts a choice in the title.

## meta.json
Written at `videos/2026-11-29-third-lap-average/meta.json`; the builder adds the chapter lines from `tts.py` before
"Sound effects: Freesound (CC0)." if used.
