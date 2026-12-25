"""Checks for 2026-12-25-rotate-digits-by-seven (bank amc_practice_amc10_number_theory_template:c4-125)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def spin(a, b, c):
    return b, c, a


def val(t):
    return 100 * t[0] + 10 * t[1] + t[2]


def versions(n):
    t = (n // 100, n // 10 % 10, n % 10)
    return [val(t), val(spin(*t)), val(spin(*spin(*t)))]


def works(d, lo=100):
    return [n for n in range(lo, 1000) if all(v % d == 0 for v in versions(n))]


# main + intro
assert works(7) == [700, 707, 770, 777]
assert sum(n % 7 == 0 for n in range(100, 1000)) == 128
# asked
assert versions(714) == [714, 147, 471] and 714 == 7 * 102 and 147 == 7 * 21 and 471 == 7 * 67 + 2
assert versions(700) == [700, 7, 70]
# solution 1
assert versions(168)[1] == 681 == 1680 - 1000 + 1 == 1680 - 999
assert 999 == 7 * 142 + 5
for n in range(1000):
    v = versions(n)
    for i in range(3):
        assert v[(i + 1) % 3] == 10 * v[i] - 999 * (v[i] // 100)
assert [d for d in range(10) if d % 7 == 0] == [0, 7]
assert [versions(n) for n in (700, 707, 770, 777)] == [[700, 7, 70], [707, 77, 770], [770, 707, 77], [777, 777, 777]]
# solution 2
assert 100 == 98 + 2 and 10 == 7 + 3 and 98 % 7 == 0
for n in range(1000):
    a, b, c = n // 100, n // 10 % 10, n % 10
    s = [2 * a + 3 * b + c, 2 * b + 3 * c + a, 2 * c + 3 * a + b]
    assert all((x - y) % 7 == 0 for x, y in zip(s, versions(n)))
    t = a + b + c
    assert sum(s) == 6 * t
    r = [x - t for x in s]
    assert r == [a + 2 * b, b + 2 * c, c + 2 * a]
    assert r[0] - 2 * r[1] == a - 4 * c and a - 4 * c + 4 * r[2] == 9 * a
# traps
assert [n for n in works(7) if min(versions(n)) >= 100] == [777]
assert len([n for n in works(7) if n % 10 == 0]) == 2 and len([n for n in works(7) if n != 777]) == 3
assert works(7, 0) == [0, 7, 70, 77, 700, 707, 770, 777]
assert 999 % 3 == 0 and versions(126) == [126, 261, 612] and all(v % 3 == 0 for v in versions(126))
# variant
v4 = works(4)
assert len(v4) == 18 == 2 * 3 * 3 and v4 == [n for n in range(400, 1000) if set(str(n)) <= set("048")]
assert versions(480) == [480, 804, 48] == [4 * 120, 4 * 201, 4 * 12]
assert versions(126) == [3 * 42, 3 * 87, 3 * 204]

# bank + packaging
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json").read_text())
q = next(q for q in bank["questions"] if q["id"] == "c4-125")
assert q["choices"][q["correct_index"]] == r"\(4\)" and q["correct_index"] == 3
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == n["title"]
print("ok", len(lines), "lines; answer D = 4; variant 18")
