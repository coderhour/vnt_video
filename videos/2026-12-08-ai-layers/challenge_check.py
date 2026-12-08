def v_ai_layers():
    # dot at 4 across, 3 up; decider 1: yes (1) if across + up >= 4; decider 2: yes (1) if across + up >= 6; else 0
    x, y = 4, 3
    d1, d2 = int(x + y >= 4), int(x + y >= 6)
    assert x + y not in (4, 6)  # no tie with either target
    # layer 2 score = 2 x decider 1 - 3 x decider 2; returned as a string: choices use a real minus sign "−"
    s = 2 * d1 - 3 * d2  # 2 - 3 = -1
    return str(s).replace('-', '−')
