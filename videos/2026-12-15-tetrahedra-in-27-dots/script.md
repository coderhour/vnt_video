# 27 Points, How Many Regular Tetrahedra? | AMC 10 Geometry

## The question

Twenty-seven dots, three by three by three.

Pick four, all equally far apart. How many ways?

Hi, I'm Vantee.

Here's the AMC 10-style version. Twenty-seven points are marked.

Each point is x, y, z, and each of x, y and z is zero, one or two.

How many regular tetrahedra have all four corners among the marked points?

Choice A: two. B: sixteen. C: eighteen. D: twenty. E: twenty-four.

A regular tetrahedron is a pyramid made of four equal triangles.

So all six of its edges have the same length. That's our test.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: look inside cubes

Welcome back! Let's start small: one little cube from the grid, with eight corners.

Pick one corner. Then take the three corners diagonally across a face from it.

Join all four. Each edge is the diagonal of one face, and the cube has six faces.

Six edges, six face diagonals, all the same length. That's a regular tetrahedron!

The other four corners make a second one. So each little cube holds two.

How many little cubes are in the grid? Two by two by two, so eight.

Eight cubes times two tetrahedra is sixteen.

Don't stop there! The whole grid is one big cube, two units wide. It holds two more.

That makes eighteen. But could a tilted one be hiding somewhere?

## Solution 2: check every edge length

Let's make sure, by checking every possible edge length.

Between two points, each coordinate changes by zero, one or two.

Square those: zero, one or four. The distance squared adds three of them.

That gives nine values: one, two, three, four, five, six, eight, nine and twelve.

Now color the points like a three-D checkerboard: x plus y plus z is even, or odd.

A square is odd exactly when the number is odd.

So distance squared is odd when the total change is odd. That's when the colors differ.

A face has three corners but only two colors. Two corners match, so that edge is even.

All edges are equal, so every edge squared is even: two, four, six, eight or twelve.

Edge squared four means two steps straight along a grid line.

From one corner, two such points are never two apart. So four is out.

Edge squared six or twelve changes every coordinate on every edge.

So any two corners have different x values. Four corners, but only three: zero, one, two. Out!

Next, the edge squared is two. Each coordinate changes by zero or one.

So all four corners fit inside one little cube.

Every edge squared is even, so all four corners share a color. Those are our two per cube!

Last, the edge squared is eight. Each coordinate changes by zero or two.

A one can't change by two. So if a corner had a one, all four corners would share it.

Then they'd lie flat. So only zeros and twos: those are the big cube's corners.

The big cube holds two. Sixteen plus two: the answer is C, eighteen!

When would you pick this one? When you need to be sure nothing tilted is hiding.

## Common traps

Choice A, two, counts only the big cube's tetrahedra.

Choice B, sixteen, counts only the little cubes. Don't forget the big one!

Choice D, twenty, needs two extra tetrahedra. Our check shows there are no others.

Choice E, twenty-four, is what you'd get from one big tetrahedron per corner: sixteen plus eight.

But each big one has four corners, so it gets counted four times. Eight over four is two.

## Your turn: remove the center

Your turn! Same twenty-seven points, but remove the center point: one, one, one.

How many regular tetrahedra are left?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## No center: the answer

The center is a corner of all eight little cubes.

In each little cube, it belongs to just one of the two tetrahedra. So eight are lost.

Sixteen minus eight leaves eight little ones.

The big ones use only zeros and twos, so they never touch the center. Eight plus two is ten!

## Recap

The big idea: on this grid, every regular tetrahedron uses alternate corners of a cube.

So count the cubes of each size and double. Check edge lengths to be sure nothing tilted hides.

See you at the next one!
