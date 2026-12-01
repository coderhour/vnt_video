# Build brief: 2026-11-30-unbreakable-card-orders

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c2-066` (difficulty 5). Answer **461** (choice C,
index 2). Variant (exactly one clean break, same six cards) answer **177**. App-first: `meta.json` has `"mp4": "pending"`
(description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.

Bank prompt (verbatim on the question card): "Six cards numbered \(1\) to \(6\) are laid in a row. For how many of the \(720\)
orders is there no \(k\) with \(1\le k\le5\) such that the first \(k\) cards are exactly the cards \(1, 2, \ldots, k\) in some order?"
Choices A-E: 348, 455, 461, 467, 600.

Hook pattern: **trap-first** (assigned; fits: 348 = 720 - sum k!(6-k)! is the natural one-step inclusion-exclusion slip).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Keep exploring!" />`.
Thumb hook: **"Think It's 348?"** (title "Six Cards, No Clean Break: How Many? | AMC 10 Counting"; no shared words).
Why this title beat the runner-up ("Not 348! Six Cards in a Row | AMC 10 Counting"): the trap belongs on the thumb, and the
title then carries the puzzle in search words ("six cards", "break", "counting") without repeating it.

## Visual vocabulary
- **Card**: rounded rect 120 x 160 px, white fill, 3 px `#333` border, number 72 px Nunito bold centred. Main row (6 cards):
  card i (i = 0..5) at x = 80 + 140 i, y = 140 (so x 80..900). **Gap after card k** (k = 1..5) centred at x = 80 + 140 k - 10
  = 70 + 140 k, i.e. 210, 350, 490, 630, 770.
- **Clean break** = a vertical cut line in that gap from y 120 to y 320, 6 px, primary green `#0cc281`, with a small scissors
  or wedge mark on top; cards left of the cut get a light green wash. **No break** at a gap = faint grey dashed line + small
  red x (`#ef4343`) when the script checks it.
- Mini cards (small cases): 72 x 96 px with 52 px digits, spacing 82 px.
- Right panel x 980..1880 for KaTeX rows (>= 52 px). Longest rows listed per scene; check they end before x 1880.
- Colours: text `#333`; break/primary `#0cc281`; "left part" wash primary at 0.15; "right part, any order" wash secondary
  `#7b61ff` at 0.15; traps `#ef4343`; correct `#21c45d`.

## Global rules
- No 461, 259 or the boxed answer before sol1-six L5 (259 first on sol1-six L4; boxed `461` + check on choice C on L5; chime at
  END of L5). sol2 shows 461 again on L9 (chime at END of L9). Before that only the choice row shows 461.
- Pre-pause scenes (intro, question, asked, try1) show no table values (1, 1, 3, 13, 71), no 372 and no first-break sums.
  The "348" on the intro is ONLY the red trap tag (struck out).
- Variant: never show 177 or the products 71, 13, 9 before variant-answer L4. variant / try2 show only six cards with ONE
  green cut and a "?".
- Never animate a card through a non-card state; cards slide between slots (spring), never morph.

## Scenes
**intro** (chapter "The question"): from frame 0, the main row showing 2 4 1 6 3 5 with five grey dashed gaps (unbreakable
example; no breaks lit). Big red tag `720 - 372 = 348\,?` on the right panel (x ~1100, y ~250, 72 px), struck through in
red near the end of L1 ("It's wrong"). (The 372 here is only inside the trap tag.)

**question**: question card (prompt + choice row A-E) on the right panel by L1 (~5-8 s); trap tag fades. L2 pulse the six
cards. L3/L4 highlight "first k
cards" and "exactly 1, 2, ..., k" in the prompt (Mark sweep). L5-L7 pulse choices as read (A, B on L5; C, D on L6; E on L7).

**asked**: L1 main row slides to 3 1 2 5 6 4; bracket under the first three cards with tag `\{1,2,3\}` (green). L2 the gap after
card 3 (x 490) lights as a green cut line with the "clean break" label above it (y ~100). L3 grey dashed lines in all five gaps,
labels k = 1..5 above them (48 px); the space before card 1 and after card 6 get no line ("needs cards on both sides").
L4 row slides to 2 4 1 6 3 5; each gap gets a red x in turn (k = 1..5), then a green "unbreakable" pill under the row.
Check for the builder: 2 4 1 6 3 5 has no break (verify.py asserts it), 3 1 2 5 6 4 has exactly one (after 3).

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card + 2 4 1 6 3 5 row stay visible.

**sol1-first** (chapter "Solution 1: split at the first break"):
L1 right panel: `\text{answer} = 720 - (\text{orders with a break})`. L2 row 1 2 3 4 5 6 with ALL five gaps green; then only the
leftmost (gap after card 1) stays bright and gets a "FIRST" tag; the others dim. L3 row becomes 3 1 2 | ? ? ? : first three cards
3 1 2 (green wash), cut at x 490 tagged "first break", right three cards shown as blank purple cards with "4, 5, 6 any order".
L4 inside the left part, the gaps after card 1 and 2 (x 210, 350) show red x: "no break here, or it would come first".
L5 labels under the parts: left "unbreakable row of 3", right "any order".

