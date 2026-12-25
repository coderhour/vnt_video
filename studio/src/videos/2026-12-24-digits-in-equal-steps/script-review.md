# Script review: 2026-12-24-digits-in-equal-steps

Blind solve (own code, before opening the files) agrees with the bank, the script and the variant.

1. **MUST** traps L2: the voice stated the slip as fact (no bank note for D) and the caption said something else. Fix: voice now says "is what you'd get if you let in ...", same as the caption.
2. **NICE** sol2 L2: caption "It's 1357" did not match the voice. Fix: both say "That gives 1357".
3. **NICE** sol1 captions: "1 to 6. 6 numbers." runs two numbers together. Fix: the counts are words in those three captions.
4. **NICE** meta description: "go up or down" leaves out step zero. Fix: "digits in equal steps, like 1357 or 5555".

## Fixed
1. traps L2: voice now says "is what you'd get if you let in ...", same as the caption.
2. sol2 L2: both say "That gives 1357".
3. sol1 captions: the counts are words in those three captions.
4. meta description: "digits in equal steps, like 1357 or 5555".

lint.py OK, verify.py passes.
