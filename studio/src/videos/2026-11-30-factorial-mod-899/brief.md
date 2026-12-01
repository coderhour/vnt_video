# Builder brief: 2026-11-30-factorial-mod-899

Question `amc_practice_amc10_number_theory_template:c3-018`: remainder of 25! divided by 899.
Answer **643 (choice E)**. 60 lines. `verify.py` asserts every number below. Hook pattern: "which is bigger / guess first".
Captions: `caption_digits` plus explicit `captions` overrides (25!, ×, −). Use them as they are.
Number theory, so there's no bank figure. The recurring visual is a **"remainder clock" / number strip**: a row of
boxes 0…p−1 with one box lit. "Acts like −3" = the box 3 steps left of p (p−3), drawn with a curved arrow from p.
Colors: 29 = primary green `#0cc281`, 31 = purple `#7b61ff`. Keep these colors for every 29/31 item in the whole video.

## Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
- Hook text (96 px): **"Bigger Than 450?"**. It shares no word with the title "25! ÷ 899: What's the Remainder?".
- Figure: a big `25! ÷ 899` in KaTeX (top) above a long-division look: a remainder box `R = ?` on a horizontal
  number line from 0 to 899 with a tick at 450 (dashed, labelled 450) and a question mark hovering over the line. Don't show 643 or any choice.

## Scenes
1. **intro** (L1–2, from frame 0): `25! ÷ 899` is big at the centre. On L2 a 0–899 number line slides in under it, with a 450 tick in the middle and
   two arrows labelled "bigger?" (right) and "smaller?" (left). The full question card must be up by about 8 s.
2. **question** (L3–6): the question card: prompt in KaTeX and the 5 choice chips A 256, B 261, C 411, D 638, E 643.
   On L4 the product `1 × 2 × 3 × ⋯ × 25` slides under the 25!. Optionally show `25! = 15511210043330985984000000` (26 digits, small,
   one row; a digit-count brace "26 digits"). L5 lights the chips one at a time. L6 is the name line (no wordmark).
3. **asked** (L7–8): the goal is "25! = 899 × (something) + **R**, 0 ≤ R < 899"; highlight R in yellow (Mark sweep). On L8 cross out the
   26-digit number with a soft red strike ("no calculator").
4. **try1** pause: countdown 5, the question and choices still visible.
5. **split** "Step 1: split 899" (L10–14): L10 shows 899 big. L11 adds the rows `899 = 900 − 1` → `= 30² − 1²`. L12 adds
   `= (30 − 1)(30 + 1)` (this in-between row is required) → `= 29 × 31`. On L13 the tags "prime, > 25" go under 29 (green) and 31 (purple), and the product `1 × 2 × ⋯ × 25`
   shows that neither 29 nor 31 appears. L14 is a 3-step plan strip: [remainder by 29] → [remainder by 31] → [glue].
6. **wilson** "Wilson's theorem" (L15–21): L15 shows `(p − 1)! = 1 × 2 × ⋯ × (p − 1)`. L16 shows "one below a multiple of p", then a label
   **"acts like −1"** that stays on screen as a definition pill for the rest of the video ("acts like" = same remainder).
   L17–18: p = 7, `6! = 720`, `721 = 7 × 103`, a number line 714…721 with 720 one step left of 721.
   L19–20 (the pairing aha): the tiles 1 2 3 4 5 6; on L19 arcs join 2–4 (`= 8 = 7 + 1`) and 3–5 (`= 15 = 14 + 1`), each pair gets the
   badge "rem 1"; on L20 the pairs fade to grey, leaving 1 and 6, and 6 sits one step below 7 on the line. L21: tiny echo
   with the tiles 1…10 for p = 11 (pairs 2·6, 3·4, 5·9, 7·8 joined by arcs; 1 and 10 left). Verified: 12, 12, 45, 56 each leave 1 by 11.
7. **mod29** "Remainder by 29" (green) (L22–28): L22 `28! acts like −1 (mod 29)`. L23 `28! = 25! × 26 × 27 × 28`, with 26, 27, 28
   as tiles. L24: a number strip 26 27 28 [29] where 26 sits 3 left of 29 and gets the label −3. L25 labels 27 → −2 and 28 → −1, then the
   row `(−3)(−2)(−1) = −6`. L26 `−6 × 25! acts like −1`, then on "flip both signs" the minus signs fade out → `6 × 25! acts like 1`.
   L27 is that row with a "? " box: `6 × ▢ leaves 1`. L28 `6 × 5 = 30 = 29 + 1` → a big green result badge **25! leaves 5 by 29** that STAYS
   (top-left result slot) for the next scenes.
