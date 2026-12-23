# Build brief: 2026-12-21-zigzag-five-digits

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-710` (difficulty 5). Answer **16** (fourth
choice, index 3). Variant (digits 1–4, up, down, up) answer **5**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; 5-digit examples have caption overrides (e.g. "14253"). Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin: `2026-11-15-no-neighbor-digits` (digits 1–5, no neighbours differ by 1; different problem, same digit-arrangement
look). Keep visuals different: no pentagon, no "neighbor list" graph; here the visual is a zigzag of tiles. Related but not
twins: `2026-11-30-peak-numbers`, `2026-11-30-mountain-order-a2-a5` (single-summit rows); don't reuse their mountain art.

Bank prompt (verbatim on the question card): "The digits \(1\), \(2\), \(3\), \(4\), \(5\) are each used once to make a
five-digit number whose digits go up, down, up, down, like \(14253\). How many such numbers are there?"
Choices (in this order, lettered A–E as usual): 8, 10, 14, 16, 32.

Hook pattern: **trap-first**, line: "Stanley's notebook says eight. Check his zigzag count before he hands it in!" (the bank's trap 8, from counting only the five-second case). 8 is not next to the answer 16
(10 and 14 sit between), so naming it rules out nothing that narrows the answer. The hook says no size ("missed half" etc.).

## Global rules
- Full question card AND the answer-choice row on screen at the start of the `question` scene (~5 s, by 8 s at the latest).
- Never show 16, a ✓ on the 16 chip, "8 + 8", or the backwards/mirror idea before sol1-fourth. The first "8 numbers" result
  (case one) appears on sol1-second L5. 16 first appears on sol1-fourth L5 (its own line; chime at the END of that line).
- Never show the variant's answer 5, "3 numbers" or "2 numbers" before variant-answer; the variant and try2 cards show only
  the variant question (no choices). The variant uses the digits 1–4 only, so no 5 tile appears there.
- Pre-pause scenes (intro, question, asked, try1) show no case split, no "second or fourth", no peak pair.
- Shown == said: numbers on screen per line = numbers spoken in that line (plus the persistent tiles of the example).
- Every result that is spoken (8, 12, 4, 16, 3, 2, 5) stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, no chained equalities.
  Use `\dfrac` if any fraction (there are none).
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Peaks in brand secondary `#7b61ff`,
  valleys in primary `#0cc281`.
- No sign-off "Vantee" wordmark of your own; use `SignOff`.

