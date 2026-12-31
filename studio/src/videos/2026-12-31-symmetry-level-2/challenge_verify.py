# Merge into .claude/skills/math-formula/challenges_verify.py. Self-contained imports.
def v_symmetry_level_2():
    """challenge: A(7,1), P on the x-axis, Q on y = x: least perimeter of APQ (numeric search, no reflection);
    short (= Example 3): 4 red + 10 blue cards, average position of the second red (all 1001 rows)."""
    from fractions import Fraction as F
    from itertools import combinations
    from math import dist
    A = (7, 1)
    f = lambda p, q: dist(A, (p, 0)) + dist((p, 0), (q, q)) + dist((q, q), A)  # convex in (p, q)

    def low(g, a, b):  # ternary search
        for _ in range(100):
            m, n = a + (b - a) / 3, b - (b - a) / 3
            a, b = (a, n) if g(m) < g(n) else (m, b)
        return g((a + b) / 2)
    best = low(lambda p: low(lambda q: f(p, q), -20, 20), -20, 20)
    rows = list(combinations(range(1, 15), 4))
    return round(best, 9), F(sum(r[1] for r in rows), len(rows))