8. **mod31** "Remainder by 31" (purple) (L29–34): L29 `30! acts like −1 (mod 31)`. L30 tiles 26 27 28 29 30 → labels −5 −4 −3 −2 −1.
   L31 shows `(−5)(−4)(−3)(−2)(−1) = −120` with the sign note "5 negatives → negative". L32 shows `−120 + 124 = 4`, `124 = 4 × 31`.
   L33: `4 × 25! acts like −1`, then a ladder of equivalents −1 → 30 → 61 → 92 (each +31), with 92 highlighted. L34 `92 = 4 × 23` → a big purple
   badge **25! leaves 23 by 31** (top-right result slot), which stays.
9. **build** "Solution 1: build the number" (L35–39): both badges are at the top. L35 shows the goal `x leaves 5 by 29 and 23 by 31`.
   L36 shows `x = 29k + 5`. L37 shows `29 = 31 − 2`, so `29 acts like −2 (mod 31)` → `x acts like 5 − 2k`. L38 shows `5 − 2k ≡ 23` → `−2k ≡ 18` → `2k ≡ −18`
   (put the middle row on screen). L39 shows `k ≡ −9`, then `−9 + 31 = 22`, so `k = 22`.
10. **build-reveal** (L40–42): L40 shows `29 × 22 = 638`, `638 + 5 = 643`: the Answer reveal (chime at the END of L40) with confetti and
    chip E glowing green. L41 shows `643 − 23 = 620 = 20 × 31` ✓. L42 brings back the intro number line: 643 lands to the right of the 450 tick.
11. **sol2** "Solution 2: test the choices" (L43–47): a table with the rows 256 / 261 / 411 / 638 / 643 and the columns "by 29 (want 5)" (green) and
    "by 31 (want 23)" (purple). L44: 261 = 9 × 29 → 0 ✗, 638 = 22 × 29 → 0 ✗. L45: 256 = 8 × 29 + 24 → 24 ✗.
    L46: 411 = 14 × 29 + 5 → 5 ✓, then 411 = 13 × 31 + 8 → 8 ✗. L47: 643 → 5 ✓, 23 ✓, and its row glows green.
    (643 = 22 × 29 + 5 = 20 × 31 + 23.) Struck rows fade with a red ✗.
12. **traps** "Common traps" (L48–51): red trap cards, one per line:
    - A 256: "dropped minus signs → remainders −5 and −23". Small sum: `256 + 643 = 899` (the mirror image). Verified.
    - B 261: `261 = 9 × 29`, but 29 is a prime > 25, so 29 ∤ 25!.
    - C 411: "sign slip by 31 → 8 instead of 23", with `8 + 23 = 31`; 411 leaves 5 by 29 and 8 by 31.
    - D 638: `29 × 22 = 638`, "forgot + 5".
13. **variant** "Your turn: a variant" (L52–53): the card `15! ÷ 323, remainder = ?`; L53 hint `323 = 18² − 1`.
14. **try2** pause: countdown 5, variant card visible.
15. **variant-answer** "The variant: the answer" (L55–58): L55 `323 = 17 × 19`. L56 `16! = 15! × 16`, with 16 → −1: `−1 ≡ 15! × (−1)` → `15! leaves 1 by 17`.
    L57 16, 17, 18 → −3, −2, −1, product −6; `6 × 15! leaves 1`, `6 × 16 = 96 = 95 + 1` → `15! leaves 16 by 19`.
    L58 `17 × 2 + 1 = 35`, `35 = 19 + 16` ✓ → answer badge **35** (chime at the end of the line).
16. **recap** "Recap" (L59–60): a 3-step card: split into primes → Wilson on each → glue the remainders. L60: `<SignOff text="Now go try the variant again without me!">`.

Line numbers count from 1 across all of narration.json: intro L1–2, question L3–6, asked L7–8, try1 L9, split L10–14, wilson L15–21,
mod29 L22–28, mod31 L29–34, build L35–39, build-reveal L40–42, sol2 L43–47, traps L48–51, variant L52–53, try2 L54,
variant-answer L55–58, recap L59–60. Never show 643, or a result badge (leaves 5 / leaves 23 / 35), before its line.
