# Build brief: 2026-12-14-matching-red-counts

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-994` (difficulty 5). Answer **2/5** (Choice C,
index 2). Variant (3 red + 4 blue; Ann draws 2, Ben draws 2 of the 5 left; same number of reds) answer **13/35**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for every fraction / × line. Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (same topic, different problem): keep visuals different.**
- `2026-11-17-marbles-three-draws` (4R4B, Amy/Ben/Cal each need one red + one blue; it used a "partner trick" and a
  row-of-8 colour-pattern solution). Our sol2 ends in a similar partner step: do NOT reuse its kid-by-kid strip or the
  8-spot pattern row. Here sol2 is about the **leftover pair** (the two marbles nobody draws).
- `2026-12-14-sam-says-red` (same batch, conditional probability, pile bars): no pile bars here. Our sol1 visual is a
  **3-row case table** (Ann's 0 / 1 / 2 reds), not columns.
- `2026-11-19-red-marble-which-bag`: two bags; don't reuse its bag art layout.

Bank prompt (verbatim on the question card): "A bag has \(3\) red and \(3\) blue marbles. Ann draws two marbles at random.
Then Ben draws two marbles at random from the four that are left. What is the probability that Ann and Ben draw the same
number of red marbles?"
Choices (in this order, lettered A–E): \(\dfrac{1}{3}\), \(\dfrac{9}{25}\), \(\dfrac{2}{5}\), \(\dfrac{1}{2}\), \(\dfrac{3}{5}\).

Hook pattern: **surprise claim** — "Ann draws first, Ben second, yet both have the same chance of exactly one red." True
(each is 3/5, verify.py `ben_one`), sounds wrong, says nothing about the asked probability, rules out no choice. It is
paid off in traps L3 ("just as promised"). Assigned name "Gil" unused: the bank already names Ann and Ben.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (both appear on question L1 "Hi, I'm Vantee.", before
  they are read; L2–L5 highlight the parts as they're read).
- Never show 2/5, 36, 90, 36/90, 18, a ✓ or green on the C chip before sol1-answer L2. Before the pause (intro, question,
  asked, try1) show only the bag, Ann, Ben, their "?" marbles, the card and the choices: no counts, no table.
- The intro claim's "3/5" must NOT appear as a number in the intro (the line says "the same chance", no value). Show it
  as two equal-length bars or a "=" between Ann and Ben, no number.
- Sol1 / sol2 pass through 3/5 and 2/3 (3/5 is choice E). **No choice chip lights up in sol2** (choice row hidden or neutral
  grey there) except the final "2/5 again!" may touch the C chip.
- Never show the variant answer 13/35 (or "13") before variant-answer L8. The variant and try2 cards show only the variant
  question (no choices).
- Marbles are coloured discs: red `#e5484d` (darker rim; distinct from trap-card red `#ef4343`) and blue `#3b82f6`.
  **Never label marbles or cases with R/B letters** ("B" collides with "Choice B"). Labels are words + discs ("0 red").
- sol1-count L1 on: each marble gets a small white sticker number 1–6 (reds 1–3, blues 4–6). Before that, plain discs.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac`
  (never `\tfrac`). No chained equations: `(6 × 5) ÷ 2 = 15` is one row; `15 × 6 = 90` its own row.
- No figure scale issue: nothing here is a length or area. The case table's bars (if any) appear only after the pause.
- Answer reveals (sol1-answer L2, variant-answer L8): soft chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; correct uses success `#21c45d`.

## Shared visuals
- **The bag**: a rounded sack (outline `#333`, light fill) with 3 red + 3 blue discs (~60 px), mixed. Centre-left.
- **Ann** (left) and **Ben** (right): simple friendly avatar circles with name tags. Each has a "hand tray" of 2 slots;
  before the pause the slots hold grey discs with a white "?".
- **Leftover tray** (sol2 only): a third tray of 2 slots under the bag, labelled "nobody draws these".
- **Case table** (sol1-split on): 3 rows at right (x ≈ 900–1850), each row: "Ann: <disc icons>" | "Ben sees: <4 disc icons>"
  | "Ben matches?" | ways. Row labels "0 red", "1 red", "2 red".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: bag centre, Ann left with 2 "?" discs, Ben right with 2 "?" discs, small "1st" / "2nd" tags over them.
On "same chance of exactly one red": under each kid a pill "exactly 1 red" with an identical bar (same length) and a "="
between them. No numbers. Numbers on screen: 1.

### question, 5 lines
- L1 ("Hi, I'm Vantee."): bag + kids shrink to the left (scale 0.7); full prompt card (right, ~1000 px wide) and the A–E
  choice row (under the card) appear together.
