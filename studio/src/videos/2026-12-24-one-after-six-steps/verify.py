"""Verify amc_practice_amc8_arithmetic_template:c1-970: halve if even, 3n + 1 if odd; starts that give 1 after step 6. Brute force plus the spoken numbers."""
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: " ".join(s["lines"]).lower() for s in _N["scenes"]}
IDS = [s["id"] for s in _N["scenes"]]
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """whole number -> spoken words"""
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    if n < 1000: return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def lst(ns, last=", "):
    """spoken list"""
    return ", ".join(map(w, ns[:-1])) + last + w(ns[-1])


def said(scene, text):
    assert text.lower() in SC[scene], (scene, text)


def choices_said(choices):
    said("question", " ".join(f"choice {c}: {w(n)}." for c, n in zip("abcde", choices)))


def unsaid(n, reveal, first="sol1", skip=("question",)):
    """w(n) is never spoken as a whole number before the reveal scene (choices line aside)"""
    import re
    for i in IDS[:IDS.index(reveal)]:
        if i not in skip: assert not re.search(r"(?<![\w-])" + w(n) + r"(?![\w-])", SC[i]), (i, n)


CHOICES, CORRECT = [1, 2, 3, 4, 5], 3
step = lambda n: n // 2 if n % 2 == 0 else 3 * n + 1


def path(n, k):
    p = [n]
    for _ in range(k): p.append(step(p[-1]))
    return p


def starts(end, k):
    """forward brute force: one step at most halves, so a start is at most end * 2^k"""
    return [n for n in range(end * 2 ** k, 0, -1) if path(n, k)[-1] == end]


S = starts(1, 6)
assert S == [64, 10, 8, 1] and len(S) == CHOICES[CORRECT] == 4
choices_said(CHOICES); said("sol1-answer", lst(S, " and "))
assert "four starting" not in " ".join(SC[i] for i in IDS[:IDS.index("sol1-answer")])
assert path(7, 6) == [7, 22, 11, 34, 17, 52, 26] and path(7, 6)[-1] != 1; said("asked", "seven: " + lst(path(7, 6)[1:]))
# solution 1: rows back
assert [starts(1, k) for k in range(1, 6)] == [[2], [4], [8, 1], [16, 2], [32, 5, 4]]
assert 3 * 0 + 1 == 1 and (2 - 1) % 3 and 3 * 1 + 1 == 4 and 3 * 5 + 1 == 16 and step(10) == 5
for n in (8, 32): assert (n - 1) % 3                       # only one way back
assert (5 - 1) % 3 and (4 - 1) // 3 == 1
assert path(1, 6) == [1, 4, 2, 1, 4, 2, 1]; said("sol1-answer", "check one: " + lst(path(1, 6)[1:]))
# solution 2: first visit to 1
fv = {n: path(n, 6).index(1) for n in S}
assert fv == {64: 6, 10: 6, 8: 3, 1: 0} and path(8, 3) == [8, 4, 2, 1]
assert all(path(n, 6)[2:] == [16, 8, 4, 2, 1] for n in (64, 10))
said("sol2-first", lst(path(8, 3)))
# traps: only doubling -> 64; no loop -> 64, 10; without the start 1 -> three
assert 2 ** 6 == 64 and [n for n in S if fv[n] == 6] == [64, 10] and len([n for n in S if n != 1]) == 3
# variant: 10 after step 4
assert [starts(10, k) for k in range(1, 5)] == [[20, 3], [40, 6], [80, 13, 12], [160, 26, 24]]
assert (13 - 1) // 3 == 4 and step(4) == 2 and 3 * 3 + 1 == 10
said("variant-answer", "eighty comes from one hundred sixty, thirteen from twenty-six, and twelve from twenty-four")
said("variant-answer", "three starting numbers")
assert all(path(n, 6)[3] == 8 for n in (64, 10)) and [path(n, 6)[1] for n in (64, 10)] == [32, 5]
assert [n for n in range(1, 999) if 1 in path(n, 6) and path(n, 6).index(1) == 6] == [10, 64]   # no other first visit at step 6
assert [n for n in range(1, 999) if 1 in path(n, 3) and path(n, 3).index(1) == 3] == [8]
print("answer", len(S), "variant", len(starts(10, 4)))
