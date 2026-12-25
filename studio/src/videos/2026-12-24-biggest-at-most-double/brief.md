# Builder brief: 2026-12-24-biggest-at-most-double

Question `amc_practice_amc10_counting_template:c5-145` (AMC 10, level 4, counting). Answer **189 = choice E** (index 4).
Variant (numbers 1–8, largest at most THREE times smallest): **83**.
Choices on screen: A 63, B 126, C 177, D 188, E 189.
Contract: `narration.json` (59 lines, `caption_digits: true` + `captions` map) and `verify.py` (brute force over all subsets, both
solutions' tables, every wrong choice, the variant both ways).
Hook pattern: **surprise** (assigned; 4096 subsets of 1–12, only 189 pass, so "over four thousand" / "fewer than two hundred" are true
and give nothing away: every choice is under 200). Sign-off: "See you at the next one!" (recap L2).

Title: "How Many Subsets Pass the Double Test? | AMC 10 Counting" · **Thumb hook: "4, 5, 9: Allowed?"**
Pairs considered: (1) chosen; (2) "12 Numbers, One Doubling Rule: How Many Sets? | AMC 10 Counting" + "Too Big?" (over 60 chars);
(3) "Is the Biggest at Most Double? | AMC 10 Counting" + "1 to 12. Count!" (no "subsets"); (4) "4,000 Sets, One Test: How Many Pass? |
AMC 10 Counting" + "Biggest ≤ Double?" (runner-up: good surprise, but misses the search word "subsets");
(5) "Largest at Most Twice Smallest | AMC 10 Subsets" + "Who Can Join?" (dry).
(1) won: it holds the search words "subsets" and "counting", and the thumb gives a concrete case to judge at once.
meta.json's description has a `CHAPTERS` placeholder line: replace it with tts.py's chapter lines.

## Look
- **Number strip** (main figure, almost every scene): 12 square tiles 1–12 in one row, tile 104 px, pitch 120 px, tile n centered at
  x = 300 + 120(n − 1), so x = 300 … 1620; y = 300. Number text 52 px.
- Tile states: idle white with grey outline; **anchor** (the fixed smallest / largest) solid purple `#7b61ff`, white text;
  **can join** light green fill with `#0cc281` outline; **not allowed** grey, 35% opacity. Never red on the strip except the 9 in asked L2.
- **Limit marker**: an arc labelled "×2" above the strip from the anchor to its double, plus a dashed vertical line just AFTER the
  double's tile. For 7 the double (14) is off the strip: draw the arc running off past 12 to a ghost label "14", with a solid wall after tile 12.
- **Tally table** (sol1): 12 columns exactly under the strip tiles, one count per column at y = 560 (52 px), row label "sets" at x ≈ 170.
  In sol1 the column = SMALLEST number; in sol2 = LARGEST number. Relabel the strip clearly ("smallest =" / "largest ="), and clear
  the sol1 counts before sol2 starts.
- KaTeX ≥ 48 px, stage above y ≈ 860.

## Global rules
- Never show 189 (except as a plain choice chip) or highlight E before sol1-sum L2. Never show 126 or 63 as sums before sol1-sum L0 / L1.
- No running total under the tally: it would pass through 126 and, at the last step, 188. Reveal the two sums only.
- A count appears in its column only on the line that says it; no empty column gets a "?" that looks like a zero.
- Every number spoken is on screen then. "In or out" = a toggle under each joinable tile (✓ in / – out), never a removed tile.
- After the intro, every sample set shown must pass the rule, except the labelled failing one (4, 5, 9).
- Variant values (4, 16, 32 … 83) never before variant-answer.

## Scenes
**intro** (chapter "The question", 2 lines, ≤ 8 s). Frame 0: strip 1–12 on screen. L0: a few sample sets flash as lit tiles
({2, 7, 11}, {1, 5}, {3, 4, 9, 12}); pill "over 4,000 sets". L1: pill "largest ≤ 2 × smallest" stamps in as the "little test", second pill
"fewer than 200 pass"; big "How many?".

**question** (5). Full card by ~8–10 s: "How many nonempty subsets of {1, 2, 3, …, 12} have their largest element at most twice their
smallest element?" with the strip under it. L0–L1 sweep-highlight the spoken half. L2 "Hi, I'm Vantee.": no visual change.
L3: chips A 63, B 126, C 177. L4: chips D 188, E 189. No highlight.

**asked** (3). L0: underline "nonempty subsets"; tag "at least 1 number". L1: tiles 4, 5, 8 lit, arc ×2 from 4 to 8, `8 \le 2 \times 4`, green check.
L2: tiles 4, 5, 9 lit with 9 red and beyond the dashed line, `9 > 2 \times 4`, red cross.

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question still visible.

**sol1-idea** (chapter "Solution 1: Sort by Smallest", 6).
- L0: label "smallest =" to the left of the strip. L1: tile 4 anchor, arc ×2 to 8, dashed line after 8; tiles 1–3 grey ("4 is the smallest").
- L2: tiles 5, 6, 7, 8 turn "can join"; 9–12 grey. L3: in/out toggles under 5, 6, 7, 8, "2 choices" under each.
- L4: `2 \times 2 \times 2 \times 2 = 16`. L5: toggles step through 3–4 sample sets ({4}, {4, 6}, {4, 5, 8}, {4, 5, 6, 7, 8}), each with a green
  check; 4 stays lit in all. Include {4} alone on purpose: it sets up trap C.

**sol1-low** (5). Tally row appears under the strip (16 already in column 4).
- L1: anchor 1, tile 2 joins, 2 in column 1. L2: anchor 2, tiles 3, 4 join, 4 in column 2.
- L3: small table "numbers that can join: 1, 2, 3, 4, 5, 6" for smallest 1–6 with "+1" steps, and ×2 arrows between the tally columns.
- L4: anchor walks 3 (4–6 join) → 8, 4 (5–8) → 16, 5 (6–10) → 32, 6 (7–12) → 64; each count lands on its word.

**sol1-high** (5). L0: anchor 7, arc runs off to ghost "14", wall after 12. L1: tiles 8–12 join (5), 32 in column 7.
L2: "÷2" arrows from column 7 on; joinable count 5, 4, 3, 2, 1, 0. L3: 16, 8, 4, 2 in columns 8–11, anchor walking along.
L4: anchor 12, no tile joins, "{12}" chip, 1 in column 12.

**sol1-sum** (3). L0: bracket under columns 1–6: `2 + 4 + 8 + 16 + 32 + 64 = 126`. L1: bracket under 7–12: `32 + 16 + 8 + 4 + 2 + 1 = 63`.
L2: `126 + 63 = 189`; chip E green; chime at line END.

**sol2** (chapter "Solution 2: Sort by Largest", 11). Strip label is now "largest =", tally cleared.
- L1: anchor 10, arc labelled "half" back to 5, tiles 1–4 and 11–12 grey. L2: 5–9 join with toggles, `2^5 = 32` in column 10.
- L3: anchor 11, arrow to 5½ (between tiles 5 and 6), tile 5 grey. L4: 6–10 join, 32 in column 11; columns 10 and 11 get one bracket.
- L5: 2, 2 in columns 2, 3 and 4, 4 in columns 4, 5, bracketed in pairs. Show the joiners small under each: 2:{1}, 3:{2}, 4:{2,3}, 5:{3,4}.
- L6: 8, 8 in columns 6, 7; 16, 16 in columns 8, 9. L7: 1 in column 1; anchor 12, tiles 6–11 join, 64 in column 12.
- L8: `2 + 4 + 8 + 16 + 32 = 62`, then `2 \times 62 = 124`. L9: `124 + 1 + 64 = 189`, green check, chip E pulses.
- L10: pill "largest first: no wall at 12"; show the anchor-12 row (6–11 all below 12).

**traps** (chapter "Common traps", 7). Red-bordered cards (`#ef4343`) with the sol1 tally as a mini row on top.
- A (L0): `32 + 16 + 8 + 4 + 2 + 1 = 63`, columns 7–12 lit. B (L1): `2 + 4 + 8 + 16 + 32 + 64 = 126`, columns 1–6 lit.
  L2: the halves slide together, "part + part".
- C (L3): `189 - 12 = 177`, chips {1}, {2}, …, {12} (all 12). L4: {5}: largest 5, smallest 5, `5 \le 2 \times 5 = 10`, green check.
- D (L5): `189 - 1 = 188`, chip {12}. L6: {12}: `12 \le 24`, green check.

**variant** (chapter "Your turn: a variant", 2): strip of 8 tiles (same tile size, centered: x = 540 + 120(n − 1)); card
"numbers 1–8, largest at most **3 times** smallest". **try2** pause `hold: 5`, `<Countdown seconds={5}>`.

**variant-answer** (5). Arc is now "×3". L0: anchor 1, arc to 3, tiles 2, 3 join → 4. L1: anchor 2, arc to 6, 3–6 join → 16.
L2: anchor 3, arc off to ghost "9", wall after 8, 4–8 join → 32. L3: 16, 8, 4, 2, 1 in columns 4–8.
L4: `4 + 16 + 32 + 16 + 8 + 4 + 2 + 1 = 83`, chime at line END.

**recap** (chapter "Recap", 3). L0: the 12-strip with anchor 4, joiners 5–8, toggles. L1: wall after 12 and the {12} chip.
L2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "4, 5, 9: Allowed?" ("Allowed?" in red). Figure: tiles 4–9 only, big, in one row; 4 purple, 5 green, 9 red,
6, 7, 8 idle; bold arc "×2" from 4 to 8. No counts, no choices, no check or cross. Hook shares no word with the title.
