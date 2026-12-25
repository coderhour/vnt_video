"""Verify amc_practice_amc8_mock_test_template:c2-211 (mean 7, median 8, one mode 9). Run: python3 verify.py"""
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


CHOICES = [1, 2, 3, 4, 5]
CORRECT_INDEX = 3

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


L, best = solve(7, 8, 9)
# independent dumber search
dumb = [t + (35 - sum(t),) for t in cwr(range(1, 35), 4) if t[2] == 8 and 35 - sum(t) >= t[3]]
dumb = [t for t in dumb if [x for x in set(t) if t.count(x) == max(map(t.count, t))] == [9]]
assert sorted(dumb) == sorted(L)
assert best[0] == CHOICES[CORRECT_INDEX] == 4
left = 35 - 8 - 9 - 9
assert left == 9 and 5 + 5 > left
said("sol1-forced", "add to 35", "add to 26", "leaves 9")
said("sol1-split", "Check: " + txt(best), "add to 35", "Four!")
assert "Four" not in " ".join(sum((CAPS[k] for k in ("intro", "asked", "try1", "sol1-forced")), []))

# Solution 2: gaps from the mean
gaps = [x - 7 for x in best]
assert gaps == [-3, -2, 1, 2, 2] and sum(gaps) == 0 and sum(g for g in gaps if g > 0) == 5
assert min(max(x, 5 - x) for x in range(-20, 30)) == 3  # every split has one number at least 3 below
assert [x for x in range(-20, 30) if max(x, 5 - x) == 3] == [2, 3]
said("sol2", "2 below 7 is 5", "3 below 7 is 4", "5 above in all")
# Traps
assert best[1] == CHOICES[4]
by = {t[0]: t for t in L}
assert set(by) == {2, 3, 4}
said("traps", txt(by[3]), txt(by[2]))
one = (1, left - 1, 8, 9, 9)
assert sum(one) == 35 and one.count(8) == one.count(9) == 2 and one not in L
said("traps", txt(one))
# Variant
VL, vb = solve(11, 12, 15)
assert vb == (6, 7, 12, 15, 15)
assert 5 * 11 == 55 and 12 + 15 + 15 == 42 and 55 - 42 == 13 and 7 + 7 == 14 > 13
said("variant-answer", "make 55", "add to 42", "leaves 13", "Six!", "Check: " + txt(vb))
print("OK", L, "variant", VL)
