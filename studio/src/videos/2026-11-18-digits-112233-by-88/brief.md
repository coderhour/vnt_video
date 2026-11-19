# Builder brief: 2026-11-18-digits-112233-by-88

Question `amc_practice_amc8_number_theory_template:c1-103` (no bank figure). Answer **B = 4**
(213312, 233112, 312312, 332112). Variant (digits 1,1,2,2,5,5) answer **8**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: surprise
(36 of the 90 shuffles are multiples of 11, far more than the usual one in eleven).

Prompt on screen (bank text): "A six-digit number uses the digits 1, 1, 2, 2, 3, 3, each exactly twice. How many such
numbers are divisible by 88?" Choices (letters fixed): A `2`, B `4`, C `6`, D `8`, E `12`.

Not to be confused with `2026-11-15-abcabc-div-88` (1001 trick on abcabc). This video looks different: digit TILES
being shuffled into place slots, odd/even place coloring, a sieve 90 → 36 → 4.

## Global rules
- Never show 4 / "B" / any of the four answer numbers before `sol1-eight` L6. The answer "4 · B" badge only after the
  short pause in `sol1-eight` L8. Never show the variant's 8 (as the variant answer) or any variant ending check before
  `variant-answer`. No counter that ticks through choice values.
- **Digit tiles** (central object): rounded square tiles, digits ≥ 64 px. Color by digit value: 1 = white tile/grey
  outline, 2 = purple `#7b61ff` fill, 3 = primary green `#0cc281` fill (white digits on colored tiles). Red `#ef4343` =
  trap/fail only; success `#21c45d` for checks and the answer badge.
- **Place slots**: 6 slots in a row, labeled 1st…6th underneath (small, ≥ 36 px OK for the ordinal labels). Odd places
  (1st, 3rd, 5th) get a warm/orange-ish underline band labeled "odd places"; even places (2nd, 4th, 6th) a blue band
  "even places". Use these two band colors consistently in every scene (they are not the digit colors).
- Six-digit numbers are spoken digit by digit; on screen they are the plain number (e.g. `233112`) or tiles.
- Math ≥ 48 px, `\times` for times, `\dfrac` if any fraction, stage above y ≈ 860, caption overrides in `narration.json`.
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra.
- No "!" factorial, no "mod", no Σ. Write `6\times5\times4\times3\times2\times1`.
- Nothing needs off-scale drawing (no geometry).

## intro (1 line, chapter "The question")
- L0 (frame 0): six tiles `1 1 2 2 3 3` shuffle (seeded, deterministic, 2–3 quick swaps). Then a big chip
  "36 of 90 shuffles are multiples of 11!" with a small "?!" accent. Shown: 1, 1, 2, 2, 3, 3, 36, 90, 11. Nothing about 88 yet.

## question (2 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card at top (bank text), the tile row `1 1 2 2 3 3` below it. Shown: the six digits.
- L1: Mark-sweep "divisible by 88"; choices row A–E. Shown: 88, 2, 4, 6, 8, 12. Poster fallback: ~1 s into L1.

## asked (4 lines)
- L0: name line (shared clip). Nothing new.
- L1: six tiles of six DIFFERENT colors with subscripts (1₁ 1₂ 2₁ 2₂ 3₁ 3₂, "pretend different"); row
  `6\times5\times4\times3\times2\times1 = 720`. Shown: 6, 5, 4, 3, 2, 1, 720.
