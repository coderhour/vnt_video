"""Checks every number in narration.json / brief.md. Run from any directory."""
import json
from fractions import Fraction as F
from itertools import chain, combinations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def best(faces, rolls):
    """Backward induction: value with 1, 2, ... rolls left."""
    vals = [F(sum(faces), len(faces))]
    for _ in range(rolls - 1):
        vals.append(sum(max(F(f), vals[-1]) for f in faces) / len(faces))
    return vals


def play(faces, k1, k2):
    """Average over every (r1, r2, r3) when keeping r1 in k1, then r2 in k2."""
    games = list(product(faces, repeat=3))
    return F(sum(a if a in k1 else b if b in k2 else c for a, b, c in games), len(games))


def every_plan(faces):
    sets = [frozenset(s) for s in chain.from_iterable(combinations(faces, r) for r in range(len(faces) + 1))]
    return {(a, b): play(faces, a, b) for a in sets for b in sets}


die = range(1, 7)
plans = every_plan(die)  # all 4096 keep/roll plans, each over all 216 games
assert max(plans.values()) == F(14, 3)
assert [p for p, v in plans.items() if v == F(14, 3)] == [(frozenset({5, 6}), frozenset({4, 5, 6}))]
assert best(die, 3) == [F(7, 2), F(17, 4), F(14, 3)]

# Bank
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json"))


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-369":
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if r := find(v):
                return r


q = find(bank)
assert q["correct_index"] == 3 and q["choices"][3] == r"\(\frac{14}{3}\)"
assert [c[8:-3] for c in q["choices"]] == ["17}{4", "9}{2", "37}{8", "14}{3", "19}{4"]

# Solution 1: six boxes
assert 1 + 2 + 3 + 4 + 5 + 6 == 21 and F(21, 6) == F(7, 2)
assert 4 + 5 + 6 == 15 and 3 * F(7, 2) == F(21, 2) and 15 + F(21, 2) == F(51, 2)
assert F(51, 2) / 6 == F(51, 12) == F(17, 4) == 4 + F(1, 4)
assert 4 < F(17, 4) < 5 and 3 < F(7, 2) < 4
assert 5 + 6 == 11 and 4 * F(17, 4) == 17 and F(11 + 17, 6) == F(28, 6) == F(14, 3)

# Solution 2: 36 games
assert (36 // 6, 24 // 6, 12 // 6) == (6, 4, 2)
assert 6 * 5 == 30 and 6 * 6 == 36 and 30 + 36 == 66 and 36 - 12 == 24
assert 4 * 15 == 60 and 24 - 12 == 12 and 2 * 21 == 42
assert 66 + 60 + 42 == 168 and F(168, 36) == F(14, 3)

# Traps
assert play(die, {4, 5, 6}, {4, 5, 6}) == F(37, 8)                                    # C: keep a first-roll 4
assert 3 * F(17, 4) == F(51, 4) and 15 + F(51, 4) == F(111, 4) and F(111, 4) / 6 == F(37, 8)
assert F(14, 3) - F(37, 8) == F(1, 24)
assert best(die, 2)[-1] == F(17, 4)                                                   # A: only two rolls
assert F(11 + 4 * 4, 6) == F(27, 6) == F(9, 2)                                        # B: 17/4 rounded to 4
assert F(19, 4) * 36 == 171 > 168                                                     # E: above the best plan

# Variant: spinner 1-4, three spins
spin = range(1, 5)
sp = every_plan(spin)
assert max(sp.values()) == F(13, 4) and best(spin, 3) == [F(5, 2), 3, F(13, 4)]
assert {tuple(sorted(a)) for (a, b), v in sp.items() if v == F(13, 4)} == {(4,), (3, 4)}  # a first 3 is a tie
assert {tuple(sorted(b)) for (a, b), v in sp.items() if v == F(13, 4)} == {(3, 4)}
assert F(10, 4) == F(5, 2) and 3 + 4 + 2 * F(5, 2) == 12 and F(12, 4) == 3 and F(3 * 3 + 4, 4) == F(13, 4)

n = json.load(open(HERE / "narration.json"))
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(x, x)) <= 110 for x in lines), [x for x in lines if len(n["captions"].get(x, x)) > 110]
meta = json.load(open(HERE.parents[3] / "videos" / HERE.name / "meta.json"))
assert len(meta["title"]) <= 60
print("ok", len(lines), "lines; title", len(meta["title"]))
