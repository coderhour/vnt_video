"""Checks for 2026-12-24-five-hundred-survivors (amc_practice_amc8_counting_template:c1-038).
Whole numbers 1..500 not divisible by 2, 3 or 5: 134 = choice D (index 3). Variant 58."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../../../.claude/skills/math-explainer/scripts"))
import tts

NARR = json.load(open(os.path.join(HERE, "narration.json")))
SC = {s["id"]: [NARR["captions"].get(l) or tts.caption(l, True) for l in s["lines"]] for s in NARR["scenes"]}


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

N, CHOICES, IDX, DS = 500, [100, 118, 133, 134, 135], 3, (2, 3, 5)
ans = len(free(N, DS))
assert CHOICES[IDX] == ans == 134
say("question", "1 to 500", "100, 118, or 133", "134, or 135")
no_leak(ans, ("sol1-answer", 1))
assert 7 in free(N, DS) and 9 not in free(N, DS) and 9 % 3 == 0

# Solution 1
a, b, c = (len(mult(N, d)) for d in DS)
p6, p10, p15, t30 = (len(mult(N, *q)) for q in ((2, 3), (2, 5), (3, 5), (2, 3, 5)))
s1, s2 = a + b + c, p6 + p10 + p15
say("sol1-groups", f"Half of {N} is {a}", f"3 times {b} is {3*b}", f"5 times {c} is {5*c}", f"Add them up: {s1}")
assert 3 * b <= N < 3 * (b + 1) and s1 > N
assert mult(N, 2, 3) == mult(N, 6) and mult(N, 2, 5) == mult(N, 10) and mult(N, 3, 5) == mult(N, 15)
say("sol1-pairs", f"There are {p6}", f"6 times {p6} is {6*p6}", f"multiples of 10: {p10}", f"multiples of 15: {p15}",
    f"add to {s2}", f"{s1} minus {s2} is {s1 - s2}")
# 30: counted in 3 groups, taken off in 3 pairs
assert sum(30 % d == 0 for d in DS) == 3 == sum(30 % q == 0 for q in (6, 10, 15))
hit = s1 - s2 + t30
say("sol1-triple", f"30 times {t30} is {30*t30}", f"{s1 - s2} plus {t30} is {hit} numbers crossed off")
assert N - hit == ans and 6 * p6 <= N < 6 * (p6 + 1) and 30 * t30 <= N < 30 * (t30 + 1)
say("sol1-answer", f"{N} minus {hit}", f"{ans} numbers", "choice " + "ABCDE"[IDX])

# Solution 2
block = free(30, DS)
q, r = divmod(N, 30)
tail = free(N, DS, 30 * q + 1)
assert [n - 30 * q for n in tail] == free(20, DS) and (r, len(tail), len(block)) == (20, 6, 8)
say("sol2", "eight survive: " + lst(block), f"{q} blocks reach {30*q}", f"{q} times {len(block)} is {q*len(block)}",
    f"{q*len(block)} plus {len(tail)} is {ans}", "last 20 numbers", "Six of those spots survive")

# Traps
assert N - (s1 - s2 + 2 * t30) == 118 and len(mult(N, 5)) == 100
assert round(N * 8 / 30) == 133 and N % 30 != 0
assert ans + 1 == 135 and q * 8 + 7 == 135
say("traps", "Choice A, 100", "Choice B, 118", "Choice C, 133", "Choice E, 135")

# Variant
M, VS = 200, (2, 3, 7)
v = len(free(M, VS))
g = [len(mult(M, d)) for d in VS]
o = [len(mult(M, d)) for d in (6, 14, 21)]
t = len(mult(M, 42))
assert v == 58 == M - (sum(g) - sum(o) + t)
say("variant-answer", lst(g), f"add to {sum(g)}", "6, 14 and 21: " + lst(o), f"leaves {sum(g) - sum(o)}",
    f"There are {t}", f"{sum(g) - sum(o) + t} crossed off", f"{M} minus {M - v} leaves", f"{v} survivors")
no_leak(v, ("variant-answer", 4))
print("ok", ans, v)
