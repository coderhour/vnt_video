# Builder brief: 2026-12-15-divides-never-fraction

Question `amc_practice_amc10_mixed_template:c2-046` (AMC 10, level 5): a₁ = 1, a₂ = 3, a_{n+1} = (a_n² + 2)/a_{n−1};
how many of a₁…a₂₀₂₅ are divisible by 11? Choices A 202, B 203, C 404, **D 405** (correct_index 3), E 406.
Variant: a₁ = 1, a₂ = 2, a_{n+1} = (a_n² + 3)/a_{n−1}; how many of a₁…a₅₀ divisible by 7? **12**.
`verify.py` brute-forces the real (1160-digit) terms with exact division and asserts every number below. 60 lines, `caption_digits: true`.
Hook pattern: **surprise** (as assigned): "Every step divides, yet it never makes a fraction."
No geometry figure: the "figure" is a row of term tiles (rounded cards, index a₁, a₂… above, value inside) + the rule in KaTeX.

## Packaging
- Title: `1, 3, 11, 41... Multiples of 11? | AMC 10 Sequences` (51 chars). Pairs considered:
  1. "1, 3, 11, 41... Multiples of 11?" / thumb "Never a fraction?"  ← chosen
  2. "Divides Every Step, Never a Fraction" / "Multiples of 11?"
  3. "2025 Terms: How Many Divisible by 11?" / "Hidden rule?"
  4. "This Rule Divides, Yet Stays Whole" / "Which hit 11?"
  5. "Spot the Hidden Rule in 1, 3, 11, 41" / "Divisible by 11?"
  Chosen over #2: the problem's own numbers lead (numbers beat adjectives), and the surprise moves to the thumb, so the pair carries both.
- **Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook **"Never a fraction?"** (96 px; "fraction" may be red). Figure: the rule
  a_{n+1} = \dfrac{a_n^2+2}{a_{n-1}} big (≥ 110 px), and under it the tiles 1 · 3 · 11 · 41 · 153 · ? (the 11 tile outlined in primary green,
  no remainders, no 405, no cycle). Hook shares no word with the title.

## Global rules
- Never show 405 / "D" highlighted, the remainder cycle, or "every 5" before `sol1-count` line 3 (except the plain choice row).
  The intro/question may show the tiles 1, 3, 11, 41 (true facts, not the answer).
- Never show the linear rule 4a_n − a_{n−1} before `sol1-spot` line 0.
- Variant answer 12 not before `variant-answer` line 4; the variant pause card shows only the variant question.
- Use term indices on tile tops: a₁, a₂, … Spoken "term three" = a₃ on screen.
- Remainder tiles: a second row under the value tiles, smaller, labelled "remainder ÷ 11"; zeros get a red-ish/secondary `#7b61ff` ring
  (they are the targets, not errors: use secondary purple, not error red).

## Scenes
- **intro** (0–8 s): rule in KaTeX at top, tiles 1, 3, 11, 41 pop in at line 0 (each with a tiny "÷" flash then a whole-number check);
  line 1: "multiples of 11?" pill with a "?" over the tile row.
- **question**: full question card by ~8 s: rule, "a₁ = 1, a₂ = 3", "How many of a₁, a₂, …, a₂₀₂₅ are divisible by 11?". Line 4: choice row
  A 202 · B 203 · C 404 · D 405 · E 406 (Choices, no highlight). Name line 0 = "Hi, I'm Vantee." (shared clip).
- **asked**: highlight "a₂₀₂₅" and "divisible by 11" (Mark); a tile strip fading off to the right with "…2025 terms".
- **try1**: PauseCard, `<Countdown seconds={5}>`, question still visible.
- **sol1-list**: build tiles as spoken, with the working under each new tile:
  L0 a₃ = (3² + 2)/1 = 11; L1 a₄ = (11² + 2)/3 = 123/3 = 41; L2 a₅ = (41² + 2)/11 = 1683/11 = 153.
