"""Verify amc_practice_amc8_mock_test_template:c2-480 (mean 10, median 12, only mode 14). Run: python3 verify.py"""
import json, os, sys
from itertools import product, combinations_with_replacement as cwr
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, "../../../../.claude/skills/math-explainer/scripts"))
import tts
N = json.load(open(H + "/narration.json"))
CAPS = {s["id"]: [N["captions"].get(t) or tts.caption(t, True) for t in s["lines"]] for s in N["scenes"]}


def said(scene, *parts):
    """Every computed part must be in the captions of that scene."""
    text = " ".join(CAPS[scene])
    for p in parts:
        assert str(p) in text, (scene, p, text)


CHOICES = [1, 3, 4, 5, 6]
CORRECT_INDEX = 2

def lists(mean, median, mode):
    """All sorted lists of five positive whole numbers with that mean and median, and `mode` as the only mode."""
    tot, out = 5 * mean, []
    for a in range(1, median + 1):
        for b in range(a, median + 1):
            for d in range(median, tot):
                e = tot - a - b - median - d
                if e < d:
                    break
                t = (a, b, median, d, e)
                if all(t.count(mode) > t.count(x) for x in set(t) - {mode}) and mode in t:
                    out.append(t)
    return out


txt = lambda t: ", ".join(map(str, t))


def solve(mean, median, mode):
    L = lists(mean, median, mode)
    assert all(t[3] == t[4] == mode for t in L)  # both upper spots are forced
    return L, max(L)


L, best = solve(10, 12, 14)
# independent dumber search
dumb = [t for t in cwr(range(1, 50), 4) if t[2] == 12 and 50 - sum(t) >= t[3]]
dumb = [t + (50 - sum(t),) for t in dumb]
dumb = [t for t in dumb if [x for x in set(t) if t.count(x) == max(map(t.count, t))] == [14]]
assert sorted(dumb) == sorted(L)
assert best[0] == CHOICES[CORRECT_INDEX] == 4
left = 50 - 12 - 14 - 14
assert left == 10
said("sol1-forced", "add to 50", "add to 40", "leaves 10")
said("sol1-split", "Check: " + txt(best), "add to 50", "Four!")
assert "Four" not in " ".join(sum((CAPS[k] for k in ("intro", "asked", "try1", "sol1-forced")), []))

# the smaller of two numbers adding to 10 is at most 5; 5 + 5 ties with 14, 14
assert max(min(a, left - a) for a in range(1, left)) == 5
tie = (5, 5, 12, 14, 14)
assert sum(tie) == 50 and tie.count(5) == tie.count(14) == 2 and tie not in L
# Solution 2, from the top: smallest 6 needs at least 12 for two numbers
assert 6 + 6 == 12 > left and left - 5 == 5 and left - 4 == 6
# Traps
assert best[1] == CHOICES[4] and {t[0]: t for t in L}[1] and {t[0] for t in L} >= {1, 3}
for a in (1, 3):
    said("traps", txt(next(t for t in L if t[0] == a)))
# Variant
VL, vb = solve(14, 16, 19)
assert vb == (7, 9, 16, 19, 19)
said("variant-answer", "make 70", "add to 54", "leaves 16", "Seven!", "Check: " + txt(vb))
assert 5 * 14 == 70 and 16 + 19 + 19 == 54 and 70 - 54 == 16 == 8 + 8
print("OK", L, "variant", VL)
