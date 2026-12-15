# Build brief: 2026-12-14-three-rounded-percents

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-043` (difficulty 5). Answer **13** (third
choice, index 2, Choice C). Variant (21% / 29% / 50%) answer **14**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-16-rounded-41-percent`** (one rounded percent, smallest class; it used a walker table and a
"mix two groups" mediant route). Same topic, different problem (three shares that must also add up). Keep visuals
DIFFERENT: no table grid of rows like that video; use the "window strip" number line and the "step ruler" below. Never
use mediants / "mixing" here.

Bank prompt (verbatim on the question card): "Every student in a class chose exactly one favorite: pizza, tacos or pasta.
Rounded to the nearest whole percent, \(31\%\) chose pizza, \(23\%\) chose tacos and \(46\%\) chose pasta. What is the
smallest possible number of students in the class?"
Choices (in this order, lettered A–E): 7, 10, 13, 26, 100.

Hook pattern: **surprise claim** (assigned), with the assigned name Wynn: "Wynn claims three rounded percents are enough to
find the smallest class. Really?" No size claim, names no method, rules out no choice.

## Food colors (fixed everywhere)
Pizza = amber `#f5a524`, tacos = secondary purple `#7b61ff`, pasta = primary green `#0cc281`. Small food icons
(simple flat pizza slice / taco / pasta bowl, drawn as SVG) may label the three shares. Soccer / basketball / swimming in
the variant reuse the same three colors (soccer amber, basketball purple, swimming green).

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s: both appear together at question L1 ("Hi, I'm Vantee.").
- Pre-pause (intro, question, asked, try1): no class size, no fan counts (4, 3, 6), no 22.5 / 23.5 window, no "one
  quarter". **Never draw student icons, a crowd, or a 100-cell grid before the reveal** (a crowd count or a 10×10 grid
  would act as a ruler or push the 100 trap). The only figure is the percent bar (below), percent widths only.
- Never show 13 as an answer, a ✓ on the 13 chip, or "4 + 3 + 6 = 13" before check L4. 13 first appears in table L4
  (as a class-size marker, not as the answer).
- Never show the variant's answer 14, "3, 4, 7" or the soccer window before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX ≥ 56 px. Use `\dfrac` for fractions (never `\tfrac`). No chained equations: one `=` per row
  except "value ≈ percent → rounds to" rows written as `\dfrac{3}{13} \approx 23.08\% \to 23\%`.
  On screen show the half-window as `22.5\%` and `23.5\%` (the voice says "twenty-two and a half").
- Answer reveals (check L5, variant-answer L7): chime at the END of the line; the reveal line's caption is alone.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`.

## Shared visual 1: the percent bar
A horizontal bar 1200 × 90 px, three segments with widths proportional to 31 / 23 / 46 (372 / 276 / 552 px), in food
colors, labels "31%", "23%", "46%" inside, food icons above. Percent-scale is fine: it shows no class size.

## Shared visual 2: the window strip (Solution 1, variant-answer)
A number line from 18% to 27% (≈ 1400 px wide, y ≈ 520), ticks every 1%. The window [22.5%, 23.5%) is a purple band
(closed dot at 22.5, open dot at 23.5) labelled "rounds to 23%". Each tested class drops a marker onto the line: a pin
labelled with the fraction (`\dfrac{1}{4}` = 25%, `\dfrac{1}{5}` = 20% …); red if it lands outside the band, green if inside.
Arrows "too high" (right of band) / "too low" (left). Variant: same strip with the band at [20.5%, 21.5%), amber.

## Shared visual 3: the step ruler (Solution 2)
A vertical-free horizontal ruler 0%–50% (y ≈ 480), with tick marks at every multiple of 100/n for the tested class size n
(7 → ticks at 14, 29, 43; 10 → 10, 20, 30, 40, 50; 13 → 8, 15, 23, 31, 38, 46). The 23% target is a dashed purple line
through the ruler. Ticks "step" in one at a time from 0 (one step per student). Ticks that skip past 23 flash red.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the percent bar big, center; a speech bubble "Wynn: these are enough to find the smallest class!" (short
text) with a small "Rounded!" tag on the bar. On "Really?" a purple "?" pops. Numbers: 31, 23, 46 (on the bar; 3 is said
as "three" percents: show "3 rounded percents" in the bubble or omit — the caption carries it).

