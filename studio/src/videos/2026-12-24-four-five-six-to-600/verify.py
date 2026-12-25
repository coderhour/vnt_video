"""Verify amc_practice_amc8_counting_template:c1-046: 1..600, multiples of at least one of 4, 5, 6. Brute force plus the spoken numbers."""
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


CHOICES, CORRECT = [270, 280, 300, 310, 370], 1


def count(top, *ds):
    """numbers 1..top that ALL of ds divide"""
    return sum(all(n % d == 0 for d in ds) for n in range(1, top + 1))


hit = [n for n in range(1, 601) if n % 4 == 0 or n % 5 == 0 or n % 6 == 0]
assert len(hit) == CHOICES[CORRECT] == 280 < 300
choices_said(CHOICES); unsaid(280, "addback")
assert SC["addback"].index("two hundred eighty") == SC["addback"].index("two hundred eighty numbers")
# solution 1
first = lambda *ds: min(n for n in range(1, 999) if all(n % d == 0 for d in ds))
assert (count(600, 4), count(600, 5), count(600, 6)) == (150, 120, 100) and 150 + 120 + 100 == 370
assert (first(4, 6), first(4, 5), first(5, 6), first(4, 5, 6)) == (12, 20, 30, 60)
assert (count(600, 4, 6), count(600, 4, 5), count(600, 5, 6), count(600, 4, 5, 6)) == (50, 30, 20, 10)
assert 50 + 30 + 20 == 100 and 370 - 100 == 270 and 270 + 10 == 280
# solution 2
block = range(1, 61)
assert (count(60, 4), count(60, 6), count(60, 12)) == (15, 10, 5)
fs = [n for n in block if n % 4 == 0 or n % 6 == 0]; assert len(fs) == 20
new = [n for n in block if n % 5 == 0 and n not in fs]; old = [n for n in block if n % 5 == 0 and n in fs]
assert len(new) == 8 and old == [20, 30, 40, 60]
said("blocks", lst(new, " and ")); said("blocks", lst(old, " and "))
assert 20 + 8 == 28 == len([n for n in hit if n <= 60]) and 600 == 10 * 60 and 28 * 10 == 280
assert all((n % d == 0) == ((n + 60) % d == 0) for n in range(1, 600) for d in (4, 5, 6))
# traps
assert 370 - 100 == 270
assert 370 - 50 - 30 + 10 == 300                # overlap of 5 and 6 never taken away
assert 370 - 50 - 20 + 10 == 310                # overlap of 4 and 5 never taken away
# variant
v = sum(n % 3 == 0 or n % 4 == 0 or n % 10 == 0 for n in range(1, 181))
assert (count(180, 3), count(180, 4), count(180, 10)) == (60, 45, 18) and 60 + 45 + 18 == 123
assert (first(3, 4), first(4, 10), first(3, 10), first(3, 4, 10)) == (12, 20, 30, 60)
assert (count(180, 3, 4), count(180, 4, 10), count(180, 3, 10), count(180, 3, 4, 10)) == (15, 9, 6, 3) and 15 + 9 + 6 == 30
assert v == 96 == 123 - 30 + 3
assert SC["variant-answer"].count("ninety-six") == 1
assert [n for n in range(1, 181) if n % 60 == 0] == [60, 120, 180]
print("answer", len(hit), "variant", v)
