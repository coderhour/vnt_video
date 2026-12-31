# Merge into .claude/skills/math-formula/challenges_verify.py (uses its import: math).
import math


def v_whole_first():
    """challenge: 3t + 2d + c = 19, t + 2d + 3c = 13, whole-dollar prices: t + d + c;
    short (= Example 3): quarter circle radius 12 and right triangle with leg 12, non-shared parts equal: the height."""
    sums = {t + d + c for t in range(1, 20) for d in range(1, 20) for c in range(1, 20)
            if 3 * t + 2 * d + c == 19 and t + 2 * d + 3 * c == 13}
    assert len(sums) == 1

    def gap(h, n=20000):  # orange - blue by midpoint strips
        xs = [(i + .5) * 12 / n for i in range(n)]
        return sum(math.sqrt(144 - x * x) - h * (1 - x / 12) for x in xs) * 12 / n
    h = (math.pi * 12 ** 2 / 4) / (12 / 2)  # whole areas equal
    assert abs(gap(h)) < 1e-3
    return sums.pop(), h
