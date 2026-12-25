# 2026-12-24-factors-with-12-factors (amc_practice_amc8_mixed_template:c1-398)
**Answer:** 5, choice B (index 1): 2^11 = 2048, 2^5·3 = 96, 2·3^5 = 486, 2^3·3^2 = 72, 2^2·3^3 = 108. **Variant** (20^5, exactly 10 factors): 3 (512, 80, 1250).
**Prompt (verbatim):** How many positive factors of \(12^6\) have exactly \(12\) positive factors themselves?
**Choices:** A 4, B 5, C 6, D 7, E 10. No bank figure.
**Parent:** 2026-11-18-divisors-720-six (TWIN; 720, six divisors, answer 4). Reuse its prime tiles (2 blue, 3 amber, 5 pink), the
"peek at twelve" recipe scene and the shape cards. Say and show "factors", never "divisors". Lines below are scene:line, from 0.

## Not on screen early
- The five hits (2^11, 96, 486, 72, 108) only as each line says them; no count chip until sol1-check:7. No 5 besides choice B, "six = 5 copies" tiles, and slots.
- sol1-check:6 shows 1 + 2 + 2 without a result. Variant: 3 as a result only from variant-answer:5; 80 at :3, 1250 at :4.
- Strike a whole row, never part of a true equation.

## Scenes
- intro:0 12^6 big, then 2,985,984 (nearly 3 million).
- question:0 name line; :1 "AMC 8-style" pill; :2 full prompt; :3 choices.
- asked:0 six tiles 12 × 12 × 12 × 12 × 12 × 12; :1 goal chip. try1:0 pause.
- sol1-recipe:0-4 parent's scene with "factors": 1 2 3 4 6 12; 12 = 2 × 2 × 3; 3 options, 2 options; 3 × 2 = 6; recipe card
  "how many times each prime appears + 1, then multiply" (stays up).
- sol1-primes (new):0 one 12 opens into 2, 2, 3; :1 six 12s open: twelve blue 2s, six amber 3s; tag 2^12 × 3^6.
- sol1-shapes:0 three shape cards: 12; 6 × 2; 4 × 3; :1 fourth card 3 × 2 × 2 appears and is struck ("needs 3 primes").
- sol1-check:0 card "12": eleven 2s of the twelve ringed ✓ (2^11 = 2048 as a small tag); :1 eleven 3-slots, only six filled ✗, card count 1;
  :2 card 6 × 2 = 5 copies and 1 copy; :3 2^5 × 3 = 96, 2 × 3^5 = 486, card count 2; :4 card 4 × 3 = 3 copies and 2 copies;
  :5 2^3 × 3^2 = 72, 2^2 × 3^3 = 108, card count 2; :6 1 + 2 + 2; :7 reveal 5, B.
- sol2 (new, a two-column table "from the 3s | from the 2s"; replaces the parent's nine-row slot table):0 zero to six 3s;
  :1 left column 1 2 3 4 5 6 7; :2 left × right = 12; :3 rows 5 and 7 struck; :4 right column 12, 6, 4, 3, 2 beside 1, 2, 3, 4, 6;
  12 needs eleven 2s, we have twelve; :5 five green rows ✓; :6 "two primes → pick one, the other is set".
- traps:0 A; :1 C; :2 D; :3 four 3s → 5, six 3s → 7, neither divides 12; :4 E, 5 × 2 = 10 with "pairs?";
  :5 72 × partner = 12^6, partner = 2^9 × 3^4, (9 + 1) × (4 + 1) = 50 factors ✗; :6 habit card.
- variant:0 20^5, exactly 10 factors. try2:0 pause.
- variant-answer:0 20 = 2 × 2 × 5, ten 2s and five 5s; :1 cards 10 and 5 × 2; :2 nine 2s ✓ (512 as a small tag), nine 5s ✗, count 1;
  :3 2^4 × 5 = 80; :4 2 × 5^4 = 1250, count 2; :5 reveal 3.
- recap:0 recipe card; :1 shape cards → prime tiles; :2 sign-off "Keep hunting!".

## Traps
- A 4: leaves out the factor with no 3s (2^11). - C 6: also counts 3^11, but only six 3s exist.
- D 7: counts all choices from zero to six 3s, though 5 and 7 don't divide 12. - E 10: "factors come in pairs", so doubles the 5; but a hit's partner in 12^6 doesn't have 12 factors (72's has 50).

## Thumb
Chip "AMC 8 Practice", hook "Hunt Inside 12^6" (exponent raised, 12^6 red), figure: tiles 2, 2, 3 and a "12 factors?" tag. No shape cards, no list of hits, no 5.
