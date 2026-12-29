# Review: 2026-12-24-parity-zigzag-digits

Own brute force: 1125 (odd-first 625, even-first 500), variant 225 (125 + 100), 1250 / 125 zero-led fakes when 0 may lead. 3470, 3434, 4721 fit; 0347 takes turns but starts with 0.
Slot counts 5·5·5·5, 4·5·5·5, 9·5·5·5, 1·5·5·5, 5·5·5, 4·5·5, 9·5·5 all right.

1. MUST traps A: the example 4721 is complete for only ~0.5 s before the scene changes. Fix: tiles start on "four" in quick steps, hold until D's value is said.
2. MUST traps D: 0347 is complete for ~1 s. Fix: hold it through "Zero in front", the next picture starts on "then".
3. MUST traps B: the correct 5 shows ~1.4 s. Fix: start on "has five", hold until E's value is said.
4. MUST asked:1 "can't start with 0" shows < 1 s. Fix: start on "can't", hold until "repeat".
5. MUST recap: "then add" ~1.1 s and "never 0 here" < 1 s. Fix: hold the first picture until "which place", the banned 0 comes on "place".
6. MUST sol2:4 the row reads "9 × 5 × 5 × 5 = 9" for a second, a false equation. Fix: "= 9 ×" comes together, then 125.
7. MUST sol2:2 the word "even" touches the border of its tile. Fix: wider tile.
8. NICE patterns:2 card "each number fits ONE pattern" is false for numbers that don't take turns. Fix: "each one we want fits ONE pattern".
9. NICE traps B: "500 + 500 = 1000" stays up beside the corrected 5. Fix: it leaves when the 5 arrives.
10. NICE trap chips: red strike on a red chip looks like cut-off letters. Fix: dark strike.
11. NICE question card leaves "even?" alone on line 2. Fix: narrower card.
12. NICE equations: no space after × and + ("5 ×5", "625 +500"). Fix: space in EqSplit.
13. NICE even-first: the struck 0 sits higher than 2 4 6 8; "0 is OK here" doesn't point at its slot. Fix: align it, chip says "place 3: 0 is OK".
14. NICE traps:2 the row of 5s sits right on top of its equation. Fix: move the equations down.

Checked, fine: the sol2 card at y 715 (equation ends ~680, card 715-820, two-line caption starts ~848).

## Fixed

1. 4721 complete from just after "four", held until D's value (~2.8 s).
2. 0347 held until "then" (~2 s); the 0-odd-even-odd row starts there, its factors come on their words.
3. The green 5 comes on "has five" and stays until E's value (~2 s).
4. "can't start with 0" comes on "can't", held until "repeat".
5. Recap: first picture held until "which place"; banned 0 and its label come on "place" (both ~2 s).
6. "= 9 ×" comes together, then 125.
7. Branch tiles 165 px wide.
8. Card says "each one we want fits ONE pattern".
9. 500 + 500 = 1000 leaves when the 5 arrives.
10. Dark strike on the trap chips.
11. Question cards 1240-1340 px wide, even text weight before the highlight.
12. Space after × and + in EqSplit.
13. Struck 0 aligned; chip says "place 3: 0 is OK".
14. Equations at y 470 / 590.
