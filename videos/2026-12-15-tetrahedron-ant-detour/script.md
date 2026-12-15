# Ant's Shortest Path Across a Tetrahedron | AMC 10-Style Level 5

## The question

Vaughn's ant walks over three faces to reach the face right next door!

Hi, I'm Vantee.

In this AMC 10-style puzzle, regular tetrahedron A B C D has every edge twelve.

Point M is the midpoint of edge A B, and point G is the centroid of face A C D.

The ant walks on the surface from M to G, crossing edge B C, then edge C D.

Its shortest such path has length L. What is L squared?

Seventy-six, eighty-four, one hundred fifty-six, two hundred twenty-eight, or three hundred twenty-four?

So the ant starts on face A B C, crosses face B C D, and ends on face A C D.

The centroid is where the three medians meet. We want the shortest route, then its square.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: unfold the faces

Welcome back! All three faces meet at corner C. Unfold them flat around C, like a paper fan.

Each face has a sixty degree corner at C. Three of them make one hundred eighty degrees, a straight line!

The net is half a regular hexagon. Stretch a string from M to G: it pulls perfectly straight.

Put C at the origin. Corner A is at twelve, zero; its second copy at negative twelve, zero.

An equilateral triangle with side twelve has height six root three.

So point B is at six, six root three. Point D is at negative six, six root three.

Point M is halfway from A to B: nine, three root three.

Point G averages the corners C, D and the second A: negative six, two root three.

Across, nine to negative six is fifteen. Up, three root three minus two root three is root three.

By Pythagoras, L squared is fifteen squared plus root three squared: two hundred twenty-five plus three.

Two hundred twenty-eight!

Check: the segment crosses edge B C, then edge C D, inside the net. The ant can really walk it.

## Solution 2: the Law of Cosines

Shortcut: measure everything from corner C.

The segment from C to M is the height of face A B C, six root three. It splits the corner of sixty degrees into thirty and thirty.

The centroid sits two thirds of the way down a median, so C G is four root three, also thirty degrees from C D.

So angle M C G is thirty plus sixty plus thirty: one hundred twenty degrees.

Law of Cosines: six root three squared is one hundred eight, and four root three squared is forty-eight.

Next, two times six root three times four root three is one hundred forty-four. Cosine one hundred twenty is negative one over two.

So we subtract negative seventy-two, which adds seventy-two. One hundred eight plus forty-eight plus seventy-two is two hundred twenty-eight again!

When would you pick this one? When both points are an easy distance and angle from one corner.

## Common traps

Eighty-four comes from using positive one over two for cosine one hundred twenty: one hundred eight plus forty-eight minus seventy-two.

But cosine is negative for angles between ninety and one hundred eighty degrees, so the seventy-two gets added.

One hundred fifty-six treats angle M C G as a right angle: just one hundred eight plus forty-eight.

But angle M C G is thirty plus sixty plus thirty, one hundred twenty degrees, not ninety.

Seventy-six uses six for the length from C to M and four for the length from C to G, dropping the root three: thirty-six plus sixteen plus twenty-four.

But six is half a side, not the height. The height of this triangle is six root three.

Three hundred twenty-four is what you'd get using the full height for C G: one hundred eight, three times. G is only two thirds down.

## Your turn: a new finish line

Your turn! Same tetrahedron, same start at M. Now the ant ends at the midpoint of edge A D.

It still crosses edge B C, then edge C D. How long is its shortest path?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## New finish line: the answer

Unfold the same half hexagon. Edge A D is the far left edge of the net.

Its midpoint is at negative nine, three root three. Point M is at nine, three root three. The same height!

So the segment runs straight across, from nine to negative nine. Its length is…

Eighteen!

## Recap

Remember: for the shortest walk on a solid, flatten the faces it crosses.

In the flat net the walk is one straight segment: use coordinates or the Law of Cosines.

Tape four paper triangles into a tetrahedron tonight and trace the ant's path. Enjoy the walk!
