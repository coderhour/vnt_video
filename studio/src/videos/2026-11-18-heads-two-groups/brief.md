# Builder brief: 2026-11-18-heads-two-groups

Question `amc_practice_amc8_counting_template:c1-924` (no bank figure). Answer **D = 35/64** (70 of 128 rows).
Variant answer **21/64** (84 of 256). `narration.json` + `verify.py` are the contract. Don't change maths or meaning; list
any reworded line. Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: surprise.

Choices (letters fixed): A `\dfrac{7}{32}`, B `\dfrac{35}{128}`, C `\dfrac{15}{32}`, D `\dfrac{35}{64}`, E `\dfrac{5}{8}`.
Prompt on screen: "A fair coin is flipped 7 times. What is the probability that the heads form exactly 2 separate groups?
(A group is one or more heads in a row, with tails on both sides or at the ends.)"

## Global rules
- Never show 70, 35/64 or "D" as the answer before `sol1-rows` L5 (the word "thirty-five over sixty-four"). The Solution 1
  total cell stays "?" until `sol1-rows` L4 says "seventy". Never show 84 or 21/64 before `variant-answer` L1 / L3.
  No running counter that sweeps through 28, 35, 60, 70 or 80.
- **Coin row** (central object, every scene): 7 round coins in a row, each with a big letter **H** or **T** (≥ 56 px).
  H coins = primary green `#0cc281` fill, white H; T coins = white with grey outline, grey T. A **group** of heads gets a
  rounded purple `#7b61ff` bracket/underline under it. Red `#ef4343` = trap only.
- **Marks** (Solution 2 onward): 8 short vertical tick marks in the 8 spots: before coin 1, between each pair, after coin 7.
  Internal index 0–7 (mark k sits right after coin k; mark 0 before coin 1), matching `verify.py`'s `from_marks`.
  Do NOT print mark numbers on screen (the narration never says them); a picked mark turns into a tall purple flag,
  labelled "start" or "end" in small text. A group = the coins between its start flag and its end flag, all H.
- **Gaps** (Solution 1): tails laid down first with dashed empty slots (gaps) before, between and after them.
- No "!", no `C(n,k)`/binomial on screen: write products, e.g. `\dfrac{8\times7\times6\times5}{4\times3\times2\times1}`.
  Fractions always `\dfrac`, ≥ 48 px. Stage above y ≈ 860.
- Shown == said: every line's numbers listed below must be on screen during that line, and nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): coin row visible. Two half-panels side by side: left "1 group" with example row `T H H H H T T`
  (one bracket); right "3 groups" with example row `H T H H T T H` (three brackets). On "Exactly equally likely!" a big
  "=" pops between the panels (no counts shown). Numbers shown: 7 (as "7 flips" chip), 1, 3.

## question (4 lines), full prompt + choices on screen by ~8 s
- L0: prompt card, coin row of 7 blank coins flipping once (deterministic). Shown: 7.
- L1: Mark-sweep "exactly 2 separate groups".
- L2: Mark-sweep the parenthetical "(A group is one or more heads in a row, ...)".
- L3: choices row A–E (as above). Poster fallback: ~1 s into L3.

