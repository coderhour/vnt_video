# Merge into .claude/skills/math-formula/challenges_verify.py (before CHECKS). "closest to" questions: return the
# choice value nearest the exact answer, so the shared checker matches the marked letter.
def v_estimate():
    def near(x, vals):
        return min(vals, key=lambda v: abs(v - x))
    sec = 100 * 365 * 24 * 3600
    P = math.prod(F(2 * k - 1, 2 * k) for k in range(1, 51))
    return (near(sec, [3e7, 3e8, 3e9, 3e10, 3e11]),
            near(P, [F(1, 10000), F(1, 100), F(8, 100), F(1, 2), F(1)]))
