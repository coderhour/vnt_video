"""Verify 2026-12-24-longest-no-prime-streak: longest run of non-primes strictly between 100 and 140. correct_index 2."""
CH = [11, 12, 13, 14, 15]
isp = lambda n: n > 1 and all(n % d for d in range(2, n))
def runs(lo, hi):  # every maximal run of non-primes strictly between lo and hi
    out, cur = [], []
    for n in range(lo + 1, hi):
        if isp(n): out.append(cur); cur = []
        else: cur.append(n)
    return [r for r in out + [cur] if r]
R = runs(100, 140); best = max(R, key=len)
assert len(best) == CH[2] == 13 and best == list(range(114, 127)) and sum(len(r) == 13 for r in R) == 1
# also if 100 and 140 themselves are allowed
assert max(map(len, runs(99, 141))) == 13
# solution 1
assert 12 * 12 == 144 > 140
assert all(isp(n) != any(n % q == 0 for q in (2, 3, 5, 7, 11)) for n in range(101, 140)) and [q for q in range(12) if isp(q)] == [2, 3, 5, 7, 11]
left = [n for n in range(101, 140) if n % 2 and n % 3 and n % 5]; assert len(left) == 12
assert [n for n in left if n % 7 == 0] == [119, 133] and [n for n in left if n % 11 == 0] == [121]
P = [n for n in range(101, 140) if isp(n)]
assert P == [101, 103, 107, 109, 113, 127, 131, 137, 139] == [n for n in left if n % 7 and n % 11]
assert max(zip(P, P[1:]), key=lambda t: t[1] - t[0]) == (113, 127) and 126 - 113 == 13
# solution 2
assert all(120 % k == 0 and (120 + k) % k == 0 and (120 - k) % k == 0 for k in range(2, 7))
assert 119 == 7 * 17 and 121 == 11 * 11 and isp(113) and isp(127) and 113 == 120 - 7 and 127 == 120 + 7 and 6 + 6 + 1 == 13
assert len(range(101, 113)) == len(range(128, 140)) == 12
# traps
assert len(range(114, 128)) == CH[3] and len(range(113, 128)) == CH[4] and 126 - 114 == CH[1] and len(range(115, 126)) == CH[0]
# variant
Q = [n for n in range(51, 100) if isp(n)]
assert Q == [53, 59, 61, 67, 71, 73, 79, 83, 89, 97] and 91 == 7 * 13
V = runs(50, 100); vb = max(V, key=len)
assert vb == list(range(90, 97)) and len(vb) == 96 - 89 == 7 and sum(len(r) == 7 for r in V) == 1
print('ok: 13 (C), variant 7')
