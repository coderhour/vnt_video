"""Verify 2026-11-17-grapes-quarter-plus-one (amc_practice_amc8_arithmetic_template:c1-974).

Four kids, one at a time: take exactly 1/4 of the bag, then 1 more grape goes to a bird.
No grape is cut, bag not empty at the end. Smallest start?
"""
import json, subprocess
from fractions import Fraction

CHOICES = [60, 192, 252, 256, 1020]
CORRECT_INDEX = 2


def run(x, kids=4, frac_den=4, bird=1):
    """Return list of bag counts [start, after 1, ...] or None (with the stuck count) if a split fails."""
    seq = [x]
    for _ in range(kids):
        if x % frac_den:
            return None, seq
        x = x - x // frac_den - bird
        seq.append(x)
    return (seq if x > 0 else None), seq


def smallest(kids=4, frac_den=4, bird=1, limit=100000):
    for x in range(1, limit):
        ok, _ = run(x, kids, frac_den, bird)
        if ok:
            return x, ok


# --- main answer: brute force ---
ans, chain = smallest()
assert ans == 252 and CHOICES[CORRECT_INDEX] == 252, ans
assert chain == [252, 188, 140, 104, 77], chain
# per-turn amounts: kid takes, bird 1
assert [c // 4 for c in chain[:4]] == [63, 47, 35, 26]
print("answer", ans, "chain", chain)

# all starts that work below 3000: exactly 256k - 4
works = [x for x in range(1, 3000) if run(x)[0]]
assert works == [256 * k - 4 for k in range(1, 12) if 256 * k - 4 < 3000], works
print("all working starts < 3000:", works)

# --- Solution 1: test the choices, smallest first ---
assert run(60)[0] is None and run(60)[1] == [60, 44, 32, 23]          # stuck at 23 on turn 4
assert [60 // 4, 44 // 4, 32 // 4] == [15, 11, 8] and 23 % 4 == 3
assert run(192)[0] is None and run(192)[1] == [192, 143]              # stuck at 143 on turn 2
assert 192 // 4 == 48 and 143 % 4 == 3
assert run(256)[0] is None and run(256)[1] == [256, 191]              # stuck at 191 on turn 2
assert 256 // 4 == 64 and 191 % 4 == 3
assert run(1020)[0] == [1020, 764, 572, 428, 320]                     # works, but bigger
print("choices ok: 60 stuck 23, 192 stuck 143, 256 stuck 191, 1020 works (->320)")

# --- Solution 2: four ghost grapes ---
# kid + bird remove x/4 + 1 = (x+4)/4 : a quarter of (real + 4 ghosts)
for x in range(0, 2000, 4):
    assert x // 4 + 1 == (x + 4) // 4 and (x + 4) % 4 == 0
    y = x - x // 4 - 1
    assert Fraction(y + 4) == Fraction(3, 4) * (x + 4)
ghost = [c + 4 for c in chain]
assert ghost == [256, 192, 144, 108, 81], ghost
assert 256 == 4 * 4 * 4 * 4 and 81 == 3 * 3 * 3 * 3
# "three times a number is a multiple of four only when the number is"
assert all(((3 * q) % 4 == 0) == (q % 4 == 0) for q in range(1, 1000))
# the ghost total must be split into quarters 4 times -> multiple of 256 (check all small T)
for T in range(4, 3000):
    t, ok = T, True
    for _ in range(4):
        if t % 4:
            ok = False
            break
        t = t // 4 * 3
    assert ok == (T % 256 == 0), T
# end not empty: 81k - 4 > 0 for every k >= 1
assert 81 - 4 == 77 > 0
print("ghost chain", ghost)

# --- Traps ---
# 60 = smallest start for only THREE kids (ghost total 64 = 4*4*4)
assert smallest(kids=3)[0] == 60 and 64 - 4 == 60
# 256 = smallest start if you forget the bird (or forget to remove the 4 ghosts)
assert smallest(bird=0)[0] == 256
assert run(256, bird=0)[0] == [256, 192, 144, 108, 81]
# 1020 = ghost total 1024 = 4^5 (five splits) minus 4; also smallest for FIVE kids
assert 4 ** 5 - 4 == 1020 and smallest(kids=5)[0] == 1020
# 192 fails on turn 2 (above); also it's what's left of 256 after one no-bird turn
assert 256 - 256 // 4 == 192
print("traps ok: 60 (3 kids), 256 (no bird), 1020 (five splits), 192 stuck at 143")

# --- Variant: THREE kids, each takes 1/4, then TWO grapes to the bird ---
v, vchain = smallest(kids=3, frac_den=4, bird=2)
assert v == 56 and vchain == [56, 40, 28, 19], (v, vchain)
assert [c // 4 for c in vchain[:3]] == [14, 10, 7]
# ghost count = 2 * 4 = 8 : x/4 + 2 = (x+8)/4 ; ghost total 64 = 4*4*4
assert all(x // 4 + 2 == (x + 8) // 4 for x in range(0, 1000, 4))
assert [c + 8 for c in vchain] == [64, 48, 36, 27]
assert 64 - 8 == 56
print("variant", v, vchain)

# --- narration sanity ---
n = json.load(open(__file__.rsplit("/", 1)[0] + "/narration.json"))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert sum(l == "Hi, I'm Vantee." for l in lines) == 1
assert sum("Vantee" in l for l in lines) == 1
assert lines[0] != "Hi, I'm Vantee."
intro = n["scenes"][0]["lines"]
assert len(intro) == 1 and len(intro[0].split()) <= 15, intro
print("narration lines:", len(lines))
print("ALL OK")
