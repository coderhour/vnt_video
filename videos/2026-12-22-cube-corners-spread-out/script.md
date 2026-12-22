# Think It's 33? Count the Cube's Corners

## The question

Thirty-three is the tempting answer, and it's a trap.

It hides in one ordinary cube.

Hi, I'm Vantee.

A set of corners of a cube is called spread out

if no two corners in the set are joined by an edge of the cube.

How many spread-out sets are there, counting the empty set?

So we pick some corners, any number of them, from zero up to eight.

The one rule: no edge may join two picked corners.

And picking nothing at all counts as one set too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count by size

Let's make a list, sorted by how many corners we pick.

Zero corners: only the empty set counts. That's one.

One corner: each of the eight corners works alone. That's eight.

Two corners: eight choose two gives twenty-eight pairs in all.

Each of the twelve edges joins a pair we must throw out.

Twenty-eight minus twelve leaves sixteen good pairs.

Check: twelve face diagonals plus four long diagonals is sixteen too.

Three corners is the tricky part. Let's look for a pattern.

Pick one corner and light up its three neighbors.

No edge joins two of those neighbors, so they form a spread-out set of three.

Each of the eight corners gives its own set, so that's eight sets.

But are there any others? Look at one square face first.

A square face holds at most two spread-out corners, on a diagonal.

So three corners means two on one face. Turn the cube so that face is on top.

The bottom corner can't sit under either top corner, so it sits under a third one.

And all three picked corners are neighbors of that third corner. Same pattern, every time!

Four corners: the top and bottom faces must hold two each, on diagonals.

The bottom pair can't sit under the top pair, so it uses the other diagonal.

That's every other corner of the cube, and there are just two such sets.

Five or more? Top and bottom hold at most two each, so five can't fit.

Add them up: one plus eight plus sixteen plus eight plus two.

That's thirty-five spread-out sets. The answer is D!

## Solution 2: two teams

Here's a faster way. Color the corners like a checkerboard, green and purple.

Every edge joins a green corner to a purple corner.

So a set of only green corners is always spread out. Same for only purple.

Each of the four green corners is in or out: two to the fourth is sixteen sets.

Purple gives sixteen more, but the empty set got counted twice.

So sixteen plus sixteen minus one is thirty-one one-team sets.

Now let's mix the teams. Pick one green corner.

Three purple corners are its neighbors, so they're out.

Only one purple corner is left: the far corner, straight across the cube.

Could we add a third corner? Every other corner touches one of these two.

So a mixed set is just a long diagonal, and a cube has four of them.

Thirty-one plus four is thirty-five again!

Use this way when the shape splits into two teams, like a checkerboard.

## Common traps

Choice A, twenty-seven: that's what you'd get if you missed the eight sets of three.

Choice B, thirty-three, the tempting one: it forgets the two sets of four.

Choice C, thirty-four: it forgets the empty set, which the question says to count.

Choice E, thirty-seven, is two over, as if each set of four were counted twice.

## Your turn: a variant

Your turn! Here's a triangular prism, shaped like a tent, with six corners and nine edges.

How many spread-out sets of its corners are there, counting the empty set?

Pause the video and count them by size!

*(Pause and try it: 5 s countdown)*

Zero corners gives one set. One corner gives six sets.

Pairs: six choose two is fifteen. Minus nine edges leaves six.

Three corners? Each triangle end holds at most one, so three can't fit.

One plus six plus six makes thirteen.

And no checkerboard here: a triangle can't split into two teams.

## Recap

Count spread-out sets by size, and let the shape's symmetry describe the big ones.

Now go try the variant again without me!
