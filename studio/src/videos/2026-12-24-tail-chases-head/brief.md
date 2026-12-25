# 2026-12-24-tail-chases-head (amc_practice_amc8_counting_template:c1-910)
**Answer:** 57/64, choice E (index 4). **Variant** (7 flips, a tail followed right away by a head somewhere): 15/16.
**Parent:** none (NEAR). `2026-12-14-heads-need-tails` asks the opposite kind of thing (EVERY head followed by a tail, 5 flips); borrow
its coin row look only, not its glued blocks. Don't use the switch colours of `2026-11-19-ht-th-switches`.

**Prompt (verbatim):** A fair coin is flipped \(6\) times. What is the probability that somewhere a head is followed right away by a tail?
**Choices:** A \(\frac{7}{64}\), B \(\frac{3}{4}\), C \(\frac{13}{16}\), D \(\frac{7}{8}\), E \(\frac{57}{64}\)

Look: rows of six round coins, H violet #7b61ff, T white with grey rim, flip numbers under them. A found "H then T" gets an orange bracket.
No lengths, nothing drawn to scale.

## Scenes (scene:line, lines from 0)
- intro:0 six spinning coins, a small "H → T ?" bracket sliding along them; no final faces.
- question: :0 prompt card, "6 times" marked; :1 "somewhere", "right away" marked, choices light up; :2 name line.
- asked: :0 T H T T H H, bracket on flips 2–3; :1 the empty bracket hops over the five places; :2 2⁶ = 64. try1:0 pause, countdown 5.
- sol1-opposite (new): :0 five brackets over one row; :1 box "never H → T"; :2 a row with one H at flip 3, the next coin "?"; :3 the "?" and all after it
  turn H, one by one; :4 T T | H H H H with a tails block and a heads block.
- sol1-count: :0 a staircase of six rows (HHHHHH, THHHHH, … TTTTTH), first head ringed; :1 TTTTTT joins, count 7; :2 "64 − 7";
  :3 REVEAL 57/64, E, chime.
- sol2 (new): :0 seven groups labelled 0–6 heads; :1 the 2-heads group, 6 × 5 ÷ 2 = 15 small rows; :2 "each pair twice" at the ÷ 2, then TTTTHH picked out;
  :3 the 14 others get an orange bracket, then one row is picked out in every group; :4 7 groups × 1 = 7 ✓; :5 plain.
- traps (one card per choice): :0–:1 A, "7/64 = never", arrow "64 −"; :2–:3 D, TTTTTT listed twice, 8 crossed to 7; :4 C, five coins, (32 − 6)/32 = 26/32;
  :5–:6 B, a bracket on flips 1–2 only, then the other four places.
- variant: :0 seven coins; :1 bracket "T → H". try2:0 pause.
- variant-answer: :0 "never T → H"; :1 H H H | T T T T; :2 staircase of seven rows plus HHHHHHH, 8; :3 2⁷ = 128, 128 − 8 = 120; :4 120/128, ÷ 8;
  :5 REVEAL 15/16.
- recap:0 the staircase small; :1 "all − never"; :2 sign-off.

## Traps
- A 7/64: the opposite, never subtracted (bank note).
- B 3/4: only flips 1 and 2, and the chance they are NOT head then tail.
- C 13/16: the answer for five flips (26 of 32).
- D 7/8: eight "never" rows instead of seven (bank note), for example six tails counted twice.

## Not on screen early
- "Opposite" / "never" and the staircase before sol1-opposite:1; 7 as a count before sol1-count:1; 57 before sol1-count:3.
- 8 as a count before variant-answer:2; 120 before :3; 15/16 before :5.

## Thumb
Hook "H, Then T?", six coins, the second and third under an orange bracket, all other faces "?", chip "AMC 8 Practice".
