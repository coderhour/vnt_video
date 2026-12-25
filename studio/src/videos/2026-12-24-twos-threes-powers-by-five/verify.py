"""Checks for 2026-12-24-twos-threes-powers-by-five (amc_practice_amc8_number_theory_template:c1-502).
n in 1..60 with 5 | 2^n + 3^n: 30 = choice D (index 3). Variant (3^n + 7^n, 10, n to 50) 25."""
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

def good(a, b, d, top):
    return [n for n in range(1, top + 1) if (a**n + b**n) % d == 0]


N, CHOICES, IDX = 60, [15, 20, 29, 30, 31], 3
G = good(2, 3, 5, N)
ans = len(G)
assert CHOICES[IDX] == ans == 30 and G == list(range(1, N + 1, 2))
say("question", "1 to 60", "15, 20, or 29", "30, or 31")
no_leak(ans, ("sol1-answer", 2))
assert (2**2, 3**2, 2**2 + 3**2) == (4, 9, 13)

# Solution 1: last digit loops
loop = lambda b: [b**k % 10 for k in range(1, 5)]
for b in (2, 3, 7):
    assert all(b**n % 10 == loop(b)[(n - 1) % 4] for n in range(1, 100))
two, three = loop(2), loop(3)
say("sol1-loops", "2 end in " + ", ".join(map(str, two)), "3 end in " + ", ".join(map(str, three)), str(2**5), str(3**5))
assert all((x % 5 == 0) == (x % 10 in (0, 5)) for x in range(1000))
assert not any("last digit" in c for x in ("intro", "question", "asked") for c in SC[x])  # method not named before the pause
sums = [x + y for x, y in zip(two, three)]
say("sol1-sums", *(f"{x} plus {y} is {x+y}" for x, y in zip(two, three)))
hits = [k + 1 for k, s in enumerate(sums) if s % 10 in (0, 5)]
assert sums == [5, 13, 15, 7] and hits == [1, 3]
say("sol1-answer", f"60 is {N//4} loops of 4", f"{N//4} times {len(hits)} is", f"{ans} values", "choice " + "ABCDE"[IDX])
assert N % 4 == 0 and N // 4 * len(hits) == ans

# Solution 2: 3 acts like -2
for n in range(1, N + 1):
    assert (3**n - (-2) ** n) % 5 == 0
    assert ((-2) ** n == -(2**n)) if n % 2 else ((-2) ** n == 2**n and 2**n + (-2) ** n == 2 ** (n + 1) and 2 ** (n + 1) % 5)
assert 3 == 5 - 2 and N // 2 == ans

# Traps
assert len([n for n in range(1, N + 1) if n % 4 == 0]) == 15 and 2**4 == 16 and 3**4 == 81 and 16 + 81 == 97 and 97 % 5
assert len(G) - 1 == 29 and 1 in G and len(good(2, 3, 5, 61)) == 31 and N // 3 == 20
say("traps", "Choice A, 15", "Choice C, 29", "Choice E, 31", "Choice B, 20", "16 plus 81 is 97")

# Variant
v = len(good(3, 7, 10, 50))
s = [(x + y) % 10 for x, y in zip(loop(3), loop(7))]
assert v == 25 == 50 // 2 and good(3, 7, 10, 50) == list(range(1, 51, 2)) and 3 + 7 == 10
say("variant-answer", "3 end in " + ", ".join(map(str, loop(3))), "7 end in " + ", ".join(map(str, loop(7))),
    "sums end in " + ", ".join(map(str, s)), f"{v} values")
no_leak(v, ("variant-answer", 4))
print("ok", ans, v)
