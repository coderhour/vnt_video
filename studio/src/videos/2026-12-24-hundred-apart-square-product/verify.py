"""Checks for 2026-12-24-hundred-apart-square-product (bank amc_practice_amc10_number_theory_template:c1-636)."""
import json
from math import gcd, isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def sq(x):
    return x >= 0 and isqrt(x) ** 2 == x


def brute(d):
    """All n >= 1 with n(n+d) square. For even d, m <= n+d/2-1 forces d^2/4 >= 2n+d-1, so n <= d*d covers everything."""
    return [n for n in range(1, d * d + 1) if sq(n * (n + d))]


def halves(d):
    """Solution 1, h = d/2 even: (n+h)^2 - m^2 = h^2, both factors even, halves u*v = h^2/4 and u+v = n+h."""
    h = d // 2
    assert d % 4 == 0
    t = h * h // 4
    return {(u, t // u): u + t // u - h for u in range(1, isqrt(t) + 1) if t % u == 0}


# main
assert brute(100) == [80, 576] and sum(brute(100)) == 656
assert halves(100) == {(1, 625): 576, (5, 125): 80, (25, 25): 0}
assert 80 * 180 == 14400 == 120**2
assert 576 * 676 == (24 * 26) ** 2 == 624**2 and 24**2 == 576 and 26**2 == 676
assert not sq(1 * 101) and 2 * 8 == 16 and not sq(2) and not sq(8)
# the p, q pairs: only even-even ones give a whole n
for p in range(1, 51):
    if 2500 % p == 0:
        q = 2500 // p
        assert ((p + q) % 2 == 0) == (p % 2 == 0 and q % 2 == 0)
# picture: rectangle n x (n+100) = square (n+50) minus 50 x 50; drawn with n = 120, which is not a solution
for n in range(1, 500):
    assert n * (n + 100) == (n + 50) ** 2 - 2500
assert not sq(120 * 220)

# solution 2: n = g a^2, n + 100 = g b^2 with g = gcd, leftovers coprime squares 100/g apart
found = {}
for g in [d for d in range(1, 101) if 100 % d == 0]:
    gap = 100 // g
    for a in range(1, 60):
        for b in range(a + 1, 60):
            if b * b - a * a == gap and gcd(a, b) == 1:
                found[g] = (a * a, b * b, g * a * a)
assert found == {4: (144, 169, 576), 20: (4, 9, 80)}
gaps = [100 // g for g in range(1, 101) if 100 % g == 0]
assert sorted(gaps) == [1, 2, 4, 5, 10, 20, 25, 50, 100]
assert [x for x in gaps if x % 2 == 0 and x % 8 == 0] == [] and sorted(x for x in gaps if x % 2) == [1, 5, 25]
assert all((k * k) % 8 == 1 for k in range(1, 200, 2))
assert gcd(80, 180) == 20 and gcd(576, 676) == 4

# traps
assert 576 + 50 == 626 and (626 + 130) - 50 == 706

# variant: gap 36
assert brute(36) == [12, 64] and sum(brute(36)) == 76
assert halves(36) == {(1, 81): 64, (3, 27): 12, (9, 9): 0}
assert 12 * 48 == 24**2 and 64 * 100 == 80**2

# bank + packaging
q = next(q for q in json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json").read_text())["questions"] if q["id"] == "c1-636")
assert "656" in q["choices"][q["correct_index"]]
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == n["title"]
print("ok", len(lines), "lines; answer D = 656; variant 76")
