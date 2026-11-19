# Builder brief: 2026-11-18-beads-no-three

Question `amc_practice_amc8_counting_template:c1-010` (no bank figure). Answer **34, choice D** (index 3).
`verify.py` checks every number below. Do not change any maths or line meaning.
50 lines. Hook pattern: surprise ("more than half of the rows vanish": 70 rows with no rule, 36 break it; checked in `hook-check`).

## Visual language (all scenes)
- **Beads**: circles, 64 px diameter (smaller in lists, never under 40 px), red `#ef4343`-ish warm red is the ERROR color, so use a
  distinct bead red, e.g. `#e8505b` with a darker rim, and bead blue `#3b82f6`; keep the error red for trap marks/strikes only.
  Ideally beads get a soft highlight so they read as beads. Same two colors in every scene.
- **Bead row**: 8 beads on a thin string line, centered, ~90 px pitch.
- **Blocks**: a block = consecutive same-color beads wrapped in a rounded pill outline in that color. A 1-bead block is a ring, a
  2-bead block a pill. Under each pill a small number (1 or 2) = its size.
- **Split chips** (sol1-split onward): small rows of numbers like `1 + 1 + 2`, each part drawn as a mini pill of 1 or 2 beads.
- **Ways table** (built in sol1-split, kept as a small panel top-right through sol1-zip / sol1-extra and reused in the variant):

  | blocks | 2 | 3 | 4 |
  |---|---|---|---|
  | red ways | 1 | 3 | 1 |
  | blue ways | 1 | 3 | 1 |

- **Equation rows** in KaTeX (>= 56 px), one idea per row, ending before x ≈ 1880; stage above y ≈ 860.
  Products are written `3 \times 3 = 9`; the 70 is `\dfrac{8 \times 7 \times 6 \times 5}{4 \times 3 \times 2 \times 1} = 70`
  (never "C(8,4)", never "!" or "choose").
- Captions: `caption_digits` is on and `narration.json` already has a `captions` override map for every line where small numbers
  needed digits. If you reword a line for TTS, update its `captions` key to the new text too.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 14 words)
