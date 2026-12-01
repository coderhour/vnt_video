# Build brief: 2026-11-30-triple-trouble-sixty

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c1-622` (difficulty 5). Answer **45** (choice D,
index 3). Variant (1 to 40, one chosen number exactly TWICE another) answer **27**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "What is the fewest numbers you must choose from \(1, 2, 3, \ldots, 60\) to be
sure that one chosen number is exactly \(3\) times another chosen number?"
Choices (in this order): (A) 21, (B) 40, (C) 44, (D) 45, (E) 46.

Hook pattern: **surprise** (assigned). The true, checkable fact: the 40 non-multiples of 3 in 1–60 contain no pair where one
is 3 times the other. "We can pack in even more" is true (44 exist) and names no choice as the answer.

Title: "1 to 60: Fewest Picks to Force a Triple? | AMC 10 Counting" (58 chars). **Thumb hook: "Think It's 44?"** (44 = the
bank's trap, red). Pairs considered: (1) this title + "Think It's 44?"; (2) "Is It 44? The Triple Trap From 1 to 60" +
"Chains of 3"; (3) "Pick From 1 to 60 Until One Is 3x Another" + "Fewest Picks?"; (4) "40 Numbers, No Triple Pair. Force
One?" + "Think It's 44?"; (5) "Fewest Picks So One Is 3x Another? | AMC 10 Pigeonhole" + "Guaranteed?". Chose (1): it carries
the problem's own numbers and the search words "fewest / force / AMC 10 Counting", and the thumb names the real trap with no
shared word; (4) was the runner-up but its hook gives away the 40-set idea and reads slower.

## Shared visual: the number board (no figure in the bank)
60 number tiles in a 12 × 5 grid (rows 1–12, 13–24, 25–36, 37–48, 49–60). Tile 92 px, gap 10 px → width 12·92 + 11·10 =
1214 px, height 5·92 + 4·10 = 500 px. Default placement: left stage, x 80→1294, y 150→650; right panel x 1340→1860 for
equation rows. Labels 40 px Nunito bold (part of the figure; equation rows ≥ 48 px).
States: idle = light grey `#f1f3f5`, dark text; **picked / safe** = primary `#0cc281` fill, white text; **knocked out** = white
fill, dashed grey border, faint ✕; **multiple of 3** (intro/trap 40) = grey-dimmed; **triple pair** = two tiles outlined error
red `#ef4343` joined by a red arc labelled "×3".
Chains (sol1) are drawn as a separate horizontal "chain strip" layout: tiles in a row joined by small purple `#7b61ff` arrows
labelled "×3". Boxes = rounded purple outlines around 1 or 2 tiles.
Nothing here is a length or area (equal tiles, counts only), so no off-scale concern.

## Global rules
- Never show 45 highlighted, a ✓ on choice D, "44 + 1", "44 boxes", the box packing, or the every-other pattern before the
  relevant lines. "44" as a count first appears in sol1-pick L4. "45" as the answer first appears in sol1-boxes L8.
- intro/question/asked/try1 show no 44-set and no chains. Intro may show the 40-set (non-multiples green, multiples of 3
  dimmed): that is the hook fact and trap B; it is not the answer.
- Never show the variant's answer 27, "26", or its board pattern before variant-answer. variant/try2 cards show only the
  variant question (no choices).
- Shown == said: every number spoken is on screen during its line, and no new number appears that isn't spoken.
- No "mod", "≡", "⌈ ⌉", Σ or set-builder notation. Use "×3" arrows, not "3m".
- Answer reveals (sol1-boxes L8 "Forty-five!", variant-answer L7 "Twenty-seven!"): own caption line; chime at the END of that
  line; the one strong motion beat only there.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- "Vantee" appears only in question L1.
- Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Happy solving!" />`.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: the 60-tile board, idle, centered (x 353→1567, y 170→670).
- L1: the 40 non-multiples of 3 turn green in a left-to-right wipe; the 20 multiples of 3 dim to grey. Counter pill top-right
  "40 numbers" then a pill "none is 3 × another" with a green check. Numbers on screen: 1, 60 (board corners), 40, 3.
- L2: a pill "+ more?" pops beside the 40 pill (a "?" only, no count).

