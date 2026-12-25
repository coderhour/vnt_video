"""Verify amc10_geometry c1-614: hexagon ABCDEF on a circle, P on arc AB, PA + PB = 2, find PD + PE = 4 + 2 root 3 (index 3)."""
import json, math
from pathlib import Path

R3 = math.sqrt(3)
HERE = Path(__file__).resolve().parent
SLUG = HERE.name
near = lambda a, b, e=1e-9: abs(a - b) < e

# ---- figure: unit circle, y up, same orientation as the bank figure ----
ANG = dict(zip("ABCDEF", (90, 150, 210, 270, 330, 390)))
pt = lambda d: (math.cos(math.radians(d)), math.sin(math.radians(d)))
V = {k: pt(a) for k, a in ANG.items()}

def lengths(theta, total):
    """All six lengths PA..PF (and the side) scaled so that PA + PB = total."""
    P = pt(theta)
    raw = {k: math.dist(P, v) for k, v in V.items()}
    k = total / (raw["A"] + raw["B"])
    return {n: k * r for n, r in raw.items()}, k      # radius 1 = side 1, so side = k

# ---- main question: every spot on the arc gives the same sum ----
ANSWER = 4 + 2 * R3
CHOICES = [2 + R3, 2 + 2 * R3, 4 * R3, ANSWER, 8]
for i in range(1001):
    L, s = lengths(90 + 60 * i / 1000, 2)
    assert near(L["D"] + L["E"], ANSWER)
    assert near(L["D"], R3 * L["A"] + 2 * L["B"]) and near(L["E"], 2 * L["A"] + R3 * L["B"])   # sol2 rules
    assert near(s * L["D"], L["A"] * R3 * s + L["B"] * 2 * s)                                 # Ptolemy on APBD
    assert near(s * L["E"], L["A"] * 2 * s + L["B"] * R3 * s)                                 # Ptolemy on APBE
    assert max(L["A"], L["B"]) < min(L["C"], L["F"]) + 1e-9 and max(L["C"], L["F"]) < min(L["D"], L["E"]) + 1e-9  # near two / far two
    assert L["D"] <= 2 * s + 1e-9 and 2 * s <= 4 + 1e-9                                       # no line is longer than 4

bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json").read_text())
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-614" and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)): return r
q = find(bank)
assert [i for i, c in enumerate(CHOICES) if near(c, ANSWER)] == [q["correct_index"]] == [3]

# ---- solution 1: P at A ----
L, s = lengths(90, 2)
assert near(L["A"], 0) and near(L["B"], 2) and near(s, 2) and near(L["D"], 4) and near(L["E"], 2 * R3)
assert near(math.dist(V["A"], (0, 0)), math.dist(V["A"], V["B"]))     # radius = side
AD, DE, AE = (2 * math.dist(V[a], V[b]) for a, b in ("AD", "DE", "AE"))
assert near(AD**2, 16) and near(DE**2, 4) and near(AE**2, 12) and near(AE**2 + DE**2, AD**2)  # right angle at E
for a, b, m in (("A", "D", 2), ("B", "E", 2), ("B", "D", R3), ("A", "E", R3), ("A", "C", R3), ("A", "F", 1)):
    assert near(math.dist(V[a], V[b]), m)

# ---- traps ----
assert near(CHOICES[4], 4 + 4) and near(CHOICES[2], 2 * R3 + 2 * R3)
assert near(CHOICES[1], 2 + 2 * R3) and near(CHOICES[0] * 2, ANSWER)

# ---- variant: PA + PB = 5, find PC + PF ----
for i in range(1001):
    L, s = lengths(90 + 60 * i / 1000, 5)
    assert near(L["C"] + L["F"], 5 + 5 * R3)
    assert near(L["C"], L["A"] + R3 * L["B"]) and near(L["F"], R3 * L["A"] + L["B"])
L, s = lengths(90, 5)
assert near(s, 5) and near(L["F"], 5) and near(L["C"], 5 * R3)

# ---- screen coordinates used in Composition.tsx (R0, CEN) ----
def scr(theta, r=255, c=(450, 485)):
    x, y = pt(theta); return round(c[0] + r * x), round(c[1] - r * y)
SCREEN = {k: scr(a) for k, a in ANG.items()} | {"P": scr(115)}
if __name__ == "__main__": print(SCREEN, "variant P", scr(130), "R at A", round(255 * 2 / lengths(115, 2)[1], 1))
assert SCREEN == {"A": (450, 230), "B": (229, 358), "C": (229, 612), "D": (450, 740), "E": (671, 613), "F": (671, 358), "P": (342, 254)}
assert scr(130) == (286, 290) and round(255 * 2 / lengths(115, 2)[1]) == 264

# ---- script and packaging ----
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, max(lines, key=len)
meta = json.loads((HERE.parents[3] / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("all checks passed;", len(lines), "lines")
