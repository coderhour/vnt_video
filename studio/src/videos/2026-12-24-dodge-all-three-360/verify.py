"""Checks for 2026-12-24-dodge-all-three-360 (amc_practice_amc8_number_theory_template:c1-827).
1..360, multiples of none of 2, 3, 5: 96 = choice B (index 1). Variant (1..210; 2, 5, 7) 72."""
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

N, CHOICES, IDX, DS = 360, [48, 96, 97, 120, 264], 1, (2, 3, 5)
ans = len(free(N, DS))
assert CHOICES[IDX] == ans == 96
say("question", "1 to 360", "48, 96, or 97", "120, or 264")
no_leak(ans, ("sol1-answer", 1))
assert 49 in free(N, DS) and [d for d in DS if 50 % d == 0] == [2, 5]

# Solution 1
g = [len(mult(N, d)) for d in DS]
o = [len(mult(N, *q)) for q in ((2, 3), (2, 5), (3, 5))]
t = len(mult(N, 30))
assert all(N % d == 0 for d in DS) and sum(g) > N
assert [len(mult(N, d)) for d in (6, 10, 15)] == o
hit = sum(g) - sum(o) + t
say("sol1-groups", f"That's {lst(g)}", f"add up to {sum(g)}")
say("sol1-overlaps", f"6, 10 and 15: {lst(o)}", f"Together, {sum(o)}", f"{sum(g)} minus {sum(o)} is {sum(g)-sum(o)}",
    f"Add those {t} back once", f"{sum(g)-sum(o)} plus {t} is {hit} numbers hit")
assert sum(30 % d == 0 for d in DS) == 3 == sum(30 % q == 0 for q in (6, 10, 15)) and N - hit == ans
say("sol1-answer", f"{N} minus {hit}", f"{ans} numbers", "choice " + "ABCDE"[IDX])

# Solution 2: rounds
odd, r2 = free(N, (2,)), free(N, (2, 3))
assert [i for i, n in enumerate(odd, 1) if n % 3 == 0] == [i for i in range(1, len(odd) + 1) if i % 3 == 2]  # every third odd
assert len(odd) - len(r2) == len(odd) // 3
say("sol2-rounds", f"the {len(odd)} odd numbers stay", f"a third of {len(odd)} go", f"That's {len(odd)//3}, and {len(r2)} stay")
ten = free(30, (2, 3))
assert len(ten) == 10 and [n for n in ten if n % 5 == 0] == [5, 25] and N == 12 * 30
gone = len(r2) - ans
assert gone * 5 == len(r2)
say("sol2-five", "left: " + lst(ten), "5 and 25", "12 blocks", f"A fifth of {len(r2)} is {gone}", f"{len(r2)} minus {gone} is {ans}")

# Traps
assert hit == 264 and len(r2) == 120 and len(free(180, DS)) == 48 and ans + 1 == 97 and len(free(30, DS)) == 8 and 12 * 8 == ans
say("traps", "Choice E, 264", "Choice D, 120", "Choice A, 48", "Choice C, 97", f"12 times 8 is {ans}")

# Variant
M = 210
a, b, c = (len(free(M, d)) for d in ((2,), (2, 5), (2, 5, 7)))
assert c == 72 and M == 3 * 70 and a - b == a // 5 and (b - c) * 7 == b
s70 = free(70, (2, 5))
sev70 = [n for n in s70 if n % 7 == 0]
assert len(s70) * 3 == b and len(sev70) * 3 == b - c and len(sev70) == 4 and b - c == 12
say("variant-answer", f"so {a} stay", f"A fifth of {a} is {a-b}, so {b} stay", f"2 times 5 times 7 is {2*5*7}", f"{M} is {M//70} blocks of 70", f"Each has {len(s70)} left", lst(sev70),
    f"3 times {len(sev70)} is twelve", f"{b} minus {b-c} leaves", f"{c} numbers")
assert not any(re.search(rf"\b{c}\b", x) for s in ("variant", "try2") for x in SC[s]) and not any(re.search(rf"\b{c}\b", x) for x in SC["variant-answer"][:5])
print("ok", ans, c)
