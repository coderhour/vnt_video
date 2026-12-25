# 2026-12-24-ali-bea-five-coins (amc_practice_amc8_counting_template:c1-923)
**Answer:** 193/512, choice D (index 3). **Variant** (four coins each): 93/256.
**Parent:** 2026-11-01-coin-flip-race (AMC 10: every label, chip and thumb here says AMC 8) (TWIN)

**Prompt (verbatim):** Ali flips \(5\) fair coins and Bea flips \(5\) fair coins. What is the probability that Ali gets more heads than Bea?
**Choices:** A \(\frac{193}{1024}\), B \(\frac{63}{256}\), C \(\frac{3}{8}\), D \(\frac{193}{512}\), E \(\frac{1}{2}\)

Ali = green rim (the parent's Bob slot), Bea = violet rim (Ann's slot). Letters on screen: A = Ali's heads, B = Bea's heads, T = Bea's tails.
The parent has 5 coins against 7 and no symmetry solution; here the order is ties first, then the coin flip. Never use he / she for Ali or Bea.

## Scenes (scene:line, lines from 0)
- intro:0 two rows of 5 spinning coins, "Ali" and "Bea", "?" between; no final head counts.
- question: parent Question, both rows 5 coins; :0 rows; :1 "Ali's heads > Bea's heads"; :2 name line. Choices above.
- asked: parent Asked; :0 fair, H and T equally likely; :1 A > B, MORE marked. try1:0 pause, countdown 5.
- fair (new): :0 three boxes: Ali more / tie / Bea more; :1 the name tags swap rows, coins stay; :2 the two outer boxes marked equal, middle "ties?";
  :3 2^10 = 1024.
- ties (new, table heads 0–5 / ways / ways × ways): :1 0 → 1, 1 → 5; :2 2 → 5×4÷2 = 10; :3 3 → 10, 4 → 5, 5 → 1; :4 "same number of heads: Ali's ways × Bea's ways";
  :5 1, 25, 100, 100, 25, 1; :6 sum 252 into the middle box.
- answer: :0 1024 − 252 = 772; :1 772 ÷ 2 = 386, 386/1024; :2 ÷ 2 top and bottom; :3 REVEAL 193/512, D, chime.
- flip (parent Sol1Flip): Bea HHHTT. :0 B = 5 − T, 3 = 5 − 2; :1 A > 5 − T; :2 A + T > 5, A + T ≥ 6; :3 Bea's coins turn over;
  :4 "still fair coins ✓"; :5 merge into one row of 10, "Ali wins ⇔ at least 6 heads of 10".
- piles (parent Sol1Piles, Bars n = 10, middle bar k = 5): :0 middle bar labelled "tie", C(10,5); :1 (10·9·8·7·6)/(5·4·3·2·1) = 252; :2 mirror the piles 0–4 and 6–10;
  :3 (1024 − 252) ÷ 2 = 386, 386/1024 = 193/512 ✓ same answer; :4 one count for all ties.
- traps (parent Traps cards): :0 E; :1 B 252/1024; :2 A 772 → 386 → 193 over 1024, second ÷ 2 crossed; :3 C (1 − 1/4) ÷ 2 = 3/8;
  :4 256/1024 = 1/4 against 252/1024.
- variant:0 two rows of 4; :1 question. try2:0 pause.
- variant-answer (the `ties` table with 0–4): :0 1, 4, 6, 4, 1; :1 1, 16, 36, 16, 1, sum 70; :2 2^8 = 256; :3 256 − 70 = 186, ÷ 2; :4 186 ÷ 2 = 93, REVEAL 93/256.
- recap:0 two equal boxes; :1 take out ties, split in half; :2 sign-off.

## Traps
- A 193/1024: the non-tie share halved twice (772 ÷ 4 over 1024).
- B 63/256: the chance of a tie (252/1024).
- C 3/8: the tie chance rounded to 1/4, then split: (1 − 1/4) ÷ 2.
- E 1/2: forgets that ties can happen.

## Not on screen early
- 252 before ties:6; 386 before answer:1; 193/512 before answer:3; "ties" before fair:0 (so nothing about ties in intro, question or asked).
- 186 and 93 as numbers: 186 at variant-answer:3, 93 only at :4. Thumb: hook "More heads wins", 5 green against 5 violet coins, chip "AMC 8 Practice".
