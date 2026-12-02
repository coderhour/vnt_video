# Build brief: 2026-12-01-marble-colors-tie

App-first AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-877` (difficulty 5). Answer **28**
(fourth choice, index 3, "Choice D"). Variant (four colors, ten each) answer **35**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (plus a `captions` map for 5 lines). Line numbers are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Build the visuals from marbles: a bag, and a "hand" tray with three count columns. Counts are not
lengths, so there is no to-scale ruler issue; the only leak risk is showing a tie-free hand of 27 or the 10/9/8 columns
before the pause (forbidden, see global rules).

Bank prompt (verbatim on the question card): "A bag has \(10\) red, \(10\) blue and \(10\) green marbles. Without looking,
what is the fewest marbles Ella must take to be sure that two of the colors appear the same number of times in her hand?"
Choices (in this order, lettered A–E): 4, 10, 27, 28, 30.

Hook pattern: **real-world setup + question** ("Eyes closed, grab marbles one by one. When must two colors tie?"). No size
claim, no choice ruled out, no method named. Not trap-first (the tempting 27 sits next to the answer).

## Reading of the question (said in `asked`)
A tie = two colors she is actually holding with equal counts. (If a color with zero marbles "tied" with another zero, 0–2
marbles would trivially count; that's not a choice, and at 28 every color has at least 8, so it never matters.) Don't add
on-screen text about zeros beyond what `asked` L2 says.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L2–L5; choices land by L5 at the latest, but the card
  with choices should be visible from question L2 if timing is tight).
- Never show 28, a ✓ on the 28 chip, "27 + 1", or a hand of 10/9/8 before sol1-plus1 L6. "27" first appears in sol1-dodge L6.
- Before the pause (intro, question, asked, try1): no counts other than 10/10/10 in the bag, the asked example 5 + 5, and
  the choices. No stacks of different heights.
- Never show the variant's answer 35, "34" or "10, 9, 8, 7" before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One equation per row, never chained
  (write `10 + 9 + 8 = 27` and `27 + 1 = 28` as two rows). Use `1/2`-style or `\dfrac` only if a fraction appears (none should).
- Answer reveals (sol1-plus1 L6 "Twenty-eight!", variant-answer L6 "Thirty-five!"): chime at the END of the line; these
  lines are short on purpose (the number gets its own caption).
- Trap cards use error red `#ef4343`; correct in success `#21c45d`. Marble colors: red `#ef4343`, blue `#3b82f6`,
  green `#21c45d`, yellow `#f5b700` (variant). Give each marble a soft highlight so red marbles don't read as "error".

## Shared visuals
- **Bag**: a rounded sack shape (~420×460 px) with 30 marbles (10 per color, mixed, r ≈ 22 px) visible inside.
- **Hand tray**: three columns (red, blue, green), each a vertical stack of marbles (r ≈ 20, step 44 px, max 10 → 440 px
  tall), a count label under each column (≥ 56 px), and a faint "max 10" line at the top of each column. Columns at
  x ≈ 1100, 1300, 1500, base y ≈ 760. Marbles drop in one at a time (stepwise, no tweens through in-between counts).
- **Tie badge**: when two columns are equal, a purple `#7b61ff` bracket joins their labels with "tie". Unequal: "no tie" grey.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the bag, big, center; a simple blindfold band drawn above it ("eyes closed"). Marbles hop out of the bag one at a
time toward an open hand outline and vanish into it (no tray, no visible counts). A purple "tie?" tag pulses on "tie".
Numbers: 2 (caption only).

### question, 5 lines
Bag moves to the left (scale 0.7); the full prompt card appears on L1 ("Hi, I'm Vantee.") on the right.
- L2: highlight "10 red, 10 blue and 10 green"; bag shows three color tags "10" "10" "10". Numbers: 8 (AMC 8), 10.
- L3–L4: highlight "fewest", "be sure", and "two of the colors appear the same number of times".
- L5: choice chips A–E slide in as said: 4, 10, 27, 28, 30.

### asked, 3 lines
Right panel "What we know" with three rows; tray on the left.
- L1: tray shows 5 red, 5 blue, 0 green with the tie badge between red and blue. Row "tie = 2 colors with matching counts".
  Numbers: 2, 5, 5.
- L2: row "both tie colors must be in her hand" (green column greyed out, empty).
- L3: row "sure = works for EVERY grab of that size" with a small dice/shuffle icon. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-dodge (chapter "Solution 1: dodge the tie"), 6 lines
Tray center-right, bag small at left. Title pill "Grab as many as we can with NO tie".
- L1: title pill; tray empty. No numbers.
- L2: row "no tie → 3 different counts". Numbers: 3.
- L3: red column fills to 10, one marble at a time (fast, ~0.15 s each), label 10. Numbers: 10.
- L4: blue column fills to 9; a red "10" ghost marble hovers at the 10th blue slot and is crossed ("= red, tie!"), so
  blue stops at 9. Numbers: 9 (10 already shown).
- L5: green fills to 8; ghosts at 10 and 9 crossed the same way. Numbers: 8.
- L6: row `10 + 9 + 8 = 27` and a grey "no tie" badge over the tray (motion beat, small). Numbers: 10, 9, 8, 27.

