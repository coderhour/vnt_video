# Brief: 2026-12-24-pat-and-quinn-mural

Question `amc_practice_amc8_mock_test_template:c2-089`. Answer **6 hours, choice B (index 1)**. Variant answer **12 hours**.
Parent `2026-11-18-kate-leo-job` (gaps 5 and 20, answer 10): same scenes with new numbers. Kate → Pat (violet), Leo → Quinn (amber),
Together green. Lines are 1-based within each scene.

Prompt (verbatim): "Pat and Quinn paint a mural together. Working alone, Pat would need 3 more hours than the two of them need together. Working
alone, Quinn would need 12 more hours than the two of them need together. How many hours do they need together?"
Choices A–E: 4, 6, 8, 9, 15. No bank figure.

## Time bars (off-scale before BOTH pauses, asserted in verify.py)
- Question: t 520 px, "+3 h" 170 px, "+12 h" 330 px, note "not to scale". (+3 as a ruler gives about 9, +12 gives about 19, never 6.)
- Variant: t 520 px, "+8 h" 160 px, "+18 h" 280 px, "not to scale". Keep the bars off-scale after the answers too.

## Not on screen too early
- t = 6, 9 h and 18 h as alone times, 2/3 + 1/3: not before sol1-six L1. ✓ on chip B not before sol1-six L4.
- No counter or slider running through t values: only two separate test cards, t = 4 and t = 6.
- 36 not before sol2 L8. Variant: 144 not before variant-answer L1, 12 as an answer not before L3.

## Scenes
- **intro** L1: a wall with a half-painted mural, Pat and Quinn name chips, "? hours".
- **question** L1–L4: card, matching sentence marked per line. L5: chips 4, 6, 8, 9, 15. L6: name line.
- **asked** (question card and choices stay up) L1: bars "? h", "+3 h", "+12 h". L2: labels t, t + 3, t + 12.
- **try1**: pause card, 5 s.
- **sol1** L1–L3: parent's sol1 L1–L3 (job bar can be the mural strip). L4: test card t = 4: `4 + 3 = 7`, `4 + 12 = 16`. L5: `4/7`, `4/16 = 1/4`.
  L6: `16/28 + 7/28 = 23/28 < 1`, job bar just under full, stamp "too short". (New: the parent's "each less than 1/2" is NOT true here, 4/7 > 1/2.)
- **sol1-six** L1: test card t = 6: `6 + 3 = 9`, `6 + 12 = 18`. L2: `6/9 = 2/3`, `6/18 = 1/3`. L3: `2/3 + 1/3 = 1`, bar full.
  L4: "6 hours" and a green B badge, chime at line end. L5: parent's "longer t → both shares grow" note.
- **sol2**: parent's sol2 L1–L10, 5 → 3, 20 → 12. L5: `t/3` times as fast. L6: `12/t`. L7: `t/3 = 12/t`, `t × t = 3 × 12`. L8: `t × t = 36`, `t = 6`.
  L9: `6/3 = 2`, `12/6 = 2`. L10: "when to use" chip.
- **traps** L1 A. L2 C, `8 × 8 = 64`, "It must be 3 × 12 = 36". L3 D, `6 + 3 = 9` and `12 − 3 = 9`. L4 E, `3 + 12 = 15`, `15 + 3 = 18`, `15 + 12 = 27`.
  L5: `15/18 > 1/2`, `15/27 > 1/2`, job bar overflows. L6: "3 and 12 are gaps, not times".
- **variant** L1: Ivy "+8 h", treehouse icon. L2: Omar "+18 h", "? h". No choices. **try2**: pause card, 5 s (bars show "?", t only from variant-answer).
- **variant-answer** L1: `t × t = 8 × 18 = 144`. L2: `? × ? = 144`. L3: `12 × 12`, "12 hours", chime. L4: `12 + 8 = 20`, `12 + 18 = 30`.
  L5: `12/20 = 3/5`, `12/30 = 2/5`, sum 1, job bar full.
- **recap** L1–L2: parent's cards. L3: SignOff "Grab a brush!".

## Traps
- A 4: 12 ÷ 3 instead of 3 × 12 (bank note).
- C 8: no natural slip (bank note agrees); fails the test, 64 is not 36.
- D 9: Pat's time alone, 6 + 3 (bank note); also 12 − 3.
- E 15: the two gaps added (bank note); both shares are then over one half.

## Thumb
Hook "Faster as a Team?". Half-painted mural, chips "Pat: +3 h", "Quinn: +12 h", "Together: ? h". No 6, no 36, no fractions, no choices.
