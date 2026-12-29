# Review: 2026-12-24-one-of-each-fifty-cents

Blind solve before opening the scenes: 7 + 5 + 3 + 1 = 16 (A); variant 6 + 4 + 2 = 12. `verify.py` agrees.
Coins drawn vs the amount beside them, all equal: 1 D + 40¢, 2 D + 30¢, 3 D + 20¢, 4 D + 10¢ (1 N + 5 P), 5 D = 50¢; 8 N = 40¢; D + N + P = 16¢; 0/1/2/3 D + 34/24/14/4¢;
traps 10 P + 4 D, 1 D + 8 N, 5 D = 50¢; variant 0/1/2 D + 29/19/9¢, 3 D = 30¢ > 29¢.
Holds asked about (from words.json): green A chip 2.5 s, "16 ways" 6.9 s, "12 ways" 3.9 s. All fine.

1. MUST variant-answer L1: "= 29¢" is up 0.6 s before the tray is swapped for the table. Fix: keep it until "zero" in L2.
2. MUST traps L2: "34 ways" struck + "money, not ways" are up under 1 s. Fix: hold into L3.
3. MUST traps L1, L3: "skips a coin" and "zero pennies" are up about 1 s. Fix: hold into the next line.
4. MUST sol1-rows L1: the red cross on 8 nickels = 40¢ is up 1 s. Fix: hold until "1–7" is said.
5. MUST sol1-dimes L2, sol1-rows L1, trap bins: small coins have no letter, only colour tells a penny from a dime. Fix: P / N / D on every coin.
6. MUST asked: dime "≥ 1" 1.1 s, "same combination" 1.8 s. Fix: hold the boxes until "how many", start the label at "not".
7. NICE recap L2: "fill the gap" up under 1 s, then an empty screen. Fix: hold until "invite".
8. NICE tray without a label: coins sit left of centre; with a label "16¢" is tight to the penny. Fix: centre / move right.
9. NICE sol2 L3: "done ✓" doesn't say what is done. Fix: "one of each: done ✓".
10. NICE intro pill 17 px above the caption, try1 coins tight under the chips. Fix: move both.
11. MUST trap bins: the header coin above the group reads as one more coin (11 pennies, 9 nickels, 2 dimes). Fix: the word "pennies / nickels / dimes" as header.
12. MUST sol1-rows L8: chip A vanishes for a moment as it turns green (pop starts at scale 0). Fix: never below full size.

## Fixed

1. Tray stays until "zero"; "= 29¢" is up 2.1 s.
2. Held to "made" in L3; "34 ways" struck is up 2.2 s.
3. Held into the next line: "skips a coin" 2.3 s, "zero pennies" 2.6 s.
4. Held until "seven"; the cross is up 2.8 s.
5. Every coin carries its letter at 48 px.
6. Boxes held until "how many" (dime "≥ 1" 2.1 s), "same combination" 2.2 s.
7. Held until "invite", no empty screen.
8. Centred without a label; "16¢" moved right.
9. "one of each: done ✓".
10. Both moved.
11. Word headers; coins centred in the bin; `verify.py` asserts the three trap mixes.
12. Chip stays full size.
