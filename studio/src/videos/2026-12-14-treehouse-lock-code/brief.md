# Build brief: 2026-12-14-treehouse-lock-code

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-099` (difficulty 5). Answer **84** (choice D,
index 3). Variant (same 4-letter code, letters A–E, same two rules) answer **260**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for the equation lines (they use ×, +, −).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Near-twin (topic only): `2026-11-17-tiles-three-colors` (a ROW of colored tiles, neighbors differ, fixed ends, tile-by-tile
table) and `2026-10-30-grid-coloring`. Keep visuals different: no colored tiles, no counting table, no grid. Here the hero
is a **4-slot letter lock** (a padlock-style code strip) with letter chips A–D, and a choice tree split in two cases.

**No figure.** The bank has no SVG. Nothing is measured, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "Lily makes a code of \(4\) letters in a row, each \(A, B, C\) or \(D\).
Letters next to each other must be different, and the first and last letters must also be different. How many codes can
she make?"
Choices (A–E, in this order): 24, 72, 81, 84, 108.

Hook pattern: **real-world setup** (one story line: Lily's treehouse lock code; then "Guess how many work!"). The bank
names Lily, so the assigned name Corin is NOT used. No size claim, no method named, no choice ruled out.

## LETTER COLLISION (most important rule)
The code's letters are A, B, C, D, and the choices are normally lettered A–E.
- The narration never says "choice A/B/…". On the choice row show the five values as chips **without letters**; the
  reveal highlights the 84 chip by value.
- Code letters are always drawn as chips/tiles in the lock slots (each letter its own color, used everywhere: A teal
  `#0cc281`, B purple `#7b61ff`, C amber `#f5a524`, D blue `#3b82f6`; E (variant only) pink `#e85d9e`), never as
  plain caption-style text.

## TTS notes
- Letter sequences are written "A, B, A, C" with commas. If `--check` hears "a" / "be" / "see" / "the", reword minimally
  (e.g. "the code A, B, A, C") and list the change. No line starts with a bare letter.
- "dodge" is intended (kid word for "must differ from").

## Global rules
- Never show 84, a ✓ on the 84 chip, "36", "48" or the two-case split before sol1-case1. 84 first appears at sol1-total L2
  (its own line; the lead-in L1 shows only `36 + 48 =` with an empty box). Chime at the END of sol1-total L2.
- Pre-pause scenes (intro, question, asked, try1): no tree, no case split, no 108 / 24 math, no "×" rows.
- Never show the variant's answer 260, 80, 180, 320 or 60 before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are all the NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row: never chain
  (`4 × 3 × 3 × 3 = 108`, then a separate row `108 − 24 = 84`).
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.

## Shared visual: the lock strip
Four big slots in a row (each ~170 px wide, 200 px tall, rounded, dark outline), centered; under them small labels
"1st 2nd 3rd 4th". A curved arc (dashed, purple `#7b61ff`) joins slot 1 and slot 4 OVER the top of the strip, with a small
"≠" on it: the first/last rule. Short "≠" marks sit between each pair of neighbor slots. A simple padlock shackle drawn
above the strip in the intro only (treehouse flavor: a wooden-plank background band behind the strip in intro/question,
very light, not busy). Reuse the strip scaled ~0.6 at the top (y ≈ 150) in every solution scene.
Letter chips (A–D, colors above) sit in a tray below the strip when choices are offered.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the lock strip, big, center stage, padlock shackle on top, all four slots showing a "?" ; the chip tray A B C D
below. Slots shuffle letters slot-machine style (valid codes only, e.g. ABAC, BCDA, CDBC) while the line plays. A
"Guess!" pill pops on "Guess how many work!". Numbers on screen: 4 (slot count label "4 letters").
No arc yet.

