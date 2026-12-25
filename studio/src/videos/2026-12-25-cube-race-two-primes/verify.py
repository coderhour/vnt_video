"""Checks every number in narration.json / brief.md for q^2 - q = p^3 - p (and the 6(q^2 - q) variant)."""
import json
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
QID = "amc_practice_amc10_number_theory_template:c4-055"

N = 5000
primes = [p for p in range(2, N) if all(p % d for d in range(2, isqrt(p) + 1))]
is_prime = lambda m: m > 1 and all(m % d for d in range(2, isqrt(m) + 1))
L = lambda q: q * q - q
R = lambda p: p**3 - p


def solve_q(v):
    """The q >= 1 with q^2 - q = v, or None."""
    q = (1 + isqrt(1 + 4 * v)) // 2
    return q if L(q) == v else None


# Brute force: solve for q exactly for every prime p < 5000 (no use of the cap).
sols = [(p, q) for p in primes if (q := solve_q(R(p))) and is_prime(q)]
assert sols == [(2, 3)]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-055":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (r := find(v)):
                    return r
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == rf"\({len(sols)}\)"

# First look.
assert [R(p) for p in (2, 3, 5)] == [6, 24, 120]
assert [L(q) for q in (3, 5, 7, 11, 13)] == [6, 20, 42, 110, 156]
assert all(L(q) < L(q + 1) for q in range(1, N))

# Solution 1: factoring, the cap on q, the comparison.
for p in primes:
    assert R(p) == (p - 1) * p * (p + 1)
for p in primes[:60]:
    for q in primes:
        if R(p) % q == 0:
            assert any(k % q == 0 for k in (p - 1, p, p + 1)) and q <= p + 1
            assert L(q) <= (p + 1) * p
assert 12 % 6 == 0 and 3 % 6 and 4 % 6
assert (5 + 1) * 5 == 30 and R(5) == 30 * 4
assert [p for p in primes if p - 1 <= 1] == [2]

# Solution 2: q > p, so q = p + 1.
for p in primes:
    assert R(p) == L(p) * (p + 1) >= 3 * L(p)
assert [(p, p + 1) for p in primes if is_prime(p + 1)] == [(2, 3)]

# Traps: (1, 1), (6, 15), (1, 0) fit but are not pairs of primes.
assert L(1) == R(1) == 0 == L(0)
assert L(15) == R(6) == 210 == 15 * 14 == 5 * 6 * 7
assert 15 > 6 + 1 and 6 % 3 == 0 and 5 % 5 == 0 and all(k % 15 for k in (5, 6, 7))

# Variant 6(q^2 - q) = p^3 - p.
var = [(p, q) for p in primes if R(p) % 6 == 0 and (q := solve_q(R(p) // 6)) and is_prime(q)]
assert var == [(5, 5)]
assert [p for p in primes if p - 1 <= 6] == [2, 3, 5, 7]
assert [R(p) for p in (2, 3, 5, 7)] == [6, 24, 120, 336]
assert [R(p) // 6 for p in (2, 3, 5, 7)] == [1, 4, 20, 56]
assert (L(2), L(3), L(5), L(8)) == (2, 6, 20, 56)

# Script limits.
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(k in lines for k in nar["captions"])
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == nar["title"] and meta["question_id"] == QID
tl = json.loads((ROOT / "studio" / "public" / HERE.name / "timeline.json").read_text())
chapters = [(s["from"] // tl["fps"], s["chapter"]) for s in tl["scenes"] if s["chapter"]]
assert "\n".join(f"{t // 60}:{t % 60:02d} {c}" for t, c in chapters) in meta["description"]
print(f"ok: answer {len(sols)}, variant {var}, {len(lines)} lines")
