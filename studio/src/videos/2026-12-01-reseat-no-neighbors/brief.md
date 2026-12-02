# Build brief: 2026-12-01-reseat-no-neighbors

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-321` (difficulty 5). Answer **14** (third choice,
index 2, "C"). Variant (Amir, Bella, Cleo, Dina sat in a row; newcomer Faye joins; row of 5) answer **20**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin:** `2026-11-15-no-neighbor-digits` (c2-271) is the same maths with digits. This video deliberately uses
different routes (middle chair; glue the two picky friends) and NO "friendship map"/pentagon graph, no "pickiest first"
wording. Don't borrow visuals or wording from that video.

**No figure in the bank.** Visuals: a row of 5 chairs and friend tokens; nothing to scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "Five friends sit in a row of \(5\) chairs. They stand up and sit down again in
the same row. In how many new seatings are no two friends who sat side by side before now sitting side by side?"
Choices (in this order, letters A–E OK here): 2, 10, 14, 16, 44.

Hook pattern: **real-world setup** (a person: "Mr. Reyes reseats five chatty friends… How many ways?"). No size claim, no
method, rules out no choice.

## Friends (shared visual, use everywhere)
Five round tokens (~110 px), each a fixed color + first name under it (name text ≥ 40 px), old order left→right:
Amir (teal `#0cc281`), Bella (purple `#7b61ff`), Cleo (amber `#f5a524`), Dina (pink `#e8508c`), Ezra (blue `#3b82f6`).
Variant newcomer **Faye** (grey-green `#64748b`, a small "new" star). No initials inside the tokens (A–E would collide with the choice
letters): a simple avatar or blank, name below.
- "Old row" strip: the 5 tokens on 5 chairs, with a red dashed link drawn between each old neighbor pair
  (Amir–Bella, Bella–Cleo, Cleo–Dina, Dina–Ezra) = "can't sit together now".
- A "row card" = 5 small tokens (~64 px) in a horizontal strip; green tick on a valid row. Use row cards for every
  listed seating. Middle chair (seat 3) has a subtle gold outline in Solution 1 scenes.
- "Flip" = animate a row card mirroring left↔right into a second card.
- "Mirror case" (sol1) = token colors swap Amir↔Ezra, Bella↔Dina with Cleo fixed (show two curved swap arrows).

## Global rules
- Never show 14, a ✓ on the 14 chip, or a running total that reaches 14, before sol1-rest L6 ("Fourteen!"). The sum
  row `4 + 4 + 2 + 2 + 2` appears on sol1-rest L5 WITHOUT "= 14"; `= 14` lands on L6.
- Never show the variant's answer 20 (or "8 + 4 + 4 + 2 + 2 = 20") before variant-answer L7; L6 shows the sum without "= 20".
  The variant and try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no example valid row, no "middle chair", no counts.
- Full question card AND the 5-choice row on screen by ~8 s (from question L1 "Hi, I'm Vantee." on).
- Shown == said: numbers on screen per line = numbers spoken. Rows of names listed in a line = row cards on screen.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. No chained false equations; no `\tfrac`.
- Answer reveals (sol1-rest L6, variant-answer L7): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.

## TTS notes
Names are spoken plainly; if `--check` mishears "Cleo"/"Dina"/"Faye", reword minimally and list it. "Mr. Reyes" in the intro.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the old row (5 chairs, 5 tokens, NO names yet, just colors) with chatter bubbles; the red dashed links between
neighbors pulse; a teacher-style "?" badge. Numbers: 5 (show "5 friends" label). No choices yet.

### question, 4 lines
Old row shrinks to the top (y ≈ 170, scale 0.6). L1: full prompt card (verbatim) + the choice row (A 2, B 10, C 14,
D 16, E 44) fade in together. L2: highlight "row of 5 chairs … sit down again". L3–L4: highlight "side by side before /
now sitting side by side"; L4 pulses the choices one by one as they're said. Numbers: L2 5; L4 2, 10, 14, 16, 44.

### asked, 2 lines
L1: names appear under the tokens in order. L2: the four red dashed links appear one per pair as said, each with a small
"✗ together" tag. Panel: "Rule: no red pair side by side". No numbers.

### try1 (pause, hold 5)
PauseCard + Countdown 5 over the prompt card + choices.

### sol1-amir (chapter "Solution 1: who takes the middle chair?"), 5 lines
Empty row of 5 chairs, seat 3 gold-outlined.
- L1: a token "?" in the middle chair.
- L2: Amir into the middle; Bella token tries a seat next to him → red ✗ (red link flashes), then slides to the LEFT end.
- L3: Dina and Ezra hover at seat 2. Ezra drops in: Cleo and Dina fill seats 4–5 → red link between them, red ✗; the
  try fades. No numbers.
- L4: Dina at seat 2; row cards `Bella Dina Amir Cleo Ezra` and `Bella Dina Amir Ezra Cleo` (green ✓). Then both flip
  → 2 more cards. Count chip "2" then "4". Numbers: 2, 4.
- L5: mirror animation (Amir↔Ezra, Bella↔Dina); a ghost group of 4 cards labelled "Ezra in the middle: 4". Numbers: 4.
Keep a tally panel on the right: `Amir: 4`, `Ezra: 4` (one row per case, added on its line).

