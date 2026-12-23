# Build brief: 2026-12-21-elbow-room-chairs

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-209` (difficulty 5). Answer **120** (third
choice, C, index 2). Variant (same four friends, a row of NINE chairs) answer **360**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-12-14-trio-no-neighbors` (round table, 3 friends; its traps scene does a
row of 8 and also lands on 120), `2026-10-30-girls-apart` (gap method, probability; boys drawn as a line with gap
slots), `2026-11-16-friends-sit-together` (4 friends, 7/8 chairs, opposite rule). Don't reuse their layouts: here the
lead visual is a ROW OF CHAIR TILES with a sliding "spare chair", not a circle and not a boys/girls line.

Bank prompt (verbatim on the question card): "Four friends sit in a row of eight chairs. No two of the friends may sit
next to each other. How many seatings are possible?"
Choices (in this order): 24, 60, 120, 240, 1680 (letters A–E are fine; narration never says a letter).

Hook pattern: **direct challenge** ("Penny's four friends won't sit side by side. Will you find every seating?"). Penny is
the host whose friends these are; she is never seated. No size claim, no method named.

## Global rules
- Never show 120, a ✓ on the 120 chip, "5 sets", "× 24" or "24 orders" before the lines that say them:
  "five places" first in sol1-spare L3; "24" (as orders) in sol1-order L2; 120 only on sol1-order L4 (its own line).
- The spare-chair / gap idea must not appear before sol1-squeeze (no "gaps" label, no buffer chairs pre-pause).
- Never show the variant's answer 360, "6 gaps" or "5 empty" before variant-answer. The variant and try2 cards show
  only the variant question (row of 9 chairs, no choices).
- Shown == said: numbers on screen per line are exactly the numbers spoken on that line (plus ones already up).
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
  No chained equations (write `5 × 4 × 3 × 2 = 120` on its own row; never `… = 120 × 2 = 240`).
- Answer reveals (sol1-order L4, sol2-seat L4, variant-answer L5): chime at the END of the line, big success-green
  `#21c45d` number. Trap cards use error red `#ef4343`.
- Full question card AND the five choice chips on screen by ~8 s (question L2–L4).

## Shared visual: the chair row
8 chair tiles (rounded squares, 150 px wide, 24 px apart → total 1368 px, first tile left edge x = 276), y ≈ 430,
numbered 1–8 underneath (48 px). Empty chair = light grey `#e8e8ee` with a darker outline. A friend = a round token
(110 px) sitting on a tile, four DIFFERENT colours: green `#0cc281`, violet `#7b61ff`, orange `#ff9f1c`, blue `#2f80ed`
(simple face or plain disc, no letters, so nothing reads as a choice letter). The SPARE chair = a tile with a dashed
amber outline `#ffb020`, label "spare" above it.
Variant row: 9 tiles, 130 px wide, 20 px apart (total 1330, left edge x = 295).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 8-chair row center stage; the four friend tokens hover above the row, bobbing, not yet seated. A small red
"✕ side by side" chip with two tokens touching (tiny pictogram) at top right. Numbers on screen: none needed (4 tokens,
8 chairs are visible). No choices yet.

### question, 4 lines
Row shrinks/moves up to y ≈ 250 (scale 0.7); the prompt card appears under it on L1 ("Hi, I'm Vantee.") so the full
question is up by ~6 s.
- L2: highlight "Four friends sit in a row of eight chairs". Numbers: 8 (AMC 8), 4, 8.
- L3: highlight "No two of the friends may sit next to each other".
- The five choice chips (24, 60, 120, 240, 1680) come up WITH the prompt card on L1, so card + choices are on screen by
  ~6 s. L4: each chip pulses as its value is said.

### asked, 2 lines
Right panel "What we know" with two rows.
- L1: row "4 chairs get a friend; between any 2 friends: at least 1 empty chair". Seat the tokens on 1, 4, 6, 8 as an
  EXAMPLE for one beat (label "e.g."), then lift them off again. Do not count anything.
- L2: row "Different friends → order matters": two tokens swap chairs (arc animation), a small "new seating" tag.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-squeeze (chapter "Solution 1: the spare chair"), 4 lines
Big chair row (scale 1) at y ≈ 360.
- L1: the four tokens drop in from above, packed tight from the left.
- L2: as each word is spoken, build the pattern left to right on chairs 1–7: token, grey "empty" tile, token, empty,
  token, empty, token (word chips "friend / empty" flash above each tile in sync).
- L3: brace under chairs 1–7: "4 friends + 3 empty = 7 chairs". Numbers: 4, 3, 7.
- L4: chair 8 gets the dashed amber "spare" outline and lifts slightly; row equation "8 − 7 = 1 spare". Numbers: 8, 1.

### sol1-spare, 5 lines
The spare tile is a separate floating tile above the row. It steps (never tweens through invalid layouts) between slots.
- L1: spare chair hops to the far left (before friend 1), then to the far right (after friend 4); the friends slide one
  chair to make room. Two end slots get an amber marker "end".
- L2: spare hops into each of the three gaps in turn; that gap widens to two empty tiles. Three amber markers "gap".
- L3: counter row "2 ends + 3 gaps = 5 places". Numbers: 2, 3, 5.
- L4: two small chair-set chips appear in a list on the right (or under the row): "1, 3, 5, 7" (spare at end) and
  "2, 4, 6, 8" (spare at start), each shown as a mini row with the friends' chairs filled.
