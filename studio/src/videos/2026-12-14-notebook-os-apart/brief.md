# Build brief: 2026-12-14-notebook-os-apart

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-254` (difficulty 5). Answer **2400** (choice B,
index 1). Variant (CANADA, no two A's touching) answer **24**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-10-30-girls-apart` (5 boys + 3 girls, probability, same 6-gap / 56-set
numbers; it used kids in a row and a listing route) and `2026-11-17-letters-no-repeat`, `2026-11-18-address-letters`,
`2026-12-01-twin-cards-apart` (letter/card rows). Here: big letter tiles, gap "slots" as down-arrows, and an 8-spot strip
for Solution 2. No people icons, no glue blocks (address-letters used gluing), no row-list tables (letters-no-repeat).

**No figure, nothing drawn to scale.** The bank has no SVG; visuals are letter tiles, gap markers, a spot strip and
equation rows. No off-scale concern.

Bank prompt (verbatim on the question card): "How many arrangements of the letters in the word NOTEBOOK have no two O's
next to each other?"
Choices (in this order, labelled (A)–(E)): 1,200 · 2,400 · 3,600 · 4,800 · 6,720.

Hook pattern: **direct challenge** ("Can you count every way?"), character **Elio**. No size claim, no method named, no
choice ruled out.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L2 shows the card, the choice row appears with it;
  L4–L5 highlight each chip as it's said).
- Never show 2,400, a ✓ on chip B, "20 gap choices", `C(6,3)` or "6 gaps" before the line that says it:
  "6 gaps" first at sol1-gaps L2, "20" first at sol1-gaps L6, 2,400 first at sol1-total L2.
- Never show the variant answer 24 (or "4 gap choices", "6 rows" for CANADA) before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Pre-pause scenes (intro → try1) show no gaps, no arrows, no numbers except the choices and "3 O's" / "5 letters".
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`). Never chain
  equations (`6×5×4=120÷6=20` is forbidden: write `6 × 5 × 4 = 120` and `120 ÷ 6 = 20` as two rows). No "!" factorial
  notation, no `C(n,k)`/binomial symbol on screen: write products and divisions.
- Letter collision: the word contains E, B and K, and choices are lettered A–E. Letter TILES are big rounded squares
  (110 px, white, dark text, 4 px border #333); choice chips are pill-shaped with "(B) 2,400" style. Never show a lone
  choice letter near the tiles.
- O tiles are always secondary purple `#7b61ff` (fill pale purple, purple letter); the five free letters are neutral.
  Gap markers / good placements primary green `#0cc281`; bad (touching) O's / trap cards error red `#ef4343`; correct
  results success `#21c45d`.
- Answer reveals (sol1-total L2, variant-answer L4): chime at the END of the lead-in, strong motion beat on the reveal.
- Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Until the next puzzle!" />`.

## TTS notes
- "NOTEBOOK" and "CANADA" are written in caps for the captions; if TTS spells them letter by letter, change only the
  spoken text to lowercase and list it. Letter lists "N, T, E, B, K" / "C, N and D" must keep every letter; if one
  drops, add "the letters" before the list. "O's" / "A's" must sound like "ohs" / "ays".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the eight tiles N O T E B O O K, big (scale 1), centered at y ≈ 420, the three O's purple. Name chip "Elio"
top-left of the row. On "scrambles" the tiles shuffle once into a new order with all O's apart (e.g. O N T O E B K O,
a valid row) and settle. A "Can you?" pill pops on the last words. No numbers.

### question, 5 lines
Tiles shrink to scale 0.55 and slide to y ≈ 160. On L1 ("Hi, I'm Vantee.") the prompt card fades in under them and the
choice row at y ≈ 760 — both on screen by ~8 s.
- L2: highlight "the word NOTEBOOK" in the prompt; the tiles flash once. Number: 8 (a small "8 letters" tag).
- L3: highlight "no two O's next to each other".
- L4: chips 1,200 / 2,400 / 3,600 pulse in turn as said. L5: 4,800 / 6,720.

