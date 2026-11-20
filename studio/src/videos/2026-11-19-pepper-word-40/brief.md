# Builder brief: 2026-11-19-pepper-word-40

Question `amc_practice_amc8_counting_template:c1-261` (no bank figure). Answer **C = PPPERE** (E-words 1–20, PE 21–32,
PPE 33–38, PPP 39–41 → word 40 = PPPERE). Variant: BANANA, word 25 = **ANBAAN**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: **guess-first** ("every choice
starts with two Ps, make your pick", intro L0). It narrows nothing: all five choices start PP.
`caption_digits: true` is set.

**Letters on screen and in captions:** the narration spells words as spaced letters ("P P P E R E") so TTS reads them
letter by letter. Captions must show them as words: add `captions` overrides so "E E P P P R" → `EEPPPR`, "P P E" →
`PPE`, "P E" → `PE`, "P P" → `PP`, "P P P" → `PPP`, "P P R" → `PPR`, "P R" → `PR`, "A A" → `AA`, "A B" → `AB`, "A N" → `AN`,
"A N A" → `ANA`, "A N B" → `ANB`, and every full word (PPERPE, PPPEER, PPPERE, PPPREE, PPREEP, ANBAAN) unspaced.
Lists of loose letters ("P, P, P, E and R") stay as commas. If TTS mangles a spaced word (e.g. reads "P E" as "pee"),
try hyphens "P-P-E" and report it.

Choices (letters fixed): A `PPERPE`, B `PPPEER`, C `PPPERE`, D `PPPREE`, E `PPREEP`. Show words in a monospace-like
letter-tile style (one tile per letter, ≥ 56 px, tiles colored by letter: E = secondary `#7b61ff`, P = primary `#0cc281`,
R = orange or `#333333`); keep that color code all video, it makes groups readable.
Prompt on screen: "All arrangements of the letters in PEPPER are listed in alphabetical order, starting with EEPPPR.
Which word is in position 40?"

## Global rules
- **Never show PPPERE highlighted, "40" next to a word, or "C" as the result before `sol1-third` L5.** Never show
  ANBAAN before `variant-answer` L5. No place number next to any choice before the traps (no "38", "39", "41", "42"
  beside a choice).
- No figure to measure; nothing off-scale needed. Before the pause, show only the prompt, the choice tiles and (intro)
  the six PEPPER tiles. Do NOT show a list with numbered places before the pause.
- **Main visual (Solutions 1–2, traps): a "place ruler"** — a horizontal bar from 1 to 60 (≈ 1500 px wide, at y ≈ 300),
  split into labelled group blocks as they are counted. Blocks are drawn to scale (25 px per word). Each block label
  shows its prefix and its place range. A thin marker "40" sits on the ruler from `sol1-first` L4 on (it's the target,
  not the answer). Below the ruler, a right/left panel for the working rows (KaTeX or plain text, ≥ 48 px, one idea per
  row, end before x ≈ 1880). Stage above y ≈ 860.
- Every number said is on screen at that moment (list below), and nothing else numeric.

## Scenes
- **intro** (L0): six PEPPER tiles big, centered; the 5 choice tiles row below. Text chip "word 40 = ?". Hook stays in
  caption only. Full prompt card must be up by ~8 s (start of `question`).
- **question** L0–L1: prompt card + choices row. L1: highlight "EEPPPR" and "position 40" (Mark sweep). Show "1. EEPPPR"
  as the top of a short list stub with "…" and "40. ?" — no other entries.
- **asked** L0: name line (no extra visuals). L1: letter counts "P × 3, E × 2, R × 1" and an alphabet order bar
  "E < P < R". L2: goal pill "find word 40 · count groups" (no 60: it isn't said until `sol2` L3).
- **try1**: pause card, `<Countdown seconds={5}>`, prompt + choices still visible.
- **sol1-first** L0: empty ruler 1 … (no right end number yet; don't print 60 until `sol2` L3). L1: tile "E" + the five
  leftover tiles P P P E R. L2: five empty slots; the E tile steps through 5 slots (×5 counter), then R through the 4 left
  (×4) — step slot to slot, no smooth tween. L3: Ps drop in; row "5 × 4 = 20". L4: ruler block "E… 1–20" (purple);
  marker "40" appears further right; note "every choice starts with P".
- **sol1-second** L0: zoom into the P part of the ruler; sub-block "PE…" starts. L1: leftover tiles P P E R, 4 slots;
  E ×4 then R ×3. L2: row "4 × 3 = 12"; block "PE… 21–32". L3: next block "PP…" begins at 33 (label "PP…" only, no end
  yet); show "32 < 40" with an arrow "keep going".
- **sol1-third** L0: block "PPE…", leftover tiles P E R (all different). L1: row "3 × 2 × 1 = 6" (written out, no "!").
  L2: row "20 + 12 + 6 = 38"; block "PPE… 33–38". L3: block "PPP…", leftover tiles E E R. L4: three words appear one by
  one under the PPP block: "39 PPPEER" (only this one so far). L5: "40 PPPERE" appears, the one strong motion beat
  (glow + soft chime at the END of the line), choice C tile lights up green with a check. Then "41 PPPREE" may fade in
  only AFTER L5 ends, faint, for context (or leave it to the traps).
- **sol2** (chapter "Solution 2: count from the end"): same ruler, now filled from the right. L1: six slots, R steps ×6;
  then two E tiles into 5 slots. L2: rows "5 × 4 = 20", "20 ÷ 2 = 10" with "EE = EE (swap)" note. L3: "6 × 10 = 60";
  ruler's right end now labelled 60. L4: the last 10 cells of the ruler fill as block "R… 51–60" (the
  ten cells counted off from 60 are the "where from" of 51; no extra row). L5: block "PR…", row "4 × 3 ÷ 2 = 6" (leftover P P E E). L6: row "50 − 6 = 44";
  label "PR… 45–50". L7: block "PPR…", leftover P E E, "3 words", label "42–44". L8: block "PPP… ends at 41", word
  "41 PPPREE". L9: step back one: "40 PPPERE" (green, soft chime end of line). L10: pill "pick it when the place is near
  the end".
- **traps** (red `#ef4343` cards; on the ruler, place each choice's word on its place): L0: choice A "PPERPE = 38", last
  word of PPE block, red cross, "38". L1: B "PPPEER = 39", "one too early". L2: D "PPPREE = 41"; mini list "0 EEPPPR …
  40 PPPREE" vs correct "1 EEPPPR … 41 PPPREE" (numbers shown: 0, 40, 41, 1). Story is "what you'd get if you counted
  the first word as zero". L3: E "PPREEP = 42", in the PPR block; "P < R" note. L4: habit card "write each group's start
  and end · count the last few one by one" (no numbers).
- **variant** (chapter "Your turn: BANANA"): BANANA tiles (A, B, N colors distinct from PEPPER's), prompt "All
  arrangements of BANANA in alphabetical order. Which word is in position 25?" L1: highlight "25".
- **try2**: pause card `<Countdown seconds={5}>`, variant prompt visible. No ruler numbers.
- **variant-answer** (fresh ruler for BANANA, 1–… no end number; 60 is never said here): L0: "A × 3, B × 1, N × 2",
  "A < B < N". L1: leftover A B N N; row "4 × 3 = 12"; block "AA… 1–12". L2: leftover A A N N; row "4 × 3 ÷ 2 = 6"; block
  "AB… 13–18". L3: block "AN…" from 19; leftover A B N; row "3 × 2 × 1 = 6". L4: block "ANA… 19–24"; "B < N" note;
  block "ANB…" starts. L5: leftover A A N → "25 ANBAAN" (green, chime at line end).
- **recap**: L0: key-idea card "count whole groups, not single words". L1: mini ruler with one group skipped (grey)
  and the next one opened one letter deeper (no numbers needed). L2: `<SignOff start={at(scene, 2, 0.1)}
  text="Happy counting!" />`.

## Numbers on screen per line (shown == said)
intro L0: 40 · question L1: 40 · asked L1: 3, 2, 1 (as P × 3, E × 2, R × 1) · asked L2: 40 · sol1-first L2: 5, 4 · L3: 5,
4, 20 · L4: 1, 20, 40 · sol1-second L1: 4, 3 · L2: 4, 3, 12, 21, 32 · L3: 32, 40 · sol1-third L1: 3, 2, 1, 6 · L2: 20,
12, 6, 38 · L4: 3, 39 · L5: 40 · sol2 L1: 6, 5 · L2: 5, 4, 20, 10 · L3: 6, 10, 60 · L4: 5, 10, 51, 60 · L5: 4, 3, 6 · L6:
50, 6, 44, 45, 50 · L7: 3, 42, 44 · L8: 41 · L9: 40 · traps L0: 38, 40 · L1: 39 · L2: 41, 0 · L3: 42 · variant L1: 25 ·
try2: 25 · variant-answer L0: 3, 1, 2 · L1: 4, 3, 12, 1, 12 · L2: 4, 3, 6, 13, 18 · L3: 19, 3, 2, 1, 6 · L4: 19, 24 · L5:
25.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice". Hook at 96 px: **"Word #40 of PEPPER?"**. Figure: the six PEPPER letter tiles big, with a short
list stub "1. EEPPPR · 2. EEPPRP · … · 40. ??????" (6 grey "?" tiles). Never PPPERE, no choices row, no captions.
(EEPPRP really is word 2; verify.py's W[1].)

## meta.json (builder writes it; chapters from tts.py)
- title: `Which PEPPER Scramble Is Word 40? | AMC 8 Counting`
- description:
```
List every way to scramble the letters of PEPPER in ABC order. Which word lands at spot 40?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on arrangements with repeated letters and finding a word's place in an alphabetical list, solved by counting whole groups by first letters, then checked by counting back from the end. (Level 5 of 5)
How to count words with repeated letters without listing them.
Two ways to find a word's place, front to back and back to front.

<chapter lines from tts.py>
```
- pinned_comment: `All arrangements of the letters in PEPPER are listed in alphabetical order, starting with EEPPPR. Which word is in position 40? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_counting_template:c1-261`, `created`: `2026-11-19`, `posts`: [].
