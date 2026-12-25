# Builder brief: 2026-12-24-three-friends-five-toppings

Question `amc_practice_amc10_counting_template:c5-122` (AMC 10, level 4, no figure in the bank). On-screen text, exact:
"Three friends each choose 2 different toppings from a list of 5 toppings. In how many ways can they choose so that every topping is chosen by at least one friend? (The friends are different people.)"
Choices A 60, B 90, C 180, D 360, E 1000. Answer **C, 180**. Variant: 3 friends, 3 of 8 toppings each, nothing left out → **5040**.
`verify.py` (brute force of all 1000 choices, both solutions, trap products, variant, every example below) passes.
Hook pattern: **surprise** (assigned): just three friends with two toppings each, yet 10 × 10 × 10 = 1000 ways to choose. True and checked. 1000 is also trap choice E.

## Packaging
Title (54 chars): **"5 Toppings, 3 Friends, None Left Out | AMC 10 Counting"**. Thumb hook: **"Think It's 90?"** ("90?" in error red).
Pairs considered:
1. "5 Toppings, 3 Friends, None Left Out | AMC 10 Counting" + "Think It's 90?"  <- chosen
2. "5 Toppings, None Left Out: How Many? | AMC 10 Counting" + "1000? Too Many!"
3. "3 Friends Must Cover 5 Toppings | AMC 10 Counting" + "One Extra Pick" (gives away the method)
4. "6 Picks, 5 Toppings: Is It 360? | AMC 10 Counting" + "Counted Twice?"
5. "Every Topping Gets Picked: 90 Ways? | AMC 10 Counting" + "Not Quite!"
Why 1 beat 2: the title states the whole puzzle by itself, and 90 is a wrong choice that looks finished, while 1000 is easy to doubt.

## Global rules
- Don't highlight choice C, or show 180 outside the choice row, before sol1-total L1. In sol2 it returns only at sol2-total L1.
- Never show 90 as a running total: in sol1-total go `5 × 3 × 6 × 2` → `15 × 12` → `180`.
- Don't show "6 picks" or "one extra pick" before sol1-picks. Don't show 5040 before variant-answer L4.
- The three friends keep their place and order everywhere: Max, Lily, Sam. Exactly 2 slots each (3 in the variant).
- A friend never holds the same topping twice, not even mid-animation. A topping token moves in full steps from the list to a slot; the list keeps its original
  (a topping can be picked again), with a small count badge under it.
- "Left out" = grey topping with a red ring. "Covered" = full colour with a green tick.
- Toppings always carry their written name (never colour alone): Cheese `#f5b82e`, Olives `#5b7a3a`, Corn `#ffd95a` with a dark outline, Peppers `#ef6a4c`,
  Mushrooms `#a98467`. Simple flat round tokens, dark text; cheese and corn are both yellow, so give them clearly different shapes (wedge and cob).
- Stage above y ≈ 860. KaTeX ≥ 48 px, one idea per row, nothing past x ≈ 1880. Watermark bottom-left stays clear.

## Layout (default)
- Topping list: 5 tokens (110 px) in a row, centres x = 240, 420, 600, 780, 960, y = 190, names below at y ≈ 270 (36 px or larger).
  Order: Cheese, Olives, Corn, Peppers, Mushrooms.
- Friend cards: 270 × 300, tops at y = 400, left edges x = 180, 480, 780 (Max, Lily, Sam). Name on top, two 105 px slots side by side.
- Right panel x 1130–1860: step rows, equations, mini lists.

## Scenes (L0 = first line)
- **intro**: friend cards and list from frame 0. L0 slots filled with Max cheese+corn, Lily corn+olives, Sam cheese+olives; big "10 × 10 × 10 = 1000 ways" on
  the right. L1 peppers and mushrooms go grey with red rings, tag "left out!"; the right side changes to "How many leave none out?".
- **question**: FULL question card from L0 (by ~8 s), small list + empty friend cards beside it. L1 highlight "2 different toppings" and "5 toppings". L2 highlight
  "every topping". L3 choice chips A, B, C; L4 chips D, E.
- **asked**: L0 name line, calm. L1 two lineups side by side, Max corn+peppers / Lily corn+mushrooms / Sam cheese+olives, and the same with Max and Lily
  exchanged: "≠, two different ways". L2 one friend's card: corn+olives "=" olives+corn, "one choice".
