# Builder brief: 2026-11-18-six-kids-not-next

Question `amc_practice_amc8_counting_template:c1-217` (no bank figure). Answer **336, choice C** (index 2).
`verify.py` checks every number below. Do not change any maths or line meaning.
50 lines. Hook pattern: trap-first (480).

## Visual language (all scenes)
- **Kid tokens**: round badges, 110 px, initial letter inside at 56 px bold. Tokens show initials only; full names appear in the
  question card text and as the Eve/Fay labels in `asked`. Colors: Ann "A" + Ben "B" = orange (`#f59e0b` family), Cal "C" + Dee "D" = secondary
  violet `#7b61ff`, Eve "E" + Fay "F" = neutral grey. Keep these pair colors in every scene.
- **Row of 6 slots**: 6 rounded boxes in a line, centered, y ≈ 330, 150 px pitch. Kids drop into slots.
- **"Not next to" mark**: a red `#ef4343` dashed arc over two tokens with a small "✕ neighbors" tag.
- **Glued block**: the two tokens pushed together inside one rounded pill outline (pair color), counts as ONE piece.
  A flip = the two letters swap places with a quick 180° hop (shows AB ↔ BA).
- **Equation rows** on a right/bottom panel in KaTeX (≥ 56 px), one idea per row, ending before x ≈ 1880, stage above y ≈ 860.
  Products are written `6 \times 5 \times 4 \times 3 \times 2 \times 1 = 720` (never `6!`, never "factorial").
- **Venn tally** (sol1-both onward, sol2, traps): two overlapping circles, left orange "Ann & Ben together" 240, right violet
  "Cal & Dee together" 240, overlap lens "both" 96 (shaded darker). Outside the circles inside a box labelled "all orders 720":
  the region = good orders (green tint), "?" until the reveal.

## Scenes (L = line number within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 13 words)
- From frame 0: the six-slot row with all six tokens standing in it (order A E B C F D is fine; A and B NOT adjacent, C and D NOT
  adjacent), red "not next to" arcs between the pair members drawn as two labels above: "A ✕ B", "C ✕ D".
- L1: a big red "480?" stamp pops on "Four hundred eighty", then a red strike + small tag "forgets one pair". Shown: 480.

**question** (no chapter; the FULL question card + choice row is on screen from the first frame of this scene, ~4.5 s in)
- Card: "Six kids stand in a row. Ann must not stand next to Ben, and Cal must not stand next to Dee. How many orders are possible?"
  Choice row: A 240, B 288, C 336, D 384, E 480 (≥ 48 px). Tokens stay above or beside it.
- L1 highlight sentence 1. Shown: the card + choices (no new numbers).
- L2 highlight sentence 2; tint "Ann", "Ben" and tokens A, B orange and "Cal", "Dee" and C, D violet as each name is read.
- L3 highlight the question sentence, then the choice row pulses. Shown: 240, 288, 336, 384, 480.
- L4 "Hi, I'm Vantee." Card stays (no new numbers).

**asked**
- L1 the two grey tokens get labels "Eve", "Fay" with a small "anywhere" tag. Shown: none.
- L2 goal chip: "Count orders of all 6 kids with A, B apart AND C, D apart". Shown: 6.

**try1** pause card `kind: pause`, `<Countdown seconds={5}>`, question card + choices still visible. No working.

**sol1-all** (chapter "Solution 1: subtract, then add back")
- L1 the six empty slots, title "All orders (no rules)". Shown: none.
- L2 slots fill left to right with a count above each slot: 6, 5, 4, 3, 2, 1 (one per word). Shown: 6, 5, 4, 3, 2, 1.
- L3 row `6 \times 5 \times 4 \times 3 \times 2 \times 1 = 720`. Keep "720 all orders" as a chip top-right for the rest of sol1. Shown: 6,5,4,3,2,1, 720.

**sol1-glue**
- L1 title "Bad orders: A next to B". A and B slide together into an orange glued pill. Shown: 720 chip only.
- L2 five piece-slots now: [AB] C D E F. Label "5 pieces". Shown: 5.
- L3 row `5 \times 4 \times 3 \times 2 \times 1 = 120`. Shown: 5,4,3,2,1, 120.
- L4 the pill flips AB → BA (letters swap), label "2 ways"; row `120 \times 2 = 240`. Shown: 120, 2, 240.
- L5 a violet [CD] pill beside it with "same way" and `= 240`. Shown: 240 (twice: AB 240, CD 240).

**sol1-both**
- L1 Venn tally appears: left circle orange 240, right circle violet 240, the overlap lens pulses; tag on the lens "counted in BOTH
  circles". Shown: 240, 240.
- L2 four piece-slots: [AB] [CD] E F, label "4 pieces"; row `4 \times 3 \times 2 \times 1 = 24`. Shown: 4,3,2,1, 24.
- L3 both pills flip (one after the other), row `24 \times 2 \times 2 = 96`; lens label "96". Shown: 24, 2, 2, 96.
- L4 the lens shows two small red "−" marks (one from each circle), then a green "+96" arrow back into it. Shown: 96.

**sol1-total**
- L1 row builds term by term in sync with the words: `720 - 240 - 240 + 96`. Shown: 720, 240, 240, 96.
- L2 `= 336`; the good region of the Venn box fills success green with "336"; choice C chip highlights green; Answer reveal +
  chime at the END of the line. Shown: 720, 240, 240, 96, 336, C.

