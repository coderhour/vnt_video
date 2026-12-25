"""Verify 2026-12-24-lcm-three-times-gcf-18 (amc_practice_amc8_number_theory_template:c1-409).
lcm(18, n) = 3 * gcd(18, n): n = 6, 54, sum 60 (choice D). Variant lcm(20, n) = 4 * gcd: n = 5, 80, sum 85."""
import json
from math import gcd, lcm
from pathlib import Path

b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c1-409")
CH = [6, 24, 54, 60, 72]
assert q["choices"] == [r"\(%d\)" % c for c in CH] and q["correct_index"] == 3
# n divides the lcm = k * gcd <= k * m, so searching up to k * m is complete
sols = lambda m, k: [n for n in range(1, k * m + 1) if lcm(m, n) == k * gcd(m, n)]
S = sols(18, 3)
assert S == [6, 54] and sum(S) == 60 == CH[3]
# asked: nine fails
assert gcd(9, 18) == 9 and lcm(9, 18) == 18 == 2 * 9
# solution 1
F = [d for d in range(1, 19) if 18 % d == 0]
assert F == [1, 2, 3, 6, 9, 18] and len(F) == 6
assert all(gcd(n, 18) * lcm(n, 18) == n * 18 for n in range(1, 500))
assert (gcd(12, 18), lcm(12, 18)) == (6, 36) and 6 * 36 == 216 == 12 * 18
keep = [g for g in F if 3 * g * g % 18 == 0]                      # n = G*G*3/18 = G*G/6 whole
assert keep == [g for g in F if g % 6 == 0] == [6, 18]
assert [(g * g, g * g // 6) for g in keep] == [(36, 6), (324, 54)]
for g in keep:
    n = g * g // 6
    assert gcd(n, 18) == g and lcm(n, 18) == 3 * g
assert [lcm(n, 18) for n in S] == [18, 54]
# solution 2: m = Gx, n = Gy, xy = k, x and y share no factor
split = lambda m, k: [(x, k // x, m // x, m // x * (k // x)) for x in range(1, k + 1) if k % x == 0 and m % x == 0 and gcd(x, k // x) == 1]
assert split(18, 3) == [(1, 3, 18, 54), (3, 1, 6, 6)]
# traps, as spoken
assert min(S) == CH[0] and max(S) == CH[2] and 18 + min(S) == CH[1] and 18 not in S
assert sum(lcm(n, 18) for n in S) == 18 + 54 == CH[4]
# variant
V = sols(20, 4)
assert V == [5, 80] and sum(V) == 85 and 85 not in CH
assert [(x, 4 // x) for x in range(1, 5) if 4 % x == 0] == [(1, 4), (2, 2), (4, 1)] and gcd(2, 2) == 2
assert split(20, 4) == [(1, 4, 20, 80), (4, 1, 5, 5)] and lcm(20, 80) == 80 == 4 * 20 and lcm(20, 5) == 20 == 4 * 5
# sign-off: any age m has at least one n (n = 3m)
assert all(3 * m in sols(m, 3) for m in range(1, 100))
print("answer 60 (D); variant 85: all checks pass")