### asked, 2 lines
- L1: the 8 tiles split into two groups: N T E B K (neutral) labelled "5 different letters", and O O O (purple)
  labelled "3 O's, all alike". Numbers: 5, 3.
- L2: show NOTEBOOK in its original order; the O O pair glows red with a small ✗. Caption-tag "O's must never touch".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-letters (chapter "Solution 1: O's into the gaps"), 3 lines
- L1: the O tiles lift off and park in a purple "waiting" tray top-right; N T E B K stay.
- L2: five empty spots in a row (dashed outlines), the five letters above them. Number: 5.
- L3: the letters drop into spots one by one while the counter row builds `5 × 4 × 3 × 2 × 1 = 120` (each factor lands
  as its tile drops). Numbers: 5, 4, 3, 2, 1, 120.

### sol1-gaps, 6 lines
Row N T E B K centered at y ≈ 400, tiles spaced 200 px apart so gaps are wide.
- L1: the row appears; a "?" over the waiting O's.
- L2: green down-arrows appear in the 4 inner gaps one by one ("4"), then one at each end (left, right) — the two end
  arrows a slightly different green ring so "ends" read clearly. Counter "4 + 2 = 6 gaps". Numbers: 4, 6.
- L3: three O's drop into three different arrows (e.g. gaps 1, 3, 6 → O N T O E B K O); between each pair of O's a
  neutral letter briefly highlights. Then one O tries to share a gap with another: they'd sit side by side → both flash
  red, it bounces back.
- L4: reverse it: a good row (O N T O E B K O) appears; the O's lift out, each leaving a green arrow in a different gap.
  (No numbers.)
- L5: the 6 arrows numbered 1–6 small; three get circled. The three O's swap places with each other → row unchanged,
  tag "same row". Numbers: 3, 6.
- L6: rows `6 × 5 × 4 = 120` then `120 ÷ 6 = 20` (two rows, never chained). "20 gap choices" in green. Numbers: 6, 5, 4,
  120, 6, 20.

### sol1-total, 2 lines (hold 1.0)
- L1: two cards side by side: "120 letter rows" and "20 gap choices", a × between them. Numbers: 120, 20.
- L2: `120 × 20 = 2,400` lands with the strong beat; chip (B) 2,400 gets a success ✓ (choice row slides back in at
  the bottom). Number: 2,400.

### sol2-spots (chapter "Solution 2: take away the bad spots"), 3 lines
New visual: an 8-spot strip (8 empty squares numbered 1–8 under them, 130 px each, centered, y ≈ 360). No letters yet.
- L1: three purple dots drop onto spots (e.g. 2, 5, 7), then hop to another set (1, 4, 8) — showing "choose spots".
  Numbers: 3, 8.
- L2: rows `8 × 7 × 6 = 336` and `336 ÷ 6 = 56` ("56 sets of spots"). Numbers: 8, 7, 6, 336, 6, 56.
- L3: a "56" box splits into a red "bad" bucket and a green "good" bucket (empty for now). Number: 2 ("two kinds" tag).

### sol2-bad, 5 lines
Strip stays at top; under it a red "bad" panel.
- L1: a red 3-dot block steps along the strip from spots 1-2-3 to 6-7-8 (step dot-to-dot, never tween through half
  spots), leaving faint ghosts; counter ×6. Numbers: 1, 6, 6.
- L2: two adjacent dots (red pair) + one separate purple dot. Numbers: 2.
- L3: pair on spots 1-2: spot 3 gets a grey ✗ (it would make a block), spots 4–8 light green → "5". Then mirror: pair on
  7-8, spots 1–5 green. Row `2 × 5 = 10`. Numbers: 5, 2, 10.
- L4: pair on 4-5: spots 3 and 6 grey ✗, the other four green → "4". The pair steps through 2-3, 3-4, 4-5, 5-6, 6-7
  (×5). Row `5 × 4 = 20`. Numbers: 4, 5, 20.
- L5: rows `10 + 20 = 30` then `6 + 30 = 36` into the red bucket. Numbers: 30, 6, 30, 36.

