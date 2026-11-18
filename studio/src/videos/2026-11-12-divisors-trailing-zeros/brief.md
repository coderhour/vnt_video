# Build brief: 2026-11-12-divisors-trailing-zeros

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`; sibling `2026-11-12-divisor-count` (AMC 8,
reuse its divisor-grid look for the recap). No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-divisors-legendre"`.
Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (63 lines, ~950 words, expect ~8 min) and `verify.py` are the contract: do not change maths or meaning (reword only
for TTS, and list it). It uses `"caption_digits": true` plus a `"captions"` override map (most number lines, so "factorial" captions
as `!` and `+` / `²` read cleanly). If you reword a line that has an override, update its key in `captions` too.
Line numbers below are 1-based within each scene. Never write or say "Legendre" (the formula is "count the fives").
Factorials on screen are `25!`, `125!`; the voice says "twenty-five factorial". Floors on screen: `\left\lfloor \dfrac{n}{5} \right\rfloor`
(use `\dfrac`, digits ≥ 48 px); a small pill "round down" explains the brackets the first time (says L5).

## Colours (one per quantity, whole video, figure AND KaTeX)
- prime **2**, its exponent, every "2" token / blue block = blue `C.blue` #3c83f6
- prime **3** and its exponent = violet `C.violet` #7b61ff
- prime **5**, its exponent, every five-block = teal #0ea5a4 (local constant `TEAL`)
- prime **7** = slate #64748b (local constant)
- the **rows** of the five-block towers, and the matching formula terms: row 1 / `⌊n/5⌋` = teal #0ea5a4 (the block colour);
  row 2 / `⌊n/25⌋` = amber `C.amber` #f59f0a (outline + tint on row-2 blocks); row 3 / `⌊n/125⌋` = pink #ec4899 (local constant).
  A block keeps its "5" label white; only the row tint changes.
- a **zero** at the end of a number, the zero COUNT, counted things and final answers = primary green `C.primary` #0cc281
- every wrong move / trap / tempting guess = red `C.error` #ef4343; correct answers success green.
- Formula card (KaTeX, ≥ 72 px): `\#\text{zeros of } n! = {\color{#0ea5a4}\left\lfloor \dfrac{n}{5} \right\rfloor} +
  {\color{#f59f0a}\left\lfloor \dfrac{n}{25} \right\rfloor} + {\color{#ec4899}\left\lfloor \dfrac{n}{125} \right\rfloor} + \cdots`.
  Small second card (says L6): `p\text{'s in } n! = \left\lfloor \dfrac{n}{p} \right\rfloor + \left\lfloor \dfrac{n}{p^2} \right\rfloor + \cdots`.
  Divisor card (recap): `n = p^a q^b \Rightarrow (a + 1)(b + 1)` in ink (no colour on the +1 here; amber is the row-2 colour).

## Figure B: the five-block towers of 30! (proof, Thumb, short) — THE key visual, build it exactly
Screen px (y down). Keep everything above y ≈ 860.
- **Number strip** (proof L1): 1…30 as tiles 100 × 80 px, 48 px digits, 10 px gaps (pitch 110), two rows of 15:
  row A 1–15 at y 150–230, row B 16–30 at y 250–330, x from 135 (tile k in a row: x 135 + 110·i … 235 + 110·i).
- **Towers** (from L2): the six multiples of 5 drop from the strip to a base line at y = 770 (3 px slate, x 330–1590); column
  centres x = 460, 660, 860, 1060, 1260, 1460 for 5, 10, 15, 20, 25, 30; their number labels (56 px, ink) sit under the base,
  y 780–840. Five-blocks are 150 × 80 rounded (r 12), white "5" at 48 px: row 1 y 680–760, row 2 y 590–670, row 3 y 500–580.
- **Row counters** (right panel x 1620–1880, one per row, aligned with the row): row 1 `\dfrac{30}{5} = 6` (teal), row 2
  `\dfrac{30}{25} \to 1` (amber) — each value appears on its spoken word.
- **Ghost 125** (L7): inset card top-right (x 1500–1880, y 380–640, over nothing else): label `125 = 5 \times 5 \times 5` and
  a mini column of three blocks (teal, amber, pink). Fade it out at L8.

## Scenes, line by line

