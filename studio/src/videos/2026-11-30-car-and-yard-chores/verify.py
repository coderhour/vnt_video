"""Verify 2026-11-30-car-and-yard-chores (amc_practice_amc10_algebra_template:c7-014).

Ann, Bo, Cy; times alone (hours) to wash the car / rake the yard:
  Ann 1 / 2, Bo 2 / 3, Cy 4 / 1.  Least time to finish both jobs?  Answer 50 minutes (choice D).
Variant: Bo slows to 4 h / 5 h (Ann, Cy unchanged) -> 54 minutes.
"""
from fractions import Fraction as F
from itertools import product
from scipy.optimize import linprog

def lp_best(times):
    """Exact optimum via LP. vars: (wash_hours, rake_hours) per person, then T. minimise T."""
    n = len(times)
    c = [0] * (2 * n) + [1]
    A, b = [], []
    for i in range(n):  # each person's total time <= T
        row = [0] * (2 * n + 1); row[2 * i] = row[2 * i + 1] = 1; row[-1] = -1
        A.append(row); b.append(0)
    for j in range(2):  # each job fully done: sum(hours / time_alone) >= 1
        row = [0] * (2 * n + 1)
        for i in range(n):
            row[2 * i + j] = -1 / times[i][j]
        A.append(row); b.append(-1)
    r = linprog(c, A_ub=A, b_ub=b, bounds=[(0, None)] * (2 * n + 1), method="highs")
    assert r.status == 0
    return r.fun * 60, r.x

def grid_best(times, step=F(1, 60)):
    """Brute force on a 1-minute grid: Ann on wash, Cy on rake, OR any assignment
    where each person splits t minutes wash / rest rake. Check finishing time T (whole minutes)."""
    best = None
    for T in range(1, 121):
        Th = F(T, 60)
        # each person chooses wash minutes w in 0..T (rest raking); check feasibility
        mins = range(0, T + 1)
        ok = False
        for wa in mins:
            for wb in mins:
                for wc in mins:
                    ws = [wa, wb, wc]
                    wash = sum(F(w, 60) / times[i][0] for i, w in enumerate(ws))
                    rake = sum(F(T - w, 60) / times[i][1] for i, w in enumerate(ws))
                    if wash >= 1 and rake >= 1:
                        ok = True; break
                if ok: break
            if ok: break
        if ok:
            return T
    return best

MAIN = [(F(1), F(2)), (F(2), F(3)), (F(4), F(1))]   # Ann, Bo, Cy
VAR  = [(F(1), F(2)), (F(4), F(5)), (F(4), F(1))]

# --- main answer ---
t_lp, x = lp_best([(float(a), float(b)) for a, b in MAIN])
assert abs(t_lp - 50) < 1e-6, t_lp
assert grid_best(MAIN) == 50
choices = [40, 45, 48, 50, 60]; correct_index = 3
assert choices[correct_index] == 50
print("main: LP", round(t_lp, 6), "min; grid brute force 50 min")

# who's best at what: wash/rake speed ratio = rake_time / wash_time
ratios = {n: t[1] / t[0] for n, t in zip("Ann Bo Cy".split(), MAIN)}
assert ratios == {"Ann": 2, "Bo": F(3, 2), "Cy": F(1, 4)}  # Ann most wash-ish, Cy most rake-ish, Bo between

# --- Solution 1: test the choices (Ann washes, Cy rakes, Bo mops up the leftovers) ---
def bo_needs(T, t=MAIN):
    """Minutes Bo needs to finish what Ann (washing) and Cy (raking) leave after T minutes."""
    wash_left = 1 - F(T, 60) / t[0][0]
    rake_left = 1 - F(T, 60) / t[2][1]
    return max(wash_left, 0) * t[1][0] * 60, max(rake_left, 0) * t[1][1] * 60
for T, need in [(40, (40, 60)), (45, (30, 45)), (48, (24, 36)), (50, (20, 30)), (60, (0, 0))]:
    w, r = bo_needs(T)
    assert (w, r) == need, (T, w, r)
    print(f"T={T}: Bo needs {w}+{r}={w+r} min, has {T} -> {'OK' if w + r <= T else 'too little'}")
assert sum(bo_needs(50)) == 50                 # exactly fits
assert all(sum(bo_needs(T)) > T for T in (40, 45, 48))
# monotone: below 50 Bo always short
assert all(sum(bo_needs(F(k, 10))) > F(k, 10) for k in range(1, 500))

