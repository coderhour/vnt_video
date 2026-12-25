"""Verify amc_practice_amc8_mock_test_template:c2-486: 1..199, multiples of 6, not of 4, not of 9. Brute force plus the spoken numbers."""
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


CHOICES, CORRECT = [6, 11, 16, 17, 22], 1
N = range(1, 200)
m = lambda d: [n for n in N if n % d == 0]
first = lambda a, b: min(n for n in range(1, 999) if n % a == 0 and n % b == 0)
good = [n for n in m(6) if n % 4 and n % 9]
assert len(good) == CHOICES[CORRECT] == 11
choices_said(CHOICES); unsaid(11, "sol1-answer")
assert 30 in good and 24 in m(6) and 24 % 4 == 0
# solution 1
assert 6 * 33 == 198 and 198 + 6 > 199 and len(m(6)) == 33
assert first(6, 4) == 12 and first(6, 9) == 18 and 12 * 16 == 192 and len(m(12)) == 16
left = [n for n in m(6) if n % 4]
assert len(left) == 33 - 16 == 17 and not set(left) & set(m(12))
assert 108 % 18 == 0 == 108 % 12
assert all((18 * k) % 4 == (0 if k % 2 == 0 else 2) for k in range(1, 99))
out9 = [n for n in left if n % 9 == 0]
assert out9 == [18 * k for k in range(1, 12, 2)] and len(out9) == 6 and 17 - 6 == 11
said("sol1-nine", lst(out9, " and "))
# solution 2
assert [k for k in range(1, 7) if k % 2 and k % 3] == [1, 5] and [6 * k for k in (1, 5)] == [6, 30]
assert all((n % 6 == 0 and n % 4 != 0 and n % 9 != 0) == (n % 36 in (6, 30)) for n in range(1, 2000))
assert 5 * 36 == 180 and len([n for n in good if n <= 180]) == 10
assert [n for n in good if n > 180] == [186] and 180 + 30 > 199
# traps
assert len(m(18)) == 11 and len(m(36)) == 5 and set(m(36)) == set(m(12)) & set(m(18))
assert 33 - 16 - 11 == 6 and 6 + 5 == 11
assert len(m(12)) == 16 and 33 - 16 == 17 and 33 - 11 == 22
# variant
V = [n for n in range(1, 300) if n % 10 == 0]
v4 = [n for n in V if n % 4]
assert len(V) == 29 and first(10, 4) == 20 and first(10, 25) == 50 and len(V) - len(v4) == 14 and len(v4) == 15
out25 = [n for n in v4 if n % 25 == 0]
assert out25 == [50, 150, 250] and [n for n in V if n % 50 == 0 and n % 4 == 0] == [100, 200]
said("variant-answer", lst(out25, " and "))
assert len([n for n in v4 if n % 25]) == 12 == 15 - 3
assert SC["variant-answer"].count("twelve") == 1
assert 12 * 17 > 199 and 18 * 13 > 199                   # why the twelves and the odd eighteens stop
assert all(n % 2 == 0 and n % 4 for n in out9) and m(36) == [36, 72, 108, 144, 180]
print("answer", len(good), "variant", 12)
