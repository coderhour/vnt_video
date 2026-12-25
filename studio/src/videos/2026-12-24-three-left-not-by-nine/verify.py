"""Verify amc_practice_amc8_number_theory_template:c1-587: 1..1000, remainder 3 by 4 and by 6, not by 9. Brute force plus the spoken numbers."""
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


CHOICES, CORRECT = [28, 55, 56, 83, 84], 2
N = range(1, 1001)
broad = [n for n in N if n % 4 == 3 and n % 6 == 3]
gone = [n for n in broad if n % 9 == 3]
keep = [n for n in broad if n % 9 != 3]
assert len(keep) == CHOICES[CORRECT] == 56
choices_said(CHOICES); unsaid(56, "sol1-answer")
assert (15 % 4, 15 % 6, 15 % 9) == (3, 3, 6) and 15 in keep
# solution 1
first = lambda a, b: min(n for n in range(1, 999) if n % a == 0 and n % b == 0)
assert first(4, 6) == 12 and first(12, 9) == 36
assert broad == list(range(3, 1001, 12)) and 3 % 4 == 3 % 6 == 3
said("sol1-twelve", lst(broad[:3]))
assert 83 * 12 == 996 and broad[-1] == 999 == 996 + 3 and 999 + 12 > 1000 and len(broad) == 84
said("sol1-count", "nine hundred ninety-nine")
assert gone == list(range(3, 1001, 36)) and gone[-1] == 975 == 3 + 27 * 36 and 975 + 36 > 1000 and len(gone) == 28
said("sol1-nine", lst(gone[:3])); said("sol1-nine", w(gone[-1]))
assert 84 - 28 == 56
# solution 2
G = [broad[i:i + 3] for i in range(0, 84, 3)]
assert len(G) == 28 and all(len(g) == 3 and [n % 9 for n in g] == [3, 6, 0] for g in G) and 36 == 4 * 9
said("sol2-groups", lst(G[0])); assert 28 * 2 == 56
# traps
assert len(gone) == 28 and len(broad) == 84 and (999 - 3) // 12 == 83 and 83 - 28 == 55
# variant
V = [n for n in range(1, 501) if n % 6 == 5 and n % 8 == 5]
vg = [n for n in V if n % 9 == 5]
assert first(6, 8) == 24 and first(24, 9) == 72
assert V[:3] == [5, 29, 53] and V[-1] == 485 == 5 + 20 * 24 and len(V) == 21
assert vg[:2] == [5, 77] and vg[-1] == 437 == 5 + 6 * 72 and len(vg) == 7
said("variant-answer", lst(V[:3])); said("variant-answer", w(485)); said("variant-answer", w(437))
assert len([n for n in V if n % 9 != 5]) == 14 == 21 - 7
said("variant-answer", "fourteen numbers"); unsaid(14, "variant-answer")
assert SC["variant-answer"].count("fourteen") == 1
assert 485 + 24 > 500 and 437 + 72 > 500                 # why both variant lists stop
print("answer", len(keep), "variant", 14)