**sol2** (chapter "Solution 2: one rule at a time")
- L1 title "One rule at a time"; rule card "Rule 1: A ✕ B" lights orange. Shown: none.
- L2 row `720 - 240 = 480`; a bar "720" with an orange 240 chunk cut away, remaining bar labelled "480 (A, B apart)". Shown: 720, 240, 480.
- L3 rule card "Rule 2: C ✕ D" lights violet; violet circle "C & D together: 240" with a small "from Solution 1" tag. Shown: 240 (480 bar stays).
- L4 inside that violet circle a darker part "also A & B together: 96" (tag "from Solution 1") greys out with tag "already gone". Shown: 240, 96.
- L5 row `240 - 96 = 144`. Shown: 240, 96, 144.
- L6 row `480 - 144 = 336`, green check, "Same answer!". Shown: 480, 144, 336.
- L7 side-by-side compare chip: "Solution 1: subtract, then add back" vs "Solution 2: only subtract". Shown: none.

**traps** (chapter "Common traps"; one red trap card per choice, card stays while its two lines play)
- L1 card **E 480**: row `720 - 240 = 480` with only the orange 240 removed. Shown: 720, 240, 480.
- L2 same card: a token row where C and D stand side by side (e.g. A E C D B F) with a red ring: "C, D still neighbors". No numbers.
- L3 card **A 240**: row `720 - 240 - 240 = 240`. Shown: 720, 240, 240, 240.
- L4 Venn lens with two red "−" marks, tag "96 taken away twice"; strike the WHOLE row `720 - 240 - 240 = 240`. Shown: 96 (+ struck row).
- L5 card **B 288**: only the [AB] pill flips, the [CD] pill greyed "no flip"; row `24 \times 2 = 48`. Shown: 288, 24, 2, 48.
- L6 row `720 - 240 - 240 + 48 = 288`; then the [CD] pill flips too (tag "both can flip") and strike the WHOLE 48 row and the whole
  288 row (struck rows must be struck in full). Shown: 720, 240, 240, 48, 96, 288.
- L7 card **D 384**: row `240 + 240 - 96 = 384`; the two Venn circles (orange+violet union) shaded red. Shown: 240, 240, 96, 384.
- L8 tag on the shaded union "BAD orders (some pair together)", and the green outside region "the good orders" highlighted.
  Strike 384 as an answer (not the true row; label it "= bad orders, not the answer"). No new numbers.

**variant** (chapter "Your turn: a variant")
- L1 "Your turn!" card; FIVE slots, tokens A B C D E. Keep the usual colors (A, B orange, C violet, D, E grey); the rule is carried by
  two red arcs, A✕B and A✕C. Shown: 5 (as "5 kids").
- L2 card text "Ann not next to Ben, and not next to Cal. How many orders?" Arcs A✕B and A✕C pulse. No numbers besides 5.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible. No working, no answer.

**variant-answer** (chapter "Five kids: the answer")
- L1 row `5 \times 4 \times 3 \times 2 \times 1 = 120`. Shown: 5,4,3,2,1, 120.
- L2 [AB] pill + C D E = "4 pieces"; row `4 \times 3 \times 2 \times 1 = 24`. Shown: 4,3,2,1, 24.
- L3 row `24 \times 2 = 48`; a second pill [AC] with `= 48`. Shown: 24, 2, 48, 48.
- L4 a three-token block B–A–C with A in the middle, tag "A between B and C". No numbers.
- L5 block flips B A C ↔ C A B, label "2 ways"; a small struck chip "2 × 2 = 4" (strike the whole chip) beside it, tag "not 4".
  Shown: 2, 4 (struck).
- L6 [BAC] + D + E = "3 pieces"; rows `3 \times 2 \times 1 = 6`, `6 \times 2 = 12`. Shown: 3,2,1, 6, 2, 12.
- L7 row `120 - 48 - 48 + 12 = 36`; "36" success green, chime at the END of the line. Shown: 120, 48, 48, 12, 36.

**recap** (chapter "Recap")
- L1 card: "All orders − (pair 1 glued) − (pair 2 glued)" with the mini Venn. No numbers.
- L2 card adds "+ (both glued), because those were subtracted twice"; the lens glows green. No numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go glue some blocks!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px, red: **"Think it's 480?"**
- Figure big: the six kid tokens in a row (A E B C F D), red "✕" arcs for A✕B and C✕D. Never 336, no other choice numbers,
  no choice row, no captions.

## meta.json (step 7)
- **title**: `Think It's 480? Two Pairs Kept Apart | AMC 8 Counting` (53 chars)
- **description**:
  ```
  Six kids stand in a row. Ann can't stand next to Ben, and Cal can't stand next to Dee. How many orders are possible?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting orders in a row with "not next to" rules, solved by gluing pairs into blocks and adding back the overlap. (Level 5 of 5)
  Vantee counts it two ways, explains every wrong choice, and gives you a five-kid version to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Six kids stand in a row. Ann must not stand next to Ben, and Cal must not stand next to Dee. How many orders are possible? Comment your answer before you watch the solution!`
- `created`: 2026-11-18, `question_id`: `amc_practice_amc8_counting_template:c1-217`, `posts`: [].

## TTS watch-outs
- "Ann" never starts a line (heard as "and"); keep it that way if you reword.
- "Ann, Ben" / "Ben, Ann" / "Ben, Ann, Cal" lists: if `--check` blurs them, reword to "Ann then Ben, or Ben then Ann" and report it.
