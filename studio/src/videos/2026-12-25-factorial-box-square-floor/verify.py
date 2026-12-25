"""Checks every number in narration.json / brief.md. Question amc_practice_amc10_number_theory_template:c4-097."""
import json
from math import factorial as f, isqrt, sqrt
from pathlib import Path

sq = lambda n: isqrt(n) ** 2 == n
v2 = lambda n: (n & -n).bit_length() - 1
pairs = lambda c, N=400: [(isqrt(f(y) + c), y) for y in range(1, N) if sq(f(y) + c)]

# answer, brute force; the proofs below cover all larger y
assert pairs(2024) == [(45, 1)]
ANSWER = 1

# solution 1: factors of two
assert 12 == 2 * 2 * 3 and 144 == 12**2 == 2**4 * 9
assert all(v2(n * n) == 2 * v2(n) for n in range(1, 5000))
assert 2024 == 8 * 253 and 253 % 2 == 1
assert [v2(n) for n in (2, 4, 6)] == [1, 2, 1] and f(6) == 720 == 8 * 90 and v2(f(5)) == 3
assert 720 + 2024 == 2744 == 8 * 343
for y in range(6, 200):
    assert f(y) % 16 == 0 and v2(f(y) + 2024) == 3
assert [f(y) + 2024 for y in range(1, 6)] == [2025, 2026, 2030, 2048, 2144]
assert (45**2, 46**2, 47**2) == (2025, 2116, 2209)
assert 45**2 < 2026 < 2030 < 2048 < 46**2 < 2144 < 47**2

# solution 2: remainders by 3
assert {n * n % 3 for n in range(3)} == {0, 1}
assert all((3*k + s)**2 == 9*k*k + s*6*k + 1 for k in range(1, 50) for s in (1, -1))
assert 2024 == 3 * 674 + 2
assert all((f(y) + 2024) % 3 == 2 for y in range(3, 200))

# traps
assert (-45)**2 == 2025
assert [round(sqrt(f(y) + 2024)) for y in range(1, 6)] == [45, 45, 45, 45, 46]
assert [round(sqrt(f(y) + 2024), 2) for y in range(1, 6)] == [45.0, 45.01, 45.06, 45.25, 46.3]

# variant x^2 = y! + 3
assert pairs(3) == [(2, 1), (3, 3)]
assert all((f(y) + 3) % 3 == 0 for y in range(3, 200))
assert {n * n % 10 for n in range(10)} == {0, 1, 4, 5, 6, 9}
assert all((f(y) + 3) % 10 == 3 for y in range(5, 200))
assert [f(y) + 3 for y in range(1, 5)] == [4, 5, 9, 27]

bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c4-097": return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)
if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == rf"\({ANSWER}\)"

nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
print("all checks pass,", len(lines), "lines")
