"""c6-127: a²+b²+c²+d²=1, a+b=c+d+1, largest a+b+c+d. Run from anywhere."""
import json, math, random
from pathlib import Path

HERE = Path(__file__).resolve().parent
r3 = math.sqrt(3)
near = lambda x, y, e=1e-9: abs(x - y) < e

# --- bank question
def walk(o):
    if isinstance(o, dict):
        if o.get("id") == "c6-127": yield o
        for v in o.values(): yield from walk(v)
    elif isinstance(o, list):
        for v in o: yield from walk(v)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    q = next(walk(json.loads(bank.read_text())))
    assert q["correct_index"] == 2 and q["choices"][2] == r"\(\sqrt3\)"

# --- brute force, independent of the solution: the feasible set is a 2-sphere (hyperplane ∩ sphere).
# Centre = foot of the hyperplane a+b-c-d=g, spanned by 3 orthonormal directions; scan it by angles.
def brute(N, g, n=400):
    n0 = (.5, .5, -.5, -.5)
    centre = [g / 2 * k for k in n0]
    R = math.sqrt(N - g * g / 4)
    h = 1 / math.sqrt(2)
    basis = [(h, -h, 0, 0), (0, 0, h, -h), (.5, .5, .5, .5)]
    best = (-9, None)
    for i in range(n + 1):
        for j in range(0, 2 * n, 4):
            th, ph = math.pi * i / n, math.pi * j / n
            w = (math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th))
            p = [c + R * sum(w[k] * basis[k][m] for k in range(3)) for m, c in enumerate(centre)]
            assert near(sum(x * x for x in p), N) and near(p[0] + p[1], p[2] + p[3] + g)
            best = max(best, (sum(p), p))
    return best
top, p = brute(1, 1)
assert near(top, r3)
top2, p2 = brute(10, 2)
assert near(top2, 6) and all(near(x, y) for x, y in zip(p2, (2, 2, 1, 1)))

# --- the winner, exact numbers used on screen
a, c = (r3 + 1) / 4, (r3 - 1) / 4
assert all(near(x, y) for x, y in zip(p, (a, a, c, c)))
assert near(2 * a * a + 2 * c * c, 1) and near(2 * a, 2 * c + 1) and near(2 * a + 2 * c, r3)
assert (round(a, 3), round(c, 3), round(a * a, 3), round(c * c, 3)) == (.683, .183, .467, .033)

# --- identities (random points; both are polynomial identities of degree 2)
rnd = random.Random(1)
for _ in range(500):
    m, u, v, T = (rnd.uniform(-5, 5) for _ in range(4))
    assert near((m + u) ** 2 + (m - u) ** 2, 2 * m * m + 2 * u * u)
    assert near((T + 1) ** 2 + (T - 1) ** 2, 2 * T * T + 2)
    assert near(2 * ((T + 1) / 4) ** 2 + 2 * ((T - 1) / 4) ** 2, (T * T + 1) / 4)
    A, B, C, D = (T + 1) / 4 + u, (T + 1) / 4 - u, (T - 1) / 4 + v, (T - 1) / 4 - v
    assert near(A + B, C + D + 1) and near(A + B + C + D, T)
    assert near(A*A + B*B + C*C + D*D, (T * T + 1) / 4 + 2 * u * u + 2 * v * v)
    assert near((m + u) ** 2 + (m - u) ** 2, 2 * (m * m + u * u))          # solution 2's fact
assert (5**2 + 1**2, 4**2 + 2**2, 3**2 + 3**2) == (26, 20, 18)
assert (3 + 1) ** 2 + (3 - 1) ** 2 == 16 + 4 == 20 == 2 * (3**2 + 1**2)

# --- hook: four halves have squares adding to 1 and total 2, but break the second rule (1 vs 1)
assert 4 * .5 ** 2 == 1 and 4 * .5 == 2

# --- wrong choices
A_, B_, D_, E_ = (1 + r3) / 2, math.sqrt(2), math.sqrt(6), 1 + r3
assert near(A_, 2 * a)                                   # A: only a+b
z = 1 / math.sqrt(2)                                     # B: a=b=1/√2, c=d=0: squares fit, gap is √2, not 1
assert near(2 * z * z, 1) and near(2 * z, B_) and not near(2 * z, 1)
assert near(D_, math.sqrt(2 * 3))                        # D: doubles the 3 under the root
assert near(E_, 2 * A_) and near(E_ - 1, r3)             # E: twice a+b, forgets c+d is 1 less
assert D_ > 2 and E_ > 2                                 # T² + 1 ≤ 4 (even T² ≤ 4 with any gap)

# --- variant numbers
assert 2 * 10 == 20 and 2 * 20 == 40 and 40 - 2 ** 2 == 36 == 6 ** 2
assert 2 + 2 == 1 + 1 + 2 and 4 + 4 + 1 + 1 == 10 and 2 + 2 + 1 + 1 == 6

# --- script
n = HERE / "narration.json"
if n.exists():
    d = json.loads(n.read_text())
    L = [l for s in d["scenes"] for l in s["lines"]]
    assert len(L) <= 60 and set(d["captions"]) <= set(L), set(d["captions"]) - set(L)
    print(len(L), "lines", sum(len(l.split()) for l in L), "words")
print("all checks pass: answer √3 (C), variant 6")
