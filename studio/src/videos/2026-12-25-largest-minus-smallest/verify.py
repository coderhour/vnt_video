"""Checks every number in narration.json / brief.md for amc_practice_amc10_mock_test_template:c2-064."""
import json
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def subsets(n):
    return [c for r in range(1, n + 1) for c in combinations(range(1, n + 1), r)]


S = subsets(10)
answer = sum(max(s) - min(s) for s in S)
assert len(S) == 1023 and answer == 7181

# asked + sol1-split examples
ex = [(2, 5, 9), (3, 7), (4,)]
assert [max(s) - min(s) for s in ex] == [7, 4, 0]
assert sum(map(max, ex)) == 20 and sum(map(min, ex)) == 9 and 20 - 9 == 11 == 7 + 4 + 0

# Solution 1
big = [sum(max(s) == k for s in S) for k in range(1, 11)]
small = [sum(min(s) == k for s in S) for k in range(1, 11)]
assert big == [1, 2, 4, 8, 16, 32, 64, 128, 256, 512] == small[::-1]
bigp = [k * c for k, c in enumerate(big, 1)]
smallp = [k * c for k, c in enumerate(small, 1)]
assert bigp == [1, 4, 12, 32, 80, 192, 448, 1024, 2304, 5120] and sum(bigp) == 9217 == sum(map(max, S))
assert smallp == [512, 512, 384, 256, 160, 96, 56, 32, 18, 10] and sum(smallp) == 2036 == sum(map(min, S))
assert small[6] == 8 and 9217 - 2036 == answer

# Solution 2: subsets crossing the step j -> j+1, by brute force and as (left)(right)
cross = [sum(min(s) <= j < max(s) for s in S) for j in range(1, 10)]
assert cross == [(2**j - 1) * (2 ** (10 - j) - 1) for j in range(1, 10)]
assert cross == [511, 765, 889, 945, 961, 945, 889, 765, 511]
assert [1 * 511, 3 * 255, 7 * 127, 15 * 63, 31 * 31] == cross[:5]
assert sum(cross[:4]) == 3110 and 2 * 3110 == 6220 and 6220 + 961 == answer

# Traps
choices = dict(A=2036, B=7168, C=7181, D=7191, E=9217)
assert choices["B"] == 9 * 1024 - 2 * 1024 == 9216 - 2048 == answer - 13
assert 9217 == 9216 + 1 and 2036 == 2048 - 12
assert choices["D"] == 9217 - (2036 - 10) == answer + 10

# Variant: 1..6, both ways
V = subsets(6)
vc = [sum(min(s) <= j < max(s) for s in V) for j in range(1, 6)]
assert vc == [1 * 31, 3 * 15, 7 * 7, 15 * 3, 31 * 1] == [31, 45, 49, 45, 31]
assert sum(vc) == 201 == sum(map(max, V)) - sum(map(min, V))

# Contract and packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "7181" not in meta["title"] + meta["description"] and "\n0:00 The question\n" in meta["description"]
bank = ROOT.parent / "vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json"
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-064":
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"] == [f"\\({v}\\)" for v in choices.values()] and q["correct_index"] == 2
print("ok", len(lines), "lines")
