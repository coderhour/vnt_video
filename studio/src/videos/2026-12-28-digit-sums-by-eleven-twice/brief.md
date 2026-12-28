# Build brief: 2026-12-28-digit-sums-by-eleven-twice

Question `amc_practice_amc10_number_theory_template:c1-687` (level 4). Answer **D = 2,899,999** (index 3). Variant (both digit sums multiples of 17) answer **8,899**.
Parent: `2026-12-14-next-door-sums-five` (same question with 5 in place of 11). Same odometers, drop ladder and remainder clock.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is the smallest positive integer \(n\) such that the digit sums of \(n\) and of \(n+1\) are both divisible by \(11\)?"
Choices: A \(199{,}999\), B \(289{,}999\), C \(1{,}999{,}999\), D \(2{,}899{,}999\), E \(3{,}799{,}999\).

## What differs from the parent
- 11, not 5: FIVE nines (drop 44), nines add to 45, target 55. The parent stops at four nines (35) and 36.
- The front needs TWO digits that add to 10. New trap: 19 is the smallest pair, but its 9 joins the row and makes a sixth nine. So 28.
- The remainder clock has 11 positions; each reset moves the marker TWO steps (the parent: 5 positions, one step).
- The odometer has 7 wheels, not 6. Nadia, not Quentin. All five trap cards and the variant are new: D is the answer, and E works for both sums but isn't smallest.

## Figure coordinates (nothing is to scale)
- Odometer: 7 wheels of 110 x 140 px with a 6 px gap (806 wide), dark rounded housing, digits 96 px white; leading zeros dim (opacity 0.35).
  A single one is centred: wheels from x = 557 to 1363, y = 260 to 400. Digit-sum pill under it at y ~ 440 (green if it fits the target, else grey).
- Two stacked (`n` above, `n + 1` below): scale 0.8, wheels x = 170 to 815, tops at y = 220 and 490, labels at x = 60, pills under each. This leaves x >= 960 for the right panel.
- Drop ladder: right panel x = 1000 to 1840, rows 90 px apart from y = 190 (6 rows, last at y = 640), text 52 px.
- Remainder clock: centre (520, 480), radius 260, positions 0-10 clockwise at 360/11 degrees each, 0 at the top labelled "multiple of 11". Equation rows from x = 960.
- A reset 9 rolls to 0 with a purple flash, right to left, 3 frames apart. Roll 9 -> 0 directly: never sweep through other digits.

## Not on screen too early
- Before sol1-drops: no odometer shows a choice value or 3+ nines at the end (use "?" wheels). The choice chips on the question card are fine.
- 44 not before sol1-drops L3; its tick not before L5. "5 nines" not before L6.
- 2,899,999, 2,900,000 or a tick on chip D not before sol1-front L6. L4 shows only the row `2 + 8 = 10`, with both front wheels still "?"; L5 the "?" wheels pulse.
- 1,999,999 is put on the odometer in sol1-front L3 only to show the sixth nine: cross it out in red, then clear the two front wheels back to "?".
- Variant card and try2: no hints, no nines. 88 not before variant-answer L2; 8,899 not before L4 (front wheels stay "?" on L2 and L3).

## Scenes
- **intro**: frame 0 = two stacked odometers `n` and `n + 1` with "?" wheels, each with a pill "digit sum: multiple of 11?". The lower one gives a tiny "+1 mile" tick.
- **question**: L0 prompt card and the five choice chips are up at once; "smallest positive integer n" highlighted. L1 "digit sums", "both divisible by 11". L2-L4 each chip pulses as read. L5 nothing new.
- **asked**: L0 odometer 14, `1 + 4 = 5`. L1 two goal rows ("digit sum of n", "digit sum of n + 1": multiple of 11), then a "smallest n" pill.
- **try1**: PauseCard with the prompt and the chips still visible.
- **sol1-roll**: L0 14 over 15, pills 5 and 6. L1 `5 -> 6` tagged "+1"; a number line 0-22 with 0, 11 and 22 ringed, two dots one apart that never both sit on rings.
  L2 59 over 60: the 9 wheel resets, pills 14 and 6. L3 `-9` on the ones wheel, `+1` on the tens wheel, row `14 - 6 = 8`.
