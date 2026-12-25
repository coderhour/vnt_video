"""Verify amc_practice_amc8_number_theory_template:c1-629: zeros at the end of 60!/2^50."""
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
LINES = {s["id"]: s["lines"] for s in _N["scenes"]}
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """integer -> spoken words"""
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")


def said(scene, i, *parts):
    """line i of the scene contains every part, built below from COMPUTED numbers"""
    for p in parts:
        assert p.lower() in LINES[scene][i].lower(), (scene, i, p, LINES[scene][i])


from math import factorial
CHOICES, CORRECT = [0, 6, 8, 14, 20], 1


def v(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k


zeros = lambda n: len(str(n)) - len(str(n).rstrip("0"))
F = factorial(60)
assert F % 2**50 == 0
ans = zeros(F // 2**50)
assert ans == CHOICES[CORRECT] == 6
said("question", 3, "Is it " + ", ".join(map(w, CHOICES[:-1])) + ", or " + w(CHOICES[-1]))
mult = lambda n, d: sum(k % d == 0 for k in range(1, n + 1))
two, five = v(F, 2), v(F, 5)
m5, m25 = mult(60, 5), [k for k in range(1, 61) if k % 25 == 0]
assert m25 == [25, 50] and m5 + len(m25) == five == 14
said("sol1-fives", 0, w(m5) + " multiples"); said("sol1-fives", 1, f"{w(25)} and {w(50)}", f"{w(m5)} plus {w(2)} is {w(five)}")
t = [mult(60, 2**k) for k in range(1, 6)]
assert t == [30, 15, 7, 3, 1] and mult(60, 64) == 0 and sum(t) == two == 56
said("sol1-twos", 0, w(t[0]) + " of the numbers"); said("sol1-twos", 1, w(t[1]))
said("sol1-twos", 2, f"{w(t[2])} are multiples of eight, {w(t[3])} of sixteen, and {w(t[4])} of thirty-two")
said("sol1-twos", 3, ", ".join(map(w, t[:4])) + " and one add up to " + w(two))
assert two - 50 == ans < five
said("sol1-left", 2, f"{w(two)} minus {w(50)}"); said("sol1-left", 3, w(ans) + " zeros", "choice " + "ABCDE"[CORRECT])
# solution 2: divide one step at a time
z = [zeros(F // 2**k) for k in range(51)]
spare = two - five
assert z[0] == 14 and spare == 42 and z[:43] == [14] * 43 and all(z[k] == z[k - 1] - 1 for k in range(43, 51)) and z[50] == 6
said("sol2", 1, w(z[0]) + " zeros"); said("sol2", 2, f"{w(five)} of the {w(two)}", w(spare) + " spare")
said("sol2", 3, w(spare)); said("sol2", 4, f"{w(50)} minus {w(spare)} leaves {w(50-spare)}")
said("sol2", 5, f"{w(z[0])} minus {w(50-spare)} is {w(ans)}")
# traps
tr = [five, (two - 50) + five, z[0] - z[50], 0]
assert set(tr) == set(CHOICES) - {ans}
for i, n in enumerate(tr): said("traps", i, w(n))
# variant
G = factorial(40); assert G % 2**35 == 0
t2 = [mult(40, 2**k) for k in range(1, 6)]
assert t2 == [20, 10, 5, 2, 1] and mult(40, 64) == 0 and sum(t2) == v(G, 2) == 38
assert (mult(40, 5), mult(40, 25), v(G, 5)) == (8, 1, 9)
va = zeros(G // 2**35); assert va == 38 - 35 == 3 < 9
said("variant-answer", 0, w(8), w(9) + " fives")
said("variant-answer", 1, "{} even numbers, {} multiples of four, {} of eight, {} of sixteen, and {} of thirty-two".format(*map(w, t2)))
said("variant-answer", 2, w(38)); said("variant-answer", 3, f"{w(38)} minus {w(35)}"); said("variant-answer", 4, w(va) + " zeros")
print("OK", ans, va)
