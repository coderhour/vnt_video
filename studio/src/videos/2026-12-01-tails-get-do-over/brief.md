# Build brief: 2026-12-01-tails-get-do-over

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-922` (difficulty 5, concept probability).
Answer **27/128** (choice A, index 0). Variant (3 coins, each tails re-flipped once, exactly ONE head) answer **9/64**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; fraction captions are overridden in `captions` ("27/128"). Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** The visual is four coins (and a one-coin probability tree). No lengths, so no off-scale concern.
Draw coins as circles r ≈ 70: heads = gold fill `#f5c542` with a big "H", tails = silver `#c9ced6` with a big "T"
(letters ≥ 56 px). Label coins 1–4 underneath (48 px) when the scene needs numbering (sol1-pattern, sol1-which).
Four-coin row: centres x = 660, 860, 1060, 1260 at the given y.

Bank prompt (verbatim on the question card): "Nora flips \(4\) fair coins. Then she flips again each coin that shows tails,
one more time only. What is the probability that exactly \(2\) coins then show heads?"
Choices (in this order, lettered A–E): A 27/128, B 81/256, C 3/8, D 27/64, E 9/16. Use `\dfrac` in the chips (≥ 48 px digits).

Hook pattern: **real-world setup** ("In Nora's coin game, every tails gets a do-over. Chance of exactly two heads?"). One
story line, then the question. No size claim, no method named, no choice ruled out. Name: the bank prompt names Nora, so Nora.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (by question L2 at the latest; the intro is one line ≈ 5 s).
- Never show 27/128, a ✓ on chip A, 54, 54/256, "6 patterns" or "× 6" before sol1-which (27/128 first at sol1-which L6).
- Pre-pause scenes (intro, question, asked, try1) show NO probabilities other than the five choice chips: no 1/2, 1/4, 3/4.
- 3/4 first appears at sol1-one-coin L3; 9/256 first at sol1-pattern L4.
- Variant: never show 9/64 before variant-answer L4, nor 3/64 before variant-answer L2. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line. No chained false equations: one equation per row.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. `\dfrac` only, never `\tfrac`.
- Reveal SFX: chime at the END of sol1-which L6 and variant-answer L4.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Never animate a coin flip that "lands" on a result we then count as the answer (flips are just illustration).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the four-coin row big, centre (y ≈ 420). Coins spin (scaleX flip) and land H, T, H, T. On "every tails gets a
do-over", a curved purple `#7b61ff` arrow loops over each T coin with a small "flip again" pill. On "exactly two heads?" a
"2 heads?" chip pops at right. No numbers other than 2.

### question, 6 lines
L1 ("Hi, I'm Vantee."): coin row shrinks to top (y ≈ 150, scale 0.5); the full prompt card slides in (x 160–1760, y 250–560)
AND the choice row below it (five chips A–E, y ≈ 680) — all up at L1 start. L2–L4: highlight the matching phrase on the card
(`Mark` sweep): L2 "flips 4 fair coins", L3 "flips again each coin that shows tails, one more time only", L4 "exactly 2 coins
then show heads". L5: chips A and B pulse in turn; L6: chips C, D, E pulse in turn.

### asked, 1 line
Two rule tiles side by side (y ≈ 380): "H → stays H" and "T → one more flip" (with the purple loop arrow), then on "exactly two
heads at the end" a goal pill "Goal: exactly 2 H at the end" (y ≈ 620). Choice row stays (smaller, y ≈ 800 is caption zone:
put it at y ≈ 760 max or hide it).