**intro** (frame 0, no fade-in: `25! =` then its 26 digits `15511210043330985984000000` in one row, ≥ 60 px tabular digits,
centred y ≈ 380; check it fits x 80–1840). L1 two chips `10` and `20` (ink, 64 px) pop under the row on "ten and
twenty"; on "two zeros?" a red `2 zeros?` tag; on "SIX" the last six digits turn green with a green bracket `6 zeros` under
them (red tag strikes through). L2 title card "Divisors & Trailing Zeros" (≥ 96 px) slides in at top; the digit row shrinks
to a small strip at the top through `check` (the hook is closed there).

**recap** (divisor grid of 200, left 55 %; rows on right panel x 1060–1880)
- L1 row `200 = 2^3 \times 5^2` (blue, teal). L2 a 4 × 3 grid like the sibling's Figure G: cells 170 × 110 px, top-left
  (220, 260) → spans x 220–730, y 260–700; row headers (blue) `1, 2, 4, 8` (`no 2s … three 2s`), column headers (teal)
  `1, 5, 25` appear on "zero to three twos" / "zero to two fives"; on "four-by-three grid" the cells fill quickly in reading
  order: 1, 5, 25 / 2, 10, 50 / 4, 20, 100 / 8, 40, 200 (≥ 48 px); readout `4 \times 3 = 12` (green 12 on "twelve"); on
  "Add one" the divisor card `n = p^a q^b \Rightarrow (a + 1)(b + 1)`.
- L3 grid fades to 30 %; the row shows `200 = 2 \times 2 \times 2 \times 5 \times 5` as tokens (blue 2s, teal 5s); two 5s each
  link to a 2 with a bracket `2 \times 5 = 10` (two brackets, green), the third 2 stays alone (greyed). Under: `200` with its
  two zeros green.

**says** L1 the two `10` brackets each drop a green `0` onto the end of `2` → `200` (each ten makes a zero). Chip "AMC 10: again
and again" small.
- L2 a strip `1 2 3 4 5 6 7 8 9 10` (tiles as Figure B, y ≈ 420): blue `2` badges pop on 2, 4, 6, 8, 10 ("every second"),
  then teal `5` badges on 5, 10 ("every fifth"); counters `\text{even: } 5` (blue) vs `\text{has a 5: } 2` (teal), pill "5s run out first".
- L3 pill `\#\text{zeros} = \#\text{5s}`. L4 the formula card builds term by term on each spoken term (teal, amber, pink, `+ \cdots`).
- L5 the floor brackets flash + pill "round DOWN"; tag "stop when 5^k > n". L6 small general card (see Colours) slides in under.

**check** L1 rows `\left\lfloor \dfrac{25}{5} \right\rfloor = 5` (teal), `\left\lfloor \dfrac{25}{25} \right\rfloor = 1` (amber),
tag `125 > 25 \to \text{stop}`. L2 row `5 + 1 = 6` (green 6 on "six"); the top digit strip's 6 green zeros pulse. Then a red
`10, 20 \text{ only} \to 2` tag with "?" on "where did the tens trick go wrong?".

**proof** (Figure B, built step by step; formula card small top-left)
- L1 number strip 1…30 appears tile by tile (fast, ~2 frames each). L2 non-multiples grey out; 5, 10, 15, 20, 25, 30 glow teal
  one per number word, then drop to their tower columns.
- L3 one teal block lands on each column in turn (35 frames total, left to right, soft pop); row-1 counter `\dfrac{30}{5} = 6`
  (the 6 on "six"). L4 `25` splits into a label `5 \times 5`; a second block (amber tint) drops onto 25's column only.
- L5 row-2 counter `\dfrac{30}{25} \to 1` (amber, 1 on "one"). L6 rows sweep: row 1 count-up badges 1…6, then row 2 badge 7;
  readout `6 + 1 = 7` (green 7 on "Seven"). This is the proof's motion beat: soft chime at END of line.
- L7 ghost-125 inset (see Figure B); each row of the towers links by a thin line to its formula term on the card (teal, amber, pink).
- L8 the strip's 15 even tiles flash blue, row `15 \text{ evens} \to \ge 15 \text{ twos} > 7` (blue 15 on "fifteen"); then seven `2 \times 5` pair chips line up
  (blue + teal halves) → `7 \text{ zeros}` green on the last "seven zeros".
- L9 tie-back card: left `\text{tens: } 10, 20` red ✗; right "fives in 5, 15 too" with the teal 5 and 15 columns glowing;
  caption-card "Count every 5, row by row." Hold 1.5 s.

