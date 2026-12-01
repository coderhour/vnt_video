# Builder brief: 2026-12-01-corner-circles-hypotenuse

Question `amc_practice_amc10_mock_test_template:c3-020`. Answer A = 47 (verified, `verify.py`: coordinate bisection, unique
triangle, both circles really inside). Variant answer 90. 60 narration lines. Hook: trap-first (48 = center distance used as the gap).
Sign-off line "Keep exploring, and I'll see you next time!" -> `SignOff text="Keep exploring!"`.
Thumb hook: "Think It's 48?" (title: "Circles of Radius 9 and 4: How Long Is BC? | AMC 10 Geometry"; no shared key word).
Related but not duplicate: 2026-11-29-circle-in-the-gap (also radii 4 and 9, gap 12 via 2*sqrt(r1 r2)); here the core is the
corner pieces scaled from the 3-4-5 incircle. 2026-11-19-two-incircles-rectangle uses tangent lengths on a diagonal (different problem).

## Main figure (math coords, y up; BC horizontal at the bottom)
B=(0,0), C=(47,0), A=(30.08,22.56) (right angle at A; AB=37.6, AC=28.2).
omega1: center O1=(27,9), r=9, touches BC at T1=(27,0). omega2: center O2=(39,4), r=4, touches BC at T2=(39,0).
Gap right triangle: O2 -> K=(27,4) -> O1: legs 12 (across) and 5 (up), hypotenuse O1O2 = 13.
Screen map: sx = 140 + 20x, sy = 800 - 20y ->
B(140,800) C(1080,800) A(741.6,348.8) O1(680,620) r=180px  O2(920,720) r=80px  T1(680,800) T2(920,800) K(680,720).
Right panel for rows/mini figures: x 1180..1880.
Honest-figure notes: omega1 (r 9) is only a bit smaller than the true incircle (r 9.4, center (28.2,9.4)): it nearly fills
the triangle; draw it true, never draw the incircle of ABC. Mark the right angle at A only. Never show 47 (no running
total passing through it, no BC length label) before sol1-gap line 5.

