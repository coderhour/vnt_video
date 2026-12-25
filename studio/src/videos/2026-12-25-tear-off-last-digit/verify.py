"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
win = lambda n: n % (n // 10) == 0

W = [n for n in range(10, 10000) if win(n)]
choices = [990, 1008, 1022, 1030, 1080]
assert len(W) == 1022 == choices[2]

# asked / split
assert not win(365) and 365 == 36 * 10 + 5 and win(48) and 48 == 4 * 12
assert all(win(n) == (n % 10 % (n // 10) == 0) for n in range(10, 10000))  # stub divides N <=> stub divides last digit

# solution 1
big = [n for n in W if n >= 100]
small = [n for n in W if n < 100]
assert len(big) == 990 == 999 - 9 and all(n % 10 == 0 for n in big)
assert big == list(range(100, 10000, 10))
rows = {a: [n % 10 for n in small if n // 10 == a] for a in range(1, 10)}
assert rows == {1: list(range(10)), 2: [0, 2, 4, 6, 8], 3: [0, 3, 6, 9], 4: [0, 4, 8], 5: [0, 5],
                6: [0, 6], 7: [0, 7], 8: [0, 8], 9: [0, 9]}
assert len(small) == 32 == 10 + 5 + 4 + 3 + 5 * 2

# solution 2
assert sum(n % 10 == 0 for n in W) == 999
by_digit = [sum(n % 10 == d for n in W) for d in range(1, 10)]
assert by_digit == [1, 2, 2, 3, 2, 4, 2, 4, 3] and sum(by_digit) == 23 and 999 + 23 == 1022
assert [n for n in W if n % 10 == 6] == [16, 26, 36, 66]

# traps
assert 990 + 18 == 1008 and sum(n % 10 in (0, n // 10) for n in small) == 18
assert all(win(n) for n in (40, 44, 12, 24, 48)) and not win(23)
assert 990 + 40 == 1030 and 990 + 90 == 1080

# variant: 10 to 2026
V = [n for n in range(10, 2027) if win(n)]
assert len(V) == 225 == 202 + 23 and max(V) == 2020 and 2020 // 10 == 202

# files
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n.get("captions", {})) <= set(lines)
m = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and "0:00 The question" in m["description"] and m["title"] == n["title"]
print("all checks pass:", len(W), "variant", len(V), "| lines", len(lines))