**sol1-table**: table on the right panel, columns `cards` | `unbreakable`, rows 1..5, filling in as spoken. Mini-card lists on
the left (x 80..900, y 380..820) for small cases.
L1 empty table appears (rows n = 1..5, values blank).
L2 one mini card "1"; table row 1 -> **1**.
L3 mini rows 1 2 (red x: break after 1) and 2 1 (green check); row 2 -> **1**.
L4 mini rows 2 3 1, 3 1 2, 3 2 1 each with a check (the other three orders 1 2 3, 1 3 2, 2 1 3 can be shown faded with a red
x); row 3 -> **3**.
L5 left area: `4! = 24` and "minus each first-break group".
L6-L8 rows build: `1\cdot 3! = 6` (L6), `1\cdot 2! = 2` (L7), `3\cdot 1! = 3` (L8) — left factor green, right factor purple.
L9 `24 - 6 - 2 - 3 = 13`; row 4 -> **13**.
L10 `120 - 1\cdot24 - 1\cdot6 - 3\cdot2 - 13\cdot1 = 71`; row 5 -> **71** (the two sixes are visibly two separate terms: 1·6 and
3·2; the traps scene points back at them).

**sol1-six**: table stays (small, top-right); main six-card row top-left with a green cut that steps gap to gap (after 1,
2, 3, 4, 5) as each group is spoken, left part green, right purple.
L1 header `\text{left count}\times\text{right orders}`. L2 rows `1\times120 = 120`, `1\times24 = 24`. L3 `3\times6 = 18`,
`13\times2 = 26`. L4 `71\times1 = 71`, then sum `120+24+18+26+71 = 259`. L5 `720 - 259 = 461` boxed green, check on choice C,
chime at END of L5. Longest row `120+24+18+26+71 = 259` at 56 px: check < 1880.

**sol2** (chapter "Solution 2: inclusion-exclusion"):
L1 main row with three chosen gaps as "required" cuts (blank cards). L2 cuts after 2 and 4 (x 350, 630): three pairs bracketed,
each pair shows a tiny swap arrow; row `2!\cdot2!\cdot2! = 8`.
L3 five rows `1!\,5! = 120`, `2!\,4! = 48`, `3!\,3! = 36`, `4!\,2! = 48`, `5!\,1! = 120`, sum `= 372` (the cut steps along the gaps
as the rows appear).
L4-L5 `\{1,1,4\}\times3`, `\{1,2,3\}\times6`, `\{2,2,2\}\times1` then `3\cdot24 + 6\cdot12 + 8 = 152`.
L6 `\{1,1,1,3\}\times4`, `\{1,1,2,2\}\times6`: `4\cdot6 + 6\cdot4 = 48`. L7 `\{1,1,1,1,2\}\times5`: `5\cdot2 = 10`; `\{1,1,1,1,1,1\}: 1`.
L8-L9 one big row: `720 - 372 + 152 - 48 + 10 - 1 = 461` (signs coloured: minus red, plus green), `461` boxed on L9, chime at
END of L9. L10 a "check" pill.
Clear L3's five rows before L4 (or keep a compact "1 break: 372" summary row) so rows never stack past y 860.

**traps** (chapter "Common traps"): four red trap cards, one per choice, each with its sum:
L1-L2 card A: `720 - 372 = 348`; on L2 the row 1 2 3 4 5 6 with all five green cuts and a counter "subtracted ×5" ticking 1..5.
L3-L4 card E: `720 - 5! = 600`; L4 row 2 1 3 4 5 6 with cuts after 2, 3, 4, 5 (green) and the gap after 1 grey: "missed".
L5 card B: the five-card row from sol1-table with one "6" struck out: `120 - 24 - 6 - 13 = 77`, then `720 - 120 - 24 - 18 - 26 - 77 = 455`.
L6 card D (slip in the six-card step only, 2 × 6 written for the after-three group; NOT a missed 3,2,1, which would carry on to 464): left `{red 2}×6 = 12` ✗ over `3×6 = 18` ✓, "group of 12, not 18"; card: `2\times6 = 12`, `720 - 120 - 24 - 12 - 26 - 71 = 467`.
L7 both cards pulse with tags "6 too low" (455) / "6 too high" (467). These rows are long: put each on its own line at 52 px,
check < 1880.

**variant** (chapter "Your turn: exactly one break"): main row of six blank cards with exactly ONE green cut (at gap 3, x 490)
and the other four gaps red x; tag "exactly 1 break?". L2 big "?".

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "Exactly one break: the answer"):
L1 left part green "unbreakable (k cards)". L2 right part: a cut inside it flashes red -> also a cut of the whole row
("2nd break"), so the right part must be unbreakable too (purple "unbreakable (6 - k cards)").
L3 table (1, 1, 3, 13, 71) returns; row `g_k \times g_{6-k}`. L4 five rows `1\times71`, `1\times13`, `3\times3`, `13\times1`,
`71\times1`, then `71+13+9+13+71 = 177` boxed, chime at END of L4.

**recap** (chapter "Recap"): L1 row with several green cuts, the first one glowing "FIRST". L2 left part labelled "smaller
unbreakable row" with the table 1, 1, 3, 13, 71, 461 (461 fine now). L3 `<SignOff start={at(recap, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb` export, `ThumbFrame`, 1280x720)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **348**?" with 348 in red `#ef4343`. Figure: six big cards 2 4 1 6 3 5
(unbreakable, not the answer), each ~130 x 175 px across the lower half, with grey dashed gaps and a pair of scissors over one
gap with a red x ("can't cut here"). No 461, no choice row, no captions.