**ex1** (no choices on screen) L1 card `125!` (≥ 120 px) + "How many zeros at the end?". Pill "count the 5s" on L2's first half;
then row `\left\lfloor \dfrac{125}{5} \right\rfloor = 25` (teal, 25 on its word). L3 row `\left\lfloor \dfrac{125}{25} \right\rfloor = 5`
(amber), tag `125 = 5^3`, row `\left\lfloor \dfrac{125}{125} \right\rfloor = 1` (pink); tag `625 > 125 \to \text{stop}`.
L4 row `25 + 5 + 1 = 31` — answer chip `31 zeros` green on "thirty-one", chime at line end. Do NOT show 31 before L4.
L5 red tag `\text{bottom row only} \to 25` ✗.

**ex2** L1 card: "What is the smallest n for which n! ends in exactly 10 zeros?" (≥ 56 px). L2 choice chips A 40, B 45, C 49, D 50, E 55.
**try2** pause card (`<Countdown seconds={5}>`), question + chips visible. No solution step.
**ex2-solve** (a table on the right panel, columns `n | n/5 | n/25 | zeros`, rows added in this order only; question chips stay at top)
- L1 row `10 \text{ zeros} = 10 \text{ fives}`, red-ish guess tag `10 \times 5 = 50 \text{?}`.
- L2 table row `50 | 10 | 2 | 12` (values on their words), chip D 50 → red "too many".
- L3 tag on 50: `50 = 2 \times 25` "adds two 5s at once"; an arrow "step back" to 45.
- L4 table row `45 | 9 | 1 | 10` (the `1` with a small "round down" pill; 10 green on "ten!"). Do NOT mark 45 as the answer yet.
- L5 a number line 40 … 50 (ticks every 1, labels at 40, 45, 50; 48 px): flat segments with step-ups only at 45 and 50
  (heights 9, 10, 12 labelled), a bracket "41–44: same as 40".
- L6 table row `40 | 8 | 1 | 9`; answer chip B `45` green on "forty-five!", chime at end. 
- L7 chip C 49 grey + tag `49: 9 + 1 = 10, \text{ not smallest}`. L8 chips D 50 grey + `12`, E 55 grey + `11 + 2 = 13`.
  (Chip A 40 greyed on L6 with tag `9`.)

**ex3** L1 card: "How many positive divisors of 10! are perfect squares?". L2 chips A 15, B 24, C 30, D 36, E 270.
**try3** pause card, question + chips visible. No factorisation shown.
**ex3-solve** (rows on the right; left: four prime boxes appear from L6)
- L1 pill "both formulas"; rows `\left\lfloor \dfrac{10}{2} \right\rfloor = 5`, `\left\lfloor \dfrac{10}{4} \right\rfloor = 2`,
  `\left\lfloor \dfrac{10}{8} \right\rfloor = 1` (blue), each value on its word. L2 `5 + 2 + 1 = 8` (blue 8).
- L3 rows `\left\lfloor \dfrac{10}{3} \right\rfloor + \left\lfloor \dfrac{10}{9} \right\rfloor = 3 + 1 = 4` (violet),
  `\left\lfloor \dfrac{10}{5} \right\rfloor = 2` (teal), `\left\lfloor \dfrac{10}{7} \right\rfloor = 1` (slate).
