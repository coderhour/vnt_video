# Build brief: 2026-12-15-flip-doubles-tie

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c4-132` (difficulty 5). Answer **140** (choice D,
index 3). Variant (8 flips, HH count = TT count) answer **40**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic, different problem): keep visuals different** from `2026-12-15-three-double-heads` (same batch:
square coin TILES, purple ARCS over doubles, rounded BLOCK outlines, amber gap carets) and `2026-11-29-no-three-heads`.
Publish them apart. Here use: ROUND coins (circles, r ≈ 46) in a row; each neighbor pair gets a small LINK chip in the
gap below it: HH link = green pill, TT link = violet pill, switch = amber zigzag ⚡-style bolt (no emoji, draw it as an SVG
zigzag). Runs = a thin underline bar under each run (no outlines). Solution 2 = little stick "hands" on each coin.
No arcs, no block outlines, no carets anywhere.

**No figure / no to-scale concern.** Counting video: no lengths or areas, nothing used as a ruler.

Bank prompt (verbatim on the question card): "A coin is flipped \(10\) times, giving a string of H's and T's. In how many
strings does HH (two heads in neighboring flips) appear the same number of times as TT?"
Choices A–E (in this order): 70, 112, 126, 140, 252.
(The prompt has no overlap example; verify.py checks that the non-overlapping reading gives 220, not a choice.)

Hook pattern: **surprise claim** ("Believe it or not, Ulla ties double heads and double tails at zero!"): true, checkable
on screen (HTHTHTHTHT has 0 HH and 0 TT), no size claim, rules out no choice, names no method.

## Global rules
- Never show 140, a ✓ on D, or `70 + 70` before sol1-count L5; 140 first appears on sol1-count L6.
- Pre-pause scenes (intro, question, asked, try1) never show switches, bolts, runs/underlines, end highlights, hands, or
  a "5 heads / 5 tails" count. The intro string HTHTHTHTHT shows only its link chips as "no HH / no TT" counters, NOT bolts.
  (Draw its 9 gaps empty, plus two counters "HH: 0" and "TT: 0".)
- Never show the variant's answer 40 or its "20" before variant-answer; 40 first on variant-answer L4. The variant and
  try2 cards show only the variant question (no choices).
- Full question card AND the A–E choice row on screen by ~8 s (question L2–L4; the intro is one short line).
- Shown == said: the numbers listed per line are the new numbers on that line. Every spoken result stays on screen ≥ 2 s.
- Never a chained false equation; separate rows. Use `\dfrac` or `\binom`, never `\tfrac`. Show `\binom{8}{4} = 70` only
  (the 8·7·6·5/24 form is not spoken, so not shown).
- Math/labels ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880.
- Answer reveals (sol1-count L6, variant-answer L4): chime at the END of the line.
- Trap cards `#ef4343`; the correct count `#21c45d`. HH = primary `#0cc281`, TT = violet `#7b61ff`, switch = amber `#f59e0b`.

## Shared visual: the coin row
10 round coins, r ≈ 46, centers x = 330 + 140·i (i = 0..9), y as given per scene. H coin = `#0cc281` fill, white "H";
T coin = `#e5e7eb` fill, dark "T". Link chip centred in each gap (x = 400 + 140·i), 26 px below the coins.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: coin row `H T H T H T H T H T` big at y ≈ 420. Counters "HH: 0" (green) and "TT: 0" (violet) at y ≈ 620; on
"ties … at zero" an "=" pops between them with a green "tie!" tag. Name tag "Ulla" above the row. Numbers: 0 (shown as 0, 0).

### question, 4 lines
Row shrinks to the top (y ≈ 150). Full prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "flipped 10 times". Numbers: 10.
- L3: highlight "HH … the same number of times as TT". No numbers.
- L4: A–E choice chips slide in, one per value as said: 70, 112, 126, 140, 252.

