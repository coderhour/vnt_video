"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from math import gcd, isqrt, lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
square = lambda n: isqrt(n) ** 2 == n


def solve(total):
    return [(gcd(a, total - a), a, total - a) for a in range(1, total // 2 + 1) if square(lcm(a, total - a))]


# Main question: every working pair has gcd 13
assert solve(1001) == [(13, 169, 832), (13, 325, 676)]
CHOICES = [1, 7, 11, 13, 77]
assert CHOICES[3] == max(g for g, *_ in solve(1001))
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-063":
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert "1001" in q["prompt"] and q["correct_index"] == 3
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES

# Solution 1
assert 7 * 11 * 13 == 1001
assert [d for d in range(1001, 0, -1) if 1001 % d == 0] == [1001, 143, 91, 77, 13, 11, 7, 1]
assert (11 * 13, 1001 // 143) == (143, 7) and (7 * 13, 1001 // 91) == (91, 11)
assert (7 * 11, 1001 // 77) == (77, 13) and 11 + 2 == 13 and (11 * 2) % 7
assert 13 + 64 == 1001 // 13 == 77 and gcd(13, 64) == 1 and 8 * 8 == 64
assert (13 * 13, 13 * 64, 169 + 832) == (169, 832, 1001)
assert gcd(169, 832) == 13 and lcm(169, 832) == 13 * 13 * 64 == 104 ** 2 == 10816

# Solution 2: x*y must be a multiple of g; only 13 and below leave a big enough product
best = lambda s: max((x * (s - x) for x in range(1, s)), default=0)
assert best(13) == 6 * 7 == 42 < 77
assert best(11) == 30 < 91 and best(7) == 12 < 143 and best(1) == 0
assert [x * (13 - x) for x in range(1, 7)] == [12, 22, 30, 36, 40, 42]
assert 25 + 52 == 77 and gcd(25, 52) == 1 and (13 * 25, 13 * 52) == (325, 676)
assert lcm(325, 676) == 13 * 25 * 52 == 130 ** 2 == 16900

# Traps
assert (77 * 4, 77 * 9, 308 + 693) == (308, 693, 1001) and gcd(308, 693) == 77
assert lcm(308, 693) == 77 * 36 == 2772 and not square(2772)
assert max(gcd(a, 1001 - a) for a in range(1, 1001)) == 143
assert gcd(143, 858) == 143 and 143 + 858 == 1001 and lcm(143, 858) == 858 and not square(858)

# Variant
assert solve(255) == [(15, 75, 180)]
assert 3 * 5 * 17 == 255
assert [(d, 255 // d) for d in range(255, 14, -1) if 255 % d == 0] == [(255, 1), (85, 3), (51, 5), (17, 15), (15, 17)]
assert 15 * 5 * 12 == 900 == 30 ** 2 == lcm(75, 180) and 75 + 180 == 255

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert max(len(l) for l in lines) <= 106, max(lines, key=len)
assert sum("Vantee" in l for l in lines) == 1
print("all checks pass,", len(lines), "lines")
