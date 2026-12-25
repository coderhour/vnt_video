"""Checks every number used in narration.json / brief.md. Run from anywhere."""
import json
from pathlib import Path


def land(n):
    return n + sum(map(int, str(n)))


# bank question by brute force (land(n) > n, so starts above 200 can't matter)
hit = {land(n) for n in range(1, 1000)}
miss = [k for k in range(1, 101) if k not in hit]
assert miss == [1, 3, 5, 7, 9, 20, 31, 42, 53, 64, 75, 86, 97]
CHOICES = [9, 11, 12, 13, 14]
assert len(miss) == CHOICES[3] == 13
assert land(15) == 21 and 20 not in hit

# solution 1: rows by tens digit
rows = {a: [land(10 * a + b) for b in range(10) if a or b] for a in range(10)}
for a, r in rows.items():
    assert all(y - x == 2 for x, y in zip(r, r[1:])) and all(v % 2 == a % 2 for v in r)
    assert all(land(10 * a + b) == 11 * a + 2 * b for b in range(10) if a or b)
ends = {a: (r[0], r[-1]) for a, r in rows.items()}
assert ends == {0: (2, 18), 2: (22, 40), 4: (44, 62), 6: (66, 84), 8: (88, 106),
                1: (11, 29), 3: (33, 51), 5: (55, 73), 7: (77, 95), 9: (99, 117)}
assert [m for m in miss if m % 2 == 0] == [20, 42, 64, 86]
assert [m for m in miss if m % 2 and m > 9] == [31, 53, 75, 97]

# solution 2: count the hits, no repeats
assert min(rows[a + 2][0] - rows[a][0] for a in range(8)) == 20 and max(r[-1] - r[0] for r in rows.values()) == 18
starts = [n for n in range(1, 1000) if land(n) <= 100]
assert starts == [*range(1, 80), *range(80, 87), 90]
assert len(starts) == 79 + 7 + 1 == 87 == len({land(n) for n in starts})
assert max(land(n) for n in range(1, 80)) == 95
assert (land(80), land(86), land(90), land(91)) == (88, 100, 99, 101)

# traps
assert sum(m % 2 for m in miss) == 9
assert sum(m <= 80 for m in miss) == 11 and [m for m in miss if m > 80] == [86, 97]
assert len(miss) - 1 == 12 and len(miss) + 1 == 14 and 86 + 8 + 6 == 100

# variant
assert next(k for k in range(101, 1000) if k not in hit) == 108
assert [land(n) for n in (87, 88, 89)] == [102, 104, 106]
assert [land(n) for n in (91, 92, 93, 94)] == [101, 103, 105, 107]
assert [land(n) for n in range(100, 110)] == list(range(101, 120, 2)) and land(110) == 112

# script limits
here = Path(__file__).resolve().parent
scenes = json.loads((here / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60, len(lines)
caps = json.loads((here / "narration.json").read_text())["captions"]
assert set(caps) <= set(lines), set(caps) - set(lines)
assert max(len(caps.get(l, l)) for l in lines) <= 125
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "13" not in meta["title"] + meta["description"]
print("ok", len(miss), "variant 108, lines:", len(lines), "title:", len(meta["title"]))