### try1 (pause, hold 5)
`PauseCard`, `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-one-coin (chapter "Solution 1: one coin at a time"), 4 lines
A probability tree for ONE coin, left to right. Root coin at (300, 420).
- L1: branch up to an H coin at (700, 260) labelled "1/2", green tick "done" pill.
- L2: branch down to a T coin at (700, 580) labelled "1/2"; from it the purple "flip again" arrow to two leaves: H at
  (1100, 500) and T at (1100, 660), each branch labelled "1/2".
- L3: the two H ends glow gold; right panel row: `\dfrac12 + \dfrac14 = \dfrac34` with "heads" label (x ≈ 1300–1850, y ≈ 300).
  Label the lower H leaf's path total "1/4" first (on "one over four"), then the row.
- L4: the T leaf glows silver; row 2: `\dfrac12 \times \dfrac12 = \dfrac14` with "tails" label (y ≈ 470).
Keep a small summary badge "H: 3/4   T: 1/4" for the next scenes (top-right, y ≈ 110).

### sol1-pattern, 4 lines
- L1: four-coin row (y ≈ 360), labelled 1–4; a "×" sign fades in between coins.
- L2: coins 1, 2 turn H (gold), coins 3, 4 turn T (silver).
- L3: under each coin its factor appears one at a time with the voice: 3/4, 3/4, 1/4, 1/4 (y ≈ 520), "×" between.
- L4: product row `= \dfrac{9}{256}` (y ≈ 680).

### sol1-which (hold 1.2), 6 lines
- L1: the HHTT pattern shrinks to the first slot of a 3×2 grid; "Which two are heads?" pill.
- L2: list the six patterns in sync with the voice, each a mini row of 4 coins with the two heads coins gold:
  {1,2} HHTT, {1,3} HTHT, {1,4} HTTH, {2,3} THHT, {2,4} THTH, {3,4} TTHH. Grid x 200–1300, y 180–700, with "1 & 2" etc. labels.
- L3: a "9/256" tag appears on each of the six; counter "6 patterns".
- L4: right panel rows: `6 \times 9 = 54` (y ≈ 300), then `\dfrac{54}{256}` (y ≈ 440).
- L5: "÷ 2" arrows on top and bottom (no result yet).
- L6: `\dfrac{27}{128}` big in green (y ≈ 600) with the one strong motion beat; small choice row reappears (y ≈ 760) and chip
  A turns green with a ✓; chime at the END of the line.

### sol2 (chapter "Solution 2: count equally likely stories"), 7 lines
- L1: one coin with two flip slots under it (first flip / second flip); a dashed second slot appears for a heads first flip
  ("ignored" stamp in grey).
- L2: a 2×2 story grid for that coin: HH, HT, TH, TT (pairs of mini coins).
- L3: TT box goes silver with "ends T"; the other three go gold with "ends H" (count "3").
- L4: four coins, each with its 4-story mini grid; row `4 \times 4 \times 4 \times 4 = 256` "worlds".
- L5: two heads coins highlighted ("6 ways" pill); under each heads coin "3", under each tails coin "1".
  Row `6 \times 3 \times 3 \times 1 \times 1` (y ≈ 600).
- L6: row `= 54` and "out of 256", then `\dfrac{54}{256} = \dfrac{27}{128}` in green ("Same answer!").
- L7: "When to pick it" card: "Outcomes split into equally likely stories → count them".

### traps (chapter "Common traps"), 8 lines
One red card per wrong choice (chip letter + value top-left), two lines each:
- L1–L2 (B, 81/256): coins HHHH; row `\dfrac34 \times \dfrac34 \times \dfrac34 \times \dfrac34 = \dfrac{81}{256}`; on L2 a red
  "4 heads, not 2" stamp.
- L3–L4 (C, 3/8): coins with the purple re-flip arrows crossed out; row `\dfrac{6}{16} = \dfrac38`. L4: a T coin flips to H
  under the arrow ("do-over matters").
- L5–L6 (D, 27/64): coins HHHT; L6 rows: `4 \times \dfrac{27}{256}` then (new row) `= \dfrac{27}{64}`, with "4 ways to pick the
  tails coin" label. Red "3 heads, not 2".
- L7–L8 (E, 9/16): row `\dfrac34 \times \dfrac34 = \dfrac9{16}` above coins H H; L8: two faded tails coins and a "× 6 ways"
  ghost appear in dashed red outline (what was skipped).

### variant (chapter "Your turn: three coins"), 2 lines
Three-coin row (x 760, 960, 1160; y ≈ 360) with re-flip arrows on tails; card "Nora flips 3 fair coins. Each tails is flipped
once more. Probability that exactly 1 coin shows heads?" (y ≈ 560). No choices.

### try2 (pause, hold 5)
`PauseCard`, `<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Three coins: the answer"), 4 lines
- L1: badge "H: 3/4   T: 1/4".
- L2: coins H T T with 3/4, 1/4, 1/4 underneath; row `= \dfrac{3}{64}`.
- L3: three mini patterns HTT, THT, TTH (count "3 ways"); no result.
- L4: `\dfrac{9}{64}` big green; chime at END.

### recap (chapter "Recap"), 3 lines
L1: step card 1 "One coin: chance after the rule (3/4)". L2: step card 2 "Pick which coins succeed, then multiply".
L3: `<SignOff start={at(scene, 2, 0.1)} text="Count your stories. Happy flipping!" />`.
Sign-off line (spoken): "Next time you get a second chance, count your stories. Happy flipping!"

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook "Second Chance?" at 96 px; figure: four big coins H, T, H, T with purple re-flip arrows looping
over the two T coins. No fractions, no answer, no choice row. Hook shares no word with the title.

## Title + thumb-hook pairs
1. "Tails Get a Do-Over: Exactly 2 Heads? | AMC 8 Probability" + "Second Chance?"  ← picked (57 chars)
2. "4 Coins, Tails Flip Again: 2 Heads? | AMC 8 Probability" + "Do-Over Coins"
3. "Flip Every Tails Twice: Odds of 2 Heads? | AMC 8 Probability" + "One More Try?" (61, too long)
4. "Nora's Second-Chance Coins | AMC 8 Probability" + "Exactly 2 Heads?"
5. "Re-Flip the Tails: Chance of 2 Heads? | AMC 8 Probability" + "Still Tails?"
Pick 1 beat 2: "do-over" is the story word of the hook and reads on its own in ~37 chars; 2 starts with a bare count.
Query test: "AMC 8 probability coin problem", "flip tails again probability exactly two heads" → "Probability", "Tails",
"Heads", "coins", "flips every tails one more time" are in the title / description line 1.
