# 12 Cube Edges, Even Red at Every Corner | AMC 10-Style Level 5

## The question

Red edges on a cube, even at every corner.

More than fifty ways, or fewer? Guess now!

Today's AMC 10-style puzzle: some of the twelve edges of a cube are colored red.

Maybe none, maybe all. At every corner, an even number of the three edges there must be red.

How many ways can this be done?

Choice A, sixteen. Choice B, thirty-two. Choice C, sixty-four.

Choice D, one hundred twenty-eight. Choice E, four thousand ninety-six.

Hi, I'm Vantee.

Three edges meet at each corner. Even means zero of them are red, or two.

One red edge or three red edges at any corner breaks the rule.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: red loops

Welcome back! Our strategy: look at the shape the red edges make.

Walk along a red edge. At each corner, there is exactly one other red edge to leave by.

You never get stuck, so you always come back to the start. The red edges form closed loops.

Each corner has at most two red edges, so there are never more than eight red edges.

A loop on a cube always has an even number of edges: each step swaps a light corner for a dark one.

Let's list them by size. No red edges at all counts too: one way.

Four red edges: a loop around one face. Six faces, so six ways.

Six red edges: the smallest loop has four, so two loops would need eight. It's one loop through six corners.

If the two skipped corners share an edge, the loop goes around the two faces that avoid them.

The cube has twelve edges, so that's twelve ways.

If the skipped corners are opposite, the loop zig-zags around the middle. Four pairs, four ways.

Skipping two corners across a face fails: a corner next to both keeps only one edge.

Eight red edges in one loop visit every corner. The loop outlines three faces in a U shape.

The other three faces form a U shape too. So each loop comes from two U shapes.

Pick the middle face, six ways, and which way the U bends, two ways. That's twelve U shapes.

Twelve U shapes, two per loop, makes six loops.

Eight red edges in two loops: two opposite faces. Three pairs, so three ways.

Add them up: one plus six plus twelve plus four plus six plus three.

That's thirty-two. The answer is B, thirty-two!

## Solution 2: free and forced

Here's a faster way. Our strategy: color some edges freely, then see what's forced.

Color the four top edges any way you like, and the front bottom edge too.

That's five free edges. Here's one example.

Each top corner already knows two of its edges. Its vertical edge must make the count even.

One red edge on top? The vertical edge turns red. Zero or two? It stays uncolored.

Now walk around the bottom. The front left corner knows two edges, so its left edge is forced.

Then the back left corner forces the back edge, and the back right corner forces the right edge.

But the front right corner got no say. Does it work?

Count red edge ends at all eight corners. Every red edge has two ends, so the total is even.

Seven corners are already even, so the last one is even too. It always works!

So each choice of the five free edges gives exactly one good coloring.

Two choices for each free edge: two to the fifth, which is thirty-two.

Pick this way when an odd-or-even rule links everything: fill in freely, then let the rule finish.

## Common traps

Choice A, sixteen, is what you'd get from twelve minus eight free edges, one forced edge per corner.

But the last corner checks itself, so only seven edges are forced, not eight.

Choice C, sixty-four: outline any set of faces by flipping the edges around each one. Two to the sixth.

Each edge sits on two faces, so all six faces together flip nothing. Every pattern is counted twice.

Choice D, one hundred twenty-eight, is two to the seventh. That's what you'd get by coloring the seven forced edges freely.

Choice E, four thousand ninety-six, is two to the twelfth: every coloring, with no rule at all.

## Your turn: a variant

Your turn. A triangular prism has six corners and nine edges, three at every corner.

In how many ways can you color its edges red, with an even number at every corner?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Use free and forced. Color the three top edges and one bottom edge freely.

Each top corner forces its vertical edge. Then the bottom corners force the other two bottom edges.

The last corner works by itself, just like before.

Four free edges, so two to the fourth, which is sixteen ways.

## Recap

Here's the big idea: color the free edges, and the odd-or-even rule forces the rest.

On the cube, five edges are free and seven are forced.

Keep exploring, and I'll see you next time!