### question, 4 lines
Board shrinks (scale 0.55) to top-left; full prompt card (KaTeX) on the right/below with the choice row (A 21, B 40, C 44,
D 45, E 46) underneath, all on screen by ~8 s (by L2 at the latest). Board returns to idle colours.
- L2: highlight "choose from 1, 2, 3, …, 60".
- L3: highlight "fewest", "to be sure" and "exactly 3 times another".
- L4: choice chips get a highlight sweep as each value is said: 21, 40, 44, 45, 46.

### asked, 2 lines
Right panel "What we know", two rows.
- L1: on the board, tiles 5 and 15 get a red "×3" arc; then 20 and 60 get one. Row 1: "5 & 15,  20 & 60" with "×3" chips.
- L2: row 2 "to be sure = no matter which numbers are picked". A small "every choice" icon (several faint hands).

### try1 (pause), 1 line, hold 5
`<Countdown seconds={5}>`. Question card + choice row still visible, calm.

### sol1-chains (chapter "Solution 1: tripling chains"), 6 lines
Switch to the chain-strip layout on the left (x 80→1100), right panel for rows.
- L1: title chip "Tripling chains".
- L2: build chain 1: tiles 1 → 3 → 9 → 27 appear one by one with "×3" arrows on each word; then a faded tile "81" with a red
  ✕ and a "> 60" tag ("past sixty, so stop"). Numbers: 1, 3, 9, 27, 81, 60.
- L3: chain 2 below: 2 → 6 → 18 → 54.
- L4: tile 15 floats in alone with a "start?" tag and a red ✕; then chain 5 builds: 5 → 15 → 45 and the floating 15 drops into
  its slot.
- L5: right panel row: "60 − 20 = 40" with labels "numbers", "multiples of 3", "chains". Back on the mini board (right
  panel top, small): the 40 starting tiles glow green once.
- L6: a red "×3" arc between two neighbours in a chain (9 & 27) with tag "triple pair = neighbors". Mini board: each tile
  briefly tints by its chain colour is NOT needed (avoid a rainbow); just a row "each number: one chain".

### sol1-sort, 4 lines
Four labelled bands, top to bottom (left stage), counts on the right in a tally column:
- L1: band "length 4": chains 1→3→9→27 and 2→6→18→54. Tally "2 chains".
- L2: band "length 3": 4→12→36 and 5→15→45. Tally "2 chains".
- L3: band "length 2": show 7→21 and 20→60 at the ends with "…" between, plus a small list of the ten starts
  "7, 8, 10, 11, 13, 14, 16, 17, 19, 20" in 48 px under the band. Tally "10 chains".
- L4: band "length 1": tile 22 alone with "×3 > 60" tag, then "…". Tally row "40 − (2 + 2 + 10) = 26", showing "2 + 2 + 10 =
  14" so the spoken "forty minus fourteen" is on screen. Tally "26 chains".

### sol1-pick, 4 lines
Same four bands. Picked tiles turn green, skipped ones get the dashed knocked-out style.
- L1: in the length-4 chain of 1: neighbours 1 & 3 flash red "clash", then the every-other pattern: 1 ✓, 3 ✗, 9 ✓, 27 ✗.
- L2: chain of 2: 2 ✓, 6 ✗, 18 ✓, 54 ✗ ("take two"); then length-3 chains: 4 ✓ 12 ✗ 36 ✓ and 5 ✓ 15 ✗ 45 ✓ (the ends).
  Per-band counts "2 × 2" and "2 × 2".
- L3: length-2 and length-1 bands: the first tile of each chain turns green (7 ✓ 21 ✗ … ; 22 ✓). Counts "10", "26".
- L4: sum row: "2×2 + 2×2 + 10 + 26 = 44" (KaTeX, 56 px), 44 in green, with pill "no triple pair!". This is the first "44".

### sol1-boxes, 8 lines
Same bands; purple rounded box outlines.
- L1: pill "45?" with a question mark; the word "boxes".
- L2: chain 1: box around (1, 3), box around (9, 27). Chain 2 also: (2, 6), (18, 54).
- L3: length-3 chains: (4, 12) box + (36) alone box; (5, 15) box + (45) alone box. Length-2: each (7, 21)… one box;
  length-1: each single tile boxed.
- L4: right-panel rule card: "box = triple pair or one number" / "safe set: ≤ 1 per box". Highlight (1, 3) box: picking
  both = red arc ×3.