- **sol1-drops** (ladder right): L0 199 over 200. L1 pills 19 and 2, `19 - 2 = 17`, ladder `1 reset: 8`, `2 resets: 17`. L2 `3 resets: 26`, `4 resets: 35`. L3 `5 resets: 44`.
  L4 box "both sums are multiples of 11, so the drop is too". L5 8, 17, 26, 35 get a red cross; 44 a green tick with `44 = 4 x 11`. L6 a faint row `16 resets` tagged "far bigger", then pill "n ends in 5 nines".
- **sol1-front** (one odometer): L0 `? ? 9 9 9 9 9`, five purple wheels, `9 + 9 + 9 + 9 + 9 = 45` with a cross. L1 `45 + 10 = 55`, 55 tagged "multiple of 11"; small card detail: "66 would need 21 more: at least 3 digits in front".
  L2 one front wheel "at most 9", crossed; then `1 + 9 = 10` and "19?". L3 1 and 9 drop in, the new 9 turns purple too, counter "6 nines", `54 - 1 = 53` with a cross. L4 front cleared; a list `19` crossed, `28`, row `2 + 8 = 10`.
  L5 "?" wheels pulse. L6 2 and 8 drop in, chip D green, big badge 2,899,999. L7 `2 + 8 + 45 = 55` tick. L8 second odometer 2,900,000, pill 11 green.
- **sol2** (clock left): L0 the clock appears, label "remainder after dividing by 11". L1 `-9 = -11 + 2`: a full lap, then two steps on. L2 purple steps "+2 per reset", one green step "+1 tick".
  L3 marker from 0 lands on 1, then 3, 5, 7, 9, 11 = back at 0, one nine per landing, in time with the voice. L4 the lap flashes green, pill "5 nines". The clock starts at 0 because n's digit sum is a multiple of 11.
  L5 odometer `n + 1` = `? ? 0 0 0 0 0`. L6 `2 + 9 = 11`, 29 drops in: 2,900,000. L7 `2,900,000 - 1 = 2,899,999`. L8 pill "big drops: use remainders".
- **traps** (one card at a time: n, its digit sum, n + 1, its digit sum): L0-L1 A: 46 cross, 200,000 has 2 cross. L2-L3 B: 4 nines marked, 290,000 has 11 tick, n has 46 cross. L4-L5 C: 6 nines marked, 55 tick, 2,000,000 has 2 cross.
  L6 E: 55 tick, 3,800,000 has 11 tick. L7 E next to D on a number line, D further left, tag "smallest wins". E's card is amber, not red: both sums do work.
- **variant**: card "Smallest n: digit sums of n and n + 1 both multiples of 17?" with two "?" odometers.
- **variant-answer**: L0 ladder 8 cross, 17 tick, pill "2 nines". L1 `9 + 9 = 18`, `18 + 16 = 34`; small card detail: "one digit stops at 9, so two in front". L2 `7 + 9 = 16` with 79 crossed ("3 nines"), then `8 + 8 = 16`. L3 "?" wheels pulse.
  L4 badge 8,899. L5 `8 + 8 + 9 + 9 = 34` tick, 8,900 with `8 + 9 = 17` tick.
- **recap**: L0 a 9 wheel resets, "digit sum -9". L1 card "count the resets, then the smallest front that fits, not ending in 9". L2 `<SignOff text="You have got this!" />` on the second sentence.

## Traps in one line each
A 199,999: digit sum 46, next 2 · B 289,999: four nines, 46, next 11 · C 1,999,999: six nines, 55, next 2 · E 3,799,999: 55, next 11, works but is bigger than D.

## Thumb
Chip "AMC 10 Practice", hook **"Just Add One"** ("One" red). Figure: two stacked odometers `n` and `n + 1` with "?" wheels and an "÷ 11 ?" badge on each. No nines, no choice row.
Title pick: "Can 11 Divide Both Digit Sums?" beats "Digit Sums of n and n+1, Both by 11": it reads as a question, and `n + 1` is in the first description line.

## Built (as shipped)
Layout changes vs this plan: odometer wheels 110x140 / 6 px gap with 12 px housing padding; ladder panel at x 1340-1870; clock centre (520, 440), radius 215; Pause card shows the choice chips in two rows (so the countdown ring clears them); trap cards A, B, C stay up together, E replaces them, then D and E sit on a number line.
