"""Verify amc_practice_amc8_arithmetic_template:c1-140 (three rounded prices). Run: python3 verify.py"""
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


CHOICES = [1249, 1299, 1347, 1350, 1449]  # cents
CORRECT_INDEX = 2
usd = lambda c: f"${c // 100}.{c % 100:02d}"
rnd = lambda c: (c + 50) // 100  # exactly 50 cents rounds up
assert [rnd(x) for x in (410, 440, 449, 450)] == [4, 4, 4, 5]


def best(n, total):
    """Brute force over every price in cents: reach[r] = largest total of the prices whose rounded sum is r."""
    reach = {0: 0}
    for _ in range(n):
        new = {}
        for r, t in reach.items():
            for c in range(0, 100 * total + 50):
                k = r + rnd(c)
                if k <= total:
                    new[k] = max(new.get(k, -1), t + c)
        reach = new
    return reach[total]


ans = best(3, 12)
assert ans == CHOICES[CORRECT_INDEX]
# most one price can be above its rounded value
over = max(c - 100 * rnd(c) for c in range(0, 3000))
assert over == 49 and all(max(c for c in range(5000) if rnd(c) == d) == 100 * d + over for d in range(40))
said("sol1-one", usd(410), usd(440), usd(449), usd(450), f"{over} cents above")
assert ans == 1200 + 3 * over
said("sol1-three", f"3 × {over} = {3 * over} cents", usd(3 * over), usd(ans) + ". Choice C!")
for ex in ([449] * 3, [249, 449, 649]):
    assert sum(ex) == ans and sum(map(rnd, ex)) == 12
    said("sol1-three", *map(usd, ex))
assert usd(ans) not in " ".join(sum((CAPS[k] for k in ("intro", "asked", "try1", "sol1-one")), []))

# Solution 2: extra cents shared by three prices
for c, each, ok in ((CHOICES[4], 83, False), (CHOICES[3], 50, False), (CHOICES[2], 49, True)):
    extra = c - 1200
    assert extra == 3 * each and (each <= over) == ok
    said("sol2", usd(c), f"{extra} cents above", f"{each} cents")

    # "at least one price is <each> cents or more above": the smallest possible maximum of three shares
    assert min(max(x, y, extra - x - y) for x in range(-50, 260) for y in range(-50, 260)) == each
said("sol2", "at least one price is 83 cents or more", "at least one price is 50 cents or more")

# Traps
assert 1200 + 3 * 50 == CHOICES[3] and rnd(450) == 5 and 3 * rnd(450) == 15
assert 1200 + over == CHOICES[0]
assert 1300 - 1 == CHOICES[1] and ans > 1300
said("traps", "D, " + usd(CHOICES[3]), "A, " + usd(CHOICES[0]), "B, " + usd(CHOICES[1]), "E, " + usd(CHOICES[4]), "$15, not $12")

# Variant: five items, rounded prices add to $30
v = best(5, 30)
assert v == 3000 + 5 * over == 3245 and 5 * 649 == v and 5 * rnd(649) == 30
said("variant-answer", f"5 × {over} = {5 * over} cents", usd(5 * over), usd(v), usd(649))
print("OK", usd(ans), "variant", usd(v))
