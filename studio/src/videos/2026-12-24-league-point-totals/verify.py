"""Five teams, round robin 3/1/0: how many possible grand totals?"""
import json, os, itertools
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(HERE + "/narration.json"))
SC = {s["id"]: s["lines"] for s in N["scenes"]}
def bank(b, q):
    j = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_{b}_template.json"))
    x = next(x for x in (j if isinstance(j, list) else j["questions"]) if x["id"] == q)
    return [c.strip("\\()") for c in x["choices"]], x["correct_index"]
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return U[n // 1000] + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def says(scene, i, *parts):
    "the derived numbers / words are spoken in this order in that line"
    t, p = SC[scene][i].lower(), 0
    for x in parts:
        x = w(x) if isinstance(x, int) else x.lower()
        k = t.find(x, p); assert k >= 0, (scene, i, x, t); p = k + len(x)
def totals(n, win, tie=1):
    games = list(itertools.combinations(range(n), 2)); res = set(); by = {}
    for out in itertools.product(range(3), repeat=len(games)):   # 3^10 = 59049 seasons
        p = [0] * n
        for (a, b), o in zip(games, out):
            if o == 2: p[a] += tie; p[b] += tie
            else: p[(a, b)[o]] += win
        res.add(sum(p)); by.setdefault(out.count(2), set()).add(sum(p))
    return len(games), sorted(res), by
g, t, by = totals(5, 3)
ch, ci = bank("counting", "c1-343")
assert int(ch[ci]) == len(t) == 11 and ci == 1
assert g == 5 * 4 // 2 == 10 and t == list(range(2 * g, 3 * g + 1))
assert all(by[k] == {3 * g - k} for k in range(g + 1))      # the total depends only on the ties
says("question", 4, *map(int, ch))
says("sol1-games", 1, 5, 4, 5 * 4, g)
says("sol1-ties", 0, g, 3, max(t)); says("sol1-ties", 1, 2, 3, min(by[1])); says("sol1-ties", 2, 2, min(by[2]))
says("sol1-ties", 3, g, 2, min(t)); says("sol1-ties", 5, 0, 1, 2, max(by)); says("sol1-ties", 7, len(t))
says("sol2", 1, 2, 3, g, min(t), max(t)); says("sol2", 4, min(t), max(t), max(t) - min(t), len(t))
# traps
says("traps", 0, g); assert g == int(ch[0]) == len(t) - 1
twice = len(range(0, 5 * 4 + 1)); assert twice == int(ch[3]); says("traps", 1, twice, 5 * 4, 0, 5 * 4)
assert min(t) == int(ch[2]) and max(t) == int(ch[4]); says("traps", 2, min(t)); says("traps", 3, max(t))
# variant: 4 teams, win 4
g2, v, by2 = totals(4, 4)
says("variant-answer", 0, 4, 3, 12, g2); says("variant-answer", 1, g2, g2, 4, max(v))
says("variant-answer", 3, *sorted(v, reverse=True), g2); says("variant-answer", 5, len(v))
assert len(v) == 7 and by2[g2] == {12} and all(x % 2 == 0 for x in v)
print("ok", len(t), v)
