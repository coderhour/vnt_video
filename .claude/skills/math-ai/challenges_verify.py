#!/usr/bin/env python3
"""Check every challenges.json entry of The Math Inside AI: the marked letter is the ONLY choice equal to the answer
computed here from scratch (one v_<slug minus the date, - -> _> per episode). Run: python3 challenges_verify.py"""
import json
from fractions import Fraction
from pathlib import Path

DATA = json.loads((Path(__file__).parent / "challenges.json").read_text())


def v_ai_pixels():
    w, h, channels = 10, 10, 3  # RGB: three numbers per pixel
    return w * h * channels


def v_ai_word_map():
    big, small, tall = (3, 9), (3, 1), (6, 8)
    move = (small[0] - big[0], small[1] - big[1])  # (0, -8): zero across, eight down
    x, y = tall[0] + move[0], tall[1] + move[1]
    return f"({x}, {y})"  # "(6, 0)": must equal exactly one choice string


def v_ai_closeness():
    p, q = (1, 2, 1), (3, 8, 10)  # three numbers per song, all on the 0-10 scales
    assert all(0 <= x <= 10 for x in p + q)
    s = sum((b - a) ** 2 for a, b in zip(p, q))
    return next(k for k in range(s + 1) if k * k == s)


def v_ai_neuron():
    weights, inputs = (2, 5, -3), (5, 1, 2)  # same order
    return sum(w * x for w, x in zip(weights, inputs))  # 10 + 5 - 6 = 9


def v_ai_best_line():
    data = [(1, 4), (2, 5), (3, 10)]  # (day, height cm); rule: triple the day
    return sum(abs(3 * d - h) for d, h in data)  # error = how far off, never negative


def v_ai_downhill():
    err = lambda w: (w - 5) ** 2  # the gap between w and 5, squared
    w, step = 0, 3
    while True:  # peek one step each way; move to the lower side only if it is smaller than here, else stop
        best = min((w - step, w + step), key=err)
        if err(best) >= err(w):
            return w  # 6 (0 -> 3 -> 6; at 6: 3 has 4, 9 has 16, both > 1)
        w = best

# Merge into .claude/skills/math-ai/challenges_verify.py (the answer is a string: it must equal exactly one choice).
def v_ai_next_word():
    words_in_story, red = 50, 10          # 50 words in all is a distractor: the chance uses the 10 times "red" came
    after_red = {"ball": 4, "car": 5, "hat": 1}
    assert sum(after_red.values()) == red
    pct = after_red["ball"] * 100 // red  # 4/10 = 40/100
    assert after_red["ball"] * 100 % red == 0
    return f"{pct}%"                      # "40%"

def v_ai_creativity_dial():
    chances = {"sun": Fraction(1, 2), "moon": Fraction(1, 4), "star": Fraction(1, 4)}
    assert sum(chances.values()) == 1
    sq = {w: p * p for w, p in chances.items()}  # dial 1/2: p^(1/T) = p^2
    sun = sq["sun"] / sum(sq.values())  # re-share so they add up to 1
    assert sun == Fraction(2, 3)
    # the choices are LaTeX strings, so return the exact choice string (challenges_verify matches strings exactly)
    return f"$\\tfrac{{{sun.numerator}}}{{{sun.denominator}}}$"

def v_ai_edges():
    # filter: -1 left column, 0 middle, +1 right column; every patch row, left to right, reads 10, 50, 90
    f = [[-1, 0, 1]] * 3
    p = [[10, 50, 90]] * 3
    # returned as a string: choice A is "−240" (a real minus sign), which float() can't parse; must equal exactly one choice
    return str(sum(f[i][j] * p[i][j] for i in range(3) for j in range(3)))  # 3 x (90 - 10) = 240


def v_ai_layers():
    # dot at 4 across, 3 up; decider 1: yes (1) if across + up >= 4; decider 2: yes (1) if across + up >= 6; else 0
    x, y = 4, 3
    d1, d2 = int(x + y >= 4), int(x + y >= 6)
    assert x + y not in (4, 6)  # no tie with either target
    # layer 2 score = 2 x decider 1 - 3 x decider 2; returned as a string: choices use a real minus sign "−"
    s = 2 * d1 - 3 * d2  # 2 - 3 = -1
    return str(s).replace('-', '−')

def v_ai_20_questions():
    # fewest yes/no questions that ALWAYS find a secret whole number from 1 to 500:
    # q answers give only 2**q patterns, so q must satisfy 2**q >= 500; halving achieves it (worst case keeps the bigger half)
    n, q = 500, 0
    while n > 1:
        n = -(-n // 2)  # ceil(n / 2)
        q += 1
    assert 2 ** (q - 1) < 500 <= 2 ** q  # 256 < 500 <= 512
    return q  # 9

def v_ai_wrong():
    # a rule perfect on its 6 practice examples; its errors on 4 NEW examples: 1, 7, 0 and 4 cm
    new_errors = [1, 7, 0, 4]
    total = sum(new_errors)  # 12
    assert total % len(new_errors) == 0
    return total // len(new_errors)  # mean error on the new examples = 12 / 4 = 3 (the practice count, 6, plays no part)


CHECKS = {k: v for k, v in globals().items() if k.startswith("v_")}

if __name__ == "__main__":
    bad = 0
    for slug, c in DATA.items():
        fn = CHECKS.get("v_" + slug[11:].replace("-", "_"))
        if not fn:
            print(f"MISSING check for {slug}"); bad += 1; continue
        want = fn()
        if isinstance(want, str):  # e.g. a coordinate "(6, 0)": must equal exactly one choice
            hits = [i for i, x in enumerate(c["choices"]) if x.replace(" ", "") == want.replace(" ", "")]
        else:
            vals = [float(x.replace(",", "")) for x in c["choices"]]
            hits = [i for i, x in enumerate(vals) if abs(x - want) < 1e-9]
        if len(c["choices"]) != 5 or hits != ["ABCDE".index(c["answer"])] or len(c["explain"]) != len(c["steps"]):
            print(f"BAD {slug}: computed {want}, choices {c['choices']}, marked {c['answer']}"); bad += 1
    print(f"{len(DATA)} entries, {bad} problem(s)")
    raise SystemExit(1 if bad else 0)