### asked, 2 lines
- L1: 3 H coins, two green HH chips under the two gaps, counter "HH: 2". Numbers: 3 (three heads), 2.
- L2: goal pill "# HH = # TT" with the intro's "0 = 0" beside it. Numbers: 0.

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-pairs (chapter "Solution 1: count the switches"), 3 lines
Example row `H H T T T H T H H T` (HH 2, TT 2, switches 5; it ties) at y ≈ 330.
- L1: the 9 gaps light up one by one with a counter "9 pairs". Numbers: 10, 9.
- L2: each gap fills with its chip: green HH, violet TT, amber bolt. Legend: "HH · TT · switch". No numbers.
- L3: rows `HH + TT + switches = 9`; then `HH + TT` = even (tag "tie → even"); then `switches = 9 − even = odd`
  (one row, it's an identity in words, not a chain of numbers). Numbers: 9.

### sol1-ends, 1 line
A single coin flips over at each bolt (H→T→H…), a marker walking along the example row; end coins circled amber with
"odd switches → ends differ". No numbers.

### sol1-runs, 6 lines
- L1: underline bars appear under each run of the example row (HH | TTT | H | T | HH | T). No numbers.
- L2: 3 T coins with 2 violet TT chips; row "3 tails → 2 TT". Numbers: 3, 2.
- L3: rule card (stays top-right for the rest of Solution 1): `HH = heads − head runs` then `TT = tails − tail runs`.
- L4: the runs alternate: labels H-run, T-run, H-run… under the bars; with different ends, the runs pair off "H runs
  · T runs" paired by brackets. Speech says no numbers → no digits on screen.
- L5: `heads − runs = tails − runs` → `heads = tails` → chips "5 H · 5 T". Numbers: 5, 5.
- L6: green check card "5 of each + different ends ⇒ tie". Numbers: 5.

### sol1-count, 6 lines
- L1: 10 empty coin slots; first coin H, last coin T lock in. No numbers.
- L2: middle 8 slots bracketed "8 flips: 4 H, 4 T". Numbers: 8, 4, 4.
- L3: `\binom{8}{4} = 70`; a few sample fillings cycle in the middle (slide, don't pop). Numbers: 8, 4, 70.
- L4: all coins flip over (T…H mirror), second "70". Numbers: 70.
- L5: row `70 + 70`. Numbers: 70, 70.
- L6: `= 140` big, D chip turns green ✓ (strong motion beat, chime at line end). Numbers: 140.

### sol2 (chapter "Solution 2: count the hands"), 8 lines
Row of 6 coins `H T T H H T` (smaller, y ≈ 300), each with two stick hands.
- L1: hands appear (left + right) on each coin. Numbers: 2.
- L2: inside hands join across each gap (handshake); the 2 outer end hands glow "free". Numbers: 2.
- L3: rows begin: `2 × heads = ` (left of equation). Numbers: 2.
- L4: equation completes: `2·heads = 2·HH + switches + heads ends`. Numbers: 2.
- L5: second row `2·tails = 2·TT + switches + tails ends`; subtract; with HH = TT the HH/TT terms and the switches strike out.
- L6: result `2(heads − tails) = heads ends − tails ends`; chips "−2 · 0 · 2". Numbers: 2, 0, 2.
- L7: `heads − tails` is −1, 0 or 1 → with 10 flips: "5 and 5, ends differ" (same green card as sol1 L6). Numbers: 10, 5.
- L8: "When to use it" pill: "Things touch neighbors → count the touches two ways." Numbers: 2.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by letter + value; voiced card full opacity, others dimmed.
- L1 (E, 252): "5 heads, 5 tails → `\binom{10}{5} = 252`". Numbers: 252, 5, 5.
- L2: coin row `H T T T T T H H H H` with chips: 3 green HH, 4 violet TT, "3 ≠ 4" in red. Numbers: 5, 3, 4.
- L3 (B, 112): "5 each, matching ends → 112". Numbers: 112.
- L4: rows `252 − 140 = 112`, tag "never tie". Numbers: 252, 140, 112.
- L5 (C, 126): `252 ÷ 2 = 126`, tag "half?". Numbers: 126, 252 is visible from L1 (not respoken; ok to keep it).
- L6: two bars: green "140 tie" vs red "112 don't" (unequal lengths). Numbers: 140, 112.
- L7 (A, 70): only `H … T` strings (70) with the mirror `T … H` (70) greyed + "forgotten". Numbers: 70.

### variant (chapter "Your turn: eight flips"), 1 line
8 "?" coins, card "8 flips · # HH = # TT · how many strings?". Numbers: 8.

### try2 (pause, hold 5)
PauseCard over the variant card, `<Countdown seconds={5}>`.

### variant-answer (chapter "Eight flips: the answer"), 4 lines
- L1: chips "4 H · 4 T · ends differ". Numbers: 4, 4.
- L2: H _ _ _ _ _ _ T, middle 6 bracketed; `\binom{6}{3} = 20`. Numbers: 6, 3, 20.
- L3: mirror row T … H (no number yet). No numbers.
- L4: `20 + 20 = 40` → green badge "40 strings" (chime at line end). Numbers: 40.
  (`20 + 20` is not spoken: show only "40" big; keep the two "20" tags on the rows from L2/L3.)

### recap (chapter "Recap"), 2 lines
- L1: card "HH = TT ⇒ 5 of each + different ends" with the example row and its amber bolts. Numbers: 5.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Toss ten coins tonight!" />` (spoken: "Toss a coin ten times tonight and count your own switches. Have a great day!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip **"AMC 10 Practice"**. Hook at 96 px: **"Tie Game?"** (shares no word with the title). Figure: big round-coin row
`H H T T T H T H H T` with green HH and violet TT link chips and a "HH = TT ?" badge. Never 140, no choice row, no rule.

## Title + thumb pairs
1. `10 Coin Flips: HH as Often as TT? | AMC 10 Counting` (50) / "Tie Game?"  ← picked: names HH/TT (search words) and
   reads on its own; avoids the twin's "Double Heads" title.
2. `When Do HH and TT Tie in 10 Flips? | AMC 10 Counting` / "Even Match?" (runner-up: "Tie" duplicates the thumb idea)
3. `Same Number of HH and TT? 10 Flips | AMC 10 Counting` / "Count the Pairs"
4. `Ulla's Coin Tie: HH vs TT in 10 Flips | AMC 10 Counting` / "Zero Equals Zero?"
5. `HH Equals TT: How Many Strings? | AMC 10 Counting` / "Spot the Switch"
