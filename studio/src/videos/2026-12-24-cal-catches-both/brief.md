# Brief: 2026-12-24-cal-catches-both

Question `amc_practice_amc8_arithmetic_template:c2-151`. Answer **40 km/h, choice D (index 3)**. Variant answer **36 km/h**.
No parent (NEAR; the pool and track videos are other problems). New figure, below. Lines are 1-based within each scene.

Prompt (verbatim): "Three cyclists ride in the same direction along a straight road from the same starting point. Amy leaves first and rides at
\(20\) kilometers per hour. Ben leaves \(2\) hours later and rides at \(30\) kilometers per hour. Cal leaves \(3\) hours after Amy. At the
moment Ben catches Amy, Cal catches both of them at the same spot. How fast does Cal ride, in kilometers per hour?"
Choices A–E: 20, 24, 30, 40, 60. No bank figure.

## Shared visuals
- Amy green `#0cc281`, Ben violet `#7b61ff`, Cal amber `#f59e0b`.
- Figure A (road): three lanes, one start line on the left, one flag "same spot" on the right.
- Figure B (solutions): the road to scale, 120 km = 1440 px, plus an hour counter "Amy's hour 0…6".
- Figure C (sol2): time bars: Amy 3 equal parts, Ben 2, Cal 1.5 (= half of Amy's).

## Not on screen too early
- Before the pause Figure A is schematic: no km marks, no hour counter, riders not placed to scale. Cal carries "? km/h".
- 40 km head start (a distance) may show at sol1-catch L2, only as "40 km ahead". 120 km not before sol1-catch L5.
- Cal's 40 km/h and ✓ on chip D not before sol1-cal L4.
- Variant: no 72 or 36 before variant-answer; 36 only on its L5.

## Scenes
- **intro** L1: Figure A, three riders leave one after another toward one flag.
- **question** L1: card. L2: Amy "20 km/h". L3: Ben "2 h later", "30 km/h". L4: Cal "3 h after Amy". L5: flag, all three touch it. L6: "? km/h",
  chips A–E light as read.
- **asked** L1: name line. L2: chips 20, 30, "?". L3: three equal lane lengths, "same distance, different times".
- **try1**: pause card, 5 s, question visible.
- **sol1-catch** L1: Cal's lane dims. L2: counter 0→2, Amy at `2 × 20 = 40 km`. L3: `30 − 20 = 10 km` gained per hour. L4: `40 ÷ 10 = 4 h`.
  L5: counter 2→6, `4 × 30 = 120 km`, flag drops there. L6: `2 + 4 = 6 h`, `6 × 20 = 120 ✓`.
- **sol1-cal** L1: Cal's lane lights, "120 km". L2: `6 − 3 = 3 h`. L3: `120 ÷ 3`. L4: `= 40 km/h`, ✓ chip D, chime at line end.
- **sol2** L1: Figure C appears, no km. L2: `20 : 30 = 2 : 3`. L3: times `3 : 2`. L4: the one extra part is "2 h". L5: `3 × 2 = 6 h`; Cal `6 − 3 = 3 h`.
  L6: Cal's bar is half of Amy's, `2 × 20 = 40`. L7: "when to use" card.
- **traps** L1: A, Cal's lane parallel to Amy's, behind. L2: C, behind Ben. L3: B, `24 < 30`. L4: E, `120 ÷ 2 = 60`. L5: Cal at the flag
  alone, Amy and Ben still riding (then Amy is at 100 km, Ben at 90 km; no labels).
- **variant** L1: Amy 18 km/h; Ben "1 h later", 24 km/h. L2: Cal "2 h after Amy", "?". No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: 18 km ahead, `24 − 18 = 6`. L2: `18 ÷ 6 = 3 h`, `3 × 24 = 72 km`. L3: `1 + 3 = 4 h`, `4 − 2 = 2 h`. L4: `72 ÷ 2`.
  L5: `36 km/h`, chime.
- **recap** L1: three equal lanes. L2: distance ÷ own time. L3: SignOff "See you at the next ride!".

## Traps (the bank has no choice notes)
- A 20: Amy's speed; Cal starts later, so he never catches her.
- B 24: slower than Ben, who started before him. Shown to fail, no slip invented.
- C 30: Ben's speed; Cal stays one hour behind him.
- E 60: what you'd get if you gave Cal 2 hours instead of 3; he'd be an hour early.

## Thumb
Hook "Last One Out". Three riders on one road, tags "20 km/h", "30 km/h", "? km/h" on the last one. No flag distance, no hours.
