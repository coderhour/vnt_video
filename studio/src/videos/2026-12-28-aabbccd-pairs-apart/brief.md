# Build brief: 2026-12-28-aabbccd-pairs-apart

Question `amc_practice_amc10_counting_template:c1-181` (level 4). Answer **C = 246** (index 2). Variant (BALLAD) answer **84**.
Parent: `2026-12-01-twin-cards-apart` (cards 1,1,2,2,3,3,4,4, answer 864). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question visible, chime at the END of each answer line. The bank has no figure.

Prompt (verbatim): "How many distinct arrangements of the letters A, A, B, B, C, C, D have no two identical letters next to each other?"
Choices: A \(90\), B \(222\), C \(246\), D \(270\), E \(450\).

## What differs from the parent
- Seven LETTER tiles, not eight number cards; D is a single with no twin. Three pairs, so the signs are - + - (three steps, not four).
- 630 - 540 + 180 - 24. The parent's hook (total minus singles = 0) is NOT true here: it leaves 90, which is choice A.
- The parent's variant is this very question, so the variant is new: BALLAD (two pairs, two singles).
- Solution 2 is rebuilt: the smaller rows are counted directly from the six B/C rows, and one single D is dropped in, not a pair.
- Leftovers to remove when copying scenes: 864, 2520, 630 as a per-pair count, the 4s, "7 gaps, choose 2", the 0/1/2/3-touch table, the old trap ladder.

## Visual vocabulary
- **Tile**: rounded rect 110 x 150, white, 3 px border and letter in the pair's colour, letter 72 px. A primary `#0cc281`, B secondary `#7b61ff`,
  C orange `#f59e0b`, D neutral `#333333` with a grey border (no twin). Main row of 7: left edge x = 100 + 130 i (i = 0..6), y = 150 (x 100..990).
- **Glued tile**: two tiles with no gap inside one 220 x 150 outline, a small glue bar over the seam. Twins slide together in one step.
- **Mini tiles** (sol2): 70 x 96, letter 48 px, spacing 110 px, so a gap slot (dashed, 24 px wide) fits between tiles and at both ends.
- **Touch**: red `#ef4343` bracket under two equal neighbours. **OK**: green `#21c45d` check. Maths panel x 1080..1880.
- Answer CHOICES are chips, letters are tiles: never draw a choice letter as a tile (both use A-D).

## Not on screen too early
- Before the pause: no counts at all apart from the choice row.
- 90 only from sol1-fix L0; 246 (outside the choice row) and the tick on choice C not before sol1-sum L1; 270 as a total not before traps.
- sol2: 246 again only on sol2-drop L2. 36 not before sol2-one L4, 30 not before sol2-none L3.
- Variant: 180, 60, 24 only as spoken in variant-ans; 84 only on L2.

## Scenes
- **intro**: main row from frame 0 in the order A A B B C C D; L0 it snaps (no smooth passing through other rows) to A B A C B D C, a green check;
  then A A B C D B C with a red bracket under the two As. L1 "more than half? fewer?" (no numbers).
- **question**: L0 name line. L1 the question card (prompt verbatim) with tiles A A B B C C D below, each lit as read. L2 highlight "no two identical letters
  next to each other". L3-L5 choice chips A-E, each lit as read.
- **asked**: L0 arcs join the two As, two Bs, two Cs; red "never touch" tag; the D gets "no twin". L1 the two As trade places, badge "same row".
  L2 row A B A C B D C, a green tick on each of its six boundaries.
- **try1**: pause card with question and choices.
- **sol1-total**: L0 pill "all rows - bad rows". L1 subscripts A1 A2 B1 B2 C1 C2 D; `7! = 5040`. L2 each pair swaps, `\div 2 \div 2 \div 2 = \div 8`.
  L3 `\dfrac{5040}{8} = 630`, neutral box "all rows".
- **sol1-glue**: L0 the As slide together. L1 six tiles [A A] B B C C D. L2 `6! = 720`, `\div 2^2 = \div 4`, loose pairs B and C ticked.
  L3 `\dfrac{720}{4} = 180` "A twins touch". L4 three chips: AA 180, BB 180, CC 180.