- L4 row `10! = 2^8 \times 3^4 \times 5^2 \times 7` (each prime its colour) — big, it stays for the scene.
- L5 small example `(2^a 3^b)^2 = 2^{2a} 3^{2b}` + pill "square ⇔ all exponents even".
- L6 four choice boxes (as the sibling's slot boxes, 170 × 170 px, `×` between, centred x ≈ 640, y ≈ 520): box "2s" with tiles
  `0 1 2 … 8`, the even ones `0 2 4 6 8` lit blue, odd struck → box `5`; box "3s" tiles `0…4`, `0 2 4` lit → `3`.
- L7 box "5s" `0 1 2` → `0 2` lit → `2`; box "7s" `0 1` → `0` lit → `1`.
- L8 row `5 \times 3 \times 2 \times 1 = 30` — answer chip C `30` green on "thirty", strong motion beat (boxes pulse, confetti
  light), chime at line end. Do NOT show the product or 30 as a result before L8.
- L9 chip E 270 grey + tag `9 \times 5 \times 3 \times 2 = 270 \text{ (all divisors)}`.
- L10 chip B 24 grey + red tag `2^7 \to 4 \times 3 \times 2 \times 1 = 24`. L11 chip D 36 grey + `2^{10} \to 6 \times 3 \times 2 = 36`;
  chip A 15 grey + `5^1 \to 5 \times 3 \times 1 \times 1 = 15`.

**traps** (one red card per trap on the right; left side its figure)
- L1 "Trap 1: rounding up" — show `\dfrac{49}{25}` with a red `\to 2` ✗ (no decimal on screen).
  L2 a number line 0–50 with 25 and 50 marked; only 25 is inside "≤ 49" (green); `\left\lfloor \dfrac{49}{25} \right\rfloor = 1` ✓.
- L3 "Trap 2: every count happens?" — row `24! \to 4 \text{ zeros}` (`24/5 = 4`, no 25). L4 `25! \to 6` with two blocks on 25
  (mini Figure B column), a red crossed `5 \text{ zeros}` box: "no n! ends in exactly 5 zeros".
- L5 "Trap 3: not a factorial" — pill "count the 2s too". L6 row `1 \times 3 \times 5 \times \cdots \times 25` (odd only),
  teal badges on 5, 15, 25, a blue "2s: 0" counter, green `0 \text{ zeros}` result.

**tips** L1 chain `1000 \to 200 \to 40 \to 8 \to 1` built with `\div 5` arrows (each value on its word). L2 row
`200 + 40 + 8 + 1 = 249` (green 249 on its word); small row `1000! \text{ ends in } 249 \text{ zeros}`.

**summary** (the screenshot frame, keep clean): left the divisor card `(a + 1)(b + 1)`, right the formula card big, Figure B small
with `6 + 1 = 7`. L2 three mini reminders: "`125!`: 25 + 5 + 1", "smallest n: step back", "`10!`: even exponents".
Last line = `<SignOff start={at(scene, 2, 0.4)} text="Fives make the zeros!" />` (`at` is 0-based: line 3).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook `Count the 5s!` (96 px; second line `Zeros of n!` if the 560 px column allows),
figure: Figure B's six towers with the second block on 25 (no counters, no totals, no 7). The formula card may appear small.
Never an example's answer (no 31, 45, 30).

## Meta (videos/2026-11-12-divisors-trailing-zeros/meta.json, already written)
Replace `<chapters>` in the description with the chapter list from `tts.py`, nothing else. Poster: from `Thumb`.
Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-divisors-trailing-zeros <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Use the mean-sum short's header (`style` "warm and upbeat, speaking at a brisk, energetic pace, no laughing", `line_gap` 0.15,
`scene_tail` 0.4, `caption_digits` true). Lines (reword only for TTS):
```
hook:   "AMC ten formula! How many zeros are at the end of thirty factorial?"
proof:  "Each zero is a two times a five. Twos are everywhere, so count the fives."
        "Five, ten, fifteen, twenty, twenty-five, thirty. That's six fives: thirty over five."
        "But twenty-five is five times five. One more five: thirty over twenty-five."
        "Six plus one: seven fives, so seven zeros!"
use:    "One hundred twenty-five factorial? Twenty-five plus five plus one: thirty-one zeros!"
reveal: "Save this for the AMC 10! Which formula should I do next? Tell me below!"  (hold 0.8)
```
- **hook** frame 0: `30! = \;?\text{ zeros}` (96 px) at y ≈ 385 and Figure B re-laid out for 1080 wide: six EMPTY columns (labels
  5…30 under a base line at y ≈ 1250, column pitch 160, blocks 130 × 90), no blocks yet. No fade-in.
- **proof** L1 a `2 × 5 = 10` token pair snaps together (whoosh). L2 a teal block drops on each column on its number word
  (`SFX.click` each); counter `30/5 = 6`. L3 `25 → 5 × 5`, amber second block drops on 25 (bounce), counter `30/25 → 1`.
  L4 readout `6 + 1 = 7` green, zoom 1.2 on the towers and back.
- **use** card `125!`, rows `25 + 5 + 1` building on its words; answer chip `31` pops on "thirty-one" (riser 31 frames before,
  chime at line end).
- **reveal** `<CtaPill start={at(scene, 0)} />`; last frame returns to frame 0's figure (empty columns + card, same place).
Every number in the short comes from the long video (30, 2, 5, 10, 15, 20, 25, 6, 1, 7, 125, 31), checked in verify.py.