### question, 4 lines (full card + choice row on screen by ~8 s)
Strip shrinks to the top (y ≈ 170, scale 0.7); the full prompt card appears under it on L1 ("Hi, I'm Vantee.") so the
whole question is on screen by ~5 s.
- L2: highlight "4 letters in a row" and "A, B, C or D". Numbers: 4.
- L3: highlight "next to each other must be different" (the neighbor "≠" marks appear) and "first and last … different"
  (the dashed arc draws in).
- L4: the five value chips slide in, one as each is said: 24, 72, 81, 84, 108 (no letters).
  This must complete by ~8 s from the video start; if the timeline runs late, bring the chip row in with L3.

### asked, 2 lines
Strip center, larger.
- L1: chips fly into the slots: A, B, A, C. A green ✓ badge "allowed"; the two A chips get a small bracket showing they
  are NOT neighbors.
- L2: slots change to A, B, C, A. The dashed arc between slot 1 and slot 4 flashes red, and a red ✗ "not allowed".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + value chips still visible, calm.

### sol1-setup (chapter "Solution 1: split into two cases"), 4 lines
Strip at top (empty slots). Under each slot, a "choices" counter appears as it's said.
- L1: slot 1 counter "4". Numbers: 4.
- L2: a "≠" arrow from slot 2 to slot 1, slot 2 counter "3". Numbers: 3.
- L3: "≠" arrow slot 3 → slot 2, counter "3". Then slot 4 gets a big amber "?". Numbers: 3.
- L4: two arrows from slot 4: one to slot 3, one (along the arc) to slot 1. Then a question tag between slots 1 and 3:
  "same letter?" Nothing numeric.

