"""Verify 2026-12-24-divisors-7200-square-cube (amc_practice_amc8_mock_test_template:c2-179): 13, choice C."""
import json
from math import isqrt
from pathlib import Path

b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c2-179")
CH = [11, 12, 13, 14, 15]
assert q["choices"] == [r"\(%d\)" % c for c in CH] and q["correct_index"] == 2
div = lambda n: [d for d in range(1, n + 1) if n % d == 0]
is_sq = lambda n: isqrt(n) ** 2 == n
is_cu = lambda n: any(r ** 3 == n for r in range(1, 30))
def exps(n, p):
    e = 0
    while n % p == 0: n //= p; e += 1
    return e
def split(n):
    D = div(n)
    return [d for d in D if is_sq(d)], [d for d in D if is_cu(d)], [d for d in D if is_sq(d) or is_cu(d)]

N = 7200
S, K, E = split(N)
assert len(E) == 13 == CH[2] and len(S) == 12 and K == [1, 8] and [d for d in S if d in K] == [1]
assert 12 + 2 - 1 == 13
# asked
assert 3 * 3 == 9 and 2 * 2 * 2 == 8
# solution 1
assert 72 * 100 == N == 2 ** 5 * 3 ** 2 * 5 ** 2 and 72 == 8 * 9 == 2 ** 3 * 3 ** 2 and 100 == 4 * 25 == 2 ** 2 * 5 ** 2
assert [sorted({exps(d, p) for d in S}) for p in (2, 3, 5)] == [[0, 2, 4], [0, 2], [0, 2]] and 3 * 2 * 2 == 12
assert [sorted({exps(d, p) for d in K}) for p in (2, 3, 5)] == [[0, 3], [0], [0]] and not is_sq(8)
# solution 2: roots
R = [r for r in range(1, 200) if N % (r * r) == 0]
assert R == div(60) == [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60] and len(R) == 12
assert [max(exps(r, p) for r in R) for p in (2, 3, 5)] == [2, 1, 1] and 2 * 2 * 3 * 5 == 60
assert [r * r for r in R] == S and S[0] == 1 and S[-1] == 60 * 60 == 3600
assert [r for r in range(1, 200) if N % r ** 3 == 0] == [1, 2] and [d for d in K if d not in S] == [8] and 12 + 1 == 13
# traps, as spoken
S, K, _ = split(N); both = len(set(S) & set(K))
assert [len(S) - both, len(S), len(S) + len(K), len(S) + len(K) + both] == [11, 12, 14, 15] == [CH[i] for i in (0, 1, 3, 4)]
# variant: 1600
V = 1600
S, K, E = split(V)
assert V == 16 * 100 == 2 ** 6 * 5 ** 2 and 16 == 2 ** 4
assert [sorted({exps(d, p) for d in S}) for p in (2, 5)] == [[0, 2, 4, 6], [0, 2]] and len(S) == 8 == 4 * 2
assert K == [1, 8, 64] and [sorted({exps(d, p) for d in K}) for p in (2, 5)] == [[0, 3, 6], [0]]
assert [d for d in K if d in S] == [1, 64] and 64 == 8 * 8 and len(E) == 8 + 3 - 2 == 9 and 9 not in CH
print("answer 13 (C); variant 9: all checks pass")