## asked (4 lines)
- L0: name line (shared clip). Question card shrinks to the top; nothing new.
- L1: example row `T H H T H H H` with two purple brackets under HH and HHH; the single T between them circles.
- L2: chip `2 \times 2 \times \cdots \times 2 = 2^7 = 128` (seven 2's), label "equally likely rows". Shown: 7, 2, 128.
- L3: goal chip "count rows with exactly 2 groups ÷ 128".

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-setup, Solution 1: tails first (5 lines). Key visual: tails + dashed gaps; results go into a table.
- Table (right panel, built over sol1): columns "heads | tails | gaps | pairs of gaps | cut spots | rows". Rows for
  heads = 2, 3, 4, 5, 6. Final "total" cell under "rows".
- L0: chips "1 head ✗" and "7 heads ✗" (one head = one group; HHHHHHH = one group), then "2 to 6 heads". Shown: 1, 7, 2, 6.
- L1: table row "3 heads | 4 tails". Coin area: 4 T coins laid down spaced out. Shown: 3, 4.
- L2: 5 dashed gaps appear before, between and after the 4 T's (pop one at a time), label "5 gaps". Shown: 4, 5.
- L3: two gaps light up (deterministic example: gap 1 and gap 2, the gap before the first T and the gap after it), `\dfrac{5\times4}{2} = 10` "pairs". Table cell pairs = 10.
- L4: three H coins in a line with the 2 spaces between them marked; a purple cut slides to space 1 (H | HH) then space 2
  (HH | H): "2 cut spots". The two groups drop into the lit gaps, giving `H T H H T T T` then `H H T H T T T`.
  Row: `10 \times 2 = 20`. Table row 3 heads: 4 | 5 | 10 | 2 | **20**. Shown: 3, 2, 10, 20.

## sol1-rows (6 lines). Key visual: the table filling one row per line, each with its working.
- L0: row 2 heads: 5 tails | 6 gaps | `\dfrac{6\times5}{2}=15` | 1 | `15\times1 = 15`. Shown: 2, 5, 6, 15, 1, 15.
- L1: row 4 heads: 3 | 4 | `\dfrac{4\times3}{2}=6` | 3 | `6\times3=18`.
- L2: row 5 heads: 2 | 3 | `\dfrac{3\times2}{2}=3` | 4 | `3\times4=12`.
- L3: row 6 heads: 1 | 2 | 1 | 5 | `1\times5=5`.
- L4: the "rows" column sums: `15 + 20 + 18 + 12 + 5 = 70` in the total cell (70 appears on "seventy").
- L5: `\dfrac{70}{128} = \dfrac{35}{64}` (the 35/64 appears after the short pause), answer badge **D · 35/64**,
  chime at the END of the line. Strong motion beat #1.

## sol2-marks, Solution 2: mark the spots (6 lines). Key visual: coin row + 8 marks + flags.
- L0: blank coin row; 8 tick marks pop in left to right (before, between, after), counter "8 marks". Shown: 7, 8.
- L1: labels "start" / "end" on a flag pair; text "2 groups → 4 marks: start, end, start, end". Shown: 2, 4.
- L2: flags at marks 1, 3, 4, 7 (start, end, start, end). Coins between flags 1–3 (coins 2, 3) and 4–7 (coins 5, 6, 7) flip to
  H, the rest T: row `T H H T H H H`, two brackets.
- L3: highlight coin 4 (the T between end flag at mark 3 and start flag at mark 4): "at least one tail between".
- L4: reset; flags at marks 0, 1, 6, 7 → row `H T T T T T H`: the two end marks glow (the before-first and after-last
  marks). Label "end marks count".
- L5: two-way arrow card "4 marks of 8 ⇄ one two-group row". Shown: 4, 8.

## sol2-count (5 lines)
- L0: four slots filling "8, 7, 6, 5" → `8\times7\times6\times5`. Shown: 8, 7, 6, 5.
- L1: the same 4 flags shown in a few orders, then `4\times3\times2\times1` orders; full
  `\dfrac{8\times7\times6\times5}{4\times3\times2\times1} = 70`, small green check "same as Solution 1". Shown: those + 70.
- L2: tag "use it for groups / runs in a row". No numbers.
- L3: hook callback: the intro's "1 group" panel returns: 2 flags (start, end) on the 8 marks, `\dfrac{8\times7}{2} = 28`.
  Shown: 1, 2, 8, 7, 28.
- L4: "3 groups" panel: 6 flags; the 2 unused marks circled: "choose 6 = leave out 2" → 28. The intro "=" returns
  between 28 and 28. Shown: 3, 6, 2, 28.

## traps (9 lines). Red trap cards, one per wrong choice, the choice chip on the card's left.
- L0: card A: `\dfrac{7}{32} = \dfrac{28}{128}`, label "exactly ONE group". Shown: 7/32, 28 (and 28/128).
- L1: card B: coin row with marks on the 7 coins themselves (red) vs the 8 marks (purple), "4 of 7 flips ✗ / 4 of 8 marks".
  Shown: B, 4, 7, 8.
- L2: `\dfrac{7\times6\times5\times4}{4\times3\times2\times1} = 35` → `\dfrac{35}{128}`. Shown: 7, 6, 5, 4, 3, 2, 1, 35, 128.
- L3: card C: `\dfrac{15}{32}`; coin row with coins 1 and 7 forced T (red lock icons): "first and last must be T?".
  Shown: 15/32.
- L4: the 5 middle coins highlighted, `2^5 = 32`. Shown: 5, 2, 32.
- L5: 6 marks around the 5 middle coins, 4 flags; `\dfrac{6\times5}{2} = 15` "leave out 2". Then a quick row
  `H H T T T H H` (groups touching the ends) with a green check and the parenthetical's "or at the ends" Mark-swept.
  Shown: 4, 6, 2, 15.
- L6: card E: `\dfrac{5}{8} = \dfrac{80}{128}`. Shown: 5/8, 80, 128.
- L7: table "marks | groups | rows" building: `0 | 0 | 1` (row TTTTTTT), `2 | 1 | 28`. Shown: 0, 1, 2, 28 (and 1).
- L8: `6 | 3 | 28`, `8 | 4 | 1` (row HTHTHTH); also `4 | 2 | 70` (green, from earlier); sum of the red rows
  `1 + 28 + 28 + 1 = 58`, `128 - 58 = 70`. At the end of the line strike the E card's whole `5/8 = 80/128` in red (whole equation, so it stays true). Shown: 6, 3, 28, 8, 4, 1, 58, 70 (+ the 128 and struck 80 kept from L6).

## variant (1 line, chapter "Your turn: eight flips")
- L0: new card: "A fair coin is flipped 8 times. Probability the heads form exactly 3 groups?" Coin row of 8 blank coins.
  Shown: 8, 3.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

## variant-answer (4 lines, chapter "Eight flips: the answer")
- L0: 9 marks under the 8 coins (counter "9 marks"); 6 flags start/end ×3, e.g. marks 0,2,3,5,6,8 → `H H T H H T H H`.
  Shown: 8, 9, 3, 6.
- L1: 3 unused marks circled "leave out 3"; `\dfrac{9\times8\times7}{3\times2\times1} = 84`. Shown: 3, 9, 8, 7, 2, 1, 84.
- L2: `2^8 = 256`. Shown: 8, 2, 256.
- L3: `\dfrac{84}{256} = \dfrac{21}{64}` (÷ 4 shown on both), 21/64 appears after the short pause; green badge, chime at END.

## recap (3 lines, chapter "Recap")
- L0: card "Mark the spots where groups start or end, then choose the marks." Coin row with 8 marks.
- L1: two mini rows: "1 group → 2 marks", "3 groups → 6 marks". Shown: 1, 2, 3, 6.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Flip a coin and count your groups!" />`. Shown: 8 only in the caption.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Two Groups of Heads?"**.
- Figure: the big coin row `T H H T H H H` with two purple brackets, the 8 tick marks underneath, and purple flags at
  the 4 marks 1, 3, 4, 7 (start, end, start, end). Never 35/64, 70, 28 or any choice value; no captions, no choice row.

## meta.json text
- **title** (60 chars): `AMC 8 Practice: Coin Flip Probability — Two Groups of Heads?`
- **description** line 1: `AMC 8 practice problem on coin flip probability: count rows of heads and tails by marking where each group of heads starts and ends. (Level 5 of 5)`
  Then:
  `Flip a fair coin seven times. How likely is it that the heads land in exactly two separate groups?`
  `Vantee solves it two ways (tails first, then marking the spots), walks through every wrong choice, and gives you a variant to try.`
  (then the chapter lines from tts.py)
- **pinned_comment**: `A fair coin is flipped 7 times. What is the probability that the heads form exactly 2 separate groups? (A group is one or more heads in a row, with tails on both sides or at the ends.) Comment your answer before you watch the solution!`
