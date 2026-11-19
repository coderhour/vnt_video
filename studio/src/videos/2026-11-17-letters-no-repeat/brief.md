# Builder brief: 2026-11-17-letters-no-repeat

Question `amc_practice_amc8_counting_template:c1-258` (no bank figure). Answer **D = 18**. Variant answer **10**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: trap-first (14).

Choices (letters fixed): A 12, B 14, C 16, D 18, E 20.
Prompt on screen: "How many arrangements of the letters A, A, A, B, B, B, C have no two identical letters next to each other?"

## TTS note (expected rewording)
This script is full of spoken letter rows ("A B A B A B"). If TTS/`--check` stumbles, the builder may reword a letter row
line (commas between letters, "the letter A", etc.), but the row on screen must stay exactly the row named. Never start a
line with a bare letter. List every reworded line.

## Global rules
- **Letter tiles** (central object): rounded square tiles, letter ≥ 64 px. A = primary green `#0cc281` tint, B = secondary
  purple `#7b61ff` tint, C = warm yellow/amber tile (the "odd letter"), so rows read by color at a glance.
- **Touching pair** = a red `#ef4343` link bar under the two touching tiles (+ small ✗). Red = not allowed / trap.
- **Gap spots** for C = small dashed slots between tiles and at both ends (7 for a six-letter row).
- **The 20-row board** (`aside`, `zero`, `onepair`, `traps` E): all 20 rows of A A A B B B as mini tile rows in a 4 × 5 grid
  (order: `sorted` order from verify.py `rows("AAABBB")`). Each row shows its red pair bars. Sorting = rows move into three
  groups: "0 pairs" (2 rows, green border), "1 pair" (4 rows, amber border), "2+ pairs" (14 rows, greyed). Never write a
  "14" label on the 2+ group (14 is also a choice); label it "2 or more pairs" only.