### question, 4 lines
Bar shrinks to the top (y ≈ 150, scale 0.6). Prompt card + A–E choice row appear on L1 (by ~8 s).
- L2: highlight "exactly one favorite: pizza, tacos or pasta". Numbers: none.
- L3: highlight "Rounded to the nearest whole percent", 31%, 23%, 46%. Numbers: 31, 23, 46.
- L4: highlight "smallest possible number"; choice chips pulse one by one as said: 7, 10, 13, 26, 100.

### asked, 2 lines
"What we know" panel.
- L1: row "Rounded → each percent is only CLOSE to the real share". Numbers: none.
- L2: two goal rows: "all 3 shares round right" and "pizza + tacos + pasta = everyone". Numbers: 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row visible.

### window (chapter "Solution 1: start with tacos"), 4 lines
- L1: the window strip appears (no band yet), 23% marked. Numbers: 23.
- L2: the purple band grows from 22.5% to 23.5% (closed / open dots). Labels `22.5%`, `23.5%`. Numbers: 22.5, 23.5.
- L3: the percent bar (top) highlights the taco segment (others dim). Tag "smallest share → fewest fans to try". Numbers: none.
- L4: row `23\% < 25\% = \dfrac{1}{4}`; then a note "class ≈ a bit more than 4 × taco fans". Numbers: 23, 25 (shown as
  1/4, said "one quarter"), 4.

### table, 5 lines
Left: a small "taco fans" counter (purple chip). Pins drop onto the window strip.
- L1: chip "0 fans → 0%" (grey), then chip "1 fan"; pin `\dfrac{1}{4}` lands at 25% (red, "too high"). Numbers: 0, 1, 4, 25.
- L2: pin `\dfrac{1}{5}` lands at 20% (red, "too low"). A bracket between the 4 and 5 pins: "no class size in between".
  Numbers: 5, 20.
- L3: clear pins (keep faint ghosts). Chip "2 fans": pin `\dfrac{2}{8}` at 25% (red), pin `\dfrac{2}{9}` at 22.2% labelled
  "→ 22%" (red, just left of band). Numbers: 2, 8, 25, 9, 22.
- L4: chip "3 fans": pin `\dfrac{3}{12}` at 25% (red), pin `\dfrac{3}{13}` at 23.08% lands INSIDE the band (green, small
  motion beat; label "→ 23%"). Numbers: 3, 12, 25, 13, 23.
- L5: row `\dfrac{4}{12} \approx 33\%` (red, off the right end of the strip with an arrow "way too high"), note
  "fewer students → even higher". Numbers: 12, 4, 33.

### check, 5 lines
Three columns in food colors, each a fraction pill over 13:
- L1: pizza: `\dfrac{4}{13} \approx 30.8\% \to 31\%` ✓ (green tick). Numbers: 4, 13, 31 (30.8 is shown small, grey: OK as
  the unrounded value; if the reviewer objects, show only `\dfrac{4}{13} \to 31\%`).
- L2: tacos `\dfrac{3}{13} \to 23\%` ✓, pasta `\dfrac{6}{13} \to 46\%` ✓. Numbers: 3, 23, 6, 46.
- L3: row `4 + 3 + 6 = 13`, the percent bar (top) splits into 13 equal cells colored 4 / 3 / 6 (first student-count
  visual allowed now). Numbers: 4, 3, 6, 13.
- L4: lead-in, no new numbers; the choice row returns.
- L5: chip C (13) turns green with ✓, strong motion beat, chime at line end. Numbers: 13.

### sol2 (chapter "Solution 2: test the choices"), 7 lines
The step ruler, with the choice row small at top; the chip being tested is outlined.
- L1: choice row; arrow "smallest → biggest" over 7, 10, 13. Numbers: none new (chips already shown).
- L2: chip 7 outlined; caption pill "1 student ≈ 14%". Numbers: 7, 14.
- L3: ticks step in: 14%, then 29% (`\dfrac{2}{7} \approx 29\%`); the purple 23% line sits between them, flash red
  "skipped!". Numbers: 1, 14, 2, 29, 23.
