# Merge into .claude/skills/math-formula/challenges_verify.py (needs `product` from itertools there).
from itertools import product


def v_symmetry():
    rolls = list(product(range(1, 7), repeat=2))
    from fractions import Fraction as F
    p = F(sum(b > a for a, b in rolls), len(rolls))
    ways = [(a, b) for a in range(9) for b in range(9 - a)]
    return p, sum(a > b for a, b in ways)


if __name__ == "__main__":
    print(v_symmetry())
