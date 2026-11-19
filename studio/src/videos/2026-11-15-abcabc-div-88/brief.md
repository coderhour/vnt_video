# Build brief: 2026-11-15-abcabc-div-88

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-095` (difficulty 5). Answer **112, choice C**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and `narration.json` `captions` overrides the captions that say "A B C" (shown as *abc*), the
spoken example "one, two, three…" (shown 123), "zero zero eight…" (008008) etc. Keep those overrides.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above
y ≈ 860 (captions). The bank has no figure; the key visual is the **digit strip** below.

Choices (letters fixed): A 100, B 111, C 112, D 113, E 125.
Hook pattern: trap-first (the trap is choice E, 125, the leading-zero block).

## Colours (one meaning each, whole video, tiles AND KaTeX)
- **the block abc** = secondary violet #7b61ff (first copy) and the same violet for the repeat copy; the repeat is drawn identical so the eye matches them.
- **factor 11 / "free" from 1001** (also 7 and 13) = primary green #0cc281.
- **factor 8 / "what abc must supply"** = amber `C.amber` #f59f0a. In the variant, 4 takes amber and 13 takes green.
- Traps red #ef4343; correct answer success green #21c45d.

## Figure A: the digit strip (intro, question, asked, split, rules, traps, Thumb)
Six digit tiles in a row, 120×150 each, rounded 16, gap 16 → width 6·120 + 5·16 = 800; left x = 560, so tiles at
x = 560, 696, 832, 968, 1104, 1240; top y = 200. Digit/letter 96 px bold (letters in KaTeX math italic).
A violet bracket under tiles 1–3 labelled `abc` and an identical one under tiles 4–6 labelled `abc` (48 px, y ≈ 380).
Letter state: `a b c a b c`. Example state: `1 2 3 1 2 3`. Morph between them by cross-fading each tile's content (no tween of digits through other values).

## Scenes

### intro (chapter "The question", 1 line, figure on screen from frame 0)
Frame 0: the strip in letter state `a b c a b c`, and under it `÷ 88 ?` (KaTeX, 72 px). Top: a red chip `125?`.
L1 "tempting answer is 125": the red chip pulses; on "it's wrong" a red strike through it; on "the very first digit" tile 1 (a) gets a red ring.
No answer anywhere.

### question (no chapter; full question on screen by ~8 s)
L1 name line: keep the strip; nothing new.
L2: question card at top: "How many six-digit numbers of the form <u>a</u><u>b</u><u>c</u><u>a</u><u>b</u><u>c</u> are divisible by 88?" (KaTeX underline-letters like the bank prompt, 56 px). Strip moves below it (y ≈ 330).
L2 "write a block… then write it again": tiles 1–3 draw in, then 4–6 copy in from the left (slide right one block width).
L3 "Like one, two, three…": strip morphs to `1 2 3 1 2 3`; on "We call the block A B C" back to letters, brackets `abc` appear.
L4: `88` in the card highlighted (Mark sweep).
L5–L6: choice row (Choices, A–E, ≥ 56 px) at y ≈ 700: A 100, B 111, C 112 on L5; D 113, E 125 on L6. Keep it through `asked`.

### asked
L1: both brackets glow violet ("repeat in a block of three").
L2: tile 1 gets an `a ≠ 0` tag above it (text colour #333).
L3: goal line on the right/top: "Count blocks abc with 88 | abcabc" — write as words: `count the blocks abc that make abcabc a multiple of 88` (≥ 48 px).

### try1 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, the question card and choices still visible.

### split (chapter "Solution 1: the 1001 trick")
Equation rows on the right panel (x ≈ 1000–1860, KaTeX ≥ 56 px); strip in example state on the left, scaled 0.7.
L2: row 1 `123123 = 123000 + 123` — the strip splits: tiles 1–3 + three ghost `0` tiles (that's 123000), and tiles 4–6 slide down as `123`.
L3: row 2 `= 123 × 1000 + 123 × 1`.
L4: row 3 `= 123 × 1001` (1001 boxed, the strong "aha" beat).
L5: strip back to letters; row 4 `abcabc = abc × 1001` (big, 72 px, stays into `factor`).

### factor
Keep row `abcabc = abc × 1001` on top.
L2: two factor rows: `1001 = 7 × 11 × 13` and `88 = 8 × 11`. Draw the 11s green on "eleven".
L3: an arrow/line connects the two green 11s; tag `free` (green) on the 11 in 1001.
L4: `1001` gets the tag `odd` (text colour), with a small `no factor 2` under it. "No twos": 8 = 2 × 2 × 2 can appear as `8 = 2 × 2 × 2` under 88's 8 (amber).
L5: amber arrow from the 8 to the `abc` in `abc × 1001`; row `8 | abc` written as words `abc is a multiple of 8` (amber).
L6: new goal chip: `count three-digit multiples of 8` (amber border).

### count
A number line or list of rows; rows on the right panel, ≥ 56 px:
L1: `8 × 12 = 96` grey, tag `2 digits` red-ish ✗.
L2: `8 × 13 = 104` green ✓, label `smallest`.
L3: `8 × 125 = 1000` grey ✗ `4 digits`.
L4: `8 × 124 = 992` green ✓, label `largest`.
L5: the list `8×13, 8×14, 8×15, …, 8×124` with the multipliers 13 … 124 highlighted (these are what we count).
L6: `count = 124 − 13 + 1`.
L7: small side example: three dots labelled 1, 2, 3 → "3 numbers", vs `3 − 1 = 2` (fencepost picture: 3 posts, 2 gaps).
L8: `124 − 13 = 111`, then `+ 1 = 112`; answer badge `112`, choice C highlighted green; chime at the END of the line.
Do not show 112 anywhere before L8.

### rules (chapter "Solution 2: divisibility rules")
Strip in letter state at top again.
L2: `8 and 11 share no factor` → `8 | n and 11 | n ⇒ 88 | n` (write in words if `|` is unfamiliar: `multiple of 8 AND of 11 → multiple of 88`).
L3: bracket the last three tiles (4–6) amber: label `last three digits = abc`.
L4–L5: under the tiles, signs `+ − + − + −` (or `a − b + c − a + b − c` as a KaTeX row); on L5 matching letters cancel in pairs (a with a, b with b, c with c: strike with a short line each), result `= 0`.
L6: `0 is a multiple of 11 ✓` green; on "only the eight matters" the amber `abc is a multiple of 8` row returns.
L7: `999 ÷ 8 = 124 r 7` → `124 multiples of 8 up to 999`.
L8: `99 ÷ 8 = 12 r 3` → `12 up to 99` (grey, "too short").
L9: `124 − 12 = 112` + `same answer!` (green).
L10: chip "when you know the divisibility rules".

### traps (chapter "Common traps")
One red trap card per choice, choice row at the bottom showing which one is discussed.
L1–L3 (E 125): `000 → 992`, `0 … 124 → 125 numbers` (show as `124 − 0 + 1 = 125`), then the strip with `0 0 8 0 0 8` where the first two tiles fade out leaving `8008` with tag `only 4 digits` red.
L4 (B 111): `124 − 13 = 111`, the missing `+ 1` in red.
L5 (D 113): `124 − 12 + 1 = 113` red: "minus 12 AND plus 1".
L6 (A 100): `900 ÷ 8 > 100` (do NOT show 112.5; the voice doesn't say it).
L7–L8 (not a choice): `abc multiple of 88` → `176, 264, …, 968` → `only 10` red; the green 11 in `1001 = 7 × 11 × 13` flashes ("the free eleven").
L9: habit chip: "Block repeats? Pull out the repeat as a factor."

### variant (chapter "Your turn: a variant")
Strip in letter state + `÷ 52 ?`. Text: "How many six-digit abcabc are multiples of 52?"

### try2 (pause, hold 5) — same card, `<Countdown seconds={5}>`.

### variant-answer (chapter "Variant: the answer")
L1: `52 = 4 × 13`, `1001 = 7 × 11 × 13`; the 13s green and linked, `free`.
L2: `1001 is odd` → amber `abc is a multiple of 4`.
L3: `100 … 996`.
L4: `4 × 25 = 100`, `4 × 249 = 996`.
L5: `249 − 25 + 1 = 225` answer badge (chime at end of line).

### recap (chapter "Recap")
L1: `abcabc = abc × 1001`. L2: `1001 = 7 × 11 × 13` all green, `free`. L3: `the block supplies the rest of the divisor`
(small: `88 → 8`, `52 → 4`). L4: `<SignOff start={at(scene, 3, 0.1)} text="Happy factoring!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Think it's 125?"** with 125 in red. Figure: the big digit strip `a b c a b c` with the two violet `abc` brackets and `÷ 88` beside it. No answer, no choices, no captions.

## meta.json
- title: `AMC 8 Practice: Repeating Digits Divisible by 88 — The 1001 Trick` (65 chars)
- description line 1: `AMC 8 practice problem on divisibility: how many six-digit numbers abcabc are multiples of 88, solved with the 1001 trick and divisibility rules (Level 5 of 5)`
  then: `Writing a three-digit block twice is the same as multiplying it by 1001 = 7 × 11 × 13.\nSo the 11 in 88 comes for free, and we only need to count the blocks that are multiples of 8.\nWe also cover every wrong choice and a variant to try yourself.` + blank line + chapter lines from tts.py.
- pinned_comment: `How many six-digit numbers of the form abcabc are divisible by 88? Comment your answer before you watch the solution!`
- created `2026-11-15`, question_id `amc_practice_amc8_number_theory_template:c1-095`, posts [].