- L2: highlight "3 red and 3 blue marbles" and "Ann draws two marbles at random"; Ann's tray pulses. Numbers: 3, 3, 2.
- L3: highlight "Ben draws two … from the four that are left"; Ben's tray pulses. Numbers: 2, 4.
- L4: highlight "the same number of red marbles".
- L5: choice chips pulse one by one as read: 1/3, 9/25, 2/5, 1/2, 3/5.

### asked, 2 lines
Right panel "What we want":
- L1: three mini rows: Ann 0 red = Ben 0 red; Ann 1 = Ben 1; Ann 2 = Ben 2 (disc icons + words). Numbers: 0, 1, 2.
- L2: a curved arrow from Ann's tray back to the bag with a "no going back" crossed-out return arrow; the bag shrinks to 4.
  Numbers: none new.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible, calm.

### sol1-count (chapter "Solution 1: count every draw"), 4 lines
- L1: the 6 discs line up in a row; white sticker numbers 1–6 pop onto them one after another.
- L2: Ann's tray: one example pair (e.g. 2 and 5) slides into it; row `(6 × 5) ÷ 2 = 15` with tag "Ann's pairs".
  Numbers: 2, 6, 5, 2, 15 (the first "2" = "two of the six").
- L3: from the 4 left, an example pair goes to Ben's tray; row `(4 × 3) ÷ 2 = 6` "Ben's pairs". Numbers: 2, 4, 3, 2, 6.
- L4: row `15 × 6 = 90` with tag "equally likely ways". Numbers: 15, 6, 90.

### sol1-split, 5 lines
Marble row shrinks to the top. Case table appears on L1 (three empty rows labelled "Ann: 0 red / 1 red / 2 red").
- L1: row "0 red": Ann's tray shows 2 blue discs; "3 pairs". Numbers: 3.
- L2: row 0 — "Ben sees" fills with 3 red + 1 blue; Ben would need 2 blues: one blue disc + a dashed empty outline with a
  red ✗; "0 ways". Numbers: 3, 1, 2, 0.
- L3: row "1 red": Ann's tray red + blue; row `3 × 3 = 9` "pairs". Numbers: 3, 3, 9.
- L4: row 1 — "Ben sees" 2 red + 2 blue; row `2 × 2 = 4` mixed pairs, then `9 × 4 = 36` "ways" (green-ish purple
  `#7b61ff` highlight, not success green yet). Numbers: 2, 2, 2, 2, 4, 9, 4, 36.
- L5: row "2 red": Ann's tray 2 red, "3 pairs"; Ben sees 1 red + 3 blue; red ✗, "0 ways". Numbers: 2, 3, 1, 0.

### sol1-answer, 2 lines
- L1: rows 0 and 2 dim with their ✗; row `\dfrac{36}{90}`, then both numbers get a small "÷ 18" tag. Numbers: 36, 90, 18.
- L2 (strong motion beat): `\dfrac{36}{90} = \dfrac{2}{5}`; choice chip C (2/5) turns green with a ✓. Chime at line end.
  Numbers: 2/5.

### sol2 (chapter "Solution 2: watch the leftover pair"), 8 lines
New layout: three trays side by side: Ann | Ben | "nobody draws these" (leftover, dashed outline). Choice row hidden.
- L1: Ann's and Ben's trays each show "k red" with a link "same"; a tag "k + k = even". Numbers: none.
- L2: big "3 reds in all" (3 red discs); leftover tray tag "odd: 1 or 3". Numbers: 3, 2 (the tray of 2), 1, 3.
  (The line says "the two marbles nobody draws": show the 2 slots.)
- L3: try 3 red discs into the 2-slot leftover tray: the third bounces off (red ✗). Then 1 red + 1 blue settle in the
  leftover tray; Ann and Ben each get 1 red. Numbers: 3, 1.
- L4: all three trays show red + blue; ✓ (black) "every pair: 1 red, 1 blue". Then Ann's first slot gets a disc that
  flickers red/blue ("either color") — step between the two colours, no blended purple tween. Numbers: 1, 1.
- L5: Ann's first disc fixed (say red); the 5 others shown, the 3 blue ones ringed; `\dfrac{3}{5}` under Ann. Numbers: 3, 5, 3/5.
- L6: Ben's tray: 2 red + 2 blue remain; his first disc placed, 3 left with 2 of the other colour ringed; `\dfrac{2}{3}`
  under Ben. Numbers: 2, 2, 2, 3, 2/3.
- L7: row `\dfrac{3}{5} × \dfrac{2}{3} = \dfrac{2}{5}` + "again!" (C chip may glow briefly). Numbers: 3/5, 2/3, 2/5.
- L8: small card "Pick this when: the totals squeeze the cases down to one". Numbers: none.

### traps (chapter "Common traps"), 7 lines
Trap cards (error red `#ef4343` border), one per choice, with its maths.
- L1: card "E: 3/5" — Ann's tray with `\dfrac{3}{5}` and a grey, unfinished Ben tray with a "?" ("Ben still has to match").
  Numbers: 3/5, 1.