## Shared visual: the zigzag strip (the figure)
Five square digit tiles (~130 px) on a zigzag polyline: spots 1, 3, 5 (valleys) at y = 520, spots 2, 4 (peaks) at y = 340,
x = 560, 760, 960, 1160, 1360 at full scale. A thin grey polyline joins the tile centres, with small "↗ / ↘" arrows on
each segment (up, down, up, down). **Heights are fixed levels, never proportional to the digit values** (otherwise peaks
with 3 vs 4 would look different and hint at the answer). Peak tiles have a violet border, valley tiles a green border.
Empty tiles show a faint "?". Reuse it scaled ~0.65 at the top of the stage in solution scenes. Variant: four tiles,
spots 1 and 3 valleys, 2 and 4 high (spot 4 is the end, so it's high but only has one neighbour).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the zigzag strip, full scale, filled with 1 4 2 5 3. Beside it (right, x ≈ 1600) "Stanley's notebook": a small
card with a tally of eight marks and a big "8" (red, with a "?" badge). On "Check his zigzag count" a magnifying
glass sweeps over the strip; on "before he hands it in" the notebook gets a small "DONE?" stamp outline. Numbers: 8 (and the example tiles). No other digits, no choices yet.

### question, 4 lines
Strip slides up (scale 0.65, y ≈ 170). The full prompt card + choice row (A 8, B 10, C 14, D 16, E 32) appear at L1 start.
- L1: highlight "1, 2, 3, 4, 5 are each used once". Numbers: 1–5.
- L2: highlight "up, down, up, down, like 14253"; the strip's arrows pulse in order. Numbers: 5, 14253.
- L3: the choice chips pulse one by one as each value is said. Numbers: 8, 10, 14, 16, 32.
- L4 ("Hi, I'm Vantee."): nothing new.

### asked, 2 lines
Strip back at scale 1, example 1 4 2 5 3.
- L1: peak tiles glow violet with label "peak: bigger than both neighbors" (spots 2 and 4); valley tiles green with label
  "valley". No numbers.
- L2: walk the arrows: 1→4 "up", 4→2 "down", 2→5 "up", 5→3 "down", each arrow lights with its pair. Numbers: 14253, 4, 2, 5, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible, calm.

### sol1 (chapter "Solution 1: place the five first"), 2 lines
Empty zigzag strip (all "?").
- L1: a big "5" tile appears above the strip, "biggest". Numbers: 5.
- L2: try 5 in each valley spot (1, 3, 5) in turn, stepping tile to tile (never sliding through invalid states): each try
  shows a red ✗ and a small arrow to the neighbouring peak "must be bigger". Then 5 sits on spot 2 and on spot 4 as two
  faint ghosts, label "second or fourth". Numbers: 5.

### sol1-second, 5 lines
Left column "Case 1: 5 second". Strip shows `? 5 ? ? ?`.
- L1: spot 1 shows the four options 1, 2, 3, 4 fanned; label "4 choices". Numbers: 5, 4 (and 1–4 as the options).
- L2: spots 3, 4, 5 outlined together "3 digits left"; spot 4 glows violet "beats both neighbors". Numbers: 3.
- L3: spot 4 label "biggest left"; spots 3 and 5 with a swap arrow "2 ways". Numbers: 2.
- L4: example: spot 1 = 1, remaining chips 2, 3, 4; 4 drops into spot 4; then the two numbers 15243 and 15342 appear as
  chips. Numbers: 1, 4, 15243, 15342.
- L5: row `4 × 2 = 8`, and a badge "8 numbers" (stays ≥ 2 s). Numbers: 4, 2, 8.

### sol1-fourth, 5 lines
- L1: right column "Case 2: 5 fourth", strip `? ? ? 5 ?`. Label "read backwards". Numbers: 5.
- L2: 15243's five tiles fly into reversed order: 34251 (card motion), each arrow re-checks green; label "5 fourth ✓".
  Numbers: 15243, 34251, 5.
- L3: the 8 case-one chips each flip into their reverse in the case-two column (quickly, one after another, double arrows
  ↔ between columns). Case 1 → case 2: 15243→34251, 15342→24351, 25143→34152, 25341→14352, 35142→24153,
  35241→14253, 45132→23154, 45231→13254. Badge "8 numbers" under case 2. Numbers: 8. (Reverses checked in verify.py.)
- L4: row `8 + 8` (no "=" yet). Numbers: 8.
- L5: `= 16` completes as a SEPARATE row `8 + 8 = 16` replacing the first (strong motion beat), the D 16 chip turns green
  with ✓. Chime at line end. Numbers: 16.

### sol2 (chapter "Solution 2: pick the peaks"), 3 lines
Strip with peak tiles empty and violet, valley tiles dim.
- L1: label "pick the 2 peak digits first". Numbers: 2.
- L2: 5 drops onto a peak; the other peak shows "?". Numbers: 5.
- L3: try 1 on the other peak: red ✗ "nothing smaller"; try 2: its two neighbors would need to be smaller, only one chip "1"
  is available → red ✗. Then chips 4 and 3 highlighted "other peak: 4 or 3". Numbers: 1, 2, 4, 3.

### sol2-four, 3 lines
- L1: peaks 5 and 4, valley chips 1, 2, 3 in the valleys. Numbers: 5, 4, 1, 2, 3.
- L2: 5 and 4 swap peaks (two strips: `? 5 ? 4 ?` and `? 4 ? 5 ?`), label "2 ways"; valleys shuffle, row `3 × 2 × 1 = 6`.
  Numbers: 5, 2, 3, 1, 6.
- L3: row `2 × 6 = 12` (stays ≥ 2 s). Numbers: 2, 6, 12.

### sol2-three, 5 lines
- L1: peaks 5 and 3; chip 4 goes to a valley; tag "4 > 3: can't touch 3". Numbers: 5, 3, 4.
- L2: 4 sits at spot 1, next to the 5 on spot 2; strip `4 5 ? 3 ?`. Numbers: 4, 5, 3.
- L3: chips 45132 and 45231 appear. Numbers: 1, 2, 45132, 45231.
- L4: mirror: 23154 and 13254 appear (each the reverse of one above); row `12 + 4 = 16`. Numbers: 2, 4, 12, 16.
- L5: "When to use it" pill: "Peaks in fixed spots → pick the peak digits, then fill the valleys". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice letter + value; voiced card full opacity, others dimmed.
- L1 (A, 8): mini strip `? 5 ? ? ?` with "8"; the missing `? ? ? 5 ?` strip slides in green with "+ 8". Numbers: 8, 5.
- L2–L3 (E, 32): L2: example 41523 with arrows down, up, down, up (red first arrow) and the value 32. L3: the prompt
  phrase "up, down, up, down" highlighted; tag "16 down-first: don't count", then the row `16 + 16 = 32` appears and is
  struck (a trap sum). Numbers L2: 32, 41523. L3: 16, 32.
- L4 (C, 14): the 5-and-3 list with only 45132, 45231; then 23154 slides in green "forgotten"; row `12 + 2 = 14` struck.
  Numbers: 14, 23154, 12, 2.
- L5–L6 (B, 10): row "pick 2 peak digits: 10 pairs → 10 numbers?" (10 pairs is true; strike only the "→ 10 numbers?"
  part). L6: two tags: "peaks 1, 2: 0 numbers" (red) and "peaks 5, 4: 12 numbers" (green). Numbers L5: 10, 2.
  L6: 1, 2, 5, 4, 12.

### variant (chapter "Your turn: four digits"), 2 lines
Four-tile strip, example 1 3 2 4, arrows up, down, up. L1: tiles 1–4 shown as chips. L2: example fills the strip, "How many?".
Numbers: 1, 2, 3, 4, 1324. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Four digits: the answer"), 5 lines
- L1: chip 4 tries spots 1 and 3 (red ✗), lands as ghosts on spots 2 and 4: "second or last". Numbers: 4.
- L2: strip `? 4 ? ?`: spot 1 fanned 3 options; last two with an up arrow "1 order"; badge "3 numbers" (1423, 2413, 3412 as
  small chips). Numbers: 4, 3, 1423, 2413, 3412.
- L3: strip `? ? ? 4`: the biggest of the first three (3) to the middle, the other two swap: 1324, 2314. Numbers: 4, 3, 1324, 2314.
  (Captions say no numbers here except four/three; the chips are the digit tiles already in view: keep them small.)
- L4: badge "2 numbers"; row `3 + 2` (no "="). Numbers: 2, 3.
- L5: row `3 + 2 = 5`, green badge "5 numbers". Chime at line end. Numbers: 5.

### recap (chapter "Recap"), 3 lines
- L1: card "Place the biggest digit first. Its spot splits the count into cases." No numbers.
- L2: card "Count each case, and look for a mirror (read backwards) to save half the work." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep zigzagging!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Stopped at 8?"** with "8?" in red. Figure: the zigzag strip big, tiles
1 4 2 5 3 with the up/down arrows, and Stanley's small tally card. Never 16, no choice row, no case split.

## Title + thumb-hook candidates
1. "Zigzag Digits Like 14253: How Many? | AMC 8 Counting" + "Stopped at 8?"  ← picked
2. "Up, Down, Up, Down: Digits 1 to 5 | AMC 8 Counting" + "Zigzag Count?"
3. "Stanley Stopped at 8 Zigzag Numbers | AMC 8 Counting" + "Where's the Rest?"
4. "Digits 1 to 5 That Zigzag: Count Them | AMC 8 Counting" + "Only 8?"
5. "14253 Goes Up and Down: How Many Like It? | AMC 8 Counting" + "Find Them All"
Picked 1: the example number + "zigzag" are what a parent searches and read on their own in ~36 chars; 2 lacks a concrete
hook word, 3 puts a name before the search words.

## meta.json
Written at `videos/2026-12-21-zigzag-five-digits/meta.json` (builder adds chapter lines to the description).
