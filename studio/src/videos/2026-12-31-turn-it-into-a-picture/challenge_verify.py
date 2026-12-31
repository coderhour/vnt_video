# Merge into .claude/skills/math-formula/challenges_verify.py (uses its import: math).
import math


def v_turn_it_into_a_picture():
    """challenge: |x^2 - 6x + 1| = k has exactly 4 real solutions for 7 integers k;
    short (= Example 3): square side 4, PA^2 + PB^2 = PC^2, greatest PD = 8 + 4 sqrt 2."""
    def solutions(k):  # x^2 - 6x + (1 -+ k) = 0, discriminants 32 +- 4k
        if k < 0:
            return 0
        return sum((d > 0) * 2 + (d == 0) for d in {32 + 4 * k, 32 - 4 * k})
    n = sum(solutions(k) == 4 for k in range(-100, 101))
    # each direction from D: P = D + t(cos a, sin a); the rule becomes t^2 + 16 t sin a + 32 = 0, take the larger t
    best = 0
    for i in range(3600):
        s = math.sin(math.radians(i / 10))
        disc = 64 * s * s - 32
        if disc >= 0:
            best = max(best, -8 * s + math.sqrt(disc))
    return n, best
