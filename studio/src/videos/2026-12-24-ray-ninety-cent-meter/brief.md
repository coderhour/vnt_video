# Build brief: 2026-12-24-ray-ninety-cent-meter

`amc_practice_amc8_counting_template:c1-656` (Level 4). Answer **16** = choice C (correct_index 2). Variant (95 cents) answer **18**.
TWIN of `2026-11-29-snack-machine-coins` (split by the big coin, then count orders); second sibling `2026-12-24-mo-pays-the-machine`. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "A parking meter takes only dimes and quarters, one coin at a time. In how many different orders can Ray put in exactly \(90\) cents?"
Choices, in order: (A) 2 (B) 15 (C) 16 (D) 17 (E) 21

## Global rules
- Line numbers are 1-based within a scene. Badge "AMC 8-style · Level 4". Question card and five choice chips on screen from the question scene, all through both pauses.
- Numbers >= 48 px, each appears when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- A running total that equals a wrong choice never lights that chip. try1 / try2: pause card, 5 s countdown, question visible.

## Visuals (tokens and slot rows from the parent; no to-scale figure)
Dime = small pale disc, violet ring #7b61ff, "10¢". Quarter = bigger disc, green ring #0cc281, "25¢". No nickels anywhere. Coins of one kind look identical.
The parent's snack machine becomes a parking meter with a coin slot and a "90¢" display. Slots = a row of boxes with an arrow "into the meter".

## Scenes
- intro: meter with "90¢"; one dime drops in. question: L2 the two tokens; L3 "90¢"; L4 chips 2, 15, 16, 17, 21.
- asked (parent asked): L1 values 10¢, 25¢. L2 [D][Q] and [Q][D], "different".
- sol1-piles: table quarters | cents left | dimes. L2 0 | 90 | 9 ok. L3 1 | 65 | cross. L4 2 | 40 | 4 ok. L5 3 | 15 | cross, 4 | "$1" cross. L6 both good piles as coins.
- sol1-orders: L1 a row of 9 dimes, tag "1 order". L2 six empty spots, two quarters hover. L3 Q in spot 1, the other steps through spots 2 to 6, "5". L4 Q in spot 2: 4; then 3, 2, 1. L5 5+4+3+2+1 = 15, dimes fill in. L6 "15 + 1 = ?". L7 reveal 16.
- sol2: L1 a row with the last slot glowing. L2 last = D, "before it: 80¢", piles 8D and 2Q+3D. L3 "1" and "4+3+2+1 = 10". L4 11. L5 last = Q, "before it: 65¢", 1Q+4D. L6 the Q steps through 5 spots, 5. L7 11 + 5 = 16. L8 text only.
- traps: red cards 2 (L1), 15 (L2), 17 (L3, the pile table again), 21 (L4-L5: two quarters in one spot, crossed, the 9-dime row greyed out; 6+5+4+3+2+1).
- variant: meter "95¢". variant-answer: L1 "1 or 3 quarters". L2 Q + 7D, 8 spots, 8. L3 3Q + 2D, 5 spots, 10. L4 "8 + 10 = ?". L5 reveal 18.
- recap: L1 the two piles; L2 spots with quarters placed, "+"; L3 SignOff "Feed the meter!".

## Not on screen early
No piles, pile table or six-spot row before sol1-piles; 16 not before sol1-orders L7 (except its chip); no "1 or 3 quarters" before variant-answer; 18 not before its L5.

## Traps
2 = piles, not orders. 15 = no all-dime order. 17 = one too many, no other pile exists. 21 = both quarters allowed in one spot AND the all-dime order forgotten (own story; the bank has none for 17 and 21).

## Thumb
Hook "Which Coin First?" Meter showing "90¢", one dime and one quarter at the slot. Never the two piles, no counts.
