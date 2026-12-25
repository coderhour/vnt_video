"""Checks for 2026-12-25-same-digits-base-nine: every number in the script and brief."""
import json
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def val(ds, b):
    a, m, c = ds
    return a * b * b + m * b + c


def good(b, limit):
    """Three-digit strings with digits < b whose base-10 value minus base-b value is at most limit."""
    return [d for d in product(range(b), repeat=3) if d[0] and val(d, 10) - val(d, b) <= limit]


# --- the question, by brute force, against the bank
hits = good(9, 60)
assert len(hits) == 198
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c1-219":
                return x
            x = list(x.values())
        if isinstance(x, list):
            return next((r for r in map(find, x) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(198\)" and q["correct_index"] == 2

# --- intro and the worked example
assert val((1, 0, 0), 10) == 100 and val((1, 0, 0), 9) == 81
assert val((2, 5, 7), 9) == 162 + 45 + 7 == 214 and 257 - 214 == 43 == 19 * 2 + 5

# --- solution 1
line = [d for d in product(range(9), repeat=3) if d[0]]
gap = {d: val(d, 10) - val(d, 9) for d in line}
assert all(gap[d] == 19 * d[0] + d[1] for d in line)
rows = {a: [b for b in range(9) if 19 * a + b <= 60] for a in range(1, 9)}
assert rows == {1: list(range(9)), 2: list(range(9)), 3: [0, 1, 2, 3], **{a: [] for a in range(4, 9)}}
assert (19 + 8, 38 + 8, 19 * 3, 19 * 4) == (27, 46, 57, 76) and (9 + 9 + 4) * 9 == 198

# --- solution 2: gaps never drop along the line; position = base-9 value
gs = [gap[d] for d in line]
assert gs == sorted(gs) and line[:198] == hits
assert hits[-1] == (3, 3, 8) and gap[3, 3, 8] == 60 and line[198] == (3, 4, 0) and gap[3, 4, 0] == 61
every = list(product(range(9), repeat=3))
assert all(every.index(d) == val(d, 9) for d in ((1, 0, 0), (3, 4, 0), (2, 5, 7)))
assert val((3, 4, 0), 9) == 243 + 36 == 279 and 279 - 81 == 198

# --- traps: which middle digits are kept when the first digit is 3
for kept, choice in (({1, 2}, 180), ({0, 1, 2}, 189), ({0, 1, 2, 3}, 198), ({0, 1, 2, 3, 4}, 207), ({0, 1, 2, 3, 4, 5}, 216)):
    assert (18 + len(kept)) * 9 == choice
assert [57 + b for b in range(9)] == list(range(57, 66))

# --- variant: base 8, at most 80
v = good(8, 80)
assert len(v) == 104 == (8 + 5) * 8 and val((2, 5, 0), 8) - 64 == 104
assert all(val(d, 10) - val(d, 8) == 36 * d[0] + 2 * d[1] for d in product(range(8), repeat=3))
assert 36 + 14 == 50 and 72 + 2 * 4 == 80 and 36 * 3 == 108 and {d[1] for d in v if d[0] == 2} == {0, 1, 2, 3, 4}

# --- script format
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
shown = [nar["captions"].get(l, l) for l in lines]
assert all(len(c) <= 100 for c in shown), [c for c in shown if len(c) > 100]
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print(f"all checks pass, {len(lines)} lines")