### sol1-plus1, 6 lines
- L1: the tray re-labels columns as "biggest / middle / smallest" (sorted). Numbers: 3.
- L2: three rows: `biggest ≤ 10`, `middle ≤ 9`, `smallest ≤ 8` (appear in turn). Numbers: 10, 9, 8.
- L3: row `sum ≤ 27`. Numbers: 3, 27.
- L4: one more marble (grey "?" color) drops toward the tray; whichever column it joins ties with a neighbour: show it
  landing on blue (9 → 10, ties with red, tie badge purple), ghost alternatives on green (8 → 9 ties blue) shown faintly.
  Numbers: 1, 2.
- L5: lead-in only, no new number on screen (do NOT show 28 yet).
- L6: big row `27 + 1 = 28`, the 28 chip (Choice D) turns green with ✓ (the one strong motion beat). Chime at line end.
  Numbers: 27, 1, 28.

### sol2 (chapter "Solution 2: count what's missing"), 7 lines
- L1: full bag drawn as three full columns 10/10/10, row `10 + 10 + 10 = 30`. Numbers: 10, 30.
- L2: each column splits into "in hand" (solid) and "left in bag" (hollow outlines above). Label "left behind".
- L3: example: two columns with equal hollow counts → equal solid counts → tie badge (use 2 and 2 left behind, solid 8
  and 8; no new numbers spoken, so show no labels on this example, only the badge). No numbers.
- L4: row "left behind: 3 different numbers"; then hollow counts 0, 1, 2 appear over red/blue/green. Numbers: 3, 0, 1, 2.
- L5: rows `0 + 1 + 2 = 3` and `30 − 3 = 27` (most with no tie). Numbers: 3, 30, 27.
- L6: row `27 + 1 = 28` (green). Numbers: 27, 1, 28.
- L7: "When to use it" pill: "every color has the same limit → count what's missing". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by the choice letter + value; the voiced card full opacity, others dimmed.
- L1–L2 (A, 4): card "2 marbles of the same color?" (a classic puzzle, not this one). L2: mini tray 3 red, 1 blue,
  0 green with "no tie" badge, green column greyed. Strike the "4" header. Numbers L1: 4, 2. L2: 3, 1.
- L3–L4 (B, 10): card "one full color = 10?". L4: mini tray 5 / 3 / 2 with "no tie" badge, row `5 + 3 + 2 = 10`.
  Numbers L3: 10. L4: 5, 3, 2, 10, 3.
- L5 (C, 27): mini tray 10 / 9 / 8 "no tie", then a "+1" marble arrow pointing to the 28 chip. Numbers: 27, 10, 9, 8.
- L6 (E, 30): the full bag 10/10/10 with a "sure ✓" but "fewest ✗" tag; 28 < 30 shown as the chip 28 glowing green
  (no new numbers beyond 30 and the existing 28 chip).

### variant (chapter "Your turn: four colors"), 2 lines
Bag with 40 marbles (10 red, 10 blue, 10 green, 10 yellow), tags "10" ×4. Prompt card: "A box has 10 red, 10 blue,
10 green and 10 yellow marbles. Without looking, what is the fewest you must take to be sure two colors tie?"
No choices, no hints. Numbers: 10, 2.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Four colors: the answer"), 6 lines
Four-column tray (red, blue, green, yellow), columns x ≈ 1000, 1180, 1360, 1540.
- L1: row "4 different counts, each ≤ 10". Numbers: 4, 10.
- L2: columns fill to 10, 9, 8, 7 (one column after another). Numbers: 10, 9, 8, 7.
- L3: row `10 + 9 + 8 + 7 = 34`. Numbers: 34.
- L4: hollow "left behind" marks 0, 1, 2, 3 above the columns; rows `0 + 1 + 2 + 3 = 6` and `40 − 6 = 34`.
  Numbers: 0, 1, 2, 3, 6, 40, 34.
- L5: lead-in, a "+1" marble drops in; no 35 on screen yet.
- L6: row `34 + 1 = 35` and a green "35 marbles" badge. Chime at line end. Numbers: 34, 1, 35.

### recap (chapter "Recap"), 3 lines
- L1: card "Find the biggest hand that dodges what you want, then add 1." (caption keeps "one"; card may show "+1").
- L2: card "Same limit for every color → counts step down by 1 from the top", with three tiny unlabelled stepped bars.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy sorting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Eyes Closed. Match?"**. Figure: the bag of red/blue/green marbles, big, with two
marbles mid-air and a "?" between two equal-looking stacks. Never 28, no choice row, no 10/9/8 columns.

## Title + thumb-hook candidates
1. `10 Red, 10 Blue, 10 Green: When Must 2 Tie? | AMC 8 Counting` (60) + "Eyes Closed. Match?" ← picked
2. `Marble Bag: When Must Two Colors Tie? | AMC 8 Counting` (54) + "Grab Blind!"
3. `Fewest Marbles to Force a Tie? | AMC 8 Counting` (47) + "Eyes Closed!"
4. `Grab Blind: When Do 2 Colors Match? | AMC 8 Counting` (52) + "How Many Marbles?"
5. `Sure to Tie: How Many Marbles? | AMC 8 Counting` (47) + "10 of Each Color"
Picked 1 over 2: the problem's own numbers beat a generic noun, and "Eyes Closed. Match?" adds the blind-grab promise
without repeating "tie". Query test: "AMC 8 marble problem", "fewest marbles to be sure" → "marbles", "fewest", "sure"
are in description line 1.

## meta.json
Written at `videos/2026-12-01-marble-colors-tie/meta.json` (title, description without chapters, pinned_comment,
question_id, `"mp4": "pending"`). The builder appends the chapter lines from tts.py to the description.