- **try1**: question card + choices + `<Countdown seconds={5}>`.
- **sol1-picks**: L0 six empty slots light up. L1 `3 × 2 = 6 picks`, slots numbered 1–6. L2 five of the six picks (plain grey dots, not tied to a friend) each drop
  under a different topping, all five get ticks. L3 the sixth dot is left over, glowing purple, "1 extra pick"; it hovers over the list, then a "×2" ring.
  L4 count badges under the list: one "2" and four "1"s on neutral blank tokens (don't choose which topping yet).
- **sol1-double**: right panel step table (step | ways), one row per step. L0 row "topping picked twice". L1 ring passes over all five, `5`, stops on Corn.
  L2 row "who shares it": three mini pairs Max–Lily, Max–Sam, Lily–Sam appear as they are named. L3 `3`; corn token drops into Max's and Lily's cards; Corn badge "2".
- **sol1-rest**: L0 Sam's card highlighted, corn crossed out for him, other four lit. L1 the 6 pairs listed: cheese+olives, cheese+peppers, cheese+mushrooms, olives+peppers,
  olives+mushrooms, peppers+mushrooms; row "Sam's two" `6`. L2 cheese and olives go to Sam; peppers and mushrooms pulse as left.
  L3 the one open slot in Max's and in Lily's card pulses. L4 peppers→Max, mushrooms→Lily, then the exchanged version shown as a second full lineup (don't slide
  tokens through each other); row "last two" `2`.
- **sol1-total**: L0 `5 × 3 × 6 × 2` built from the table. L1 `= 15 × 12 = 180`, Answer badge "C", chime at the END of the line (the one strong beat).
  L2 example lineup with tags "shared: corn" and "by: Max + Lily", each with a tick "only one way to read it".
- **sol2-start**: L0 three cards in order with arrows Max → Lily → Sam, a "still missing" tray under the list. L1 `5 × 4 = 20`, then `20 ÷ 2 = 10 pairs`. L2 cheese+olives to Max; tray =
  corn, peppers, mushrooms; three empty case rows on the right: "no match", "one match", "full match".
- **sol2-cases** (table columns: Lily's ways | still missing | Sam's ways | product; each number lands on its line):
  - L0 case 1: Lily's 3 pairs corn+peppers, corn+mushrooms, peppers+mushrooms → `3`; show corn+peppers.
  - L1 tray = mushrooms; Sam gets mushrooms + a "?" slot with cheese, olives, corn, peppers offered → `4`. L2 `3 × 4 = 12`.
  - L3 case 2: `2 × 3`: match cheese or olives, new corn, peppers or mushrooms; show olives+corn.
  - L4 `= 6`; tray = peppers, mushrooms; Sam takes both → `1`, product `6 × 1 = 6`.
  - L5 case 3: Lily cheese+olives; tray = corn, peppers, mushrooms against Sam's 2 slots; red ✗, `0`.
- **sol2-total**: L0 `12 + 6 = 18` per Max pair. L1 `10 × 18 = 180` with a tick next to a small "Solution 1: 180" (chime). L2 tip card "few people → friend by friend".
  L3 tip card "one extra pick → Solution 1".
- **traps** (red cards, one at a time, choice value on each):
  - L0 "E 1000 = 10 × 10 × 10" with the intro lineup, peppers and mushrooms ringed "left out, still counted".
  - L1 "B 90 = 5 × 3 × 6" with a faded "× 2 missing" and the two exchanged lineups.
  - L2 "D 360 = 5 × 6 × 6 × 2" with the first 6 labelled "3 × 2, sharing pair in order"; pairs "Max, Lily" and "Lily, Max". L3 both point to the same corn picture; `360 ÷ 2 = 180`.
  - L4 "A 60 = 5 × 6 × 2" with a faded "× 3 missing" and the three possible pairs.
- **variant**: 8 tokens A–H (letters, 90 px, centres x = 200 to 1040 step 120), three cards with 3 slots. L0 the list grows from 5 to 8. L1 "3 each, none left out".
- **try2**: variant text and figure stay visible, `<Countdown seconds={5}>`.
- **variant-answer**: L0 `3 × 3 = 9 picks`, `9 − 8 = 1 extra`. L1 A shared by Max and Lily; `8`, `3`. L2 Sam takes F, G, H; `(7 × 6 × 5) ÷ 6 = 35` with a small note "÷ 6: order doesn't matter".
  L3 left: B, C, D, E → Max B, C and Lily D, E; `(4 × 3) ÷ 2 = 6`, note "Lily gets the rest". L4 `8 × 3 × 35 × 6 = 5040` (chime).
- **recap**: L0 six dots over five toppings, "6 picks vs 5 toppings". L1 the extra dot glows, "1 extra → 1 repeat". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Think It's 90?" at 96 px, "90?" in `#ef4343`. Figure (right half): the five topping tokens in a row above three friend cards
with two empty slots each, arrows only from the list towards the cards. No filled example, no 180, no "extra pick", no choices.
