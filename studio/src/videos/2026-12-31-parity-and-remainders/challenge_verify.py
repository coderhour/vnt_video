# Merge into .claude/skills/math-formula/challenges_verify.py (standalone: no imports needed).
def v_parity_and_remainders():
    def prime(n):
        return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
    sums = [5 * p + 120 for p in range(2, 20000) if all(prime(p + 12 * i) for i in range(5))]
    assert len(sums) == 1  # above 5 one of the five is always a multiple of 5
    roots = {a * a: a for a in range(1, 44)}
    four = {a + b + c + roots[r] for a in range(1, 44) for b in range(1, a + 1) for c in range(1, b + 1)
            if (r := 1920 - a * a - b * b - c * c) in roots}
    assert len(four) == 1
    return sums[0], four.pop()
