"""Checks for 2026-12-24-four-numbers-all-miss (amc_practice_amc8_counting_template:c1-444).
1..100, not multiples of 2, 3, 5 or 7: 22 = choice B (index 1). Variant (1..50) 12."""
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

N, CHOICES, IDX, DS = 100, [21, 22, 25, 28, 78], 1, (2, 3, 5, 7)
K = free(N, DS)
ans = len(K)
assert CHOICES[IDX] == ans == 22
say("question", "1 to 100", "21, 22, or 25", "28, or 78")
no_leak(ans, ("sol1-answer", 1))
assert 11 in K and 14 not in K and [d for d in DS if 14 % d == 0] == [2, 7]

# Solution 1
P = [n for n in range(2, N + 1) if all(n % d for d in range(2, n))]
big = [p for p in P if p > 7]
assert K == [1] + big and big[0] == 11 and 11 * 11 == 121 > N
say("sol1-kind", "11 times 11", "121")
say("sol1-count", f"There are {len(P)}", f"{len(P)} minus 4 leaves {len(big)} primes", f"from {big[0]} up to {big[-1]}")
say("sol1-answer", f"{len(big)} primes", f"{ans} numbers", "choice " + "ABCDE"[IDX])

# Solution 2
block, T = free(30, (2, 3, 5)), free(N, (2, 3, 5))
rest = [n for n in T if n > 90]
sev = [n for n in T if n % 7 == 0]
assert rest == [91, 97] and len(T) == 3 * len(block) + 2
say("sol2-blocks", "eight stay: " + lst(block), f"3 times {len(block)} is {3*len(block)}", "91 and 97", f"{len(T)} so far")
ks = [n // 7 for n in sev]
nxt = min(k for k in free(N, (2, 3, 5)) if k > ks[-1])
assert ks == [k for k in free(N, (2, 3, 5)) if 7 * k <= N] and nxt == 17 and 7 * nxt > N
say("sol2-seven", *(f"7 times {k} is {x}" for k, x in zip(ks, sev)), f"7 times {nxt}", f"{len(sev)} numbers go", f"{len(T)} minus {len(sev)} is {ans}")

# Traps
assert len(P) - 4 == 21 and len(P) == 25 and N - ans == 78
no5 = free(N, (2, 3, 7))
extra = [n for n in no5 if n % 5 == 0]
assert len(no5) == 28 and len(extra) == 6
say("traps", "Choice A, 21", "Choice C, 25", "Choice D, 28", "Choice E, 78", lst(extra) + " sneak in", f"{len(extra)} extra")

# Variant
v = len(free(50, DS))
PV = [p for p in P if p <= 50]
assert v == 12 == len(PV) - 4 + 1 and free(50, DS) == [1] + [p for p in PV if p > 7]
say("variant-answer", f"There are {len(PV)} primes up to 50", f"{len(PV) - 4} are left", f"{v} numbers")
no_leak(v, ("variant-answer", 3))
print("ok", ans, v)