- L5: tally "4 long chains × 2 = 8", then "8 + 10 + 26 = 44 boxes" (show "4 × 2 = 8" so "eight" has its source).
- L6: pigeonhole beat: 45 green tokens drop into 44 boxes, one box gets two tokens and turns red with "×3" (e.g. box (9, 27)).
  Drop tokens one box at a time quickly, not all at once.
- L7: row "44 + 1 = ?" (no answer yet).
- L8: "45" reveal, success green, chip D gets ✓. Chime at the end of the line. Strong motion beat.

### sol2 (chapter "Solution 2: work from the top"), 9 lines
Back to the 12 × 5 board (left), right panel rows.
- L1: arrow pointing down from the top of the board, chip "work from the top".
- L2: tiles 21–60 turn green in a sweep; row "21 – 60: triple > 60" and counter "40".
- L3: tiles 7–20 get the knocked-out style, each with a thin arrow to its triple (show 7 → 21 and 20 → 60 arrows; the rest
  fade in faintly). Row "7 – 20 ✗".
- L4: tiles 1–6 get a bracket "tiny copy"; tiles 3, 4, 5, 6 turn green; counter "+4".
- L5: arrows 3 → 9, 6 → 18 point at knocked-out tiles (both are already ✗); row "triples 9 – 18: already ✗".
- L6: tiles 1 and 2 knocked out with arrows from 3 and 6 (1 → 3, 2 → 6). Row "40 + 4 = 44".
- L7: purple boxes: (7, 21) highlighted first, then all 16 pairs: 7–20 with their triples and (1, 3), (2, 6).
- L8: rows "16 pairs + 28 singles = 44 boxes" (show "60 − 16 − 16 = 28" small, or "16 × 2 + 28 = 60" check under it);
  "45 picks → a pair".
- L9: chip "pick this when: long range, big numbers free".

### traps (chapter "Common traps"), 7 lines
Three-plus-one red trap cards in a row (C 44, B 40, A 21, E 46), each with a mini board.
- L1–L2: card "C 44": mini board shows the 44-set from sol1-pick (green). Text "biggest safe set → still dodges", then a
  "+1" arrow to 45 in green.
- L3–L4: card "B 40": mini board with the 40 non-multiples of 3 green (intro pattern). Text "40 safe together".
- L5–L6: card "A 21": first highlight 1–20 with "have a triple ≤ 60" and "20 + 1 = 21"; then tiles 40–60 turn green with a
  counter "21 numbers" and "triples > 60". Make sure exactly 21 tiles (40, 41, …, 60) light.
- L7: card "E 46": "46 works, but 45 already does → not the fewest".

### variant (chapter "Your turn: doubles to forty"), 2 lines
Card: "Choose numbers from 1 to 40. Fewest to be sure one is exactly 2 times another?" Twist chip "×2 instead of ×3".
A 10 × 4 board (rows 1–10 … 31–40), idle.

### try2 (pause), 1 line, hold 5
`<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Doubles to forty: the answer"), 7 lines
10 × 4 board, same states.
- L1: 21–40 green; counter "20".
- L2: 11–20 knocked out (arrow 11 → 22, 20 → 40); 6–10 green; counter "+5".
- L3: 3–5 knocked out (arrows 3 → 6, 5 → 10); 2 green (+1); 1 knocked out (arrow 1 → 2).
- L4: row "20 + 5 + 1 = 26".
- L5: purple boxes on knocked-out numbers with their doubles: (11, 22)…(20, 40), (3, 6), (4, 8), (5, 10), (1, 2);
  row "14 pairs + 12 singles = 26 boxes" (on screen only; the spoken line just says 26 boxes).
- L6: row "26 + 1 = ?".
- L7: "27" reveal in green, chime at the end of the line.

### recap (chapter "Recap"), 3 lines
- L1: the chain 1 → 3 → 9 → 27 with every-other green (1, 9); key idea card "link into ×3 chains, take every other one".
- L2: "biggest safe set + 1 = certain" row.
- L3: `<SignOff start={at(recap, 2, 0.1)} text="Happy solving!" />` (full-screen card; no own wordmark). The "four times
  another" teaser can be a small chip "×4 ?" before the SignOff takes over.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's 44?" at 96 px with "44" in error red. Figure: the chain 1 → 3 → 9 → 27 drawn big
(tiles ~140 px, purple "×3" arrows), plus a faint 12 × 5 board behind it showing 1–60. No green picks, no 45, no choices.
Check at scale 0.25: hook and the chain must read.