- L5: three more chips: "1, 3, 5, 8", "1, 3, 6, 8", "1, 4, 6, 8" (spare in gap 3, gap 2, gap 1; the mini rows show it).
  No header with a count here.

### sol1-order, 4 lines
Take ONE set (1, 3, 5, 7) big; the other four chips stay small at the side.
- L1: the four seats fill one by one with a choice counter under each: "4", "3", "2", "1" (tokens cycle colours on the
  first seat to show "any of four"). Numbers: 4, 3, 2, 1.
- L2: row `4 × 3 × 2 × 1 = 24 orders`. Numbers: 24.
- L3: header "5 sets of chairs" over the chip list, row `5 sets × 24 orders` (each of the 5 chips gets a small "×24" badge). No product yet.
- L4: reveal `= 120` big in success green, the 120 choice chip gets a ✓. Chime at end of line.

### sol2-gaps (chapter "Solution 2: friends into gaps"), 4 lines
A NEW look (not the chair-row layout): four grey empty-chair tiles spaced widely in a line at y ≈ 420, no numbers under
them.
- L1: the four empty tiles slide in one by one.
- L2: row "8 − 4 = 4 empty chairs". Numbers: 8, 4.
- L3: five violet dashed "gap" slots appear between and outside the tiles (no number labels) — three
  between, two at the ends (ends pulse once on "one at each end"). Numbers: 4, 5, 3.
- L4: a token drops into one gap; a second token tries the same gap and bounces off with a red ✕ ("side by side").
  Then a short highlight of an empty tile between two tokens in different gaps. Numbers: none.

### sol2-seat, 5 lines
- L1: friend tokens enter one at a time; first token picks a gap, counter "5". Numbers: 5.
- L2: next tokens: counters "4", "3", "2" as each takes a gap (used gaps grey out). Numbers: 4, 3, 2.
- L3: row `5 × 4 × 3 × 2` (no result). 
- L4: reveal `= 120` in green, chime at end of line.
- L5: small side-by-side card: "Long row? Count gaps, don't list sets." No numbers.

### traps (chapter "Common traps"), 7 lines
Four red trap cards in a 2×2 grid, each appears on its first line; the correct "120 ✓" chip stays small at the top.
- L1–L2: card "24": `4 × 3 × 2 × 1 = 24` with a mini row of ONE chair set; on L2 the 5 set chips fan out behind it,
  text "5 sets, not 1". Numbers: 24, 5, 1.
- L3–L4: card "60": the gap picture with counters 5, 4, 3, then "1" in red over the last friend; on L4 two open gaps
  glow green for that last friend. Row `5 × 4 × 3 × 1 = 60`. Numbers: 60, 1 (L3); 5, 4, 3, 1, 2 (L4).
- L5–L6: card "240": a seating row and its mirror (arrow "read from the other end"), the number 240 only
  (wording of L5 is "what you'd get if…"); on L6 the row `120 × 2 = 240` appears, and the mirrored row slides onto its match inside a small "120" box,
  stamp "already counted". Numbers: 240 (L5), 120 (L6).
- L7: card "1680": `8 × 7 × 6 × 5 = 1680`, a mini row with two tokens touching and a red ✕ "rule ignored"
  (L7 is worded "what you'd get if you ignored the rule").

### variant (chapter "Your turn: nine chairs"), 2 lines
9-chair row (see shared visual), four tokens hovering. "NINE" in a bold chip on L1. Numbers: 4, 9.
L2: red "✕ side by side" chip again. No choices.

### try2 (pause, hold 5)
PauseCard / Countdown 5 with the variant card still visible.

### variant-answer (chapter "Nine chairs: the answer"), 5 lines
Use the sol2 gap look.
- L1: `9 − 4 = 5 empty chairs`, five grey tiles. Numbers: 9, 4, 5.
- L2: six gap slots appear (4 between, 2 ends). Numbers: 5, 6, 4, 2.
- L3: tokens drop in with counters 6, 5, 4, 3.
- L4: row `6 × 5 × 4 × 3` (no result).
- L5: reveal `= 360` in green, chime at end of line.

### recap (chapter "Recap"), 3 lines
- L1: card "Friends can't touch? Choose the chairs first, then seat the friends." (no numbers)
- L2: three icon steps: empty chairs → gaps → one friend per gap.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Save movie seats with a gap between friends, and count the ways yourself. Popcorn's on me!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` `ThumbFrame`)
Hook text: **"Elbow Room Only"** (2–4 words, not in the title). Figure: the 8-chair row with the four coloured tokens on
1, 3, 6, 8 and a red ✕ pictogram of two touching tokens; "?" in place of a count. Chip "AMC 8 Practice". No answer, no
choices.

## Title options (picked #1)
1. 4 Friends, 8 Chairs, Nobody Side by Side | AMC 8 Counting — thumb "Elbow Room Only"
2. No Two Friends Touching: How Many Seatings? | AMC 8 Counting — thumb "Leave a Gap!"
3. Seat 4 Friends Apart in a Row of 8 | AMC 8 Counting — thumb "Mind the Gap"
4. 8 Chairs, 4 Friends, Never Neighbors | AMC 8 Counting — thumb "Nobody Touches?"
5. Keep 4 Friends Apart in 8 Chairs | AMC 8 Counting — thumb "Spread Out!"

## TTS notes
- Chair lists ("one, three, five, seven") must keep every number; if one drops, reword to "chairs one, three, five
  and seven" and list the change.
- "Popcorn's on me!" in the sign-off: if heard as "popcorn is", that's fine for meaning; reword only on MISMATCH.
