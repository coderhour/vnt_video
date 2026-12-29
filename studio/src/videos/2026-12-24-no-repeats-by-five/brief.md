# Build brief: 2026-12-24-no-repeats-by-five

AMC 8-style explainer. Question `amc_practice_amc8_mock_test_template:c2-270` (level 4). Answer **136** (choice B, index 1). Variant answer **88**.
No parent scenes to reuse (NEAR). Siblings to look different from: `2026-12-24-different-digits-by-25`, `2026-12-24-fives-with-a-double`.

Prompt (verbatim): "How many three-digit numbers are multiples of \(5\) and have three different digits?"
Choices in order: A 128, B 136, C 144, D 152, E 180.

## Global rules
`narration.json` + `verify.py` are the contract; `caption_digits` is on, with `captions` overrides. Lines are 1-based per scene.
Shown == said: put a number on screen on the line that says it. Numbers >= 48 px, one equation per row, no chained equals signs.
No bank figure and no measured length, so nothing is drawn to scale. Prompt card + the five choices appear together on question L1.
Traps: red `#ef4343` card per wrong choice; correct counts green `#21c45d`. Reveal lines get the one strong beat, chime at line end.
try1 / try2: `<Countdown seconds={5}>`; try1 keeps the prompt + choices, try2 only the variant question (no choices).
Key visual: **three digit slots** (first, middle, last) with a tray of tiles 0-9; blocked tiles get a red bar. Zero ending teal `#0cc281`, five ending
purple `#7b61ff`. Not before sol1-five L5: 136, a tick on B. No split into endings and no slot counts before sol1.
Not before variant-answer: 48, 40; 88 only on variant-answer L5.

## Scenes
- **intro**: a counter ticking 100, 105, 110, 115, 120, 125, numbers with a repeated digit (100, 110, 115) flicker out.
- **question**: L3 highlight "multiples of 5", "three different digits"; L4-5 chips pulse as read.
- **asked**: L1 last slot shows 0 or 5; L2 235 tick, 225 cross with its two 2s ringed; L3 0 barred from the first slot.
- **sol1-zero**: L1 last slot glows; L2 tile 0 drops into the last slot, first slot "9 choices" (1-9); L3 middle: `10 - 2 = 8`, "8 choices"; L4 `9 × 8 = 72`.
- **sol1-five**: L1 tile 5 in the last slot, 5 and 0 barred from the first slot, "8 choices"; L2 middle: 0 is free again, "8 choices"; L3 `8 × 8 = 64`;
  L4 `72 + 64 =` empty box; L5 136, tick on B.
- **sol2**: L1 first slot glows, tile 5 flagged; L2 "not 5: 8 choices"; L3 last "2 choices", middle "8 choices"; L4 `8 × 2 × 8 = 128`;
  L5 first slot 5, last 0, middle "8 choices"; L6 `128 + 8 = 136`; L7 pill "one first digit is special?".
- **traps**:
  - A 128 (L1-2): numbers starting with 5 faded out; then 520 with a tick.
  - C 144 (L3-4): `72 + 72 = 144`; slots 5 _ 5 crossed out.
  - D 152 (L5-6): `8 × 10 = 80`, `80 + 72 = 152`; 225 crossed out.
  - E 180 (L7): "every multiple of 5", rule "different digits" struck through.
- **variant / try2**: number line 400 to 1000, question card.
- **variant-answer**: L1 last 0, first 4-9 "6 choices"; L2 middle 8, `6 × 8 = 48`; L3 last 5, first 4, 6, 7, 8, 9 "5 choices", `5 × 8 = 40`; L4 `48 + 40 =`; L5 88.
- **recap**: L1 "strictest digit first → split into cases"; L2 last slot 5, first slot bars 5; L3 `<SignOff text="Catch you next time!" />`.

## Thumb
Chip "AMC 8 Practice"; hook **"No Twins Allowed"** (red "Allowed"). Figure: 235 on a green tile, 225 on a red tile with its twin 2s. No counts, no slots.

## As built
Same plan, with these differences: slots + tray (0-9, red bar = barred, green ring = allowed) are in every scene from `asked` on, `Case 1: 72` chip carries into sol1-five; sol2 L7 pill sits top-right
(y 330); traps A shows the eight 5x0 numbers struck, 520 turns green; D shows slots with "anything" → "10 choices", `8 × 10 = 80`, `80 + 72 = 152`, 225 struck.
traps L5 narration reworded: "if the middle digit could be anything in the second case" (both middle rules gone). Variant answer slots: first slot 4–9 (6) / 4 6 7 8 9 (5), tray bars 0-3.
Tray bars follow the digit being counted; the note "not the first digit" sits right of the tray for the middle digit. No "AMC 8-style" / "Your turn!" chips; try1 and try2 show three empty slots.
