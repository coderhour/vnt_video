# Builder brief: 2026-11-24-parity (AMC 8 Core Strategies #6: Parity)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` / `challenge` scenes are added by `challenges.py` (never by hand; they use `lib/Challenge.tsx`).
Structure, captions, SignOff, Thumb and PauseCard usage: copy from the pilot `2026-11-22-casework` (Composition.tsx,
kit.tsx, parts.tsx) and reuse its helpers (case card, sum line, Mark sweep on signal snippets).

Voice: default (Achird). `caption_digits` is on. Spoken "O" / "E" must caption as the letters O and E (add `captions`
overrides if `--check` or the captions turn them into "oh"/"zero"). Run `tts.py 2026-11-24-parity --check` until clean,
then `name_check.py` (only "Hi, I'm Vantee." says the name). Then the orchestrator runs `challenges.py --tts`.

72 lines, ≈ 7–7.5 min.

## Visual language for this video

- **Parity tokens.** Odd = amber `#f59e0b` round token with "O"; even = blue `#3b82f6` rounded-square token with "E".
  Use these two colours for odd/even everywhere (figures, number chips, equations, summary) and nothing else.
  Other colours: accent `#0cc281`, purple `#7b61ff` (neutral highlights only), error `#ef4343`, success `#21c45d`.
- **The parity flip** (the signature motion): a number chip flips like a coin (scaleX 1 → 0 → 1, ~10 frames) and
  comes back as its O/E token, the number shrinking to a small label under it. Use it in `steps` line 0, `demo`,
  `ex1` line 3, `ex2-solve` line 0, `ex3-solve` line 1.
- **The parity gate**: two bins side by side, `ODD` (amber) and `EVEN` (blue). Answer choices drop into their bin; the
  wrong bin gets a red stamp "impossible" and its chips go grey with a strike. Use it in `demo` line 5, `ex1` line 5,
  `ex2-check`, `ex3-check` (for 9 and 11).
- **Rule chips** (from `steps` line 1 on, reusable): `O + O = E`, `E + E = E`, `O + E = O` as small token equations.

## Scenes (what must be on screen, on which line)

- **intro** (lines 0–1 ≤ 8 s): frame 0 = a circle of 11 empty slots (centre (960, 520), radius 300, slot k at angle
  −90° + k·360°/11), the numbers 1–11 dropping into the slots in a shuffled order, and small "+" marks on each of the
  11 neighbour gaps with "odd?" bubbles. Line 1: the numbers reshuffle fast (seeded) with a counter
  "almost 40 million ways", then freeze. Line 2 "Hi, I'm Vantee." Line 3: title card "Parity", subtitle "odd or even?"
  with one O token and one E token flipping.
- **signals**: three signal cards, each a short question snippet with the trigger phrase highlighted (Mark sweep):
  1. "…and **the sum is odd**…" 2. "**Which of these could be** where it ends?" / "**Is it possible**…" 3. "Each jump
  moves it 1 unit **left or right**" with a tiny hopping dot, and "± ± ± ±" signs flipping.
- **steps**: four numbered step rows: ① Write O or E ② Use the rules ③ Find the parity the answer must have
  ④ Cross out the wrong parity, then check. Line 0: chips 7, 12, 3 flip to O, E, O. Line 1: the three rule chips
  appear (`O + O = E` on "odd plus odd", `O + E = O` on "odd plus even"; `E + E = E` with them, unspoken is fine as a
  token row, but no new number). Line 2: rows ③ and ④ light up.
- **demo**: a number line 0–26 (x from 160 to 1760, tick every 1, labels every 2 plus 23 and 25), the frog (simple
  green blob or 🐸-style drawn shape, not an emoji font) at 0, choices 0, 12, 20, 23, 26 as chips above the line.
  Line 2: the frog hops 0 → 1 → 0 → 1… slowly; each landing spot's token flips E/O. Line 3: tokens "0: E", "1 jump: O",
  "2 jumps: E" in a row. Line 4: a big "25 jumps → O". Line 5: parity gate, 0, 12, 20, 26 into EVEN, stamped.
  Line 6: the frog takes 24 hops right (fast, ×24 counter) to 24, then 1 hop left to 23; green check, "24 − 1 = 23".
- **safe**: a single frog hop arrow left and one right, both labelled "flip"; line 1: "25 flips → always odd" with the
  EVEN bin locked.
- **ex1**: two ticket cards "child $3", "adult $5"; 11 person icons. Line 1: question chip "total = $50?".
  Line 3: 11 ticket chips, all flip to O. Line 4: they pair up with brackets, 5 pairs become E tokens, 1 O left:
  `E + E + E + E + E + O = O`. Line 5: "$50" into EVEN bin, red stamp "impossible". Line 6: "$51" into ODD, amber "maybe".
  Line 7: 9 adult chips `9 × 5 = 45`, 2 child chips `2 × 3 = 6`, `45 + 6 = 51` green. Line 8: "maybe → yes" chip.
- **ex2 / try2**: the row `±1 ±2 ±3 ±4 ±5 ±6 ±7 ±8 ±9 ±10 = ?` (signs flickering), choices A 28, B 55, C 56,
  D 110, E 111. `PauseCard` with `<Countdown seconds={5}>`.