- Never show 18 before `onepair` L4 (word "eighteen" after the pause). No running counter that sweeps through 12/14/16/18/20.
  Never show 10 (or any count of the variant's rows) before `variant-answer` L2's "ten". Don't label the number of
  A A A B B rows in the variant (it is also 10).
- Stage above y ≈ 860. Maths ≥ 48 px. No factorial / binomial notation anywhere.

## intro (1 line, chapter "The question")
- L0: seven loose tiles A A A B B B C from frame 0; a choice chip **14** with a red "?" / wobble on "Fourteen", and the C
  tile glows/bounces on "the single C can do more". Shown numbers: 14 only.

## question (3 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card; the seven tiles line up under it as A A A B B B C (Mark-sweep "A, A, A, B, B, B, C").
- L1: Mark-sweep "no two identical letters next to each other".
- L2: choices row A–E: 12, 14, 16, 18, 20. Poster fallback ~1 s into L2.

## asked (3 lines)
- L0: name line (shared clip). Keep the question card, shrink to top.
- L1: example "A A" tiles with red bar ✗ and "B B" with red bar ✗ (label "not allowed").
- L2: the row **A B A C B A B** with a green check (all 7 tiles; verify it's a good row: yes). Label "count every row like this".

## try1 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, prompt + choices visible.

## aside — Solution 1: set C aside (5 lines)
- L0: tag "set C aside"; C tile lifts off and parks top-right ("C, parked"). Three steps chip: "1 set C aside · 2 line up the
  rest · 3 put C back".
- L1: the 20-row board builds in (row by row, fast but not all at once); counter label "20 rows" on "twenty rows".
- L2: one sample row, e.g. A B B A B A, enlarged; C drops into one gap. Label "C fills ONE gap → breaks at most 1 pair".
- L3: row A A A B B B enlarged: under A A A two red bars (count "2 pairs"); C drops into one A-A gap: A C A A … still one red
  bar left ✗. Label "A A A = 2 touching pairs".
- L4: the board's rows get their red pair bars highlighted; three empty group bins appear: "0 pairs", "1 pair", "2 or more".

## zero (4 lines)
- L0: rows A B A B A B and B A B A B A slide into the "0 pairs" bin (green). Shown: these two rows.
- L1: on one perfect row, the 7 dashed gap slots appear.
- L2: count the slots: 5 inner slots numbered 1–5, then the 2 end slots → "5 + 2 = 7 spots".
- L3: `2 \times 7 = 14` (rows × spots). Then a "?" — "done?" with a small "not yet" shake. Shown: 2, 7, 14.

## onepair (5 lines)
- L0: four rows slide into the "1 pair" bin (amber): A B B A B A, A B A B B A, B A A B A B, B A B A A B; badge "4 rows".
- L1: A B B A B A enlarged; red bar under B B; C drops exactly between the two B's.
- L2: result row **A B C B A B A** with green check; then each of the other three one-pair rows gets its C dropped into its
  pair (one spot each). `+4` badge.
- L3: the remaining 14 rows slide into the greyed "2 or more" bin (no number on it); label "one C can't save these" ✗.
- L4: `14 + 4 = 18`; "= 18" appears on "eighteen" (after the pause), answer badge **D · 18**, chime at END of line. Strong
  motion beat #1.

## wall — Solution 2: C is a wall (4 lines)
- L0: tag "C is a wall"; 7 empty slots in a row, C tile as a tall wall/divider moving between slots (step slot to slot, no
  smooth tween through letters).
- L1: example **A B C A B A B**: left side "A B", right side "A B A B", each side with a "takes turns" arrow.
- L2: "first letter fixes the side": left side A → B fills in automatically. Rule card 1: "even side: half A, half B"
  (show A B and A B A B, with counts 1 A + 1 B, 2 A + 2 B).
- L3: rule card 2: "odd side: one extra of its first letter" (show A B A: 2 A + 1 B). Goal chip: "together: 3 A + 3 B".

## cases (8 lines). Key visual: a position strip 1–7 with C's slot highlighted and a count under each slot.
- L0: C in slot 1; rows A B A B A B and B A B A B A shown to the right of it → count under slot 1: **2**.
- L1: C in slot 2; left side 1 tile, right side 5: A B A B A with "3 A + 2 B" label.
- L2: lone tile must be B → **B C A B A B A**, and its partner **A C B A B A B**; count under slot 2: **2**.
- L3: C in slot 3; sides 2 and 4; "2 starts × 2 starts = 4"; show the 4 rows (A B C A B A B, A B C B A B A, B A C A B A B,
  B A C B A B A); count under slot 3: **4**.
- L4: C in slot 4; A B A | B A B and B A B | A B A; count under slot 4: **2**.
- L5: slots 5, 6, 7 mirror slots 3, 2, 1 (curved "read backwards" arrows); counts appear under them: **4, 2, 2**.
- L6: `2 + 2 + 4 + 2 + 4 + 2 + 2 = 18` (sum on "eighteen"), green check "18 again".
- L7: tag "use it when: one special letter splits the row".

## traps (5 lines, chapter "Common traps"). One red-bordered card per wrong choice.
- L0: card B **14**: `2 \times 7 = 14`, the 2 perfect rows; the 1-pair bin (4 rows) flashes "missed".
- L1: card A **12**: a perfect row with only 6 slots (one end slot struck in red), `2 \times 6 = 12`, note "forgot an end".
- L2: card C **16**: `14 + 2 = 16`: the two B B rows (A B B A B A, A B A B B A) kept, the two A A rows (B A A B A B,
  B A B A A B) struck/missed.
- L3: card E **20**: the whole 20-row board, all kept, with a red ✗ over the "2 or more" group ("C can't fix these").
- L4: habit card: "Set the odd letter aside → line up the rest → it breaks ONE touching pair."

## variant (2 lines, chapter "Your turn: one fewer B")
- L0: tiles A A A B B C (six tiles; the missing third B shown faded/struck so "one fewer B" is visible).
- L1: prompt card: "How many arrangements of A, A, A, B, B, C have no two identical letters next to each other?" No choices,
  no 10, no row counts.

## try2 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, tiles + prompt visible.

## variant-answer (4 lines, chapter "One fewer B: the answer")
- L0: C parks aside; the rows of A A A B B appear sorted into bins "0 pairs", "1 pair", "2 or more" (no count of rows shown).
- L1: "0 pairs" bin: **A B A B A** (the only one) with 6 dashed slots: "4 gaps + 2 ends = 6"; badge **6**.
- L2: "1 pair" bin: A A B A B, A B A A B, B A A B A, B A B A A, each with C dropped into its pair; badge **4**;
  `6 + 4 = 10`, "= 10" on "ten" after the pause; answer badge **10**, chime at END of line. Strong beat #2.
- L3: position strip 1–6 with counts **1, 2, 2, 2, 2, 1** (ends 1 each, inside 2 each), `1 + 2 + 2 + 2 + 2 + 1 = 10`, green check "10 again".

## recap (3 lines, chapter "Recap")
- L0: icon row: C tile parked aside → the A/B row.
- L1: C dropping into a red pair bar, which turns green; label "one letter breaks at most ONE pair"; mini bins
  "0 pairs · 1 pair · 2 or more".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Think it's 14?"** with "14" in red.
- Figure: big tile row A B B A B A with the red pair bar under B B, and the amber C tile hovering above the gap with a
  down arrow (or the seven loose tiles A A A B B B C). Big "?" badge. Never 18, no choices, no captions.

## meta.json
- title (68 chars): `AMC 8 Practice: Arranging Letters, No Two Alike Together — Is It 14?`
- description:
  ```
  AMC 8 practice problem on counting arrangements of letters with no two identical letters next to each other, solved by setting one letter aside and by casework on its position. (Level 5 of 5)
  How many ways can you line up A, A, A, B, B, B, C so no two matching letters touch? Vantee parks the C, sorts the rows of A's and B's, and finds what the single C can and can't fix.
  Then a second way: treat the C as a wall. And try the twist with one fewer B.

  <chapter lines from tts.py>
  ```
- pinned_comment: `How many arrangements of the letters A, A, A, B, B, B, C have no two identical letters next to each other? Comment your answer before you watch the solution!`
- created `2026-11-17`, question_id `amc_practice_amc8_counting_template:c1-258`, posts `[]`.
