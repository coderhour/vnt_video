"""Verify every number in the "5 red, 5 blue, red never behind" video (run: python3 verify.py)."""
import json
import re
from fractions import Fraction as F
from itertools import combinations
from math import comb, factorial
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = ROOT.parent / "vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json"
CHOICES = [F(1, 32), F(1, 18), F(1, 6), F(1, 5), F(1, 2)]
CORRECT_INDEX = 2

if BANK.exists():
    q = next(x for x in json.loads(BANK.read_text())["questions"] if x["id"] == "c1-794")
    assert [F(*map(int, re.findall(r"\d+", c))) for c in q["choices"]] == CHOICES
    assert q["correct_index"] == CORRECT_INDEX


def first_below(order, up="R"):
    """Draw number (1-based) where the other colour first leads `up`, or None."""
    lead = 0
    for i, c in enumerate(order, 1):
        lead += 1 if c == up else -1
        if lead < 0:
            return i
    return None


def orders(r, b):
    return ["".join("R" if i in s else "B" for i in range(r + b)) for s in combinations(range(r + b), r)]


def split(r, b):
    o = orders(r, b)
    return [x for x in o if not first_below(x)], [x for x in o if first_below(x)]


def swap(order, k):
    return order[:k].translate(str.maketrans("RB", "BR")) + order[k:]


def by_draws(r, b, lead=0):
    """Exact chance, marble by marble, without assuming colour orders are equally likely."""
    if lead < 0:
        return F(0)
    if r + b == 0:
        return F(1)
    return (F(r, r + b) * by_draws(r - 1, b, lead + 1) if r else 0) + (F(b, r + b) * by_draws(r, b - 1, lead - 1) if b else 0)


# --- Answer ---
good, bad = split(5, 5)
assert (len(good), len(bad), len(good) + len(bad)) == (42, 210, 252)
assert by_draws(5, 5) == F(42, 252) == F(1, 6) == CHOICES[CORRECT_INDEX]
assert 10 * 9 * 8 * 7 * 6 == 30240 and factorial(5) == 120 and 30240 // 120 == 252

# --- Grid: x = reds, y = blues, dots with y > x are 0 ---
g = {}
for y in range(6):
    for x in range(6):
        g[x, y] = 0 if y > x else 1 if y == 0 else g[x - 1, y] + g[x, y - 1]
ROWS = [[1, 1, 1, 1, 1, 1], [1, 2, 3, 4, 5], [2, 5, 9, 14], [5, 14, 28], [14, 42], [42]]
assert [[g[x, y] for x in range(y, 6)] for y in range(6)] == ROWS

# --- Swap: bad 5R5B orders <-> all 6R4B orders ---
image = [swap(o, first_below(o)) for o in bad]
assert sorted(image) == sorted(orders(6, 4)) and len(set(image)) == 210
assert all(swap(i, first_below(i, "B")) == o for i, o in zip(image, bad))   # swapping back returns the order
assert 10 * 9 * 8 * 7 // 24 == 210 == comb(10, 4) and factorial(4) == 24 and 252 - 210 == 42
DEMO = "RBBRRBRBRB"                                                       # the bad order drawn on screen
assert DEMO in bad and first_below(DEMO) == 3 and swap(DEMO, 3) == "BRRRRBRBRB"
assert swap(DEMO, 3).count("R") == 6
WALK = "RBRRBRBRBB"                                                       # the good sample walk
assert WALK in good

# --- Traps ---
allo = good + bad
assert F(sum(o[0] == "R" for o in allo), 252) == F(1, 2) and first_below("RBB") == 3
assert F(42, 210) == F(1, 5)
no_ties = [o for o in good if all(o[:k].count("R") > o[:k].count("B") for k in range(1, 10))]
assert len(no_ties) == 14 == g[4, 4] and F(14, 252) == F(1, 18)
assert F(1, 2) ** 5 == F(1, 32) and first_below("RRBR") is None

# --- Variant: 4 red, 3 blue ---
vg, vb = split(4, 3)
assert (len(vg), len(vb)) == (14, 21) and 7 * 6 * 5 // 6 == 35 and g[4, 3] == 14
assert len(orders(5, 2)) == 21 == 7 * 6 // 2
assert sorted(swap(o, first_below(o)) for o in vb) == sorted(orders(5, 2))
assert by_draws(4, 3) == F(14, 35) == F(2, 5) and F(2, 5) not in CHOICES + [F(3, 5), F(1, 4)]

# --- Script format ---
n = json.loads((HERE / "narration.json").read_text())
lines = [ln for s in n["scenes"] for ln in s["lines"]]
assert len(lines) <= 58, len(lines)
assert [ln for ln in lines if "Vantee" in ln] == ["Hi, I'm Vantee."]
for s in n["scenes"]:
    assert s.get("kind") != "pause" or s["hold"] == 5
for ln in lines:
    cap = re.sub(r"<[^>]+>\s*", "", ln)
    assert len(cap) <= 95, (len(cap), cap)
    assert not re.search(r"\d", cap.replace("AMC 10", "")), cap
    assert not re.search(r"\b(obviously|clearly|simply)\b", cap, re.I), cap
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60
assert meta["question_id"] == "amc_practice_amc10_counting_template:c1-794"

print("answer 1/6 (choice C): 42 good, 210 bad, 252 orders; variant 14/35 = 2/5;", len(lines), "lines; all checks pass")
