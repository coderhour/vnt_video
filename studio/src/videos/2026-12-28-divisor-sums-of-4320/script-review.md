# Script review: 2026-12-28-divisor-sums-of-4320

Own answer (brute force and by hand): 2^a * 3^b with a = 0..5, b = 0 or 2: 12, choice C. Variant 3600: 5 * 2 * 2 = 20.
Changed: recap L1 said "in each divisor, every odd prime needs an even power" (false for divisors with even sums), now "for an odd sum, ...".
Added `captions` for six lines whose digit captions misread ("3 gives one plus 3, 4." is now "3 gives 1 + 3 = 4.").
Every step, wrong choice, brief coordinate and meta field checked; verify.py passes.
