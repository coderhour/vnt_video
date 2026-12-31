# Merge into .claude/skills/math-formula/challenges_verify.py (uses its import: math).
def v_clever_substitution():
    # x + y + xy = 5 gives y = (5 - x) / (1 + x); scan the circle x^2 + y^2 = 14 for sign changes
    f = lambda x: x * x + ((5 - x) / (1 + x)) ** 2 - 14
    sums, n = set(), 80_000
    xs = [-4 + 8 * (k + 0.37) / n for k in range(n)]
    for a, b in zip(xs, xs[1:]):
        if f(a) * f(b) < 0:
            for _ in range(60):
                m = (a + b) / 2
                a, b = (m, b) if f(a) * f(m) > 0 else (a, m)
            sums.add(round(a + (5 - a) / (1 + a), 6))
    assert len(sums) == 1
    s = sums.pop()
    # floor equation: x^2 = 12n - 20 on [n, n + 1), only x from 2 to 10 is possible
    squares = [12 * k - 20 for k in range(2, 11) if math.isqrt(12 * k - 20) == k]
    return round(s), sum(squares)
