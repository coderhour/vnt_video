# Builder brief: 2026-12-15-odd-first-book

Question `amc_practice_amc10_counting_template:c2-061` (AMC 10, level 5). Answer **504 (choice C)**.
Choices on screen: A 84, B 252, C 504, D 759, E 1008. Variant (7 books, same rules) answer **168**.
Contract: `narration.json` (60 lines) + `verify.py` (brute force over all 3^8 assignments; asserts every number below).
`meta.json` has `"mp4": "pending"`: app-first, do NOT render video.mp4. Its description has a `CHAPTERS` placeholder
line to replace with tts.py's chapter list.
Hook pattern: **surprise** ("Book two ALWAYS lands with book one's owner": true in all 504 ways, checked in verify.py;
paid off on L32). Sign-off: "Happy solving!" (`SignOff text="Happy solving!"`).

Title: "8 Books, 3 Kids, Lowest Must Be Odd | AMC 10 Counting" (53 chars). **Thumb hook: "Who Gets #2?"**
(no shared word with the title; it is the surprise hook as a question). Considered: "Why Book 2 Always Follows Book 1"
+ "8 Books, 3 Kids" (gives the surprise away, no search words), "Think It's 84? You Forgot Names" (trap-first, not the
assigned pattern), "8 Books for 3 Kids, One Odd Rule" + "Who Gets #2?" (runner-up: "odd rule" is vaguer than "lowest
must be odd", which is what a searcher types), "Lowest Book Must Be Odd: How Many Ways?" (no numbers up front).

## Global rules
- Line numbers are 1-based over the whole narration (L1 = intro line 1 … L60 = recap last line).
- Never show **504** as the answer (green / boxed / "= 504") before L31. On L7 it is only a plain choice C.
- Never show **84** as the pile count before L29 (plain choice A on L7 is fine). Case totals 54 / 24 / 6 appear only on
  L20 / L24 / L28.
- Never show **168** before L58. Never show the variant case values 18 / 8 / 2 before L56 / L57.
- Books move one at a time, tile by tile, in number order (1 → 8). Never tween a book across a pile it doesn't join,
  and never show a pile whose lowest book is even, except the deliberate red ✗ state in the traps (L51–L52).
- Piles have NO names in Solution 1 until L30 ("pile 1 / pile 2 / pile 3" grey labels). Names Ana / Ben / Cy appear
  on the question scenes and from L30 on.
- Colours: odd book numbers purple `#7b61ff`, even book numbers `#333333`, starter book = green `#0cc281` border +
  small "start" flag; wrong / not allowed = `#ef4343`; final answers `#21c45d`.
- Captions use digits (`caption_digits: true`).

## Layout / coordinates
- **Book row** (top): 8 book tiles, 110×130 px, rounded spine look, number centred at 64 px. Book b at
  x = 160 + 150(b − 1), y = 110 → tiles span x 160–1320, y 110–240. A tile leaves the row when it is handed out
  (leave a faint dashed outline behind).
- **Three piles** (trays) under it: y 320–840, x 160–520, 560–920, 960–1320 (360 wide each). Books stacked in a pile
  shrink to 300×70 chips, bottom-up, step 78 px (6 chips max fit: case 3's pile 1 gets 1,2,3,4,6?,8? at most 6).
  Pile label above each tray at y ≈ 290 (≥ 48 px): "pile 1/2/3" in Solution 1, kid names elsewhere.
- **Right panel** x 1400–1880 for products, case rows and the table. Keep every row ≤ 480 px wide (KaTeX ≥ 48 px);
  long products go on two rows (e.g. `1·2·3·3·3` then `= 54`).
- Everything stays above y 860 (captions).
- Choice-count chip near each book while it is handed out: a small circle "×1", "×2", "×3" next to the moving tile,
  which then flies to the right-panel product. This is the main teaching visual of Solution 1.

## Scenes

### intro (L1–L2, ≤ 8 s, chapter "The question")
Frame 0: book row + three trays labelled Ana, Ben, Cy, already showing a valid hand-out:
Ana {1, 2, 6}, Ben {3, 4, 8}, Cy {5, 7} (lowest 1, 3, 5: all odd).
L1: books 1 and 2 glow; a curved arrow links 2 to 1 inside Ana's tray; a big "always?" tag.
L2: quick flash through two more valid hand-outs, each with 1 and 2 in the same tray (tray of book 1 glows):
Ben {1, 2, 4, 8}, Cy {3, 6}, Ana {5, 7}; then Cy {1, 2, 3, 4}, Ana {5, 6}, Ben {7, 8}. No numbers like 504 / 84.

### question (L3–L7) / asked (L8–L9)
Question card on the right panel by L4 (~8 s); the first hand-out (Ana {1,2,6}, Ben {3,4,8}, Cy {5,7}) stays on the left.
L5: each tray gets a ✓ "≥ 1 book". L6: lowest book in each tray (1, 3, 5) circled purple, label "lowest: odd".
L7: choice row A 84 · B 252 · C 504 · D 759 · E 1008 (≥ 48 px).
L8: name tags pulse (different people). L9: chips `1`, `3`, `5`, `7` in purple under the label "a kid's lowest book".

### try1 (L10): pause card, `hold: 5`, `<Countdown seconds={5}>`, question + the hand-out still visible.

### sol1-order (L11–L15, chapter "Solution 1: hand them out in order")
Trays empty, labels "pile 1/2/3"; all 8 books back in the row.
L11: an arrow sweeps 1 → 8 along the book row. L12: book 1 drops into pile 1 with the green "start" flag.
L13: the start flag + "lowest book → odd". L14: book 1 marked "always a starter"; books 3, 5, 7 get a dashed green
outline, caption chip "pick 2 of 3, 5, 7". L15: right panel lists the three cases as rows: `1, 3, 5` · `1, 3, 7` ·
`1, 5, 7` (no totals yet).

### sol1-case1 (L16–L20): starters 1, 3, 5
L16: case row `1, 3, 5` highlighted; books 1, 3, 5 green-outlined in the book row.
L17: book 1 in pile 1 (start), book 2 → pile 1 with chip "×1" and a tiny red "can't start: even".
L18: book 3 → pile 2 (start). Book 4 → pile 1 with "×2" (both open piles flash once as options).
L19: book 5 → pile 3 (start). Books 6, 7, 8 each go to a tray with "×3" (e.g. 6 → pile 2, 7 → pile 1, 8 → pile 3;
show all three trays flashing as options each time).
L20: product row `1 × 2 × 3 × 3 × 3 = 54`, 54 written next to case row 1.

### sol1-case2 (L21–L24): starters 1, 3, 7
Reset trays (books back up). L22: 2 → pile 1 "×1"; 4, 5, 6 each "×2" (go to pile 1 / 2 / 1, say). Note 5 is NOT a
starter here: show it joining, with its green dashed outline off.
L23: 7 → pile 3 (start); 8 "×3". L24: `1 × 2 × 2 × 2 × 3 = 24`, 24 next to case row 2.

### sol1-case3 (L25–L28): starters 1, 5, 7
L26: 2, 3, 4 all → pile 1, "×1" each (3 is not a starter here). L27: 5 → pile 2 (start), 6 "×2".
L28: 7 → pile 3 (start), 8 "×3"; `1 × 1 × 1 × 2 × 3 = 6`, 6 next to case row 3.

### sol1-names (L29–L32)
L29: the three case totals stack: `54 + 24 + 6 = 84` "ways to make the piles".
L30: pile labels morph into name tags; show the 6 ways to put Ana, Ben, Cy on piles 1/2/3 as a fast cycle, panel
`3 × 2 × 1 = 6`. L31: `84 × 6 = 504`, answer badge "C: 504" in green + soft chime at the END of the line.
L32: the three "×1" chips of book 2 (one per case) light up together; callback to the intro: "book 2 → pile 1, always".

### sol2-odds (L33–L38, chapter "Solution 2: odd books first")
L33: book row splits: odd books 1, 3, 5, 7 lift up (purple), evens 2, 4, 6, 8 drop and dim.
L34: each tray gets one odd book (1, 3, 5) with "every kid has an odd book". L35: book 7 joins a tray; text
"4 odd books → 3 kids: one kid gets 2". L36: the six pairs as chips: `1&3, 1&5, 1&7, 3&5, 3&7, 5&7` ("6 pairs").
L37: rule card "even book → a kid who already has a LOWER odd book". L38: red ✗ example: book 4 going to the kid
whose odd book is 5 → that kid's lowest would be 4 (show "lowest = 4 ✗").

### sol2-evens (L39–L45)
Trays for pair 1&3: kid X {1, 3}, kid Y {5}, kid Z {7} (no names yet; use "kid 1 / kid 2 / kid 3").
L39: book 2 → kid with 1 ("×1"); book 8: arrows to all three trays ("×3").
L40: book 4: only kid X has an odd book below 4 → "×1". L41: book 6: kid X or kid Y (5 < 6) → "×2";
row `1 × 2 × 3 = 6` (that is books 4, 6, 8; book 2 is ×1 and is left out of the row, as the voice says).
L42: table appears (columns: pair | book 4 | book 6 | book 8 | ways), rows filling one by one:
`1&3 | 1 | 2 | 3 | 6`, `1&5 | 2 | 2 | 3 | 12`, `1&7 | 2 | 3 | 3 | 18`, `3&5 | 2 | 2 | 3 | 12`, `3&7 | 2 | 3 | 3 | 18`,
`5&7 | 2 | 3 | 3 | 18`. The table must fit x 1400–1880 or move the trays away / shrink them for this scene (the table
can take the whole stage: trays fade out after L41).
L43: the ways column highlights top to bottom, sum `6 + 12 + 18 + 12 + 18 + 18 = 84`.
L44: `84 × 6 = 504` green ("same answer").
L45: small card "odd and even play different roles → sort by that".

### traps (L46–L52, chapter "Common traps")
One red trap card per choice, card shows the sum:
- L46: **A 84** = piles without names; `84 × 6` arrow to 504 ("names missing").
- L47–L48: **B 252** = `84 × 3`; L48: only book 1's kid gets a name tag (3 ways), the other two tags swap with a
  ⇄ and a red "forgot this ×2".
- L49–L50: **D 759** = `504 + 252 + 3`; L50: under 252 "one kid gets no book", under 3 "one kid gets all 8" (tiny
  trays: one empty tray / two empty trays).
- L51–L52: **E 1008**: book 2 drawn going into pile 2 (ahead of its starter); cases double `54 → 108`, `24 → 48`,
  `6 → 12`, then `(108 + 48 + 12) × 6 = 1008` (don't show the subtotal 168: it is the variant's answer).
  L52: pile 2 now has lowest book 2 → "lowest = 2 ✗ even" in red.

### variant (L53) / try2 (L54) / variant-answer (L55–L58, chapter "Your turn: a variant")
L53: book row of 7 (books 1–7), three trays, card "7 books, same rules". L54: pause card `hold: 5`,
`<Countdown seconds={5}>`.
L55: case rows `1, 3, 5` · `1, 3, 7` · `1, 5, 7`. L56: `1 × 2 × 3 × 3 = 18` (books 2, 4, 6, 7).
L57: `1 × 2 × 2 × 2 = 8` (books 2, 4, 5, 6; 7 starts, nothing after it); `1, 5, 7`: `1 × 1 × 1 × 2 = 2` (books 2, 3, 4, 6).
L58: `18 + 8 + 2 = 28`, `28 × 6 = 168` green with chime at the end of the line.

### recap (L59–L60, chapter "Recap")
L59: key-idea card: "Go in order → mark where each pile starts → then add the names." with a mini book row and three
flags. L60: `<SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Who Gets #2?" at 96 px (the "#2" in purple `#7b61ff`). Figure: the 8-book row big
(books ~140 px wide), book 2 lifted above the row with a glow and a "?" over it; below, three trays with name tags
Ana · Ben · Cy and a dashed arrow from book 2 fanning to all three trays. Books 1, 3, 5, 7 numbers purple. No answer,
no 504 / 84, no choice row, no captions.
