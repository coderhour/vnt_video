"""2026-12-25-three-boxes-smallest-first: brute force plus every number in the script."""
import json
from itertools import permutations, product
from pathlib import Path


def fills(n, k=3):
    return list(product(range(k), repeat=n))


def full(ways, k=3):
    return [w for w in ways if len(set(w)) == k]


def mins(w, k=3):
    return [w.index(b) for b in range(k)]


# --- Main question: brute force over all 3^8 fillings ---
allw = fills(8)
noempty = full(allw)
good = [w for w in noempty if mins(w) == sorted(mins(w))]
assert len(good) == 966
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-117":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r:
                    return r
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(966\)"

# --- Example on screen ---
boxes = [{1, 3, 6}, {2, 8}, {4, 5, 7}]
assert sorted(x for b in boxes for x in b) == list(range(1, 9))
assert [min(b) for b in boxes] == [1, 2, 4]
assert sum([min(b) for b in p] == [1, 2, 4] for p in permutations(boxes)) == 1

# --- Solution 1 ---
assert len(allw) == 3**8 == 6561
assert all(sum(b not in w for w in allw) == 2**8 == 256 for b in range(3))
assert 3 * 256 == 768 and 6561 - 768 == 5793
assert sum(len(set(w)) == 1 for w in allw) == 3
assert len(noempty) == 5793 + 3 == 5796
splits = {}
for w in noempty:
    key = frozenset(frozenset(i for i in range(8) if w[i] == b) for b in range(3))
    splits.setdefault(key, []).append(w)
assert all(len(v) == 6 and sum(mins(w) == sorted(mins(w)) for w in v) == 1 for v in splits.values())
assert len(splits) == 5796 // 6 == 966 and 5796 % 6 == 0

# --- Solution 2: the table, checked against brute force on rule-following fillings ---
T = {(1, 1): 1, (1, 2): 0, (1, 3): 0}
for n in range(2, 9):
    T[n, 1] = 1
    T[n, 2] = 2 * T[n - 1, 2] + 1
    T[n, 3] = 3 * T[n - 1, 3] + T[n - 1, 2]
for n in range(1, 9):
    for k in (1, 2, 3):
        assert T[n, k] == sum(len(set(w)) == k and mins(w, k) == sorted(mins(w, k)) for w in fills(n, k))
assert [T[n, 2] for n in range(2, 8)] == [1, 3, 7, 15, 31, 63]
assert [T[n, 3] for n in range(3, 9)] == [1, 6, 25, 90, 301, 966]
assert 3 * 301 + 63 == 966

# --- Traps ---
assert 5796 // 3 == 1932 and T[7, 3] == 301

# --- Variant: balls 1-6, only min(A) < min(B) ---
v = full(fills(6))
assert 3**6 == 729 and 3 * 2**6 == 192 and 729 - 192 + 3 == 540 == len(v)
assert sum(mins(w)[0] < mins(w)[1] for w in v) == 540 // 2 == 270

print("all checks pass")