## Scenes
- **intro** (0:00, figure from frame 0: triangle, both circles, "9" and "4" radius labels, "BC = ?" under BC):
  line 0 red trap card "BC = 48 ?" with red X on "It's wrong". Line 1: the slanted segment O1O2 flashes red (the trap's source) then fades.
- **question**: full question card (KaTeX: right angle at A, AB : AC = 4 : 3, radii 9 and 4) + figure by ~8 s.
  Line 0 right-angle mark at A, ratio label "4 : 3" near legs (AB "4k", AC "3k" faint is OK, no numbers). Line 1 omega1 draws, radius 9 drawn
  (O1 down to T1). Line 2 omega2 draws, radius 4, small spark where the circles touch (point on O1O2 at 9/13 of the way: (35.31,5.54) -> screen (846.2,689.2)).
  Line 3 BC glows with "?". Lines 4-5 choice row A-E: 47, 48, 51, 56, 61, highlight each as read. Line 6 name line.
- **asked**: line 0 highlight corner B wedge + omega1 (green), corner C wedge + omega2 (purple). Line 1 the touch point pulses; goal pill "BC = ?".
- **try1**: pause card, Countdown seconds=5, question + figure visible.
- **sol1-split** (chapter "Solution 1: zoom the incircle"): line 0 dots + labels T1, T2 at the touch points, radii dashed down.
  Line 1 three coloured braces under BC: B-T1 (green, "?"), T1-T2 (amber, "gap"), T2-C (purple, "?"), row "BC = BT1 + gap + T2C".
- **sol1-mini** (right panel, mini 3-4-5 in the SAME orientation as ABC; scale 60 px/unit, origin (1250,780)):
  b(0,0) c(5,0) a(3.2,2.4) -> screen b(1250,780) c(1550,780) a(1442,636); sides labelled 4 (ab), 3 (ac), 5 (bc).
  Line 0 draw mini triangle. Line 1 incircle center (3,1) -> (1430,720), radius r (60 px), label "r".
  Touch points: on bc (3,0) -> (1430,780); on ab (2.4,1.8) -> (1394,672); on ac (3.8,1.6) -> (1478,684).
  Line 2 tick-mark the two equal tangent pieces at one corner (e.g. both pieces from b, same colour).
  Line 3 little square at the right angle a (corner a + two touch points + center), both short sides "r".
  Line 4 labels: from b "4 - r" on both pieces (ab piece and bc piece), from c "3 - r" on both pieces.
  Line 5 row: (4 - r) + (3 - r) = 5  ->  r = 1. Line 6 bc pieces relabel "3" (b side) and "2" (c side).
  Do NOT draw the altitude of the mini triangle (its foot at 3.2 sits next to the touch point at 3).
- **sol1-zoom** (main figure): line 0 ghost of the mini triangle scaled x9 from B, dashed: B(0,0), (45,0), (28.8,21.6)
  -> screen (140,800), (1040,800), (716,368); its incircle grows from r 1 to r 9 and lands exactly on omega1 ("x9" badge).
  Line 1 omega1 flashes green. Line 2 brace B-T1 = "3 x 9 = 27". Line 3 ghost scaled x4 from C: C(47,0), (27,0), (39.8,9.6)
  -> screen (1080,800), (680,800), (936,608); its circle lands on omega2 ("x4"); brace T2-C = "2 x 4 = 8".
- **sol1-gap**: line 0 segment O1O2 drawn, label "9 + 4 = 13". Line 1 radii down to T1, T2; slide a horizontal from O2 to K(27,4).
  Line 2 right-angle mark at K, vertical leg K-O1 labelled "9 - 4 = 5". Line 3 horizontal leg labelled "12" ("5-12-13"); copy 12 down
  onto the T1-T2 brace. Line 4 row: gap = 2 sqrt(9 x 4) = 2 x 6 = 12. Line 5 row "27 + 12 + 8 = 47", choice A chip green + chime at line end.
- **sol2** (chapter "Solution 2: fold the angle"): line 0 clear the panel. Line 1 on main figure: equal perpendiculars from O1 to AB
  and to BC (both 9), then bisector of angle B from B through O1 (slope 1/3: passes (27,9)), two equal half-angle arcs at B.
  Fold figure (right panel, separate, right angle at A drawn bottom-left; scale 70 px): A(0,0) B(4,0) C(0,3) E(9,0)
  -> screen A(1180,780) B(1460,780) E(1810,780) C(1180,570). Line 2 draw it, labels 4 (AB), 3 (AC), 5 (BC).
  Line 3 extend AB past B to E, BE labelled 5, equal-tick marks on BE and BC; shade triangle BCE.
  Line 4 base angles at E and at C (inside BCE) marked equal; exterior angle at B = the two added -> "each = half of B".
  Line 5 big right triangle AEC highlighted, legs AC = 3 and AE = 4 + 5 = 9, half-angle arc at E.
  Line 6 slope badge "1 up : 3 across". Line 7 back on the main figure: right triangle B-T1-O1 highlighted, 9 up, "27" across.
  Line 8 (fold at C, small inset or reuse panel): A(0,0) C(0,3) extended to F(0,8), legs AB = 4 and AF = 3 + 5 = 8 -> "1 up : 2 across".
  Line 9 brace T2-C "8", row "27 + 12 + 8 = 47".
- **sol2-when**: both method cards side by side ("zoom the incircle" / "fold the angle").
- **traps** (chapter "Common traps"): one red card per trap with its sum, figure visible:
  line 0-1 card B: "27 + 13 + 8 = 48"; animate the slanted 13 (O1O2) rotating down onto BC: it overshoots the 12-long T1T2 gap.
  line 2 card E: "27 + 26 + 8 = 61". line 3 card C: "27 + 12 + 12 = 51"; line 4 corner C wedge shown wider than B, "x2 not x3".
  line 5 card D: "36 + 12 + 8 = 56" ("x4 at B").
- **variant** (chapter "Your turn: a variant"): new figure, AB : AC = 3 : 4 (B is now the WIDE corner). Math coords B(0,0) C(90,0)
  A(32.4,43.2); circle at B center (18,9) r 9, circle at C center (42,16) r 16. Screen sx = 140 + 10x, sy = 800 - 10y:
  B(140,800) C(1040,800) A(464,368) OB(320,710) r 90px, OC(560,640) r 160px. Labels 9 and 16, "BC = ?". Never show 90 before the reveal.
- **try2**: pause card, seconds=5, variant figure visible.
- **variant-solve**: line 0 brace B-T "2 x 9 = 18". Line 1 brace T-C "3 x 16 = 48". Lines 2-3 centers joined "9 + 16 = 25",
  height difference "16 - 9 = 7", across leg "24" (7-24-25). Line 4 row "18 + 24 + 48 = 90", green, chime at line end.
- **recap** (chapter "Recap"): three rule rows: "BC = corner + gap + corner"; "3-4-5: narrow corner 3r, wide corner 2r";
  "gap = 2 sqrt(r1 r2)". Last line `<SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 48?" at 96 px with "48" in red. Figure: the main triangle, big, both circles (green r9, purple r4),
radius labels 9 and 4, red "?" under BC. No answer, no 47, no choice row.
