# Script review: 2026-12-24-never-a-run-under-100
Blind answer 7 (C) = bank = script; variant under 1000 → 10 agrees.
1. MUST, board2 L1–L3: new cells for lengths 5, 7, 8 and 11 came with no "where from", and "runs of five light up 20, 40, 80" sounds like the full list. Fix: say each start and step, then "New ones: …".
2. NICE, recap L1: "a power of two can never be a run" mixes up the run and its total. Fix: "every run's total has an odd factor bigger than one, so it's never a power of two."

## Fixed
1. board2 is now 7 lines (start, step, new cells per length); reveal is L7; verify.py derives every start and list; brief renumbered. 51 lines in all.
2. recap L1 and its caption reworded.
