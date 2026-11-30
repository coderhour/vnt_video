# Merge into .claude/skills/math-formula/challenges_verify.py (uses its imports: combinations).
def v_parity():
    def prime(n):
        return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
    primes = [p for p in range(2, 50) if prime(p)]
    largest = max(max(c) for c in combinations(primes, 5) if sum(c) == 50)
    best = 0
    for evens in combinations(range(11), 5):  # 1..11: 5 evens, 6 odds; only the parity pattern matters
        pat = [0 if i in evens else 1 for i in range(11)]
        best = max(best, sum((pat[i] + pat[(i + 1) % 11]) % 2 for i in range(11)))
    return largest, best
