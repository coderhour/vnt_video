"""Brute-force checks for AABBBCC with no equal neighbors (38, choice B) and the AABBBBCC variant (24)."""
import json
from itertools import combinations, permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent


def words(w):
    return {"".join(p) for p in permutations(w)}


def ok(w, letters="ABC"):
    return all(c * 2 not in w for c in letters)


def fill(row, k):
    """Drop k Bs into different gaps of row -> {gap numbers (1-based): word}."""
    return {tuple(g + 1 for g in gs): "".join(("B" if i in gs else "") + (row[i] if i < len(row) else "") for i in range(len(row) + 1))
            for gs in combinations(range(len(row) + 1), k)}


GROUPS = {0: {"ACAC", "CACA"}, 1: {"ACCA", "CAAC"}, 2: {"AACC", "CCAA"}}
FORCED = {"ACAC": set(), "CACA": set(), "ACCA": {3}, "CAAC": {3}, "AACC": {2, 4}, "CCAA": {2, 4}}


def solve(k):
    rows = words("AACC")
    assert rows == set().union(*GROUPS.values()) and len(rows) == 6
    made, per = [], {}
    for n, group in GROUPS.items():
        for r in group:
            assert sum(x == y for x, y in zip(r, r[1:])) == n
            good = {g: w for g, w in fill(r, k).items() if ok(w)}
            assert set(good) == {g for g in fill(r, k) if FORCED[r] <= set(g)}
            per.setdefault(n, set()).add(len(good))
            made += good.values()
    everything = {w for w in words("AACC" + "B" * k) if ok(w)}
    assert len(made) == len(set(made)) and set(made) == everything  # each good row exactly once
    return len(everything), per


# Question, solution 1
assert solve(3) == (38, {0: {10}, 1: {6}, 2: {3}})
assert 2 * 10 + 2 * 6 + 2 * 3 == 38

# Solution 2
all_rows = words("AABBBCC")
loose = {w for w in all_rows if ok(w, "B")}
aa, cc = ({w for w in loose if c * 2 in w} for c in "AC")
assert (len(loose), len(aa), len(cc)) == (60, 12, 12)
assert aa & cc == {"BAABCCB", "BCCBAAB"} and 60 - 12 - 12 + 2 == 38

# Hook ("most of the time") and trap sums
assert len(all_rows) == 210 and 210 - 38 == 172 > 105
apart_a = [r for r in words("AACC") if ok(r, "A")]
assert sorted(apart_a) == ["ACAC", "ACCA", "CACA"] and 3 * 10 == 30
assert 2 * 10 + 2 * 6 + 2 * 5 == 42

# Variant
assert solve(4) == (24, {0: {5}, 1: {4}, 2: {3}})

# Every finished row drawn in brief.md
assert fill("ACAC", 3)[1, 2, 3] == "BABCBAC"
assert fill("ACAC", 3)[1, 3, 5] == "BACBACB"
assert fill("ACCA", 3)[1, 3, 4] == "BACBCBA"
assert fill("AACC", 3)[1, 2, 4] == "BABACBC"
assert fill("AACC", 3)[1, 4, 5] == "BAACBCB" and not ok("BAACBCB")
assert fill("ACCA", 3)[1, 2, 5] == "BABCCAB" and not ok("BABCCAB")
assert fill("ACAC", 4)[1, 2, 3, 5] == "BABCBACB"
assert fill("ACCA", 4)[1, 2, 3, 5] == "BABCBCAB"
assert fill("AACC", 4)[1, 2, 3, 4] == "BABABCBC"
assert ok("BABCBAC") and ok("BACBACB") and ok("BACBCBA") and ok("BABACBC")
assert ok("BABCBACB") and ok("BABCBCAB") and ok("BABABCBC")
assert "AACBBCB" in all_rows and not ok("AACBBCB")

# Bank
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")


def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c5-001" and "prompt" in x:
            return x
        x = list(x.values())
    if isinstance(x, list):
        return next((r for r in map(find, x) if r), None)


if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert "38" in q["choices"][q["correct_index"]]

lines = [t for s in json.loads((HERE / "narration.json").read_text())["scenes"] for t in s["lines"]]
assert len(lines) <= 60
print("all checks pass;", len(lines), "lines")
