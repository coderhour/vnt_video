"""Verify amc8_number_theory c1-582: n in 1..100 with n%3 == n%5. correct_index 3 (20)."""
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


from math import lcm
CH = [6, 13, 19, 20, 21]; CI = 3
def H(N, a, b): return [n for n in range(1, N + 1) if n % a == n % b]
h = H(100, 3, 5); by = {r: [n for n in h if n % 5 == r] for r in range(5)}
assert len(h) == 20 == CH[CI] and {r for r in by if by[r]} == {0, 1, 2}
said("question", ws(CH, "or"))
five = [1, 6, 11, 16]; assert [n % 3 for n in five] == [1, 0, 2, 1] and all(n % 5 == 1 for n in five) and lcm(3, 5) == 15
said("sol1-list", ", ".join(map(w, five)))
assert by[1] == [1 + 15 * k for k in range(7)] and by[2] == [2 + 15 * k for k in range(7)] and by[0] == [15 * k for k in range(1, 7)]
said("sol1-count", ", ".join(map(w, by[1][:3])), f"ends at {w(by[1][-1])}", f"from two up to {w(by[2][-1])}", f"starts at {w(by[0][0])} and ends at {w(by[0][-1])}", "seven plus seven plus six", "Twenty numbers! Choice D")
# sol2
assert h == [n for n in range(1, 101) if n % 15 in (0, 1, 2)]
said("sol2", f"multiple of fifteen, plus {ws([0, 1, 2], 'or')}")
assert [n for n in h if n <= 15] == [1, 2, 15] and all(len([n for n in h if 15 * k < n <= 15 * k + 15]) == 3 for k in range(6))
assert 100 // 15 == 6 and 6 * 15 == 90 and 6 * 3 == 18 and [n for n in h if n > 90] == [91, 92] and 18 + 2 == 20
# traps
assert len(by[0]) == CH[0] and len(by[0]) + len(by[1]) == CH[1] and 20 - 1 == CH[2] and 0 % 3 == 0 % 5 and 20 + 1 == CH[4]
said("traps", ws(by[0]))
# variant
v = H(100, 4, 6)
assert lcm(4, 6) == 12 and [n for n in v if n <= 12] == [1, 2, 3, 12] and all(len([n for n in v if 12 * k < n <= 12 * k + 12]) == 4 for k in range(8))
assert 8 * 12 == 96 and 8 * 4 == 32 and [n for n in v if n > 96] == [97, 98, 99] and (100 % 4, 100 % 6) == (0, 4) and len(v) == 35 == 32 + 3
said("variant-answer", f"matches are {ws([1, 2, 3, 12])}", ws([97, 98, 99]), "Thirty-five numbers")
print("ok: 20 (D), variant 35")
