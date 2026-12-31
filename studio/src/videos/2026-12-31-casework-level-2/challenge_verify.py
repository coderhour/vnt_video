# Merge into .claude/skills/math-formula/challenges_verify.py. Self-contained imports.
def v_casework_level_2():
    from fractions import Fraction
    from itertools import combinations, product
    def is_one(x):
        base, exp = x * x - 5 * x + 5, x * x - 4 * x - 12
        return base != 0 and Fraction(base) ** exp == 1
    values = sum(is_one(x) for x in range(-20, 21))  # beyond this |base| > 1 and exponent > 0
    # short: 4 friends, 4 days, a pair a day, each friend exactly twice, no pair twice
    pairs = list(combinations(range(4), 2))
    schedules = sum(len(set(s)) == 4 and all(sum(f in d for d in s) == 2 for f in range(4))
                    for s in product(pairs, repeat=4))
    return values, schedules
