"""Verify amc8_counting c1-049: n in 1..100 with n//3 == n//4. correct_index 3 (5)."""
import json, os
_n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
LINES = {s["id"]: s["lines"] for s in _n["scenes"]}
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    if n < 20: return U[n]
    if n < 100: return TENS[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def ws(ns, last="and"):
    ns = [w(n) for n in ns]
    return ns[0] if len(ns) == 1 else f" {last} ".join(ns) if len(ns) == 2 else ", ".join(ns[:-1]) + f", {last} " + ns[-1]


def said(scene, *frags):
    """every fragment, built from computed numbers, is spoken in this scene"""
    t = " ".join(LINES[scene]).lower()
    for f in frags:
        assert f.lower() in t, (scene, f)


CH = [2, 3, 4, 5, 12]; CI = 3
def H(N, a, b): return [n for n in range(1, N + 1) if n // a == n // b]
h = H(100, 3, 4)
assert h == [1, 2, 4, 5, 8] and len(h) == 5 == CH[CI]
assert H(5000, 3, 4) == h                                   # the top number never matters
said("question", ws(CH, "or"))

def pk(k, a): return [n for n in range(5000) if n // a == k]  # numbers with exactly k full packs of a
both = {k: [n for n in pk(k, 3) if n in pk(k, 4) and n > 0] for k in range(6)}
assert both == {0: [1, 2], 1: [4, 5], 2: [8], 3: [], 4: [], 5: []}
said("sol1-sort", f"fewer than {w(3)} cookies", f"gives {ws(both[0])}", f"One bag: {ws(pk(1,3),'or')} cookies",
     f"One box: {w(pk(1,4)[0])} to {w(pk(1,4)[-1])}", f"Both have {ws(both[1])}",
     f"Two bags: {ws(pk(2,3),'or')}", f"Two boxes: {w(pk(2,4)[0])} to {w(pk(2,4)[-1])}", f"Only {w(both[2][0])} is on both")
said("sol1-stop", f"Three bags: {ws(pk(3,3),'or')}", f"at least {w(pk(3,4)[0])}", "two numbers, plus two, plus one", "Five numbers! Choice D")
assert [pk(k, 4)[0] - pk(k, 3)[-1] for k in range(6)] == [k - 2 for k in range(6)]  # gap grows by one per pack

# sol2: k boxes and r leftovers -> loose pile k + r; tie iff k + r <= 2
for n in range(1, 5000):
    k, r = divmod(n, 4)
    assert (k + r <= 2) == (n // 3 == k)
loose = {k: [4 * k + r for r in range(4) if k + r <= 2 and 4 * k + r > 0] for k in range(5)}
assert loose == {0: [1, 2], 1: [4, 5], 2: [8], 3: [], 4: []}
said("sol2", "n is one or two", "n is four or five", "n is eight", "same five numbers")

# traps
assert len(both[0]) == CH[0] and len([n for n in h if n != 8]) == CH[2] and 8 // 3 == 2 and 8 / 4 == 2
assert sorted({n // 3 for n in h}) == [0, 1, 2] and len({n // 3 for n in h}) == CH[1]
assert 3 * 4 == CH[4] and 12 // 3 == 4 and 12 // 4 == 3

# variant
v = H(200, 4, 5); B = {k: [n for n in v if n // 4 == k] for k in range(5)}
assert v == [1, 2, 3, 5, 6, 7, 10, 11, 15] == H(5000, 4, 5) and [len(B[k]) for k in range(5)] == [3, 3, 2, 1, 0]
said("variant-answer", f"That's {ws(B[0])}", f"Both lists have {ws(B[1])}", f"Both lists have {ws(B[2])}", f"Just {w(B[3][0])}",
     *[f"{w(4*k)} to {w(4*k+3)}, and {w(5*k)} to {w(5*k+4)}" for k in (1, 2, 3)], "sixteen to nineteen", "starts at twenty", "Three plus three plus two plus one", "Nine numbers")
print("ok: 5 (D), variant 9")
