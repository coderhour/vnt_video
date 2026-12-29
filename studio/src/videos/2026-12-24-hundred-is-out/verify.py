"""Checks for 2026-12-24-hundred-is-out (amc_practice_amc8_counting_template:c1-039).
1..100, multiples of 2 or 3 but not 5: 54 = choice B (index 1). Variant 18."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../../../.claude/skills/math-explainer/scripts"))
import tts

NARR = json.load(open(os.path.join(HERE, "narration.json")))
SC = {s["id"]: [(NARR["captions"].get(l) or tts.caption(l, True)).replace("\u00a0", " ") for l in s["lines"]] for s in NARR["scenes"]}


def say(scene, *parts):
    """Every derived text must be spoken (caption form) in that scene."""
    text = " ".join(SC[scene])
    for p in parts:
        assert re.search(r"(?<![\w/])" + re.escape(p) + r"(?!\w)", text), (scene, p, text)


def lst(xs):
    xs = [str(x) for x in xs]
    return ", ".join(xs[:-1]) + " and " + xs[-1]


def mult(top, *ds):
    return {n for n in range(1, top + 1) if all(n % d == 0 for d in ds)}


def free(top, ds, start=1):
    return [n for n in range(start, top + 1) if all(n % d for d in ds)]


def no_leak(value, before):
    """The answer is not heard before its reveal (the choice lines excepted)."""
    for s in NARR["scenes"]:
        for i, c in enumerate(SC[s["id"]]):
            if (s["id"], i) == before:
                return
            if s["id"] != "question":
                assert not re.search(rf"\b{value}\b", c), c
    raise AssertionError(before)

def keep(top, x, y, out, start=1):
    return [n for n in range(start, top + 1) if (n % x == 0 or n % y == 0) and n % out]


N, CHOICES, IDX = 100, [53, 54, 57, 60, 67], 1
K = keep(N, 2, 3, 5)
ans = len(K)
assert CHOICES[IDX] == ans == 54
say("question", "1 to 100", "53, 54, or 57", "60, or 67")
no_leak(ans, ("sol1-answer", 1))
assert 99 in K and 100 not in K and 99 % 3 == 0 and 100 % 2 == 0 and 100 % 5 == 0

# Solution 1
a, b, m = len(mult(N, 2)), len(mult(N, 3)), len(mult(N, 6))
L = mult(N, 2) | mult(N, 3)
say("sol1-list", f"2 times {a} is {2*a}", f"3 times {b} is {3*b}", f"{a} plus {b} is {a+b}", f"6 times {m} is {6*m}",
    f"Take {m} away once", f"{len(L)} numbers are on our list")
assert len(L) == a + b - m and 3 * b <= N < 3 * (b + 1) and 6 * m <= N < 6 * (m + 1)
t, f, both = mult(N, 10), mult(N, 15), sorted(mult(N, 30))
assert t == mult(N, 2, 5) and f == mult(N, 3, 5) and t & f == set(both)
out = {n for n in L if n % 5 == 0}
assert out == t | f and len(out) == len(t) + len(f) - len(both)
say("sol1-five", f"There are {len(t)} of those", f"There are {len(f)}", f"15 times {len(f)} is {15*len(f)}",
    f"{len(t)} plus {len(f)} is {len(t)+len(f)}", lst(both), f"take {len(both)} away once", f"leaves {len(out)} numbers")
say("sol1-answer", f"{len(L)} minus {len(out)}", f"{ans} numbers", "choice " + "ABCDE"[IDX])

# Solution 2
p = [keep(10 * i, 2, 3, 5, 10 * i - 9) for i in (1, 2, 3)]
n = [len(x) for x in p]
say("sol2", *("we keep " + lst(x) for x in p), "{} plus {} plus {} is {}".format(*n, sum(n)), f"3 times {sum(n)} is {3*sum(n)}",
    f"{n[0]} more are in", f"{3*sum(n)} plus {n[0]} is {ans}")
assert [x - 90 for x in keep(N, 2, 3, 5, 91)] == p[0]

# Traps
assert len(L) == 67 and len(L) - len(t) == 57
assert sorted(L - t - set(K)) == [15, 45, 75]
assert len(L) - 7 == 60 and len(L) - 14 == 53 and len(out) == 13
say("traps", "Choice E, 67", "Choice C, 57", "Choice D, 60", "Choice A, 53", "15, 45 and 75", "only 7 numbers", "out 14")

# Variant
M = 80
v = len(keep(M, 3, 5, 2))
A, B, C = (len(mult(M, d)) for d in (3, 5, 15))
D, E, F = (len(mult(M, d)) for d in (6, 10, 30))
assert v == 18 == A + B - C - (D + E - F) and sorted(mult(M, 30)) == [30, 60]
say("variant-answer", f"{A} multiples of 3 and {B} multiples of 5", f"There are {C}", f"holds {A+B-C} numbers",
    f"{D} multiples of 6 and {E} multiples of 10", f"That's {D+E}", f"just {D+E-F}", f"{A+B-C} minus {D+E-F}", f"{v} numbers")
assert not any(re.search(r"\b18\b", c) for s in ("variant", "try2") for c in SC[s])
assert not any(re.search(r"\b18\b", c) for c in SC["variant-answer"][:5])
print("ok", ans, v)
