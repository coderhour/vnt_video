# Build brief: 2026-12-24-ada-coins-in-bag
Question `amc_practice_amc8_counting_template:c1-866`, AMC 8-style, level 4. Relation NEAR; nearest 2026-12-01-marble-colors-tie (same worst-case idea: its bag and hand layout can be reused, no numbers).
Answer **10 (choice C, index 2)**. Variant answer **12** (3 pennies, 7 nickels, 5 dimes; at least 50 cents).
Prompt (verbatim): A bag has \(6\) pennies, \(5\) nickels and \(4\) dimes. Without looking, what is the fewest coins Ada must take to be sure she has at least \(25\) cents?
Choices A to E: 3, 9, 10, 11, 15.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
A cloth bag with the coins in three rows: 6 copper pennies "1", 5 grey nickels "5", 4 small silver-blue dimes "10". A hand tray beside it with a coin counter and a money bar with a mark at 25¢.
## Scenes (line numbers are 1-based)
- intro: the closed bag, Ada's name tag, "25¢?" pill.
- question: the prompt card is up from L1. L2 the three rows appear. L3 pill "to be sure". L4 pill "at least 25¢". L5 the choices.
- asked: L1 values 1¢, 5¢, 10¢. L2 the money bar, the part from 25¢ up shaded. L3 pill "even the unluckiest grab".
- try1: PauseCard, Countdown 5.
- sol1-worst: L1 bar with the 25¢ mark, "stay under". L2 six pennies slide to the tray, 6¢. L3 nickels one by one: 11¢, 16¢, 21¢. L4 a ghost nickel, 26¢ past the mark, red, slides back. L5 "9 coins, 21¢".
- sol1-plus1: L1 the nickel comes back, 26¢, bar turns green; the coin counter shows "?" (not the answer). L2 pill "the cheapest grab of this size". L3 "9 can fail", empty slot. L4 big 10, chime at line end. L5 tick on C.
- sol2: L1 focus on the bag. L2 `6 + 25 + 40 = 71¢`. L3 five coins in the bag: 4 dimes, 1 nickel, 45¢. L4 `71 − 45 = 26`. L5 six coins in the bag: 4 dimes, 2 nickels, 50¢. L6 `71 − 50 = 21`, "9 can fail, 10 can't". L7 pill.
- traps: one red card per choice, see below.
- variant: a new bag: 3 pennies, 7 nickels, 5 dimes, pill "at least 50¢".
- try2: PauseCard, Countdown 5.
- variant-answer: L1 3¢, then + 35¢. L2 38¢, one dime 48¢. L3 a ghost dime, 58¢, red. L4 `3 + 7 + 1 = 11` "can fail", slot "?". L5 big 12.
- recap: L1 "biggest grab that can fail + 1"; L2 the coins in order 1, 5, 10; L3 SignOff "Have fun!".
## Traps
A 3: the lucky grab, three dimes, 30¢; three pennies are 3¢. B 9: stops at the largest grab that can fail (bank note). D 11: ignores the pennies' value, 6 pennies then 5 nickels for 25¢; with 6¢ from the pennies, 4 nickels are enough. E 15: the whole bag, sure but not the fewest.
## Not before
No sorting by "cheapest first" and no 9-coin tray before sol1-worst. 10 as a count and the tick on C only from sol1-plus1 L4 and L5. The variant's 12 only on variant-answer L5.
## Thumb
Chip "AMC 8 Practice". Hook "How Many Coins?" (last word red). Figure: a hand going into the bag, a few mixed coins spilling out (fewer than six), "25¢" tag. No count.