### sol2-good, 4 lines (hold 0.8)
- L1: `56 − 36 = 20` in the green bucket; a tag "same 20 as Solution 1" pointing back. Numbers: 56, 36, 20.
- L2: on the strip, O's at 1, 4, 8 (purple), then N T E B K fill spots 2, 3, 5, 6, 7; "× 120". Numbers: 5, 120.
- L3: `20 × 120 = 2,400` green. Numbers: 20, 120, 2,400.
- L4: "When to pick it" card: "bad cases easy to sort" / "check your answer". No numbers.

### traps (chapter "Common traps"), 6 lines
Four red trap cards, one per wrong choice, in the order spoken. Each card: chip value big, one short reason, the math.
- L1: card E: "6,720 — every arrangement, rule forgotten". Show NOTEBOOK with the OO pair still red. Number: 6,720.
- L2: card A: "1,200 — only 5 gaps". The 6-arrow row with one END arrow greyed out; rows `10 ways` and `120 × 10 = 1,200`.
  Numbers: 1,200, 5, 6, 10, 20.
- L3: card C: "3,600 — exactly two O's together". Strip with a red pair + lone dot. Number: 3,600.
- L4: row `30 × 120 = 3,600`. Numbers: 30, 120.
- L5: card D: "4,800 — divided by 3, not 6". Numbers: 4,800, 3, 6.
- L6: rows `120 ÷ 3 = 40` and `40 = 2 × 20` (forty vs twenty side by side, 20 green). Numbers: 120, 3, 40, 20.
  (Product 40 × 120 is not said: don't show it.)

### variant (chapter "Your turn: CANADA"), 2 lines
- L1: six tiles C A N A D A, A's in purple. Number: 6.
- L2: question text "No two A's next to each other. How many arrangements?" No choices, no gaps.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the CANADA tiles and the question only.

### variant-answer (chapter "CANADA: the answer"), 4 lines (hold 0.8)
- L1: A's lift to the tray; C N D row; `3 × 2 × 1 = 6`. Numbers: 3, 2, 1, 6.
- L2: arrows: 2 inner + 2 ends; `2 + 2 = 4 gaps`. Numbers: 3, 2, 2, 4.
- L3: three of the four arrows lit (show the 4 choices as a quick cycle: one arrow left dark each time) → "4 ways";
  then `6 × 4 =` with the result empty. Numbers: 3, 4, 4, 6, 4.
- L4: `= 24` lands, success green, strong beat. One example row A C A N D A shown. Number: 24.

### recap (chapter "Recap"), 3 lines (hold 1.5)
- L1: summary card: "1. Line up the free letters." "2. Drop the picky ones into the gaps (one per gap)." Small N T E B K
  row with 6 arrows.
- L2: the two END arrows pulse: "Don't forget the ends!" Number: 2.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Until the next puzzle!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook **"No OO Allowed!"** at 96 px (the "OO" in purple `#7b61ff`). Figure: the eight tiles
N O T E B O O K big, with the touching O O pair outlined red and a red ✗ over the gap between them. No answer, no
choices, no gaps/arrows (don't name the method).

## Title + thumb pairs (picked: 1)
1. "Keep NOTEBOOK's O's Apart: How Many Ways? | AMC 8 Counting" (58) + "No OO Allowed!"
2. "NOTEBOOK, No Two O's Together: How Many? | AMC 8 Counting" (57) + "Can You Beat Elio?"
3. "3 O's That Never Touch: NOTEBOOK Puzzle | AMC 8 Counting" (56) + "How Many Ways?"
4. "Scramble NOTEBOOK, Keep the O's Apart | AMC 8 Counting" (54) + "Never Touching?"
5. "NOTEBOOK With No Touching O's? | AMC 8 Counting" (47) + "Count Them All?"
Pick 1 over 2: "Keep … Apart" reads as the puzzle in ~40 chars and matches the search "arrange letters keep apart"; 2's thumb
copies the "Can You Beat Dina?" thumb already used this batch.
