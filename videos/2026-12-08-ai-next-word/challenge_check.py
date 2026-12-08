# Merge into .claude/skills/math-ai/challenges_verify.py (the answer is a string: it must equal exactly one choice).
def v_ai_next_word():
    words_in_story, red = 50, 10          # 50 words in all is a distractor: the chance uses the 10 times "red" came
    after_red = {"ball": 4, "car": 5, "hat": 1}
    assert sum(after_red.values()) == red
    pct = after_red["ball"] * 100 // red  # 4/10 = 40/100
    assert after_red["ball"] * 100 % red == 0
    return f"{pct}%"                      # "40%"
