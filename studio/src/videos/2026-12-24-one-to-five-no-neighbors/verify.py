"""Verify amc_practice_amc8_counting_template:c1-702: 1 to 5 in a row, no two consecutive numbers side by side."""
import sys; sys.dont_write_bytecode = True
import json, os, re, sys
from itertools import combinations, combinations_with_replacement, permutations, product
from math import comb, prod
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../../../.claude/skills/math-explainer/scripts"))
import tts
N = json.load(open(os.path.join(HERE, "narration.json")))
SC = {s["id"]: [re.sub(r"\s*<[^>]+>\s*", " ", l) for l in s["lines"]] for s in N["scenes"]}
def num(scene, i):
    """The numbers SPOKEN in a line, in order (derived from the narration, digits spoken one by one stay separate)."""
    t = re.sub(r"\bone\b", "1", tts.digits(SC[scene][i].replace("AMC 8", "AMC")), flags=re.I)
    t = re.sub(r"\btwo\b", "2", t, flags=re.I)
    W = dict(zip("three four five six seven eight nine ten".split(), range(3, 11)))
    t = re.sub(r"\b(" + "|".join(W) + r")\b", lambda m: str(W[m[1].lower()]), t, flags=re.I)
    return [int(x) for x in re.findall(r"\d+", t.replace(",", " ").replace("-digit", " "))]
def bank(qid):
    d = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json"))
    q = next(x for x in (d if isinstance(d, list) else d["questions"]) if x["id"] == qid)
    return [int(c.strip("\\()")) for c in q["choices"]], q["correct_index"]
CH, ci = bank("c1-702")
def good(ds): return ["".join(map(str, p)) for p in permutations(ds) if all(abs(a - b) != 1 for a, b in zip(p, p[1:]))]
G = good((1, 2, 3, 4, 5))
assert len(G) == 14 == CH[ci] and ci == 2 and CH == num("question", 2)
def rows(scene, i, k=5):                                                       # spoken rows of five numbers
    d = num(scene, i); return ["".join(map(str, d[j:j + k])) for j in range(0, len(d) - len(d) % k, k)]
assert rows("asked", 1) == ["13524"] and "13524" in G

# Solution 1
nb = {d: [e for e in range(1, 6) if abs(e - d) > 1] for d in range(1, 6)}
assert nb == {1: [3, 4, 5], 2: [4, 5], 3: [1, 5], 4: [1, 2], 5: [1, 2, 3]}
at = {k: [g for g in G if g[k] == "3"] for k in range(5)}
assert at[0] == ["31425", "31524", "35142", "35241"] and sorted(g[::-1] for g in at[0]) == at[4]
assert num("sol1-ends", 2) == [3, 1, 4, 2, 5, 3, 1, 5, 2, 4] and num("sol1-ends", 4) == [3, 5, 1, 4, 2, 3, 5, 2, 4, 1]
assert all({g[k - 1], g[k + 1]} == {"1", "5"} for k in (1, 2, 3) for g in at[k])
assert sorted(rows("sol1-middle", 3)) == at[1] and sorted(rows("sol1-middle", 4)) == at[2]
assert sorted(g[::-1] for g in at[1]) == at[3] and [len(at[k]) for k in range(5)] == [4, 2, 2, 2, 4]
ends, mid = 8, 6
assert len(at[0]) + len(at[4]) == ends and sum(len(at[k]) for k in (1, 2, 3)) == mid and ends + mid == 14

# Solution 2: ring 1 3 5 2 4 plus the shortcut 1-5
E = {frozenset(p) for p in combinations(range(1, 6), 2) if abs(p[0] - p[1]) > 1}
ring = num("sol2", 3)
assert ring == [1, 3, 5, 2, 4]
sides = {frozenset((ring[i], ring[(i + 1) % 5])) for i in range(5)}
assert sides < E and E - sides == {frozenset((1, 5))}
trips = {"".join(str(ring[(s + d * i) % 5]) for i in range(5)) for s in range(5) for d in (1, -1)}
cut = [g for g in G if "15" in g or "51" in g]
assert len(trips) == 10 and trips <= set(G) and set(G) - trips == set(cut) and len(cut) == 4 and all("3" in (g[0], g[-1]) for g in cut)
sp = rows("sol2", 7)
assert sp == ["31524", "35142"] and sorted(sp + [g[::-1] for g in sp]) == sorted(cut)

# Traps, as spoken
assert len(trips) == CH[0] == 10                                               # A: no shortcut
assert len(G) - len(at[2]) == CH[1] == 12                                      # B: no block in the center
assert ends + 8 == CH[3] == 16                                                 # D: middle = ends
starts = [sum(g[0] == str(d) for g in G) for d in range(1, 6)]
assert starts == [2, 3, 4, 3, 2] and 5 * starts[2] == CH[4] == 20 and [g for g in G if g[0] == "1"] == ["13524", "14253"]   # E

# Variant: 1, 3, 4, 5, 7
VS = tuple(num("variant", 0))
assert VS == (1, 3, 4, 5, 7)
V = good(VS)
assert [e for e in VS if abs(e - 4) > 1] == [1, 7] and [p for p in combinations(VS, 2) if p[1] - p[0] == 1] == [(3, 4), (4, 5)]
vf = [g for g in V if g[0] == "4"]; vl = [g for g in V if g[-1] == "4"]; vm = [g for g in V if g[0] != "4" != g[-1]]
assert len(vf) == len(vl) == 12 and len(vm) == 12 and all("147" in g or "741" in g for g in vm)
assert len(V) == 36 == num("variant-sol", 5)[0]
# Every number SPOKEN in these lines, in order, against the values derived above
def said(scene, i, *want): assert num(scene, i) == list(want), (scene, i, num(scene, i), want)
said("sol1", 2, 2, 3, 4, 3, *nb[3]); said("sol1-middle", 6, ends, mid); said("sol1-middle", 7, len(G)); said("sol2", 2, 1, *nb[1], 2, *nb[2], 3, 5)
said("sol2", 5, 5, 2, len(trips)); said("sol2", 8, len(trips), len(cut), len(G)); assert num("traps", 0)[0] == CH[0] and num("traps", 1)[0] == CH[1] and num("traps", 2)[:2] == [CH[3], 8] and num("traps", 3)[0] == CH[4]
assert all(sum(g.startswith(p) for g in vf) == 6 for p in ("41", "47")) and all(sum(b in g for g in vm) == 6 for b in ("147", "741"))
said("variant-sol", 0, 4, 1, 3, 5, *[e for e in VS if abs(e - 4) > 1]); said("variant-sol", 2, 2, 6, 12, 12, 4, 24); said("variant-sol", 3, 4, 1, 4, 7, 2); said("variant-sol", 4, 3, 5, 6, 2, 6, 12, 24, 12)
print("ok: 14 (C), variant 36")