- L4: chip 10; ruler resets; ticks 10, 20, 30 step in; 23 line flashes red "skipped again". Numbers: 10, 20, 30, 23.
- L5: chip 13; pill "1 student ≈ a bit under 8%" (show "< 8%"); ticks step in small. Numbers: 13, 8.
- L6: ticks 3, 4, 6 glow in food colors at ≈23, ≈31, ≈46 (labels "3 → 23%", "4 → 31%", "6 → 46%"). Numbers: 3, 23, 4, 31, 6, 46.
- L7: "When to use it" pill: "Timed test, choices listed. Solution 1 also rules out sizes not listed." Numbers: none.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; voiced card at full opacity.
- L1–L2 (A 7, B 10): two cards side by side, each with its mini step ruler showing 23 skipped; tag "stopped too early";
  L2 adds an arrow "keep going → 13". Numbers L1: 7, 10. L2: 23, 13.
- L3–L4 (D 26): card with `\dfrac{8}{26}, \dfrac{6}{26}, \dfrac{12}{26}` → 31%, 23%, 46% (small green ticks: they DO fit),
  then L4 row `26 = 2 × 13` and tag "fits, but not the smallest" (card stays red-bordered as a wrong choice).
  Numbers L3: 26, 8, 6, 12. L4: 13 (26 already shown).
- L5–L6 (E 100): card "1 student per percent"; L6 row `31 + 23 + 46 = 100` with ticks, then a tag "rounding gives
  wiggle room → far fewer fit". Numbers L5: 100. L6: 31, 23, 46.

### variant (chapter "Your turn: three sports"), 3 lines
Variant card: a percent bar 21 / 29 / 50 (widths 252 / 348 / 600 of 1200 px) in the variant colors with sport icons
(ball, hoop, wave). L1: "every student picked exactly one sport". L2: labels 21%, 29%, 50% highlight. L3: "Smallest
possible number of students?". No choices, no hints. Numbers: 21, 29, 50.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three sports: the answer"), 7 lines
Window strip again, range 17%–26%, amber band [20.5%, 21.5%).
- L1: soccer segment highlighted; band grows; labels `20.5%`, `21.5%`. Numbers: 20.5, 21.5.
- L2: "1 fan": pins `\dfrac{1}{4}` 25% (red), `\dfrac{1}{5}` 20% (red). Numbers: 1, 4, 25, 5, 20.
- L3: "2 fans": pins `\dfrac{2}{9}` → 22% (red), `\dfrac{2}{10}` 20% (red). Numbers: 2, 9, 22, 10, 20.
- L4: "3 fans": pin `\dfrac{3}{14}` → 21% inside the band (green). Numbers: 3, 14, 21.
- L5: `\dfrac{4}{14} \to 29\%` ✓ (purple), `\dfrac{7}{14} = 50\%` ✓ (green). Numbers: 4, 14, 29, 7, 50.
- L6: lead-in, no new numbers.
- L7: big green "14 students" badge, chime at line end. Numbers: 14.

### recap (chapter "Recap"), 2 lines
- L1: card "A rounded percent is a WINDOW. Test small classes until every share fits." with a mini window strip icon.
  Numbers: none.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="See you soon!" />`. Spoken sign-off: "Next time a poll shows percents,
  guess the smallest crowd behind it. See you soon!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Few Kids?"**. Figure: the percent bar big (31% / 23% / 46%, food icons),
with a "rounded" stamp. Never 13, no choice row, no student icons count, no window numbers.

## Title + thumb options (picked #1)
1. `31%, 23%, 46%: Smallest Possible Class? | AMC 8 Percents` + "How Few Kids?" ← picked: the problem's own numbers
   lead, and it reads differently from the near-twin's "Rounded to 41%: How Small Can the Class Be?".
2. `Pizza 31%, Tacos 23%: Fewest Students? | AMC 8 Percents` + "Only Rounded!" (runner-up: drops pasta's 46%, so the
   problem looks incomplete).
3. `Wynn's Lunch Poll: How Many Students? | AMC 8 Percents` + "Rounded Percents?" (no number in the hook).
4. `Rounded Percents, Smallest Class? | AMC 8 Percent Problem` + "31 · 23 · 46" (too close to the near-twin title).
5. `Three Rounded Percents: Find the Class Size | AMC 8 Percents` + "Enough Clues?" (vaguer, "find" is weak).

## meta.json
Written at `videos/2026-12-14-three-rounded-percents/meta.json` (chapters go in by the builder).
