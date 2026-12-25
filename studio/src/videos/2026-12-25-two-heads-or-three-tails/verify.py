"""Checks for 2026-12-25-two-heads-or-three-tails (amc10_mock_test c1-497). Run from anywhere."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def winner(flips, a, b):
    """Play by the rules: 'H' if a heads in a row come first, 'T' if b tails do, None if undecided."""
    for i in range(1, len(flips) + 1):
        if flips[:i].endswith("H" * a):
            return "H"
        if flips[:i].endswith("T" * b):
            return "T"


def bounds(a, b, n=18, start=""):
    """List all 2^n continuations: exact lower and upper bound on P(heads first)."""
    c = {"H": 0, "T": 0, None: 0}
    for f in product("HT", repeat=n):
        c[winner(start + "".join(f), a, b)] += 1
    return F(c["H"], 2**n), F(c["H"] + c[None], 2**n)


def check(p, a, b, start=""):
    lo, hi = bounds(a, b, start=start)
    assert lo <= p <= hi and hi - lo < F(3, 100), (p, float(lo), float(hi))
    return lo, hi


# question: h after one heads, t after one tails
half = F(1, 2)
h, t = F(4, 5), F(3, 5)
tt = h / 2                              # after two tails
assert t == half * h + half * tt == F(3, 4) * h
assert h == half * 1 + half * t == half + F(3, 8) * h and 8 * h == 4 + 3 * h and 5 * h == 4
ans = half * h + half * t
assert ans == F(7, 10)
check(h, 2, 3, "H"), check(t, 2, 3, "T"), check(tt, 2, 3, "TT")
lo, hi = check(ans, 2, 3)
choices = [F(3, 5), F(2, 3), F(7, 10), F(3, 4), F(4, 5)]
assert [c for c in choices if lo <= c <= hi] == [F(7, 10)]  # listing alone picks the choice


def cards(b):
    """From one heads, sort the next b flips: win at once / do-over (a later heads) / all tails."""
    k = {"win": [], "again": [], "lose": []}
    for f in map("".join, product("HT", repeat=b)):
        k["win" if f[0] == "H" else "again" if "H" in f else "lose"].append(f)
    return k


k = cards(3)
assert k == {"win": ["HHH", "HHT", "HTH", "HTT"], "again": ["THH", "THT", "TTH"], "lose": ["TTT"]}
assert F(4, 4 + 1) == h
rescue = 1 - half**2                    # after a first tails, a heads comes before two more tails
assert rescue == F(3, 4) and rescue * h == t
assert 5 * h == 4 and 5 * t == 3        # ten games: 4 + 3 wins

# traps
assert choices[0] == t and choices[4] == h and choices[3] == rescue
assert F(1, 4) / (F(1, 4) + F(1, 8)) == choices[1]

# variant: two heads or FOUR tails
k = cards(4)
assert [len(k[x]) for x in ("win", "again", "lose")] == [8, 7, 1]
h4 = F(8, 9)
t4 = (1 - half**3) * h4
assert t4 == F(7, 9) and (h4 + t4) / 2 == F(15, 18) == F(5, 6)
check(h4, 2, 4, "H"), check(t4, 2, 4, "T"), check(F(5, 6), 2, 4)

# demo flips used on screen
assert winner("THTTHH", 2, 3) == "H" and winner("THTTH", 2, 3) is None
assert winner("HTHTTT", 2, 3) == "T" and winner("HTHTT", 2, 3) is None

# script and meta
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert all(l in lines for l in n.get("captions", {}))
assert all(len(n.get("captions", {}).get(l, l)) <= 105 for l in lines), [l for l in lines if len(l) > 105]
assert not any(w in " ".join(lines).lower() for w in ("obviously", "clearly", "simply"))
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and "\n0:00 The question" in m["description"] and n["title"] == m["title"]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-497" and "prompt" in o:
                return o
            o = list(o.values())
        return next(filter(None, map(find, o)), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and "7}{10}" in q["choices"][2]
print("ok:", ans, "variant 5/6,", len(lines), "lines")
