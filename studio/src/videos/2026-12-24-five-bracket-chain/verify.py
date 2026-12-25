"""Verify 2026-12-24-five-bracket-chain (amc_practice_amc8_mock_test_template:c2-968)."""
from fractions import Fraction as F
from math import prod

# every spoken list / number below is built from the data and must appear in the captions
import json, os, sys
sys.path.insert(0, "/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts"); import tts
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
CAP = {s["id"]: " | ".join(N["captions"].get(l) or tts.caption(l, True) for l in s["lines"]) for s in N["scenes"]}
def said(scene, *parts):
    for p in parts:
        assert str(p) in CAP[scene], (scene, p, CAP[scene])
def unsaid(scenes, *parts):
    for s in scenes:
        for p in parts:
            assert str(p) not in CAP[s], (s, p)

SUP = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")
P = lambda b, e: f"{b}{str(e).translate(SUP)}"
E4 = [1, 2, 4, 8]
prd = lambda b, es: prod(b ** e + 1 for e in es)
choices = [F(5 ** 8 - 1, 4), F(5 ** 16 - 1, 6), F(5 ** 16 - 1, 4), F(5 ** 16 - 1), F(5 ** 32 - 1, 4)]; correct_index = 2
assert prd(5, E4) == choices[correct_index] and len(set(choices)) == 5
said("question", f"({P(5,8)} − 1)/4", f"({P(5,16)} − 1)/6", f"({P(5,16)} − 1)/4", f"{P(5,16)} − 1.", f"({P(5,32)} − 1)/4")
assert all(b == 2 * a for a, b in zip(E4, E4[1:])); said("asked", "1, 2, 4, 8")
# helper fact
assert 9 * 11 == 99 == 10 ** 2 - 1 and all((n - 1) * (n + 1) == n * n - 1 for n in range(-50, 50))
# chain
v = 5 - 1; assert v == 4
for e in E4:
    v *= 5 ** e + 1
    assert v == 5 ** (2 * e) - 1
    said("sol1-chain", f"{P(5, 2 * e)} − 1")
assert v == 4 * prd(5, E4)
# solution 2: every power exactly once
def powers(es):
    c = [0]
    for e in es: c = c + [x + e for x in c]
    return sorted(c)
assert powers(E4[:2]) == list(range(4)) and powers(E4[:3]) == list(range(8)) and powers(E4) == list(range(16))
Sm = sum(5 ** k for k in range(16)); assert Sm == prd(5, E4) and 5 * Sm - Sm == 5 ** 16 - 1
# traps, as spoken
assert choices[3] == 4 * prd(5, E4)
assert 6 * 26 == 156 == prd(5, [1, 2]) and 5 ** 4 - 1 == 624 and 624 // 4 == 156 and 624 / 6 == 104
assert choices[0] == prd(5, E4[:3]) and choices[4] == prd(5, E4 + [16])
# variant
V = [1, 2, 4, 8, 16]
assert prd(3, V) == F(3 ** 32 - 1, 2)
said("variant-answer", *(f"{P(3, 2 * e)} − 1" for e in V), f"({P(3,32)} − 1)/2")
unsaid(["variant"], P(3, 32)); unsaid(["intro", "asked", "sol1-tool"], P(5, 16))
assert 5 ** 1 == 5; said("asked", "5¹"); said("traps", "6 × 26 = 156", "= 624", "156", "104")
assert sum(5 ** k for k in range(4)) == prd(5, E4[:2])                          # 1 + 5 + 5² + 5³
w = 3 - 1
for e in V:
    w *= 3 ** e + 1; assert w == 3 ** (2 * e) - 1                               # the variant's folds
unsaid(["intro", "asked", "sol1-tool"], "5 − 1")
print("answer (5^16-1)/4 =", choices[2], "| variant (3^32-1)/2 =", (3 ** 32 - 1) // 2, "all checks pass")
