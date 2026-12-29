# Review: multiply-by-fives-list

Solved again before opening the scenes: 5^20 x 20!, 18 twos, 24 fives, 18 zeros (C); up to 70: 11 twos, 16 fives, 11 zeros. verify.py passes.

1. MUST question, asked, try1, sol1, sol2, traps, try2, variant-answer: the chapter pill touches or covers the card, the tiles and the rings on 25. Move those scenes down.
2. MUST sol2 L4-L6: "1+2+1+3+1 = 8 + 2+1+4+1+2 = 10" is a false chained equation. Two separate sums.
3. MUST traps L0: ten fives ringed as "without a two", but sol1-answer just showed six. Ring the same six.
4. MUST sol1-answer: "= 18" is on screen for 1.7 s. Hold it 10 frames into the next line, then bring in the choices.
5. MUST sol2 L1: "5x19" runs into its tile's border. Wider tiles.
6. NICE question cards: the product breaks in the middle of a line. Keep it on one line.
7. NICE sol2 L6: "18 twos" and "20 fives" nearly touch. Space them.
8. NICE variant-answer L0: chip says "14 fives", the voice says "at least" (there are 16). Say "at least 14 fives".
9. NICE traps L1: the last "0?" labels come in after the line, and sit off centre. Faster, centred.
10. NICE intro: x signs show before their tiles. Bring each in with its tile.
11. NICE thumb: the hook shares "End" with the title. "How Does It Finish?"

Leftovers: the 48 px pause question fits (two lines, both pause cards). parts.tsx has only generic helpers, no numbers from the older video.

## Fixed

1. Those scenes sit 24 px lower (`low`); pill, cards, tiles and rings are apart.
2. Two separate sums: 1+2+1+3+1 = 8 and 2+1+4+1+2 = 10.
3. The same six lonely fives are ringed.
4. "= 18" holds 2 s, then the choices come in and C ticks.
5. sol2 tiles are 160 px wide.
6. The product stays on one line on every card.
7. Labels spaced.
8. Chip reads "at least 14 fives".
9. "0?" labels faster and centred.
10. Each x sign comes in with its tile.
11. Thumb: "How Does It Finish?"; brief.md updated.