# --- Solution 2: leftover equation. Ann and Cy both need 60 min, so both leave (60 - T) "star minutes".
# Bo is 2x slower than Ann at washing, 3x slower than Cy at raking: 2(60-T) + 3(60-T) = T -> 5(60-T)=T
T = F(300, 6)
assert 5 * (60 - T) == T and T == 50
assert 2 * (60 - T) == 20 and 3 * (60 - T) == 30   # Bo washes 20 min, rakes 30 min
# bank's equations: T + x/2 = 1, T + (T - x)/3 = 1 (hours)
Th, xh = F(5, 6), F(1, 3)
assert Th + xh / 2 == 1 and Th + (Th - xh) / 3 == 1

# --- traps ---
# 60 (E): everyone stays on one job. Best fixed assignment:
best_fixed = min(
    max(60 / sum(1 / MAIN[i][0] for i in range(3) if a[i] == 0) if 0 in a else 10**9,
        60 / sum(1 / MAIN[i][1] for i in range(3) if a[i] == 1) if 1 in a else 10**9)
    for a in product([0, 1], repeat=3))
assert best_fixed == 60      # e.g. Ann+Bo wash (40 min), Cy rakes (60 min) -> 60
assert 60 / (1 / MAIN[0][0] + 1 / MAIN[1][0]) == 40   # Ann+Bo wash the car in 40 min (40 = timing only the car)
# 48 (C): add everyone's faster rate: 1 + 1/2 + 1 = 5/2 jobs per hour, 2 jobs -> 4/5 h = 48 min
fast = sum(max(1 / a, 1 / b) for a, b in MAIN)
assert fast == F(5, 2) and 2 / fast * 60 == 48
# that pools both jobs as one: Ann and Cy can only each run their best job, Bo is not at his faster rate on raking
# real check: at 48 min Bo would need 24 + 36 = 60 min
assert sum(bo_needs(48)) == 60
# 45 (B): Bo would need 30 + 45 = 75 min
assert sum(bo_needs(45)) == 75
# 40 (A): Bo would need 40 + 60 = 100 min
assert sum(bo_needs(40)) == 100

# other split choices are worse (who splits, others fixed on their better job)
def best_with(assign):
    t, _ = lp_best_restricted(assign)
    return t
def lp_best_restricted(fixed):
    """fixed: dict person index -> job (0 wash, 1 rake) they must stay on."""
    n = 3
    c = [0] * 6 + [1]; A = []; b = []
    for i in range(n):
        row = [0] * 7; row[2 * i] = row[2 * i + 1] = 1; row[-1] = -1; A.append(row); b.append(0)
    for j in range(2):
        row = [0] * 7
        for i in range(n):
            row[2 * i + j] = -1 / float(MAIN[i][j])
        A.append(row); b.append(-1)
    bounds = []
    for i in range(n):
        for j in range(2):
            bounds.append((0, 0) if i in fixed and fixed[i] != j else (0, None))
    bounds.append((0, None))
    r = linprog(c, A_ub=A, b_ub=b, bounds=bounds, method="highs")
    return r.fun * 60, r.x
t_swap, _ = lp_best_restricted({0: 1, 2: 0})          # Ann rakes, Cy washes: much worse
assert abs(t_swap - 100) < 1e-6, t_swap
t_annsplit, _ = lp_best_restricted({1: 0, 2: 1})       # Bo washes, Cy rakes, Ann splits -> 60
t_cysplit, _ = lp_best_restricted({0: 0, 1: 1})        # Ann washes, Bo rakes, Cy splits
print("Ann splits:", round(t_annsplit, 3), " Cy splits:", round(t_cysplit, 3), " swapped stars:", round(t_swap, 3))
assert t_annsplit > 50 and t_cysplit > 50

# --- variant: Bo 4 h / 5 h ---
tv, xv = lp_best([(float(a), float(b)) for a, b in VAR])
assert abs(tv - 54) < 1e-6, tv
assert grid_best(VAR) == 54
Tv = F(54)
assert 4 * (60 - Tv) + 5 * (60 - Tv) == Tv          # 9(60 - T) = T
assert 4 * (60 - Tv) == 24 and 5 * (60 - Tv) == 30   # Bo washes 24 min, rakes 30 min
rv = {n: t[1] / t[0] for n, t in zip("Ann Bo Cy".split(), VAR)}
assert rv["Ann"] > rv["Bo"] > rv["Cy"]               # Bo still in the middle (5/4)
print("variant: LP", round(tv, 6), "min (Bo washes 24, rakes 30)")
print("ALL CHECKS PASS")
