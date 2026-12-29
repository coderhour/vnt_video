# Build brief: 2026-12-24-hidden-digits-by-twelve

Question `amc_practice_amc8_mock_test_template:c2-869`. Answer **10** (choice D, index 3). Variant (5A3B) answer **6**.
Parent: `2026-11-18-reversed-product` (NEAR by wording only: nothing to reuse but the shared layouts).
`narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Numbers at least 48 px, stage above y = 860.
Card, choices, pause, trap-card, variant and sign-off layouts: as in the parent. Each spoken number is on screen when it is said. Answer chime at the END of the reveal line.
Digits A in green tiles, B in purple tiles, known digits in dark text.

Prompt (verbatim): "The four-digit number \(7A2B\) has digits \(A\) and \(B\). For how many choices of the pair \((A, B)\) is the number a multiple of \(12\)?"
Choices: A 3, B 4, C 9, D 10, E 12. (Choice letters A and B also name digits: draw choice letters in round badges, digits in square tiles.)

## Not on screen too early
- Before the pause: no filled-in number, no 3 × 4, no digit rule.
- 10 or a tick on D not before sol1-three L6 (L5 shows `4 + 3 + 3 =`). Variant's 6 not before variant-answer L6.

## Scenes
- **intro** (1): four tiles, two with "?" (the other two blurred).
- **question** (4): L2 tiles 7 A 2 B appear left to right. L3 mark "multiple of 12". L4 chips.
- **asked** (2): L1 digit strip 0–9 under A and B. L2 one A tile and one B tile link into "1 pair".
- **sol1-tests** (4): L1 `12 = 3 × 4`. L2 two gates "4" and "3". L3 gate 4: last two tiles `2B`, "multiple of 4". L4 gate 3: `7 + A + 2 + B`, "multiple of 3".
- **sol1-four** (2): strip 20–29; L2 light 20, 24, 28; B = 0, 4, 8.
- **sol1-three** (6): L1 `7 + 2 = 9`. L2 row B = 0: `9 + A`, A = 0 3 6 9, "4". L3 row B = 4: `13 + A`, A = 2 5 8, "3". L4 row B = 8: `17 + A`, A = 1 4 7, "3". L5 `4 + 3 + 3 =`. L6 `= 10`, D ticked.
- **sol2** (6): L1 A = 5. L2 (reworded: "For every A, the test for four leaves three numbers. They end in …"; "digit A, so" was heard as "eight") last two tiles framed, three 752B, filled to 7520, 7524, 7528 at their endings, tagged ÷4, with "3 numbers for each A" below. L3 `4 = 3 + 1 ⇒ remainder +1`, +4 arrows and the remainder dial moving by 1. L4 remainders by 3: 2, 0, 1. L5 `7 + 5 + 2 + 4 = 18`, 7524 lit. L6 A strip 0–9, one B under each: 0→0 1→8 2→4 3→0 4→8 5→4 6→0 7→8 8→4 9→0; `10 × 1 = 10`.
- **traps** (6): one table of all ten pairs stays up, lit differently per trap; the choice row on top marks the trap in red. L1 A 3: only the B choices. L2 B 4: only the B = 0 row. L3–L4 C 9: `3 × 3`; row B = 0 has four. L5–L6 E 12: `3 × 4`; rows B = 4 and B = 8 have three.
- **variant** (2): tiles 5 A 3 B. **try2**: pause.
- **variant-answer** (6): L1 32, 36, B = 2 or 6. L2 `5 + 3 = 8`. L3 `10 + A`: 2 5 8. L4 `14 + A`: 1 4 7. L5 `3 + 3 =`. L6 `= 6`. The 30–39 strip stays up; the B tiles land in the case rows already in L1.
- **recap** (3): L1 `12 = 4 × 3`, two gates. L2 "4 finds B, then 3 finds A". L3 SignOff "Happy sleuthing!".

## Built
Layouts adapted from the sibling `2026-12-24-2a3b-by-33` (it has no review.md yet), not the parent. Captions use no-break spaces inside maths phrases.

## Thumb
Chip "AMC 8 Practice", hook **"Crack the Number"**, tiles 7 ? 2 ? and a "÷ 12" lock. No digits filled in, no count.