- **sol1-fix**: L0 `630 - 3 \times 180 = 90`, amber "not done". L1 row **A A B B C D C** (exactly two touches) flashes inside both chip AA and chip BB, two minus marks.
  L2 five tiles [A A] [B B] C C D. L3 `\dfrac{5!}{2} = 60`; picks AA+BB, AA+CC, BB+CC; `3 \times 60 = 180`. L4 row **A A B B D C C** (three touches), tally `-3`, `+3`.
  L5 tally `-1`; [A A] [B B] [C C] D; `4! = 24`. Sign strip `- + -` under the three steps.
- **sol1-sum**: L0 `630 - 540 + 180 - 24`, term by term. L1 `= 246` boxed, check on choice C, small bar `246 < 315` (315 = half of 630). Chime.
- **sol2-setup**: L0 six tiles A A B B C C, the D waits above. L1 row A A B C B C: the D drops between the As, bracket turns green;
  row A A B B C C: brackets stay red, "one D, too many touches".
- **sol2-one** (header "exactly one touch"): L0 glued [A A], and B B C C loose. L1 rows B C B C and C B C B, five gap slots each, the glued tile steps slot to slot; `5 + 5 = 10`.
  L2 B C [A A] C B and C B [A A] B C, only the middle slot lit; `+ 2`. L3 B B C C and C C B B, two red brackets each, crossed out.
  L4 `10 + 2 = 12`, `3 \times 12 = 36` (AA, BB or CC glued).
- **sol2-none** (header "no touch"): L0 two single As over the slots; both in one slot = red touch, different slots = fine.
  L1 B C B C / C B C B: `\dbinom{5}{2} = 10` (5 x 4 / 2), `2 \times 10 = 20`. L2 B C C B / C B B C: middle slot forced, four others lit; `2 \times 4 = 8`.
  L3 B A B C A C and C A C B A B: `2`. Then `20 + 8 + 2 = 30`.
- **sol2-drop**: L0 a no-touch row (A B C A B C) with seven slots, `30 \times 7 = 210`. L1 a one-touch row (B C A A C B), only the slot between the As lit, `36 \times 1 = 36`.
  L2 `210 + 36 = 246` boxed, chime. L3 pill "last tile drops into a smaller row".
- **traps**: L0 ladder `630 -> 90 -> 270 -> 246`, steps labelled `-540`, `+180`, `-24`. L1 card A on the 90 rung. L2 card D on the 270 rung, missing `-24`.
  L3 card B `270 - 24 - 24 = 222`. L4 card E `630 - 180 = 450`, chips BB and CC greyed "forgotten".
- **variant**: L0 tiles B A L L A D (L in blue `#3b82f6`, B and D neutral: here B has no twin). L1 question text. **try2**: pause card with the variant.
- **variant-ans**: L0 arcs on A and L; `\dfrac{6!}{4} = 180`. L1 `\dfrac{5!}{2} = 60`, `\times 2`; [A A] [L L] B D, `4! = 24`. L2 `180 - 120 + 24 = 84` boxed, chime.
- **recap**: L0 glued [A A]. L1 sign strip `- + -` with 540, 180, 24. L2 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A 90 = 630 - 540 · B 222 = 270 - 24 - 24 · D 270 = 630 - 540 + 180 · E 450 = 630 - 180. (A and E are the bank's notes; B and D are "what you'd get if".)

## Thumb
Chip "AMC 10 Practice", hook **"Split the Twins!"** ("Twins!" red; shares no word with the title). Figure: big tiles **A B A C C D B** (only the Cs touch),
red bracket under the Cs. No glued tile, no numbers, no choices.

## As built
Scenes follow narration.json. sol2 gap rows (GapRow: dashed slots, inserted tiles, glued tile stepping slot to slot) in sol2-one / sol2-none / sol2-drop; sol1-fix keeps chips AA 180 / BB 180 / CC 180 then pick chips AA+BB etc.; trap cards are 2 x 2 under the ladder 630 -> 90 -> 270 -> 246. Thumb: A B A C C D B, red bracket + X under the Cs, hook "Split the Twins!". All reveals keyed to words.json.
Review changes: choices and card from the first frame of `question`; `asked` carries the question and choices; the sign strip in sol1-fix builds one sign per step (3 x 180, 3 x 60, 4!); variant-ans shows 2 x 60 = 120 on its own.
