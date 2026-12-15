# Review: 2026-12-14-socks-in-the-dark

Verdict: **FIXES 0 MUST + 8 NICE**. Math is correct; nothing leaks; packaging passes.

## Checks passed
- **Math.** I re-solved it blind. Pairs = sum of floor(c/2), and a hand holds 2·pairs + (number of odd colours) socks, so it has at most 4 + 3 = 7 socks with only 2 pairs. 5G+1R+1B is possible, so the answer is 8 (B). Variant: 3 pairs means 6 + 4 = 10 socks (7G+1R+1B+1Y is possible, and yellow has 2), so the answer is 11. `verify.py` passes (8 / B, variant 11). Every trap story is worded "what you'd get if…" and is true as spoken: 7 is one sock short; 9 = 7+2; 10 = 6+3+1, which is sure but not fewest; 11 = 9+2, but 9 green already make 4 pairs.
- **Leaks.** None:
  - 8 first appears at sol1-plus1 L4. The "8!" and "11!" reveal lines are separate captions.
  - The pre-pause scenes show no 7-sock hand.
  - The variant and try2 cards show no 11 and no 6+4.
  - The thumb shows no answer (its lit half shows 1 blue and 5 green, nothing that points to 8).
  - Nothing is drawn to scale (it uses counts), so there is no off-scale issue.
- **Visual.** Line-end stills that looked late (sol1-worst L6 "1 blue", traps L2 "7+2=9", L4 "9+1=10", variant-answer L3 "1 yellow") were re-checked a few frames later. They are word-timed and land on the spoken word. All text is ≥ 48 px, nothing sits below y ≈ 860, and captions stay at 2 lines or fewer. try1 and try2 show the drawer.
- **Packaging.**
  - Intro is 6.0 s. The card and choices are up at 6.0 s.
  - Duration is 4:35. Chapters are at 0:00 / 1:02 / 2:00 / 2:40 / 3:24 / 3:46 / 4:13 and match the timeline; each is ≥ 10 s.
  - Title is 51 chars, puts the hook first, ends with "| AMC 8 Counting" and has no answer.
  - Thumb "Lights Off. How Many?" shares no word with the title and reads at 320 px.
  - The description has "(Level 5 of 5)" and "pigeonhole" in line 3 (query test passes). pinned_comment is present. meta.json is valid.
  - The hook "In total darkness…" is distinct in hooks.txt.

## Fixes
1. **NICE: near-twin wording** (twin `2026-12-01-marble-colors-tie`).
   - sol1-worst L1 copies the twin's sol1 opener: "Welcome back! Let's play the unlucky side: …". Re-word to: "Welcome back! Let's be Omar's bad luck: hold as many socks as we can with only two pairs."
   - asked L3 repeats the twin's "every grab …, even the unluckiest one". Re-word to: "Being sure means no grab can beat it, not even the worst one in the dark."
   - Update the "Sure = works for EVERY grab" pill to "Sure = no grab beats it". Re-voice both lines and re-time their cues.
2. **NICE: recap L2 says "short pairs"**, which isn't kid language. Re-word to: "With enough socks of each color, that hand is two socks for each pair you allow, plus one single per color." On screen, change the EqSplit (Composition.tsx l.728) to `that hand = 2 per pair` + `+ 1 single per color`. Keep "(if the drawer has enough socks)".
3. **NICE: traps L3 mini tray (card C).** The new red sock lands *below* the red single (glow only), so "it pairs up with a single" is never shown as a pair. When "pairs" is spoken in L3:
   - animate the red sock to sit beside the red single;
   - draw a green capsule around the two (the same `Cap` style, tone "glow") with the label "3rd pair ✓" under it at y ≈ TY+20+150;
   - keep "+1 is enough" at y 590.
4. **NICE: traps L6 card E.** The row reads "9 + 2", but the brief and the voice imply 9 + 2 = 11. Complete it as `9 + 2 = 11` (11 is the card's own choice value, so it isn't a leak).
5. **NICE: sol2 L3–L5.** The ledger still shows the 6-sock example hand (2 pairs + red + blue) while the voice talks about 8-sock and 7-sock hands.
   - Fade the example socks out at sol2 L3 "eight".
   - Or make the ledger match: at L3, 3 capsules (6 grey socks) + 2 singles. At L5, 2 capsules + 3 singles.
6. **NICE: chip collisions.** The chips touch or overlap:
   - sol1-worst L6: "5 green | 1 red | 1 blue".
   - variant-answer L3: "1 blue" overlaps "1 yellow" (Composition.tsx l.706–707, x 1290 / 1475).
   Give each chip ≥ 16 px gap: in variant-answer move "1 blue" to x 1300 and "1 yellow" to x 1500 (check the right edge stays < 1880). Do the same in sol1-worst (l.428 area).
7. **NICE: traps L5 stamp.** "sure, not fewest" (l.615, `top: 236`) crosses card D's bottom border. Use `top: 222` and `rotate(-4deg)`, or move it right of the "one more" row.
8. **NICE: sol1-worst L7 "single" labels.** The blue label is dropped a row lower than the red and green ones, so the row looks ragged. Replace the three labels with one label, "3 singles" (52 px), centred under the three slots at y ≈ 470.

## Fixed
1. done: sol1-worst L1 and asked L3 reworded and re-voiced; pill now "Sure = no grab beats it"; Cloud cue re-keyed to 'worst'.
2. done: recap L2 reworded; EqSplit now "that hand = 2 per pair" + "+ 1 single per color".
3. done: traps L3 mini tray: red single moves beside the new red sock, glow capsule + "3rd pair ✓".
4. done: card E row cue moved to "took" so "9 + 2 = 11" is complete before the line ends.
5. done: sol2 ledger fades out at "eight".
6. done: chips spaced (sol1-worst L6, variant-answer L3).
7. done: stamp top 222, rotate -4deg.
8. done: single "3 singles" label (52 px).
Meta chapters re-copied (1:03 / 2:41 / 3:47 / 4:14); words.json regenerated; all sheets read, no FAILED. Duration 276.0 s.