### sol1-case1, 3 lines
The screen splits into two columns; this scene fills the LEFT column, header "1st case: 3rd = 1st" (teal).
- L1: mini strip with A, B, A (slot 3's A linked to slot 1 by a teal "=" bracket), slot 4 empty.
- L2: slot 3 counter "1". Slot 4 counter "3", and the three possible chips B, C, D fan out beside slot 4 (A greyed with
  a strike in the tray). Numbers: 1, 3.
- L3: row `4 × 3 × 1 × 3 = 36` (green). Numbers: 4, 3, 1, 36.

### sol1-case2, 3 lines
RIGHT column, header "2nd case: 3rd is new" (purple).
- L1: mini strip A, B, C; slot 3 counter "2" (tray: A and B greyed, C and D bright). Numbers: 2.
- L2: slot 4: A and C greyed in the tray, B and D fan out; counter "2". Numbers: 2.
- L3: row `4 × 3 × 2 × 2 = 48` (green). Numbers: 4, 3, 2, 48.
Small note under both columns (no voice needed, it's visual only and adds no number): the 3rd slot's "3" from
sol1-setup splits into "1" and "2" (draw the earlier "3" splitting into the two counters). If this reads as an unsaid
number, drop it.

### sol1-total, 2 lines
- L1: the two results slide to the center: `36 + 48 =` with an empty answer box. Numbers: 36, 48.
- L2: the box fills with **84** (strong motion beat); the 84 value chip in the choice row turns green with ✓. Chime at
  line end. Numbers: 84.

### sol2 (chapter "Solution 2: count, then take away"), 6 lines
- L1: the strip at top; the dashed arc fades to 30% (rule switched off). No numbers.
- L2: counters 4, 3, 3, 3 under the slots, then row `4 × 3 × 3 × 3 = 108`. Numbers: 4, 3, 108.
- L3: arc comes back in red; strip shows A, B, C, A with slots 1 and 4 glowing red. No numbers.
- L4: slots 1–3 tinted (all different), slot 4 shows a "copy" arrow from slot 1. Row `4 × 3 × 2 = 24` (red, "bad
  codes"). Numbers: 3 (the "first 3 letters" label), 4, 2, 24.
- L5: row `108 − 24 = 84` (green), small "✓ matches" pill. Numbers: 108, 24, 84.
- L6: takeaway card "Extra rule spoils an easy count? Count without it, then take away." No numbers.

### traps (chapter "Common traps"), 8 lines
Four trap cards, one per pair of lines, each with a red header chip showing the value; card 1 left-top, etc. (2×2 grid)
or one card at a time (builder's choice, keep text ≤ 2 short rows per card).
- L1: card "24": row `4 × 3 × 2 × 1` → "all 4 different". Numbers: 24, 4, 3, 2, 1.
- L2: strip A, B, A, C with a green ✓: "repeats OK if not neighbors".
- L3: card "108": row `4 × 3 × 3 × 3`, label "forgot first ≠ last". Numbers: 108, 4, 3.
- L4: strip A, B, C, A with red arc ✗.
- L5: card "72": row `4 × 3 × 3 × 2`, label "last letter: always 2?". Numbers: 72, 4, 3, 2.
- L6: mini strip A, B, A, _ with B, C, D fanned at slot 4: "3 choices, not 2". Numbers: 3, 2.
- L7: card "81": row `3 × 3 × 3 × 3`, label "every letter 3 choices?". Numbers: 81, 3.
- L8: slot 1 lights up with all four chips A B C D: "1st letter: 4 choices". Numbers: 4.

### variant (chapter "Your turn: five letters"), 2 lines
Strip at center; tray now has five chips A–E (E pink).
- L1: chips A–E slide into the tray. Numbers: 4 (four slots label).
- L2: neighbor "≠" marks + dashed arc draw in. Question card: "4-letter code, letters A–E. Neighbors differ; first ≠ last.
  How many codes?" No numbers beyond 4.

### try2 (pause, hold 5)
Variant card + `<Countdown seconds={5}>`.

### variant-answer (chapter "Five letters: the answer"), 6 lines
Same two-column layout as sol1, new colors for the headers only.
- L1: header "Split on the 3rd letter". No numbers.
- L2: left column "3rd = 1st": row `5 × 4 × 1 × 4 = 80`. Numbers: 5, 4, 1, 80.
- L3: right column "3rd is new": row `5 × 4 × 3 × 3 = 180`. Numbers: 5, 4, 3, 180.
- L4: center row `80 + 180 =` with empty box. Numbers: 80, 180.
- L5: box fills **260** (motion beat, chime at line end). Numbers: 260.
- L6: two separate rows under it: `5 × 4 × 4 × 4 = 320` then `320 − 60 = 260`, with a small row `5 × 4 × 3 = 60` between
  (three rows, never chained). Numbers: 5, 4, 320, 3, 60.

### recap (chapter "Recap"), 3 lines
- L1: card "Last letter's choices depend on an earlier letter → split into cases" (two-column icon).
- L2: card "Or: count without the tricky rule, then take away the codes that break it".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Catch you at the next puzzle!" />`.
Sign-off line text (exact): "Invent a lock code with a friend, and count your choices. Catch you at the next puzzle!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px, 3 words): **"First ≠ Last Too!"** (the ≠ in red). Figure: the lock strip, big,
slots showing A, B, ?, ? with the purple dashed arc over the top joining slot 1 and slot 4, padlock shackle on top. Never
84, no choices row, no captions.

## Title + thumb-hook candidates
1. "Lily's 4-Letter Code: Neighbors Can't Match | AMC 8 Counting" / "First ≠ Last Too!"  ← picked
2. "4 Letters, A to D, No Twins Side by Side | AMC 8 Counting" / "Lily's Lock Code"
3. "A Code Where First and Last Can't Match | AMC 8 Counting" / "4 Letters, A–D"
4. "ABCD Lock Code: Neighbors Must Differ | AMC 8 Counting" / "How Many Codes?"
5. "Lily's Treehouse Code: How Many Work? | AMC 8 Counting" / "Ends Can't Match!"
Picked 1 over 5: it puts the problem's name + number and the neighbor rule (the search words) first; the thumb adds the
second rule in different words. Trap-first ("Think It's 108?") avoided: 108 sits next to the answer 84 in the choice row.