- From frame 0: the 4 red + 4 blue beads loose in a tray (or a row RBBRRBRB). L1: a quick flicker of a few rows, some get a red ✕
  and fade ("vanish"). No numbers at all on screen (don't show 70, 36 or 34). Shown: none.

**question** (full question card + choice row on screen from this scene's first frame, ~4.5 s in)
- Card: "Zoe has 4 red beads and 4 blue beads. Beads of the same color look the same. She puts all 8 beads in a row so that no
  three beads next to each other are the same color. How many different rows can she make?"
  Choice row: A 11, B 17, C 22, D 34, E 68 (>= 48 px).
- L1 highlight sentences 1–2; 4 red + 4 blue beads beside the card. Shown: 4, 4.
- L2 highlight "no three beads next to each other"; beads line up in a row. Shown: 8, 3 ("three" in the card).
- L3 highlight the question sentence, then the choice row pulses. Shown: 11, 17, 22, 34, 68.
- L4 "Hi, I'm Vantee." Card stays.

**asked**
- L1 two mini rows: `R R R` and `B B B`, each with a red ✕ stamp ("banned"). Shown: none beyond the beads.
- L2 goal chip: "Rows of all 8 beads (4 red, 4 blue), no 3 same color side by side". Shown: 8, 4, 4, 3.

**try1** pause card `kind: pause`, `<Countdown seconds={5}>`, question card + choices still visible. No working.

**sol1-blocks** (chapter "Solution 1: split into blocks")
- L1 the row **R BB RR B R B** (= RBBRRBRB) on the string. Shown: none.
- L2 pills wrap the blocks one by one in sync with the words: R(1), BB(2), RR(2), B(1), R(1), B(1); sizes appear under each pill.
  Shown: 1, 2, 2, 1, 1, 1 (the sizes).
- L3 tag "every block: 1 or 2 beads"; a ghost 3-bead red pill appears beside with a red ✕ "3+ banned". Shown: 1, 2, 3.
- L4 arrows hop along the pills red → blue → red → blue … ("colors take turns"). No new numbers.

**sol1-split**
- L1 title "Step 1: split the 4 reds". Four red beads. Shown: 4.
- L2 split chip `2 + 2` (two red pills). Table cell red/2 blocks = 1. Shown: 2, 2, 1.
- L3 three chips appear one after another: `1 + 1 + 2`, `1 + 2 + 1`, `2 + 1 + 1` (the 2-pill slides first → middle → last); table
  cell red/3 = 3. Shown: 1, 1, 2, 3.
- L4 chip `1 + 1 + 1 + 1`; table cell red/4 = 1; then the blue row of the table fills 1, 3, 1 with tag "same way". Shown: 1, 4, 1, 3, 1.

**sol1-zip**
- L1 title "Step 2: zip". Two pill rows (red chips on top, blue below) interleave into one bead row like a zipper. Tag:
  "block counts match, or one color has 1 extra". Shown: 2 (Step 2), 1.
- L2 the same splits zipped two ways: red `1+2+1` with blue `2+1+1` gives **R BB RR B R B** (RBBRRBRB, "red first") and
  **BB R B RR B R** (BBRBRRBR, "blue first"). Shown: none new.
- L3 rows: `2 \text{ each}: 1 \times 1 = 1`, `3 \text{ each}: 3 \times 3 = 9`, `4 \text{ each}: 1 \times 1 = 1` (the table cells
  pulse as they're used). Shown: 2, 1, 1, 1, 3, 3, 9, 4, 1, 1, 1.
- L4 row `(1 + 9 + 1) \times 2 = 22`, chip "matching counts: 22". Shown: 1, 9, 1, 11, 2, 22 (write `1 + 9 + 1 = 11` then `11 \times 2 = 22`).

**sol1-extra**
- L1 a row with red pills at BOTH ends (example **R BB RR BB R** = RBBRRBBR), tags "starts red / ends red". Shown: none.
- L2 rows `3 \text{ red}, 2 \text{ blue}: 3 \times 1 = 3` and `4 \text{ red}, 3 \text{ blue}: 1 \times 3 = 3`. Shown: 3, 2, 3, 1, 3, 4, 3, 1, 3, 3.
- L3 "2 red blocks, 1 blue block": a row RR BBBB RR with the BBBB pill struck in error red, ✕ "4 blues together". Shown: 2, 1, 4.
- L4 row `3 + 3 = 6`; mirrored chip "blue extra: 6"; row `6 + 6 = 12`. Shown: 3, 3, 6, 6, 12.
- L5 row `22 + 12 = 34`; choice D chip highlights success green; Answer reveal + chime at the END of the line. Shown: 22, 12, 34, D.

**sol2** (chapter "Solution 2: list half, then swap")
- L1 title "Rows that start with red". Shown: none.
- L2 list group 1, "start R B", 12 mini bead strips appearing in this order (B before R at each step, so none are missed):
  RBBRBBRR, RBBRBRBR, RBBRBRRB, RBBRRBBR, RBBRRBRB, RBRBBRBR, RBRBBRRB, RBRBRBBR, RBRBRBRB, RBRBRRBB, RBRRBBRB, RBRRBRBB;
  counter "12". Shown: 12.
- L3 group 2, "start R R", 5 strips: RRBBRBBR, RRBBRBRB, RRBBRRBB, RRBRBBRB, RRBRBRBB; counter "5"; row `12 + 5 = 17`.
  Shown: 12, 5, 17. Lay the 17 strips out in a grid (e.g. 3 columns of up to 6) so all stay readable
  (beads >= 22 px here is fine; it's a list, not maths text) and nothing overlaps the captions.
- L4 every bead flips color (red <-> blue) with a quick spin; group labels become "start B B" / "start B R". No new numbers.
- L5 counter "17 blue-first"; row `17 \times 2 = 34`; green check "Same answer!". Shown: 17, 2, 34.
- L6 compare chip: "Solution 1: multiply the ways" vs "Solution 2: see every row". No numbers.

**hook-check** (no chapter)
- L1 8 empty spots; four get filled red one by one with counts above: 8, 7, 6, 5. Shown: 4, 8, 7, 6, 5.
- L2 the 4 red beads shuffle among the same 4 spots (same set, different pick order) with "4 × 3 × 2 × 1 orders"; row
  `\dfrac{8 \times 7 \times 6 \times 5}{4 \times 3 \times 2 \times 1} = 70`. Shown: 4, 8, 7, 6, 5, 4, 3, 2, 1, 70.
  Show the fraction in ONE step straight to 70; never show an intermediate 1680 or 24 (neither is said).
- L3 bar of 70: a green part 34 "survive", a grey/red part 36 "vanished", a marker at the half line (35) so 36 visibly passes it.
  Shown: 34, 36, 70 (bar label). Do not label the half line with a number (35 is not said); a tick reading "half" is fine.

**traps** (chapter "Common traps"; one red trap card per choice, card stays while its lines play)
- L1 card **B 17**: the 17 red-first strips (small), a ghost group "blue-first: 17" faded in grey with "forgot these". Shown: 17 (and 17 ghost).
- L2 card **A 11**: row `1 + 9 + 1 = 11`, with the missing `\times 2` shown as a grey ghost tag "red first or blue first?". Shown: 1, 9, 1, 11 (the ghost tag reads "× 2?": "doubled" is said).
- L3 card **C 22**: row `(1 + 9 + 1) \times 2 = 22` labelled "matching counts only". Shown: 1, 9, 1, 2, 22.
- L4 same card: the row **R BB RR BB R** (RBBRRBBR: 3 red blocks, 2 blue) with a red ring "extra block!" and a row
  `6 + 6 = 12` tagged "rows missed" (from sol1-extra). Shown: 6, 6, 12.
- L5 card **E 68**: row `34 \times 2 = 68`; strike the WHOLE row; tag "34 already has red-first AND blue-first". Shown: 34, 2, 68.

**variant** (chapter "Your turn: a variant")
- L1 "Your turn!" card: 4 red beads, 3 blue beads; text "4 red, 3 blue. No 3 same color side by side. How many rows?" Shown: 4, 3, 3.
  No answer anywhere, no 18.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible. No working, no answer.

**variant-answer** (chapter "Four red, three blue: the answer")
- L1 the ways table again (red row 1, 3, 1 stays from before); blue split chips `1 + 2`, `2 + 1`. Shown: red table 1, 3, 1; 3; 2; 1, 2, 2, 1.
- L2 chip `1 + 1 + 1`; new blue row of the table: 2 blocks = 2, 3 blocks = 1 (4 blocks cell shows "—"). Shown: 1, 1, 1, 2, 2, 1, 3.
- L3 rows `1 \times 2 + 3 \times 1 = 5`, `5 \times 2 = 10`. Shown: 1, 2, 3, 1, 5, 2, 10.
- L4 rows `3 \text{ red}, 2 \text{ blue}: 3 \times 2 = 6`, `4 \text{ red}, 3 \text{ blue}: 1 \times 1 = 1`. Shown: 3, 2, 3, 2, 6, 4, 3, 1, 1, 1.
- L5 row `3 \text{ blue}, 2 \text{ red}: 1 \times 1 = 1`. Shown: 3, 2, 1, 1, 1.
- L6 row `10 + 6 + 1 + 1 = 18`; "18" success green, chime at the END of the line. Shown: 10, 6, 1, 1, 18.

**recap** (chapter "Recap")
- L1 card: "No 3 in a row → every block has 1 or 2 beads", with a mini pill row. Shown: 3, 1, 2.
- L2 card adds: "Split each color → zip so colors take turns" with the mini zipper. No numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Line up some beads!" />`.

## Off-scale / spoilers
- No figure here can be "measured", but nothing before the sol1-extra L5 reveal may show 34 (no live counter that runs up to 34,
  no strip grid of all 34 rows). The intro "vanish" animation must not show any count. Before the try2 pause nothing shows 18.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"No 3 in a row?"** (or "Over half vanish!" in red).
- Figure big: one valid bead row (RBBRRBRB) with its block pills, plus a red-✕ "RRR" mini row. Never 34, no choice numbers,
  no choice row, no captions.

## meta.json (step 7)
- **title**: `Ban Three in a Row, and Half the Bead Rows Vanish | AMC 8 Counting` (61 chars)
- **description**:
  ```
  4 red beads, 4 blue beads, and no three of the same color in a row. How many rows can Zoe make?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting arrangements with no three in a row, solved by splitting each color into blocks of one or two and zipping the blocks together. (Level 5 of 5)
  Vantee counts it two ways, explains every wrong choice, and gives you a four-red, three-blue version to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Zoe has 4 red beads and 4 blue beads. She puts all 8 in a row so that no three beads next to each other are the same color. How many different rows can she make? Comment your answer before you watch the solution!`
- `created`: 2026-11-18, `question_id`: `amc_practice_amc8_counting_template:c1-010`, `posts`: [].

## TTS watch-outs
- "red, red, red" / "blue, blue, blue" and "start red, blue" / "start red, red" may get collapsed by the TTS; if `--check` flags them,
  reword to "three reds in a row" / "rows that begin with two reds" and report it.
- "blue-first" may be heard as "blue first": that's fine meaning-wise but it will show as a MISMATCH only if words drop.