- L2: card "B: 9/25" — row `\dfrac{3}{5} × \dfrac{3}{5} = \dfrac{9}{25}`. Numbers: 9/25, 3/5, 3/5.
- L3: callback to the intro: Ann and Ben both with `\dfrac{3}{5}` and "="; then an arrow from Ann to Ben "shifts with
  Ann's draw" (Ben's 3/5 is his chance before we know Ann's pair). Numbers: 3/5.
- L4: card "A: 1/3" — a 3×3 grid, Ann's 0/1/2 down the side, Ben's 0/1/2 across the top. Numbers: 1/3, 0, 1, 2.
- L5: the 3 diagonal cells light up (3 of 9); then (0,0) and (2,2) get a red ✗. Numbers: 3, 9, 3.
- L6: card "D: 1/2" — two pills "match" / "no match" on a coin. Numbers: 1/2, 50/50.
- L7: the two pills become a bar split 2 : 3 ("match" 2/5 green-ish, "no match" 3/5); label "no match: 3 of 5".
  Numbers: 3, 5.

### variant (chapter "Your turn: three red, four blue"), 2 lines
- L1: new bag with 3 red + 4 blue discs. Numbers: 3, 4.
- L2: Ann tray (2 "?"), Ben tray (2 "?"), "5 left" tag; question text "Same number of reds?". No choices.
  Numbers: 2, 2, 5.

### try2 (pause, hold 5)
`<Countdown seconds={5}>` with the variant card visible.

### variant-answer (chapter "Three red, four blue: the answer"), 8 lines
A 3-row case table like sol1 (fresh colour accent, e.g. purple rows), maths on the right.
- L1: row "2 red each": Ann 2 red, Ben sees 1 red; red ✗ "impossible". Numbers: 2, 1.
- L2: row "0 red each": Ann 2 blue; `\dfrac{6}{21} = \dfrac{2}{7}`. Numbers: 2, 6, 21, 2/7.
- L3: Ben sees 3 red + 2 blue, needs both blues: `\dfrac{1}{10}`; then `= \dfrac{1}{35}` as the row's result
  ("together"). Write `\dfrac{2}{7} × \dfrac{1}{10} = \dfrac{1}{35}` as one row. Numbers: 1, 10, 1/35.
- L4: row "1 red each": `3 × 4 = 12`, `\dfrac{12}{21} = \dfrac{4}{7}`. Numbers: 3, 4, 12, 21, 4/7.
- L5: Ben sees 2 red + 3 blue: `2 × 3 = 6` mixed pairs, `\dfrac{6}{10} = \dfrac{3}{5}`. Numbers: 2, 3, 6, 10, 3/5.
  (The spoken line says "six mixed pairs of ten"; showing `2 × 3 = 6` is fine as the visual for "mixed pairs".)
- L6: `\dfrac{4}{7} × \dfrac{3}{5} = \dfrac{12}{35}`. Numbers: 4/7, 3/5, 12/35.
- L7: `\dfrac{1}{35} + \dfrac{12}{35} =` with an empty box. Numbers: 1/35, 12/35.
- L8 (strong beat): the box fills `\dfrac{13}{35}`, success green, chime at line end. Numbers: 13/35.

### recap (chapter "Recap"), 2 lines
- L1: key-idea card: "Split by the first person's draw. Then ask which cases can still match." with the small 3-row
  case table icon (rows 0 and 2 crossed).
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Grab six marbles tonight, deal out two pairs, and test it yourself. See you soon!" />`

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice"; hook "Will They Match?" (96 px, purple `#7b61ff` on "Match?"); figure: the bag with 3 red + 3 blue
discs, Ann's and Ben's 2-slot trays with "?" discs, a "=" between the trays. No numbers other than what the bag shows,
no answer, no choice row.

## Title + thumb-hook candidates
1. "Same Number of Red Marbles? | AMC 8 Probability" + "Will They Match?" ← **picked**
2. "Ann and Ben Draw 2 Each: Same Reds? | AMC 8 Probability" + "Match or Not?"
3. "3 Red, 3 Blue, 2 Kids: Same Count? | AMC 8 Probability" + "Will They Match?"
4. "Two Kids, Six Marbles: Matching Reds? | AMC 8 Probability" + "Same Reds?"
5. "Ann Draws 2, Ben Draws 2: Equal Reds? | AMC 8 Probability" + "Match Them?"
Why 1 over 2: it carries the search words ("red marbles", "AMC 8 probability") in 47 chars and reads as the puzzle on its
own; 2 spends its ~40 visible chars on names. Query test: "AMC 8 probability marbles", "probability same number of red
marbles", "drawing marbles without replacement" — all key words in the title or description lines 1–3.
