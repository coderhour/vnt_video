from fractions import Fraction


def v_ai_creativity_dial():
    chances = {"sun": Fraction(1, 2), "moon": Fraction(1, 4), "star": Fraction(1, 4)}
    assert sum(chances.values()) == 1
    sq = {w: p * p for w, p in chances.items()}  # dial 1/2: p^(1/T) = p^2
    sun = sq["sun"] / sum(sq.values())  # re-share so they add up to 1
    assert sun == Fraction(2, 3)
    # the choices are LaTeX strings, so return the exact choice string (challenges_verify matches strings exactly)
    return f"$\\tfrac{{{sun.numerator}}}{{{sun.denominator}}}$"