### sol1-rest, 6 lines
- L1: Cleo in middle, Amir and Ezra beside her (both sides); Bella placed by Ezra, Dina by Amir.
- L2: row card `Dina Amir Cleo Ezra Bella` ✓ + its flip `Bella Ezra Cleo Amir Dina` ✓. Tally `Cleo: 2`. Numbers: 2.
- L3: Bella in the middle between Dina and Ezra; Amir by Dina, Cleo by Ezra.
- L4: row card `Amir Dina Bella Ezra Cleo` ✓ + flip. Tally `Bella: 2`; then mirror arrows → tally `Dina: 2`. Numbers: 2.
- L5: tally sums into the row `4 + 4 + 2 + 2 + 2` (no total). Numbers: 4, 4, 2, 2, 2.
- L6: `= 14` appears; the 14 chip (C) turns green with ✓ (strong beat, chime at line end). Numbers: 14.

### sol2 (chapter "Solution 2: glue Bella and Dina"), 10 lines
- L1: Bella and Dina tokens enlarged, each with an "allowed" list: Bella → Dina, Ezra; Dina → Amir, Bella.
- L2: header "First case: apart". Each gets its single allowed neighbor; "→ end chair" tags.
- L3: row cards `Bella Ezra Cleo Amir Dina` ✓ and `Dina Amir Cleo Ezra Bella` ✓. Chip "2". Numbers: 2.
- L4: header "Second case: together"; Bella and Dina snap into a block (one rounded rectangle). No numbers.
- L5: labels around the block: left "Ezra or end", right "Amir or end".
- L6: `[Bella Dina] Amir Cleo Ezra`, `[Bella Dina] Amir Ezra Cleo` ✓. Chip 2.
- L7: `Amir Cleo Ezra [Bella Dina]`, `Cleo Amir Ezra [Bella Dina]` ✓. Chip 2.
- L8: `Cleo Ezra [Bella Dina] Amir`, `Ezra [Bella Dina] Amir Cleo` ✓. Chip 2.
- L9: "6" badge; all six cards flip into the block Dina, Bella: "6 more"; row `2 + 6 + 6` (no total). Numbers: 6, 6, 2, 6, 6.
- L10: `= 14` green; "When to use it" pill: "A couple of friends with very few allowed neighbors → place them first". Numbers: 14.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, headed with its letter + value.
- L1–L2 (E 44): rule card "nobody in their old chair" (struck as the WRONG rule, the label, not a true equation) → 44.
  L2: row card `Amir Dina Bella Ezra Cleo` with Amir in his old chair 1 highlighted, green ✓ "allowed!". Numbers: 44.
- L3–L4 (D 16): row `4 + 4 + 4 + 2 + 2 = 16` labelled "if Cleo's case gave 4"; L4: `2 × 2 = 4` for Cleo's case, then
  the bad card `Bella Amir Cleo Ezra Dina` with a red link Bella–Amir ✗. Numbers L3: 16, 4, 2. L4: 2, 2 (and 4).
- L5 (B 10): row `4 + 2 + 2 + 2 = 10` with "Ezra's case missing". Numbers: 10, 4, 2, 2, 2.
- L6 (A 2): the two first-case row cards only, "= 2", "second case forgotten". Numbers: 2.

### variant (chapter "Your turn: Faye joins in"), 2 lines
New old-row: 4 chairs with Amir, Bella, Cleo, Dina + red links Amir–Bella, Bella–Cleo, Cleo–Dina. L1: Faye token walks
in; 5 empty chairs appear. L2: Faye has no red links ("no old neighbors"). Numbers: L1 5. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Faye joins in: the answer"), 7 lines
- L1: Faye in the gold middle chair; two empty side slots left/right.
- L2: pairs `Amir + Cleo` and `Bella + Dina` (green), and struck pair attempts `Amir + Dina` / `Bella + Cleo` (red link Bella–Cleo). Numbers: none.
- L3: `2 × 2 × 2 = 8`; tally `Faye: 8`. Numbers: 2, 2, 2, 8.
- L4: tally `Amir: 4`, then mirror arrows (Amir↔Dina, Bella↔Cleo) → `Dina: 4`. Numbers: 4, 4.
- L5: card `Amir Dina Bella Faye Cleo` + flip; tally `Bella: 2`, `Cleo: 2`. Numbers: 2, 2.
- L6: `8 + 4 + 4 + 2 + 2` (no total). Numbers: 8, 4, 4, 2, 2.
- L7: `= 20`, green "20 seatings" badge, chime at line end. Numbers: 20.

### recap (chapter "Recap"), 2 lines
- L1: card "Pick one chair → try every friend in it → count the rows around each one." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy reseating!" />`.

## Title + thumb options (picked #1)
1. `Reseat 5 Friends, No Old Neighbors Together | AMC 8 Counting` (60) / thumb **"Split Them Up?"**
2. `Old Neighbors Must Split Up: How Many Rows? | AMC 8 Counting` (60) / "5 Chatty Friends"
3. `5 Friends Swap Seats, Nobody by an Old Pal | AMC 8 Counting` (59) / "New Row, New Pals?"
4. `New Seats, No Old Neighbors: How Many Ways? | AMC 8 Counting` (60) / "Who Sits Where?"
5. `Mr. Reyes Splits Up the Chatty Row | AMC 8 Counting` (52) / "No Old Pairs!"
#1 wins: the number + the exact rule a parent would search ("no neighbors together", "seating"); #2's "How Many Rows"
is vaguer.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook 96 px: **"Split Them Up?"**. Figure: the old row of 5 colored tokens on chairs with the red
dashed links between neighbors, and an arrow to an empty row of 5 chairs with "?" marks. Never 14, no choice row.
