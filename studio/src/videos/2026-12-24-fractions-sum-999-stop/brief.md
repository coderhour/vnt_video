# Builder brief: 2026-12-24-fractions-sum-999-stop

Question `amc_practice_amc10_number_theory_template:c1-924` (AMC 10-style, level 4). Choices A 3 | B 4 | C 5 | D 6 | E 9. Answer **C, 5** (b = 500, 512, 625, 640, 800).
Variant: a + b = 333 → **4** (b = 200, 250, 256, 320). `verify.py` asserts everything on screen. 58 lines. L0 = first line of a scene.
Hook pattern: surprise (478 of the 499 decimals never end; keep that number off screen).
Title: "499 Fractions: Which Ever End? | AMC 10 Terminating Decimals" (60 chars). **Thumb hook: "Stops or Loops?"** (beat the runner-up "Is 500 In?": it needs no context and the figure sets it up at once).
Other pairs considered: "Which Fractions Stop? a + b = 999" + "Is 500 In?"; "The Sum Is 999: Which Decimals Stop?" + "Forever?"; "Simplest Form for Free: a + b = 999" + "Check All 499?"; "Doubling Never Jumps Over 500" + "One Per Row?".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never show 5 as a count, the full list of five bottoms, or a highlighted choice C before `sol1-table` L6. (The plain choices row on the question card is fine.) No live "found" counter. 625 and 374/625 may appear from `sol1-rule` L3 as an example only: don't call it "one of the answers".
- `sol1-window` shows 500 and 998 as window ends only; don't mark 500 as a hit until `sol1-table` L4.
- Variant: never show 4 as a count or any of 200, 250, 256, 320 before `variant-answer`.
- Colours everywhere: a factor 2 = purple `#7b61ff` tile, a factor 5 = amber tile, the window 500–998 = light green band, a hit = solid green `#0cc281`, out/too big = grey (red only on trap cards).
- Repeating decimals always end with "…" and are cut, never rounded. Decimals that stop get a "stops" end bar. Use `\dfrac`, digits ≥ 48 px. Stage above y = 860. Captions run to 100 characters: check for 3-line captions.
- Doubling table (used in sol1-table, sol2, traps), one row per start:
  - 1: 1 2 4 8 16 32 64 128 256 **512**
  - 5: 5 10 20 40 80 160 320 **640**
  - 25: 25 50 100 200 400 **800**
  - 125: 125 250 **500**, then 1000 (out)
  - 625: **625**, then 1250 (out)

## Scenes
**intro** (figure from frame 0): four rows, fraction = decimal: `1/998 = 0.001002004008…`, `2/997 = 0.002006018054…`, `3/996 = 0.003012048192…`, `4/995 = 0.004020100502…` (y 150, 290, 430, 570), then "⋮" and a last row `499/500 = ?` (y 760, no decimal). L0: chip "499 fractions", digits keep running off to the right edge. L1: a big "Which ones stop?" chip pulses.
**question**: full card up by ~8–10 s: "How many fractions a/b with positive integers a < b and a + b = 999 are in simplest form and equal a terminating decimal?" plus choices row. L0 Mark "a < b", L1 Mark "a + b = 999", L2 Mark "simplest form" then "terminating decimal". L3 name line, no wordmark.
**asked**: L0 strips `1/2 = 0.5` (end bar, "stops = terminating") and `1/3 = 0.3333…` ("never stops"). L1 bar of length 999 split into a short part a and a longer part b, label `a + b = 999, a < b` (draw b longer; no numbers). L2 `333/666 = 0.5`, then `= 1/2`, red cross "stops, but not simplest form" ("this one" = 333/666, so it must be on screen when the sentence starts).
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-rule** (chapter "Solution 1: Build the bottoms"): L0 row `\dfrac{?}{10}, \dfrac{?}{100}, \dfrac{?}{1000}, …`. L1 factor tiles: 10 = 2×5, 100 = 2×2×5×5, 1000 = 2×2×2×5×5×5. L2 a few tiles fade away; rule card "stops → simplest bottom = only 2s and 5s". L3 the arrow becomes two-way; `\dfrac{374}{625}`, 625 = 5×5×5×5 (4 amber tiles). L4 `\dfrac{374 × 16}{625 × 16}`, 16 = 2×2×2×2 (4 purple tiles, each pairing with one 5 into a 10). L5 `= \dfrac{5984}{10000} = 0.5984`, end bar.
**sol1-free**: L0 card "In simplest form? Check them all?". L1 the a/b bar from `asked`, cut into equal blocks of size k: a = whole blocks, b = whole blocks, so the sum = whole blocks (use 3 + 5 blocks labelled k, marked "example picture"; no numbers). L2 `999 = 3 × 3 × 3 × 37`. L3 b's tiles "only 2s and 5s" vs 999's tiles 3, 3, 3, 37: no matching tile; "a and b share nothing". L4 stamp "simplest form: free!" with a check. L5 separate grey "different sum" card: `1000 = 2×2×2×5×5×5`, tag "has 2s and 5s: check!". L6 on that card: `375 + 625 = 1000`, `\dfrac{375}{625} = \dfrac{3}{5}`.
**sol1-window**: number line 0 to 1100 to scale (x = 160 + 1.45·value, so 500 → 885, 998 → 1607, 1000 → 1610), y ~560. L0 mark half of 999, "499.5" (small tick), arrow "b is bigger". L1 left end tick 500 with `499/500` above. L2 right end tick 998 with `1/998` above; the green band fills 500 to 998, label "window for b". Both ends included.
**sol1-table**: left-aligned rows at y 170, 300, 430, 560, 690; row header (start number + its amber 5 tiles: none, 5, 5×5, 5×5×5, 5×5×5×5) at x 120–400; cells step right with ×2 arrows. The row of 1 has 10 cells: about 130 px each from x 420 to 1720. Small band reminder "window 500–998" top right.
 L0 row 1 fills by doubling, stops before 512. L1 512 lands solid green; ghost 1024 greyed "too big". L2 row 5 to 640. L3 row 25 to 800. L4 row 125: 250, 500 green with "edge: counts!", ghost 1000 grey. L5 row 625 green at once; then a crossed `5×5×5×5×5 = 3125 too big` below (y ~800). L6 the five green cells pulse, five fractions 487/512, 359/640, 199/800, 499/500, 374/625 at the row ends if they fit (else skip), badge "C  5", chime at END of the line.

