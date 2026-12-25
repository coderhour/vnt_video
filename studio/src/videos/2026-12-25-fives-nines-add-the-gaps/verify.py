"""Checks every number in narration.json / brief.md for 5a + 9b (and the 4, 7 variant)."""
import json
from pathlib import Path


def works(n, p, q):
    return any((n - q * b) % p == 0 for b in range(n // q + 1))


def gaps(p, q, top=500):
    return [n for n in range(1, top) if not works(n, p, q)]


def column_gaps(p, q):
    """{starter: [numbers above it in its column]} for the table with p columns."""
    out = {}
    for k in range(1, p + 1):
        col = list(range(k, 500, p))
        start = next(n for n in col if works(n, p, q))
        assert all(works(n, p, q) for n in col if n >= start)
        out[start] = [n for n in col if n < start]
    return out


# Main question
g = gaps(5, 9)
assert g == [1, 2, 3, 4, 6, 7, 8, 11, 12, 13, 16, 17, 21, 22, 26, 31]
assert sum(g) == 200 and len(g) == 16 and max(g) == 31 == 5 * 9 - 5 - 9
choices, correct = [169, 200, 231, 256, 465], 1
assert choices[correct] == sum(g)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())["questions"] if q["id"] == "c1-507")
    assert q["correct_index"] == correct and [int(c.strip("\\()")) for c in q["choices"]] == choices

# Solution 1
assert column_gaps(5, 9) == {36: [1, 6, 11, 16, 21, 26, 31], 27: [2, 7, 12, 17, 22], 18: [3, 8, 13], 9: [4], 5: []}
assert [(9 * b - 1) % 5 + 1 for b in range(1, 6)] == [4, 3, 2, 1, 5]  # column of b nines
assert (8 * 3, 12 * 5, 16 * 7) == (24, 60, 112) == (3 + 8 + 13, 2 + 7 + 12 + 17 + 22, sum(range(1, 32, 5)))
assert 4 + 24 + 60 + 112 == 200

# Solution 2
assert all(works(n, 5, 9) for n in range(32, 500))
assert [31 - 9 * b for b in range(4)] == [31, 22, 13, 4] and all(n % 5 for n in (31, 22, 13, 4))
assert (32, 33, 34, 35, 36) == (5 + 27, 15 + 18, 25 + 9, 35, 4 * 9)
by_nines = [[n for n in range(9 * b, 32, 5) if n] for b in range(4)]
assert by_nines == [[5, 10, 15, 20, 25, 30], [9, 14, 19, 24, 29], [18, 23, 28], [27]]
assert [sum(r) for r in by_nines] == [105, 95, 69, 27]
assert sorted(sum(by_nines, [])) == [n for n in range(1, 32) if works(n, 5, 9)]
assert sum(range(1, 32)) == 31 * 16 == 496 and 105 + 95 + 69 + 27 == 296 and 496 - 296 == 200

# Traps
assert 200 - 31 == 169 and 200 + 31 == 231 and 16 * 16 == 256 and sum(range(1, 31)) == 465
assert sum(n < 16 for n in g) == 10 and sum(n > 16 for n in g) == 5 and 16 in g

# Variant
assert sum(gaps(4, 7)) == 66
assert column_gaps(4, 7) == {21: [1, 5, 9, 13, 17], 14: [2, 6, 10], 7: [3], 4: []}
assert (6 * 3, 9 * 5, 3 + 18 + 45) == (18, 45, 66)

# Script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok", len(lines), "lines")
