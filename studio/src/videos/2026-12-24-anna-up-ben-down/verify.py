"""Verify amc_practice_amc8_counting_template:c1-040 (Anna up by 4s, Ben down by 6s): brute force plus the spoken numbers."""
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


CHOICES, CORRECT = [23, 24, 25, 26, 48], 1
anna = list(range(17, 2000, 4)); ben = list(range(301, 0, -6))
both = sorted(set(anna) & set(ben))
assert len(both) == CHOICES[CORRECT] == 24
choices_said(CHOICES)
said("question", lst(anna[:3])); said("question", lst(ben[:3]))
unsaid(24, "sol1-answer")
# solution 1
assert all(a % 4 == 1 for a in anna) and all(b % 6 == 1 for b in ben) and 16 % 4 == 0 and 300 % 6 == 0
assert min(n for n in range(1, 99) if n % 4 == 0 and n % 6 == 0) == 12
assert all((n % 4 == 1 and n % 6 == 1) == (n % 12 == 1) for n in range(1, 999))
rule = [n for n in range(1, 302) if n % 12 == 1]
assert rule[:3] == [1, 13, 25] and both == rule[2:]
assert both[0] == 25 == 2 * 12 + 1 and both[-1] == 301 == 25 * 12 + 1 and 301 in anna
assert len(range(2, 26)) == 24 == 25 - 1
said("sol1-ends", "one and thirteen fit that rule"); said("sol1-ends", "twenty-five, which is two twelves plus one")
# solution 2
useful = [b for b in ben if b >= 17]
assert useful[-1] == 19 and (301 - 19) // 6 == 47 and len(useful) == 48
assert [b in anna for b in useful] == [True, False] * 24
assert useful[:4] == [301, 295, 289, 283] and 294 % 4 != 0
for n in useful[:4]: said("sol2-walk", w(n))
said("sol2-pairs", "forty-seven steps"); said("sol2-pairs", "forty-eight numbers make twenty-four pairs")
# traps
assert len([n for n in both if n != 301]) == 23 == (301 - 25) // 12
assert len(both + [13]) == 25 and 13 not in anna and 13 in ben
assert len(both + [1, 13]) == 26 and 1 not in anna and 1 in ben and rule == [1, 13] + both
assert 2 * len(both) == 48
# variant
cara = list(range(14, 2000, 6)); dev = list(range(200, 0, -9)); v = sorted(set(cara) & set(dev))
assert len(v) == 11 and v[0] == 20 == 18 + 2 and v[-1] == 200 == 11 * 18 + 2
assert all(c % 6 == 2 for c in cara) and all(d % 9 == 2 for d in dev) and 198 % 9 == 0 and 2 in dev and 2 not in cara
assert v == [n for n in range(3, 201) if n % 18 == 2]
said("variant", lst(cara[:3])); said("variant-answer", "eleven shared numbers")
assert SC["variant-answer"].index("eleven") == SC["variant-answer"].index("eleven shared numbers")
assert 200 in cara and max(dev) == 200                    # 200 is shared and the last
assert 295 not in anna and 289 in anna and 283 not in anna and (25, 19) == tuple(useful[-2:])
print("answer", len(both), "variant", len(v))
