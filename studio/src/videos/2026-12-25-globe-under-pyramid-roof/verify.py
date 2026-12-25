"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, math
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def gaps(p, box, roof=4, half=3):
    """Exact distances from p to floor, 4 walls, 4 roof faces (3-4-5 slope: 4|x| + 3z = 3*top)."""
    x, y, z = p
    top = box + roof
    return [z, half-x, half+x, half-y, half+y] + [(3*top - 4*s - 3*z)/F(5) for s in (x, -x, y, -y)]


def biggest(box):
    """All centers on a grid of step 1/4, any position in the solid; then halve the step around the best.
    The smallest gap is a concave function, so this closes in on the true maximum."""
    f = lambda p: min(gaps(p, box))
    best = max(product([F(i, 4) for i in range(-12, 13)], [F(i, 4) for i in range(-12, 13)], [F(i, 4) for i in range(4*(box+4)+1)]), key=f)
    step = F(1, 8)
    while step > F(1, 2000):
        new = max((tuple(c+d*step for c, d in zip(best, ds)) for ds in product((-2, -1, 0, 1, 2), repeat=3)), key=f)
        best, step = (new, step) if f(new) > f(best) else (best, step/2)
    return f(best)


# roof-gap formula against raw geometry: face through (3,-3,2), (3,3,2), (0,0,6)
n = (F(4, 5), 0, F(3, 5))
assert sum(a*a for a in n) == 1
assert len({sum(a*b for a, b in zip(n, v)) for v in [(3, -3, 2), (3, 3, 2), (0, 0, 6)]}) == 1

# main question
r = F(9, 4)
assert biggest(2) == r == F(3, 5)*(6-r) and 5*r == 18-3*r and r < 3
g = gaps((0, 0, r), 2)
assert g[0] == r and g[5:] == [r]*4 and g[1:5] == [3]*4
T = (F(9, 5), F(18, 5))                       # touching point on the roof, in the slice
assert (T[0]-0)**2 + (T[1]-r)**2 == r*r and 4*T[0]+3*T[1] == 18 and 2 < T[1] < 6

choices = [F(3, 2), F(2), F(9, 4), F(18, 7), F(3)]
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c2-128": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (q := find(v)): return q
q = find(json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json").read_text()))
assert choices.index(r) == q["correct_index"] == 2

# solution 2: roof stretched to the floor
half = 3 + F(3, 2)
assert half == F(9, 2) and half**2 + 6**2 == F(15, 2)**2
assert half*6 == 27 and 9 + 2*F(15, 2) == 24 and F(27, 12) == r

# traps
assert F(3, 5)*(4-F(3, 2)) == F(3, 2)          # A: pyramid part alone
assert min(gaps((0, 0, F(2)), 2)) == 2 and gaps((0, 0, F(2)), 2)[5] == F(12, 5)  # B fits, room left
assert F(3, 4)*(6-F(18, 7)) == F(18, 7)        # D
assert gaps((0, 0, F(3)), 2)[5] == F(9, 5) < 3  # E pokes through the roof

# variant: box height 5
v = F(27, 8)
assert v == F(3, 5)*(9-v) and 5*v == 27-3*v and v > 3
assert biggest(5) == 3 and gaps((0, 0, F(3)), 5)[5] == F(18, 5)


def view(p, t=math.radians(25), e=math.radians(20)):
    x, y, z = map(float, p)
    return (round(x*math.cos(t)-y*math.sin(t), 3), round(z*math.cos(e)+(x*math.sin(t)+y*math.cos(t))*math.sin(e), 3))
SQ = {"front": (-3, -3), "right": (3, -3), "back": (3, 3), "left": (-3, 3)}
VIEW = {f"{k} z={z}": view((*p, z)) for z in (0, 2, 5) for k, p in SQ.items()}
VIEW |= {"top 6": view((0, 0, 6)), "top 9": view((0, 0, 9)), "center": view((0, 0, r)), "center v": view((0, 0, 3))}

# script and packaging
n = json.loads((HERE/"narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
assert sum("Vantee" in l for l in lines) == 1
meta = json.loads((ROOT/"videos"/HERE.name/"meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question" in meta["description"] and meta["question_id"].endswith("mock_test_template:c2-128")
print("ok", len(lines), "lines; title", len(meta["title"]), "| longest caption", max(len(n["captions"].get(l, l)) for l in lines))
print(VIEW)
