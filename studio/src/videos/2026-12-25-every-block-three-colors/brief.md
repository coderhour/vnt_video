# Builder brief: 2026-12-25-every-block-three-colors

Question: `amc_practice_amc10_counting_template:c3-014` (AMC 10, level 4)

Prompt: Each of the \(8\) squares of a \(2 \times 4\) grid (\(2\) rows and \(4\) columns) is painted red, white, or blue. In how many ways can the grid be painted so that every \(2 \times 2\) block of four squares contains all three colors?

Core trick: count column by column with two states (same-color column = "double", two-color column = "mix").

Choices A 384, B 576, C 588, D 720, E 984. Answer **720 (D)**. `verify.py` asserts every number and every sample painting below by brute force.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **surprise** (true: 3^8 = 6,561 paintings, and the rule removes more than half).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
59 lines, about 6:15; `caption_digits: true` + a `captions` map are in narration.json (if a line is reworded, update its key in the map).
Replace the line `CHAPTERS` in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title (49 chars): "How Many of 6,561 Survive? | AMC 10 Grid Coloring". Thumb hook: **"Think It's 588?"**
Pairs considered: (1) the chosen one; (2) "Every 2×2 Block Needs 3 Colors | AMC 10 Grid Coloring" + "Think It's 588?"; (3) "588 Ways? You Forgot Some! | AMC 10 Counting Problem" + "3 Colors Per Block";
(4) "One Tiny Rule, 6,561 Paintings | AMC 10 Grid Coloring" + "Think It's 384?"; (5) "Red, White, Blue: 8 Squares | AMC 10 Counting Problem" + "Every Block?".
(1) beats runner-up (4): it asks a question the viewer wants answered, and the thumb adds a different number, the trap.
Duplicate check: `2026-11-30-three-color-board` also needs three colors per 2×2 block, but its neighbors must differ, so squares are forced; here neighbors
may match and the two-state table is the whole idea. `2026-12-01-two-black-every-block` is two colors, row patterns. Neither is a number swap.

## Figure (screen px, y down)
- Main grid: squares of 180 px touching, x = 600…1320 (column k spans 600 + 180(k−1) … 600 + 180k), y = 200…560 (top row 200…380, bottom row 380…560).
- Red `#ef4343`, blue `#3b82f6`, white `#ffffff`, with a solid 4 px `#333` border on EVERY square. Letters R / W / B inside (≥ 48 px, color-blind safe).
  Unpainted = light grey `#e5e7eb`, blank, so it never looks like white.
- A "block" = purple `#7b61ff` 8 px outline around 4 squares; the three blocks sit at x = 600…960, 780…1140, 960…1320.
- Column samples are written top/bottom: R/W = red on top, white below. Valid paintings (use exactly these):
  - V1 R/W B/B W/R B/W (double in column 2)
  - V2 R/W B/R W/B R/W (no doubles)
  - V3 R/R W/B R/W B/R (double in column 1)
  - V4 R/R W/B R/R B/W (doubles in 1 and 3)
  - V5 R/R W/B R/W B/B (doubles in 1 and 4)
  - V6 R/W W/B B/R W/W (double in column 4)
- Invalid sample X: R/W W/R B/B R/W (its first block has only red and white; the other two blocks are fine).
- Type tags in all scenes: "double" in violet `#7b61ff`, "mix" in green `#0cc281`. Don't use red for tags or arrows: red is a paint here.
  Trap marks = a red ✗ plus the word, on cards away from the grid.
- Keep the stage above y ≈ 860. KaTeX, labels, and table digits ≥ 48 px.

## Global rules
- 720 appears before `sol1-total` line 1 only as choice D, never highlighted. The green badge and choice D highlight land on that line; chime at its END.
- Choice values A, B, E are not marked right or wrong before `traps`. 588 appears in the table at `sol1-table` line 4 as "mixes", with no badge and no tick.
- No running counter anywhere (it could pass through a choice value).
- Intro shows 6,561 only; never how many survive.
- The words "double" / "mix" and their tags do not appear before `sol1-types` lines 2 / 3. "×2", "×1", "×4" arrows not before the sol1-double / sol1-mix lines that derive them.
- Variant's 44 not before `variant-answer` line 3.
- Every finished painting on screen obeys the rule, except X (clearly marked ✗).
- Spoken = shown: each number in a line is on screen during that line.

## Scenes
**intro** ("The question", ≤ 8 s): main grid from frame 0, painted as X (no mark yet). Line 0: "3 × 3 × 3 × 3 × 3 × 3 × 3 × 3 = 6,561 paintings" below the grid (y ≈ 680).
Line 1: the purple outline lands on the first block (R W / W R), a ✗ and "no blue!" chip; "6,561" gets struck through. No other number.

**question**: question text on a top card, the grid blank below. Line 0: "2 × 4" bracket (2 rows, 4 columns), three paint swatches. Line 1: the outline appears on the first block
with R, W, B chips; "How many ways?". Line 2 = name line. Lines 3–4: choice pills A–E pop on their spoken values (y ≈ 760). The full question text is up by ~8–10 s.

**asked**: grid painted V1. Line 0: the outline steps through the 3 block positions (discrete steps, no halfway stop), "3 blocks" label, faint ghosts showing the overlap.
Line 1: on block 1 (R B / W B) tick R, W, B, and tag the second B "free"; show that the two Bs match and still get a green check.

