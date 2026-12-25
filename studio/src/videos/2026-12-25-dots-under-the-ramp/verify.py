"""Checks for amc_practice_amc10_mixed_template:c1-448 (run from anywhere)."""
import json
from fractions import Fraction as F
from math import ceil, gcd, hypot
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def split(w, h):
    """Dots strictly inside a w by h rectangle: (below, on, above) its rising diagonal."""
    pts = [(x, y) for x in range(1, w) for y in range(1, h)]
    s = [sum(1 for x, y in pts if (w * y > h * x) - (w * y < h * x) == k) for k in (-1, 0, 1)]
    # the half turn swaps the two sides
    assert all((w * y < h * x) == (w * (h - y) > h * (w - x)) for x, y in pts)
    return tuple(s)


# the question, straight from the prompt (y range far past the rectangle)
ans = sum(1 for x in range(1, 100) for y in range(1, 200) if y < F(37 * x, 100))
assert ans == 1782

# solution 1
assert 99 * 36 == 3564 and 3564 // 2 == ans and split(100, 37) == (1782, 0, 1782)
assert split(5, 3) == (4, 0, 4)
assert gcd(37, 100) == 1 and not any(37 * x % 100 == 0 for x in range(1, 100))
assert F(37 * 27, 100) == F(999, 100)  # 9.99, a hair below 10

# solution 2
col = {x: ceil(F(37 * x, 100)) - 1 for x in range(1, 101)}
assert (F(37 * 10, 100), col[10]) == (F(37, 10), 3)
assert (F(37 * 30, 100), col[30]) == (F(111, 10), 11)
assert (F(37 * 70, 100), col[70]) == (F(259, 10), 25)
assert (F(37 * 50, 100), col[50]) == (F(37, 2), 18)
assert all(col[x] + col[100 - x] == 36 for x in range(1, 50))
assert 49 * 36 == 1764 and 1764 + 18 == ans == sum(col[x] for x in range(1, 100))

# wrong choices
assert 1764 + 36 == 50 * 36 == 1800
assert col[100] == 36 and ans + 36 == 1818
assert F(100 * 37, 2) == 1850

# variant: 1 <= x <= 19, 1 <= y < 12x/20
var = sum(1 for x in range(1, 20) for y in range(1, 50) if y < F(12 * x, 20))
assert var == 103 and split(20, 12) == (103, 3, 103) and 19 * 11 == 209 and 209 - 3 == 206
assert [x for x in range(1, 20) if 12 * x % 20 == 0] == [5, 10, 15]

# bank
q = None
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-448":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert str(ans) in q["choices"][q["correct_index"]] and q["correct_index"] == 1

# figure clearance: tiny grid (unit 150, dot r 16) is honest; the big one is not, so (27, 10) needs the zoom inset
assert min(abs(3 * x - 5 * y) / hypot(5, 3) for x in range(1, 5) for y in range(1, 3)) * 150 > 16 + 5
assert abs(37 * 27 - 100 * 10) / hypot(100, 37) * 15 < 1

# script and packaging limits
import sys
sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
from tts import caption
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert all(k in lines for k in n["captions"])
for l in lines:
    c = n["captions"].get(l) or caption(l, True)
    assert len(c) <= 105, c
    if __name__ == "__main__" and "-v" in sys.argv:
        print(len(c), c)
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and "1782" not in m["title"] and "0:00 The question" in m["description"]
print("ok:", ans, "variant", var, "lines", len(lines))
