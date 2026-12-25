"""Brute-force checks for ALFALFA (answer 48, C) and the FREEZER variant (96)."""
import json
from itertools import combinations, permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def words(w):
    return {"".join(p) for p in permutations(w)}


def apart(w, *letters):
    return all(c * 2 not in w for c in letters)


def fill(row, a, k=3):
    """All words made by dropping k copies of a into different gaps of row."""
    out = []
    for gaps in combinations(range(len(row) + 1), k):
        out.append("".join((a if i in gaps else "") + (row[i] if i < len(row) else "") for i in range(len(row) + 1)))
    return out


def solve(word, a, b):
    everything = words(word)
    good = {w for w in everything if apart(w, a, b)}
    rows = words(word.replace(a, ""))
    loose = {r for r in rows if apart(r, b)}
    touch = rows - loose
    per_loose = {sum(apart(w, a, b) for w in fill(r, a)) for r in loose}
    per_touch = {sum(apart(w, a, b) for w in fill(r, a)) for r in touch}
    made = [w for r in rows for w in fill(r, a) if apart(w, a, b)]
    assert len(made) == len(set(made)) and set(made) == good  # each good word exactly once
    a_ok = {w for w in everything if apart(w, a)}
    return len(good), rows, loose, touch, per_loose, per_touch, len(a_ok), len(a_ok - good)


good, rows, loose, touch, pl, pt, a_ok, bad = solve("ALFALFA", "A", "L")
assert loose == {"LFLF", "LFFL", "FLFL"} and touch == {"LLFF", "FLLF", "FFLL"}
assert (len(rows), pl, pt, a_ok, bad, good) == (6, {10}, {6}, 60, 12, 48)
assert 3 * 10 + 3 * 6 == 60 - 3 * 4 == 48
assert apart("ALFALFA", "A", "L")
# words drawn on screen (see brief.md): (row, word, follows both rules)
for row, w, ok in (("LFLF", "ALFALFA", True), ("LLFF", "ALALFAF", True), ("FLLF", "AFLALFA", True),
                   ("LLFF", "ALLFAFA", False), ("LLFF", "LLAFAFA", False)):
    assert w in fill(row, "A") and apart(w, "A") and apart(w, "L") == ok, w
for row, w in (("RFRZ", "ERFERZE"), ("RRFZ", "ERERFEZ")):
    assert w in fill(row, "E") and apart(w, "E", "R"), w
# the 10 and 6 gap sets, and the glued rows
assert len(list(combinations(range(5), 2))) == 10 and len(list(combinations(range(4), 2))) == 6
glued = [w for r in words("BFF") for w in fill(r, "A")]
assert len(words("BFF")) == 3 and len(glued) == len(set(glued)) == 12
# slot centres in the brief: 120 px tiles never overlap
assert all(b - a == 140 for xs in [[400, 540, 680, 820, 960, 1100, 1240, 1380, 1520]] for a, b in zip(xs, xs[1:]))
# wrong choices: 30 loose rows only, 36 six ways each, 60 ignores L rule, 72 adds the bad ones
assert (3 * 10, 6 * 6, 6 * 10, 60 + 12) == (30, 36, 60, 72)

good, rows, loose, touch, pl, pt, a_ok, bad = solve("FREEZER", "E", "R")
assert (len(rows), len(loose), len(touch), pl, pt, a_ok, bad, good) == (12, 6, 6, {10}, {6}, 120, 24, 96)
assert not apart("FREEZER", "E", "R")

q = next(x for x in json.loads((HERE / "narration.json").read_text())["scenes"] if x["id"] == "sol1-total")
assert "forty-eight" in q["lines"][-1]
print("all checks pass: 48 (C), variant 96")
