"""Verify 2026-12-24-product-even-sum-too (amc_practice_amc8_counting_template:c1-937). Brute force; every spoken number is computed, then looked up in its line."""
import json, re
from pathlib import Path
from fractions import Fraction as F
from itertools import product, permutations

U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10 - 2] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def fr(f): return f"{w(f.numerator)} over {w(f.denominator)}"
def lst(xs, last="and"):
    xs = [w(x) for x in xs]
    return ", ".join(xs[:-1]) + f" {last} " + xs[-1]
SC = {s["id"]: s["lines"] for s in json.loads(Path(__file__).with_name("narration.json").read_text())["scenes"]}
def say(scene, i, *parts):
    """Every part (built from COMPUTED numbers) must be spoken in line i (1-based) of the scene."""
    line = SC[scene][i - 1].lower()
    for p in parts:
        assert re.search(r"(?<![\w-])" + re.escape(p.lower()) + r"(?![\w-])", line), (scene, i, p, line)
D = range(1, 7)

CH = [F(1, 4), F(1, 3), F(1, 2), F(2, 3), F(3, 4)]; IDX = 1
R = list(product(D, D))
fit = [r for r in R if r[0] * r[1] % 2 == 0]
good = [r for r in fit if sum(r) % 2 == 0]
ANS = F(len(good), len(fit)); assert ANS == CH[IDX]
say("question", 4, *[fr(c) for c in CH])
# solution 1
odd = [d for d in D if d % 2]; even = [d for d in D if d % 2 == 0]
bad = [r for r in R if r not in fit]
assert bad == list(product(odd, odd)) and good == list(product(even, even))
say("sol1-grid", 1, "six by six", w(len(R)))
say("sol1-grid", 4, w(len(odd)) + " odd faces", lst(odd), f"{w(len(odd))} times {w(len(odd))}, {w(len(bad))} rolls")
say("sol1-grid", 5, f"{w(len(R))} minus {w(len(bad))} leaves {w(len(fit))}")
say("sol1-target", 1, w(len(fit)))
say("sol1-target", 3, lst(even, "or"), f"{w(len(even))} times {w(len(even))} is {w(len(good))} rolls")
assert len(fit) % 9 == len(good) % 9 == 0 and (len(good) // 9, len(fit) // 9) == (ANS.numerator, ANS.denominator)
say("sol1-target", 4, f"{w(len(good))} out of {w(len(fit))}", "by nine"); say("sol1-target", 5, fr(ANS), "choice " + "ABCDE"[IDX])
# solution 2: four patterns, each the same number of rolls
pat = {(a, b): [r for r in R if (r[0] % 2, r[1] % 2) == (a, b)] for a in (1, 0) for b in (1, 0)}
assert len({len(v) for v in pat.values()}) == 1 and len(pat) == 4
left = [p for p, v in pat.items() if all(r in fit for r in v)]
win = [p for p in left if all(r in good for r in pat[p])]
assert set(pat) - set(left) == {(1, 1)} and win == [(0, 0)]
say("sol2", 2, w(len(odd)) + " odd faces", w(len(even)) + " even faces", w(len(pat)) + " patterns")
nm = {1: "odd", 0: "even"}
say("sol2", 3, *[f"{nm[a]} and {nm[b]}" for a, b in pat]); say("sol2", 4, w(len(left)) + " patterns")
say("sol2", 6, f"{w(len(win))} pattern out of {w(len(left))}")
# traps
assert F(len(good), 36) == CH[0]; say("traps", 1, fr(CH[0]), f"{w(len(good))} out of {w(36)}")
es = [r for r in R if sum(r) % 2 == 0]; assert F(len(es), 36) == CH[2] and set(es) == set(bad) | set(good)
say("traps", 3, fr(CH[2])); say("traps", 4, w(len(bad)), f"{w(len(es))} out of {w(36)}")
os_ = [r for r in fit if sum(r) % 2]; assert F(len(os_), len(fit)) == CH[3]
say("traps", 5, fr(CH[3]), f"{w(len(os_))} of the {w(len(fit))}")
assert F(len(fit), 36) == CH[4]; say("traps", 6, fr(CH[4]), f"{w(len(fit))} out of {w(36)}"); say("traps", 7, w(len(fit)))
# variant
vf = [r for r in R if r[0] * r[1] % 3 == 0]; vg = [r for r in vf if sum(r) % 3 == 0]
VAR = F(len(vg), len(vf)); assert VAR not in CH
no = [d for d in D if d % 3]; th = [d for d in D if d % 3 == 0]
assert th == [3, 6] and vg == list(product(th, th)) and all((r[0] in th or r[1] in th) == (r in vf) for r in R)
say("variant-answer", 2, f"{w(len(no))} times {w(len(no))}, {w(len(no) ** 2)}", f"leaves {w(len(vf))}"); assert 36 - len(no) ** 2 == len(vf)
say("variant-answer", 4, f"{w(len(th))} times {w(len(th))}, {w(len(vg))} rolls")
say("variant-answer", 5, f"{w(len(vg))} out of {w(len(vf))}", "by four"); assert (len(vg) // 4, len(vf) // 4) == (VAR.numerator, VAR.denominator)
say("variant-answer", 6, fr(VAR))
print("answer", "ABCDE"[IDX], ANS, "| variant", VAR, "| all checks pass")