- **ex2-solve**: line 1: all plus, `1 + 2 + ⋯ + 10 = 55`, 55 flips to O. Line 2: the 3's sign flips to minus, the
  total becomes 49, a red tag "−6 = −(3 × 2)" (`55 − 6 = 49`). Line 3: tag "every flip: − an even number → parity
  stays O". Line 4: a number line −55 … 55 with only odd ticks lit amber; ends labelled −55 and 55. Line 5:
  `−55, −53, …, 53, 55` and a count chip "56 numbers". Line 6: a slider "amount" running from 0 to 55 (end labels only), with the minus-numbers lighting up as the
  slider moves (no other numbers written). Line 7: `total = 55 − 2 × amount`. Line 8: choice C green (strong beat + chime).
- **ex2-check**: A 28 red "positive results only"; B 55 red "the total, not the count"; D 110 and E 111 red (their extra results
  land in the EVEN bin, stamped): "110: all whole numbers −55…55 except 0", "111: all of them". Line 3: "every result is odd" stamp.
- **ex3 / try3**: the circle from the intro, numbers 1–11 shuffled, question "largest possible number of odd sums?",
  choices A 5, B 6, C 9, D 10, E 11. PauseCard.
- **ex3-solve**: line 0: every number flips to its O/E token (6 amber, 5 blue). Line 1: one neighbour pair zooms out:
  `O + E = O` (odd sum), `O + O = E`, `E + E = E`. Line 2: a cursor walks round the circle; each O/E change lights its
  gap amber with a small "switch" lightning tick. Line 3: a light-switch icon flips on/off with each switch; when the
  cursor gets back to the start the switch must be back where it began, counter "switches: 2, 4, 6 …" (even only).
  Line 4: "odd sums = even number", "11" red stamp "impossible". Line 5: "10?" chip, then the numbers re-seat in order
  1, 2, …, 11 clockwise (slot 0 = 1 at the top). Line 6: gap sums appear one by one: 3, 5, 7, …, 21 (all amber, ×10
  counter). Line 7: the last gap `11 + 1 = 12` blue; "10 odd sums", choice D green (strong beat + chime, confetti).
- **ex3-check**: 11 red "forgets: switches come in pairs"; 9 red "odd → impossible (and < 10)"; 5 and 6 red: show the 5
  blue E tokens each with 2 amber gap marks: `5 × 2 = 10`, label "each number touches two sums".
- **traps** (red trap cards): line 0–1: Trap 1 card "parity says maybe, not yes": "$57" in the ODD bin with "maybe",
  then `11 × 5 = 55` max, 57 > 55 crossed. Line 2: Trap 2: `3 + 5 = 8` with tokens `O + O = E` (red X over a wrong
  `O + O = O`). Line 3–4: Trap 3: "2 is the only even prime"; `p + q = 85`, odd → one of them even → `2 + 83 = 85`.
  Line 5–6: a "Parity?" chip with two odd choices (e.g. 51 and 57 both amber) → arrow to the label "Divisibility rules"
  (that's the Core Formula video's name; just the label).
- **tips**: line 0: `O × O × O = O`, `O × E = E` (one blue token turns the whole product blue). Line 1: a row of tokens O + E + O + O + E (no numbers, no count badges): two O's pair into an E,
  leaving one O → the sum is O.
  Fade the E tokens to show "even parts don't matter".
  Line 2: `a + b` and `a − b` with a bracket `(a + b) − (a − b) = 2b` labelled "even gap → same parity".
- **summary** (screenshot frame): title "Parity", SIGNALS (3 short bullets: "odd / even in the question", "could it
  happen? is it possible?", "the same move again and again"), STEPS (4 numbered: O or E · rules · the parity it must have ·
  cross out, then check), rule chips `O+O=E  E+E=E  O+E=O`, memory hook "Too many cases? Ask: odd or even?". Then
  `SignOff` with text "Stay sharp!" on the last line.

Every number the voice says is on screen at that moment (list above); don't add other numbers (e.g. no "11!" or
"39,916,800" in the intro: the voice says "almost forty million", the screen says "almost 40 million").

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "Can All 11 Be Odd?", the circle of 1–11 big, half the numbers as amber O / blue E tokens,
one gap glowing with a "?". No answer (never 10).

## Short (`short/`, follow math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! A frog makes twenty-five jumps of one,
left or right. Can it end on twenty?" with the number line + frog from frame 0 → `steps` (15–18 s): the demo run
through the steps (the frog hopping, each spot flipping E/O, "25 jumps → odd", 20 into the EVEN bin, stamped) — the
strongest motion → `use` (~8 s): Example 1 (eleven $3/$5 tickets: five pairs + one odd → total odd, "$50? impossible",
chip on the spoken word) → `reveal` (written by `challenges.py`: "Save this for your next contest!", the circle question,
"The answer is in the full video!"). Last frame = frame 0's number line and frog. meta `short` is filled in
(`videos/2026-11-24-parity/meta.json`). After writing `short/narration.json`, re-run `challenges.py --tts 2026-11-24-parity`
so it fills the reveal.

## Render

`render.sh 2026-11-24-parity <poster s>` then `render.sh 2026-11-24-parity - short`, blocking on the markers.
Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"` on `Explainer` (not "AMC 8 Core Strategy"),
formula-video labels "Core Formula: <name>", short chip "Core Strategy", short hook "Math strategy! …". AMC 8 stays only
in the packaging: title, description, tags, playlist and the thumbnail chip "AMC 8 Strategy" (`Thumb`, not shown in the video).

## As built (app-first)
Scenes: intro, signals, steps, demo, safe, ex1, ex2, try2, ex2-solve, ex2-check, ex3, try3, ex3-solve, ex3-check, traps, tips, summary (s1/s2/s3.tsx). No short, no mp4. ex3 circle uses the fixed seating SEAT (6 switches). Thumb: circle + glowing "?" gap. Voice 493 s.