**sol2-why** (chapter "Solution 2: One hit per row"): the table small with one green cell per row on L0. Then the number line with the band. L1 a sample hop 320 → 640 (label "×2"), bracket "below 500 → double below 1000". L2 the biggest case 499 → 998: lands on the band's last spot, "can't jump over". L3 inside case 500 → 1000 lands just outside, "double ≥ 1000: out".
 Note: 320 and 499 are just examples; 499 isn't in the table, so label it "biggest case: 499".
**sol2-count**: L0 only the row headers remain, each with one green dot. L1 starts 1, 5, 25, 125, 625 light up one by one, 3125 grey "above 998". L2 "5 rows → 5 fractions" with C, chime at line end. L3 card "Pick this one when window end ≈ 2 × window start" with "500 → 998".
**traps** (chapter "Common traps"), red cards, the five green tiles 500 512 625 640 800 on top; dim the missed ones:
 L0 A = 3: only 500, 640, 800 lit, "both a 2 and a 5?". L1 512 = 2×2×2×2×2×2×2×2×2 (nine 2s) and 625 = 5×5×5×5 light up with checks. L2 B = 4: 500 dimmed, then `499 < 500` check. L3 D = 6: a sixth red tile 1000, `999 − 1000 = −1` crossed. L4 E = 9: row 2 4 8 16 32 64 128 256 512, count 9. L5 under it: 640, 800, 500, 625 "missing 5s", and 2…256 struck "b < 500, so a > b".
**variant** (chapter "Your turn"): card "How many fractions a/b with positive integers a < b and a + b = 333 are in simplest form and equal a terminating decimal?" No choices. **try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `333 = 3 × 3 × 37`, stamp "simplest form: free". L1 window 167–332 with `166/167` and `1/332`. L2 rows 1 → … → 256, and 5 → … → 320. L3 rows 25 → 50 → 100 → 200, and 125 → 250. L4 625 grey "too big", then "4 fractions" (77/256, 13/320, 133/200, 83/250 optional), chime at line end.
**recap** (chapter "Recap"): L0 card "divides a and b → divides a + b" with `999 = 3 × 3 × 3 × 37`. L1 card "simplest form + stops → bottom = only 2s and 5s". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Stops or Loops?" at 96 px, "Loops" in red `#ef4343`. Figure: two big near-twin fractions side by side, `374/625` and `373/626`, each followed by `= 0.5…?`, with a stop bar icon and a loop arrow icon between them (don't say which is which). No answer, no choices, no other text.