- L2: the two 1 tiles swap (subscripts fade: same number); then 2s, then 3s; row `720 \div 2 \div 2 \div 2 = 90`
  "shuffles". Shown: 720, 2, 90 (and the three ÷2's).
- L3: goal chip "how many of the 90 are multiples of 88?". Shown: 90, 88.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-eleven (9 lines, chapter "Solution 1: eleven, then eight"). Key visual: 6 place slots with odd/even bands; two sum boxes (odd vs even) like a balance.
- L0: `88 = 8 \times 11`; two test badges "÷ 8 test" and "÷ 11 test" with "BOTH" between; small note "8 and 11 share no
  factor"; the ÷ 11 badge lights up ("first"). Shown: 88, 8, 11.
- L1: slots appear with bands; the example shuffle `1 1 2 2 3 3` sits in them; odd places 1st/3rd/5th light up, then even
  places 2nd/4th/6th. Shown: 11 (badge), ordinal labels only.
- L2: rule card: "odd sum and even sum equal, or differ by 11, 22, …" Shown: 11, 22.
- L3: two rows: smallest group `1+1+2 = 4`, biggest group `3+3+2 = 8`. Shown: 1, 1, 2, 4, 3, 3, 2, 8.
- L4: `8 - 4 = 4` "at most" next to "11" with a red ✗ for "differ by 11"; big "=" between the two sum boxes. Shown: 8, 4, 4, 11.
- L5: `1+1+2+2+3+3 = 12`, then `12 = 6 + 6` into the two sum boxes. Shown: 1,1,2,2,3,3, 12, 6.
- L6: three candidate triples, each struck in red (whole row) with its reason: `1+1+\,?` "needs a 4", `3+3+\,?` "needs a 0",
  `2+2+2` "needs a third 2". Shown: 1, 1, 4, 3, 3, 0, 2, 2, 2, 6.
- L7: green row `1 + 2 + 3 = 6` for each band; odd band holds tiles {1,2,3}, even band {1,2,3}; chip
  `3\times2\times1 = 6` "orders" under each band. Shown: 1, 2, 3, 6.
- L8: `6 \times 6 = 36`; then the hook callback: a pile of 90 small dots, 36 turn green ("pass 11"); a faint comparison
  bar "about 1 in 11 usually" (no extra numbers like 8.2). Shown: 6, 36, 90, 1, 11.

## sol1-eight (9 lines, chapter "Solution 1: the eight test"). Keep the 6 slots on the left, endings list on the right.
- L0: last three slots (4th, 5th, 6th) bracketed "last three digits → ÷ 8?"; then 1 and 3 tiles tagged "odd" (grey ✗ for
  the 6th slot) and a 2 tile drops into the 6th slot. Shown: 8, 2 (1 and 3 as tiles).
- L1: even band highlights its {1,2,3} with the 2 already in the 6th; the other two even slots (2nd, 4th) get chips
  "1 or 3". Shown: 1, 2, 3.
- L2: 4th slot: "1 or 3"; 5th slot (odd band): "1, 2 or 3"; endings list appears: `112, 122, 132, 312, 322, 332` with
  "6 endings". Shown: 1, 3, 1, 2, 3, the six endings, 6.
- L3: `112 = 8 \times 14` ✓ and `312 = 8 \times 39` ✓ (green). Shown: 112, 8, 14, 312, 39.
- L4: the other four struck red with remainders: `132` "leaves 4", `332` "leaves 4", `122` "leaves 2", `322` "leaves 2".
  Shown: 132, 332, 4, 122, 322, 2.
- L5: slots show `_ _ _ 1 1 2`; even band needs a 3 → 3 drops into the 2nd slot. Shown: 1, 1, 2, 3.
- L6: 2 and 3 fill the 1st/3rd slots, then swap (arrow): two number cards `233112` and `332112`. Shown: 2, 3, 233112, 332112.
- L7: same for `_ _ _ 3 1 2`: 1 drops into the 2nd slot, 2/3 swap in front: `213312`, `312312`. Shown: 312, 213312, 312312.
- L8: four green cards in a 2×2 grid; `2 \times 2 = 4`; answer badge **B · 4** after the short pause, chime at the END of
  the line. Strong motion beat. Shown: 2, 4.

## sol2 (5 lines, chapter "Solution 2: eight first")
- L0: title chip "÷ 8 first". Endings grid of all 8 endings our digits can make that end in 2:
  `112, 122, 132, 212, 232, 312, 322, 332`. Shown: 8 (in the title), those endings.
- L1: ✓ on 112 and 312 (from before), new ✓ on `232 = 8 \times 29`; the other five fade/strike red (no remainders shown).
  Shown: 2, 112, 312, 232, 8, 29.
- L2: slots `_ _ _ 2 3 2`, leftover tiles 1, 1, 3 → three front cards `113232`, `131232`, `311232`. Shown: 232, 1, 1, 3,
  and the three orders as cards (count "3").
- L3: each of the three cards gets "odd and even sums differ by 2" and a red ✗ ("not a multiple of 11"). Don't show
  the sums themselves (not said). Shown: 2, 11.
- L4: 112 and 312 → the same four green numbers from Solution 1; chip "few endings pass ÷ 8? start there". Shown: 2, 4, 8.

## traps (6 lines, chapter "Common traps"). Red trap cards, choice chip at each card's left.
- L0: card A `2`: the 2×2 answer grid with the swapped copies greyed out (only 233112, 213312 kept): "forgot the front
  swap". Shown: 2.
- L1: card C `6`: endings 112, 232, 312 each with "×2"; `3 \times 2 = 6`; then strike the 232 entry AND the whole
  `3\times2=6` row. Shown: 6, 232, 3, 2.
- L2: card D `8`: last two slots bracketed "÷ 4 test", label "that's the test for 4". Shown: 8, 4.
- L3: `12` ✓ "÷ 4", `32` ✓ "÷ 4"; the endings 112, 312 (green) gain `132` and `332` in red, tagged "passes ÷ 4, fails ÷ 8";
  chip "count doubles → 8". Don't strike a true equation; the red endings are the error. Shown: 12, 32, 4, 132, 332, 8.
- L4: card E `12`: the ÷ 11 badge struck out ("skipped"). Shown: 12, 11.
- L5: rows `112`: 3 fronts, `232`: 3 fronts, `312`: 6 fronts; `3 + 3 + 6 = 12`, then strike the row (results included).
  Shown: 3, 6, 12.

## variant (1 line, chapter "Your turn: a variant")
- L0: new card "A six-digit number uses the digits 1, 1, 2, 2, 5, 5, each exactly twice. How many such numbers are
  divisible by 88?" Tile row `1 1 2 2 5 5` (5 = a new color, e.g. amber). No choices. Shown: 1, 1, 2, 2, 5, 5, 88.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

## variant-answer (7 lines, chapter "Variant: the answer")
- L0: `1+1+2+2+5+5 = 16`; smallest group `1+1+2 = 4`. Shown: 16, 1, 1, 2, 4.
- L1: biggest group `5+5+2 = 12`; `12 - 4 = 8` "at most", "< 11". Shown: 5, 5, 2, 12, 8, 11.
- L2: `16 = 8 + 8`; struck triples (strike each whole row): `1+1+\,?` "needs a 6", `2+2+\,?` "needs a 4", `5+5+\,?`
  "too big"; green `1 + 2 + 5 = 8`. Shown: 8, 1, 6, 2, 4, 5.
- L3: 2 drops into the 6th slot; 4th slot "1 or 5", 5th slot "1, 2 or 5"; six endings `112, 122, 152, 512, 522, 552`.
  Shown: 2, 1, 5, the six endings.
- L4: green ✓ "÷ 8" on `112, 152` then `512, 552` (no quotients: they are not said). Shown: 112, 152, 512, 552, 8.
- L5: `122`, `522` struck red, "leaves 2". Shown: 122, 522, 2.
- L6: `4 \times 2 = 8` (8 after the short pause), green badge **8**, chime at END. Shown: 4, 2, 8.

## recap (3 lines, chapter "Recap")
- L0: card `88 = 8 \times 11` "no shared factor → test each fully". Shown: 88, 8, 11.
- L1: two mini cards: "÷ 11: odd places vs even places" (bands) and "÷ 8: last three digits" (bracket). Shown: 11, 8.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Shuffle some digits of your own!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Which Shuffles Fit 88?"**
- Figure: big tile row `1 1 2 2 3 3` mid-shuffle (two tiles lifted with curved swap arrows), a big "÷ 88 ?" badge.
  Never 4, 36, 90 or any answer number; no captions, no choice row.

## meta.json text (step 7 format)
- **title** (62 chars): `Shuffle 112233: Which Ones Divide by 88? | AMC 8 Number Theory`
- **description**:
  ```
  Shuffle the digits 1, 1, 2, 2, 3, 3 into a six-digit number. How many of the shuffles are multiples of 88?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on divisibility by 88, solved with the divisibility rules for 8 and 11 and careful counting. (Level 5 of 5)
  Vantee solves it two ways, eleven first and eight first, walks through every wrong choice, and gives you a 1, 1, 2, 2, 5, 5 variant to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A six-digit number uses the digits 1, 1, 2, 2, 3, 3, each exactly twice. How many such numbers are divisible by 88? Comment your answer before you watch the solution!`
