# Script review: 2026-12-24-nina-pair-by-four

Blind solve (own code) agrees with the bank, the script and the variant.

1. MUST sol1-small L3: pairs with no 4 or 8 and an odd number were covered by one example; odd-odd pairs were never dismissed, so the count of 20 was not complete. Say odd numbers bring no twos.
2. NICE intro: "does four divide evenly?" sounds as if 4 is the number being divided.

## Fixed

1. New L3 "Odd numbers bring no factor of two at all." before the old line (now L4); brief updated, assert added.
2. Now "Nina multiplies two random numbers. How often is four a factor?" (also unlike the sibling hook "Does twenty-four go in?").