- **sol1-wall**: L0 show a₅ = (a₄² + 2)/**a₃** with a₃ circled, and "a₃ = 11 → remainder 0"; L1 a red ✗ over "÷ 0" ("can't divide by a 0 remainder").
- **sol1-spot**: arrows on the tile row: L0 "4 × 3 − 1 = 11" (arrows from tiles 3 and 1 into 11); L1 "4 × 11 − 3 = 41";
  L2 a "?" over the 153 tile only ("luck?"); do not show 4 × 41 − 11 (not spoken; it appears in sol1-ratio's check).
- **sol1-proof** (right panel of KaTeX rows, one row per line, left = tiles p q r s labelled over four consecutive tiles):
  L0 row 1: pr − q² = 2 (also show "from r = (q²+2)/p"); L1 row 2: qs − r² = 2; L2 row 3: pr − q² = qs − r²;
  L3 row 4: pr + r² = qs + q²; L4 row 5: r(p + r) = q(q + s), then row 6 (at ~60% of L4): \dfrac{p+r}{q} = \dfrac{q+s}{r}.
  Colour: p, r (outside pair of window 1) green; q middle purple. Rows must end before x ≈ 1880.
- **sol1-ratio**: L0 a sliding bracket over 3 tiles (window 1: 1,3,11 → window 2: 3,11,41 → window 3: 11,41,153) with "outside ÷ middle"
  readout constant 4 (1+11 = 12, 12/3 = 4; 3+41 = 44, 44/11 = 4; 11+153 = 164, 164/41 = 4 — all true; show the sums, no decimals).
  L1 "(1 + 11)/3 = 4" big. L2 boxed rule: a_{n+1} = 4a_n − a_{n−1} (success green box).
- **sol1-mod**: remainder row grows one tile per value, each with its working:
  L0 1, 3. L1 4·3 − 1 = 11 → **0**. L2 4·0 − 3 = −3 → −3 + 11 = **8**. L3 the rest appear in sequence: 10 (4·8 − 0 = 32 → 10), 10 (4·10 − 8 = 32 → 10),
  8 (4·10 − 10 = 30 → 8), 0 (4·8 − 10 = 22 → 0), 3 (4·0 − 8 = −8 → 3), 1 (4·3 − 0 = 12 → 1). Full row: 1 3 0 8 10 10 8 0 3 1.
  L4 a₁₁, a₁₂ tiles show 1, 3 and a bracket "same pair as a₁, a₂" (4·1 − 3 = 1, 4·1 − 1 = 3). L5 a block of 10 tiles outlined, zeros at places 3 and 8 ringed.
- **sol1-count**: L0 "2025 = 202 × 10 + 5" with a compact bar of 202 blocks + a stub of 5. L1 "202 × 2 = 404". L2 the stub = a₂₀₂₁…a₂₀₂₅,
  remainders 1 3 0 8 10, the zero at a₂₀₂₃ ringed, "+1". L3 Answer badge **405 → D** (chime at end of line).
- **sol2-starter**: new row "starter": L0 0, 1; L1 0, 1, 4, 15, 56, 209 (show 4·1 − 0, 4·4 − 1, 4·15 − 4, 4·56 − 15 small under each);
  L2 "209 = 11 × 19" and a hop arrow "5 steps" from the first 0 to 209; L3 1, 4, 15, 56 each get "not ÷ 11".
- **sol2-scale**: L0 remainder row a₃, a₄ = 0, 8 highlighted. L1 "4(8b) − 8a = 8(4b − a)" small. L2 two rows aligned: starter × 8:
  0, 8, 32, 120, 448, 1672 → remainders 0, 8, 10, 10, 8, 0 (match a₃…a₈). L3 number line of zeros 3, 8, 13, …, 2023 with hop arcs "+5".
  L4 "(2023 − 3) ÷ 5 = 404 jumps" → "404 + 1 = 405" (fence posts: draw 3 posts and 2 jumps small to show +1). L5 tip card.
- **traps** (trap cards, error red title, the sum on each):
  L0 A 202: terms 8, 18, …, 2018 → (2018 − 8)/10 + 1 = 202. L1 B 203: terms 3, 13, …, 2023 → (2023 − 3)/10 + 1 = 203; then "202 + 203 = 405" with a ✓.
  L2 C 404: stops at a₂₀₂₀: 202 × 2 = 404, a₂₀₂₃ missing (ghost tile). L3 E 406: 203 blocks × 2 = 406, but block 203 = a₂₀₂₁…a₂₀₂₅ has only a₂₀₂₃
  (a₂₀₂₈ is past 2025, ghost tile crossed out).
- **variant**: card: a₁ = 1, a₂ = 2, a_{n+1} = \dfrac{a_n^2 + 3}{a_{n-1}} ("+3" in purple); "How many of a₁, …, a₅₀ divisible by 7?"
- **try2**: PauseCard `<Countdown seconds={5}>`, variant card visible.
- **variant-answer**: L0 a₃ = (2² + 3)/1 = 7 (tiles 1, 2, 7). L1 (1 + 7)/2 = 4. L2 a_{n+1} = 4a_n − a_{n−1}. L3 starter 0, 1, 4, 15, 56 and "56 = 7 × 8".
  L4 zeros at 3, 7, 11, …, 47 (hop arcs +4), "(47 − 3) ÷ 4 + 1 = 12", Answer badge **12**. (Remainders mod 7, if shown: 1, 2, 0, 5, 6, 5, 0, 2.)
- **recap**: key-idea card: "A rule that divides? Find what never changes: (outside pair)/(middle) = 4 → a_{n+1} = 4a_n − a_{n−1} → remainders repeat."
  Last line: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Notes
- Captions use digits (`caption_digits`); keep KaTeX ≥ 48 px, `\dfrac` everywhere.
- Spoken "p r" = pr on screen; "r times p plus r" = r(p + r) (parentheses on screen).
- `meta.json` description has a `CHAPTERS` placeholder line: replace with the tts.py chapter list. `"mp4": "pending"` (app-first: no render).
