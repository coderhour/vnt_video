"""Checks for amc_practice_amc10_number_theory_template:c2-063 (smallest n = a^2 - b^2 in exactly 5 ways)."""
import json
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIMIT = 1000
CHOICES = [48, 96, 192, 240, 405]

# Brute force straight from the prompt: every a > b >= 1. The smallest gap 1 gives 2b + 1, so b <= LIMIT is enough.
ways = defaultdict(list)
for b in range(1, LIMIT):
    a = b + 1
    while a * a - b * b <= LIMIT:
        ways[a * a - b * b].append((a, b))
        a += 1
count = lambda n: len(ways[n])
first = lambda k: next(n for n in range(1, LIMIT + 1) if count(n) == k)

assert first(5) == 192 == CHOICES[2]
assert [count(n) for n in CHOICES] == [3, 4, 5, 6, 5]
assert sorted(ways[48]) == [(7, 1), (8, 4), (13, 11)]
assert sorted(ways[192]) == [(14, 2), (16, 8), (19, 13), (26, 22), (49, 47)]
assert min(n for n in range(1, LIMIT, 2) if count(n) == 5) == 405

# Factor pairs shown on screen: all pairs, and the ones that mix odd and even.
pairs = lambda n: [(d, n // d) for d in range(1, n) if n % d == 0 and d < n // d]
mixed = lambda n: [p for p in pairs(n) if sum(p) % 2]
assert pairs(48) == [(1, 48), (2, 24), (3, 16), (4, 12), (6, 8)] and mixed(48) == [(1, 48), (3, 16)]
assert pairs(96) == [(1, 96), (2, 48), (3, 32), (4, 24), (6, 16), (8, 12)] and mixed(96) == [(1, 96), (3, 32)]
assert pairs(192) == [(1, 192), (2, 96), (3, 64), (4, 48), (6, 32), (8, 24), (12, 16)]
assert mixed(192) == [(1, 192), (3, 64)]
assert len(pairs(240)) == 10 and mixed(240) == [(1, 240), (3, 80), (5, 48), (15, 16)]
assert pairs(405) == [(1, 405), (3, 135), (5, 81), (9, 45), (15, 27)] and not mixed(405)

# The three families (Solution 2).
for n in range(1, LIMIT + 1):
    want = 0 if n % 4 == 2 else len(pairs(n)) if n % 2 else len(pairs(n // 4))
    assert count(n) == want, n

# Factor counts: five different-factor pairs <=> 10 or 11 factors; smallest such numbers.
tau = [0] * 2001
for d in range(1, 2001):
    for m in range(d, 2001, d):
        tau[m] += 1
assert all((len(pairs(m)) == 5) == (tau[m] in (10, 11)) for m in range(1, 2001))
assert tau.index(10) == 48 == 2**4 * 3
assert tau.index(11) == 1024 == 2**10
assert tau[512] == 10 and 512 == 2**9
assert min(m for m in range(1, 2001, 2) if tau[m] in (10, 11)) == 405 == 3**4 * 5
assert 4 * 48 == 192 and 2 * 48 == 96 and 5 * 48 == 240

# The slide picture: 8x8 minus its 4x4 top-right corner = 4x12.
assert 8 * 8 - 4 * 4 == 4 * 12 == (8 - 4) * (8 + 4) == 48

# Variant: exactly three ways. The odd family wins, and 48 is again the trap.
assert first(3) == 45 == 3**2 * 5
assert pairs(45) == [(1, 45), (3, 15), (5, 9)] and sorted(ways[45]) == [(7, 2), (9, 6), (23, 22)]
assert min(n for n in range(4, LIMIT, 4) if count(n) == 3) == 48
assert tau.index(6) == 12 and tau.index(7) == 64

bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-063" and "prompt" in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES and q["correct_index"] == 2

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
print(f"all checks pass, {len(lines)} lines")
