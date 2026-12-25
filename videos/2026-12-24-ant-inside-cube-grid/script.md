# Routes Through a Cube of Small Cubes

## The question

One ant, eight small cubes, and a whole maze of edges.

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. Eight small cubes make a two by two by two cube.

An ant walks along the small cubes' edges, from one corner of the big cube to the opposite corner.

It takes a shortest route. How many different shortest routes are there?

Is it twenty-seven, thirty-six, sixty, ninety, or two hundred sixteen?

The edges inside the big cube count too. The ant can squeeze along any of them.

Our goal: count every route that uses as few edges as possible.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: spell the route

Welcome back! Every edge points one of three ways: right, back, or up.

To reach the opposite corner, the ant must go two right, two back, and two up.

That's six moves. A shortest route never goes left, forward, or down, because that wastes steps.

So each route is a list of six moves. For example: right, up, back, back, up, right.

Let's count the lists. Make six empty slots, one for each move.

First, pick two slots for the rights. Six choices for one, then five for the other: that's thirty.

But picking slots one and four is the same as picking four and one. So we cut it in half: fifteen ways.

Four slots are left. Pick two for the backs: four times three is twelve, and half of that is six.

The last two slots both get up. There's just one way to do that.

Now multiply. Fifteen times six is...

Ninety routes!

That's choice D.

## Solution 2: number the corners

Here's another way. On each corner, write how many shortest routes reach it from the start.

The last step into a corner comes from the left, the front, or below. So add up those neighbors.

The bottom layer starts with ones along two sides. The rest fill in: two, three, three, six.

In the middle layer, add the number below as well. The very center gets two plus two plus two, six.

The corners right after it get three plus three plus six, twelve. The last one gets twelve plus twelve plus six, thirty.

On the top layer, the last corner has three neighbors. The one below it holds that thirty.

The cube looks the same in all three directions, so the other two are thirty as well. That makes ninety again!

Use this one when some edges are blocked, because you can just skip them.

## Common traps

Choice A, twenty-seven, is three times three times three. That counts the dots where edges meet, not the routes.

Choice B, thirty-six, is what you'd get if you counted only the routes through the very center.

There are six ways to get to the center, and six ways on from there. But the ant can go around it.

Choice E, two hundred sixteen, is what you'd get if you gave each direction six choices: six times six times six.

Choice C, sixty, is fifteen times four. You'd get it by picking just one slot for back, not two.

## Your turn: a longer box

Your turn! Now the eight small cubes are stacked into a box that's four long, two deep, and one tall.

The ant walks along the edges of the small cubes again, from one corner to the opposite corner.

How many shortest routes are there now?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Longer box: the answer

Now the ant needs four rights, two backs, and one up. That's seven moves.

Pick a slot for the up: seven ways. That leaves six slots.

Pick two of them for the backs. Six times five, halved, is fifteen.

The four right moves fill the rest. Seven times fifteen is...

One hundred five routes!

## Recap

The big idea: write each route as a list of moves, then count the orders.

When a move repeats, swapping its copies doesn't make a new route.

Try it with a stack of sugar cubes, and trace a route with your finger. Bye for now!