**try1**: pause card, `<Countdown seconds={5}>`, question, blank grid and choices visible.

**sol1-types** ("Solution 1: Column by Column"): line 0: blank grid, column 1 pulses, then fills. Line 1: columns 1–2 outlined as one block; a dashed new column 3 with an
arrow back to column 2 only ("must fit this one"). Line 2: a panel "double" with 3 column tiles R/R, W/W, B/B, "3". Line 3: panel "mix" with 6 tiles R/W, R/B, W/R, W/B, B/R, B/W, "3 × 2 = 6".

**sol1-double**: left: column R/R, next column "?" beside it, forming a block. Line 1: chips "missing: W, B". Line 2: W/B and B/W appear as the next column
in two copies of the block, "2 ways", both tagged mix. End: arrow double → mix "×2".

**sol1-mix**: left: column R/W, next column "?". Line 0: chip "missing: B". Line 1: copy with B/B, tag "1 double". Line 2: B on top: B/R, B/W; B on the bottom: R/B, W/B (2 × 2 layout, top/bottom
as rows, other square red/white as columns). Line 3: "2 × 2 = 4 mixes". End: arrows mix → double "×1" and mix → mix "×4".

**sol1-rule**: a small diagram of the three arrows stays top left (x ≈ 100…700). Table on the right, header "after column | doubles | mixes", blank rows 1–4, caption "paintings so far, by last column".
Line 1: "new doubles = old mixes" (arrow mixes cell → next row's doubles cell). Line 2: "new mixes = 2 × old doubles + 4 × old mixes". There is no double → double arrow: show it struck out as "×0".

**sol1-table**: rows fill on their lines, working shown beside each row; the source cells glow while used.
- line 0: 1 | 3 | 6
- line 1: 2 | 6 | "2 × 3 + 4 × 6 = 30"
- line 2: 3 | 30 | "2 × 6 + 4 × 30 = 132"
- line 3: 4 | 132 | (mixes blank)
- line 4: "2 × 30 + 4 × 132 = 588"
A mini grid beside the table grows by one column per row (V1 cut to 1, 2, 3, 4 columns).

**sol1-total**: line 0: row 4 glows, "132 + 588". Line 1: "= 720", green badge, choice D highlighted, confetti ok, chime at END.

**sol2-idea** ("Solution 2: Place the Doubles"): line 0: four blank column slots; "D" tokens hover over them. Line 1: R/R next to W/W, outlined, ✗ "only 2 colors". Line 2: a multiplier key that stays on screen
through `sol2-two`: mix → mix ×4, mix → double ×1, double → mix ×2; also "start: 3 doubles, 6 mixes" (the first factor of each product comes from it).

**sol2-none**: slots M M M M with factors under them "6 × 4 × 4 × 4 = 384"; painting V2 beside it. Side list "no doubles: 384".
**sol2-one**: line 0: D M M M "3 × 2 × 4 × 4 = 96" (V3). Line 1: M D M M "6 × 1 × 2 × 4 = 48" (V1). Line 2: these two flip left–right: M M D M "48", M M M D "96". Line 3: "96 + 48 + 48 + 96 = 288"; side list "one double: 288".
**sol2-two**: line 0: D M D M "3 × 2 × 1 × 2 = 12" (V4). Line 1: flipped, M D M D "12". Line 2: D M M D "3 × 2 × 4 × 1 = 24" (V5), then "12 + 12 + 24 = 48"; side list "two doubles: 48".
**sol2-total**: line 0: "384 + 288 + 48 = 720" with a green check, first the small note "3 doubles: two would touch ✗" on its spoken sentence, then the sum. Line 1: tip card "long grid → table", "short grid → double-check".

**traps** ("Common traps"): cards, each with its sum:
- line 0, A: "all mixes only" "6 × 4 × 4 × 4 = 384"; V1 beside it: "has a double, and it works".
- line 1, C: "588 + 132 missing"; V6 with its last column glowing (do not print 720 on the card).
- line 2, E: "mix → double ×2 ?"; B/B flips upside down and is still B/B, "1 way, not 2". Small wrong table: 3|6, 12|30, 60|144, 288|696, "288 + 696 = 984".
- lines 3–4, B: "36 × 4 × 4 = 576", with "36 = 6 + 30" from table row 2; line 4: "×4 only: mix → mix", ghost arrows double → mix ×2 and mix → double ×1 light up.

**variant** ("Your turn: a variant"): blank main grid, column 1 painted R/R from line 0; rule chip "every 2 × 2 block: all 3 colors"; line 1: "How many ways?".
**try2**: pause card, `<Countdown seconds={5}>`, variant visible.
**variant-answer**: same table layout. Line 0: 1 | 1 | 0. Line 1: 2 | 0 | "2 × 1 + 4 × 0 = 2", then 3 | 2 | "2 × 0 + 4 × 2 = 8". Line 2: 4 | 8 | "2 × 2 + 4 × 8 = 36". Line 3: "8 + 36 = 44", green badge, chime at END.

**recap** ("Recap"): line 0: V1 with only its last column glowing and a tag "double or mix?". Line 1: the arrow diagram, then the two table columns joining with a "+". Line 2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's **588**?" (588 in `#ef4343`), 96 px. Figure: the 2 × 4 grid as wide as fits (≈ 150 px squares), painted V1 in columns 1–2, columns 3–4 grey with "?",
and a thick purple outline around the first 2 × 2 block. No 720, no 6,561, no other choices, no captions.
