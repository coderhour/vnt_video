# AMC 8 Practice: Counting Shortest Paths on a Box — Which Way, Ant?

## The question

A hungry ant spots a crumb on the far corner of a box.

Hi, I'm Vantee.

Here's the question. Two cubes are glued face to face to make this box.

An ant crawls along the edges from corner A to corner B, using as few edges as possible.

How many different routes can it take? Is it six, eight, ten, twelve, or twenty-four?

The ant walks only along edges, never across a face. And it takes the shortest trip.

Our goal: count every shortest route from A to B.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: spell the route

Welcome back! Every edge of the box points one of three ways: right, up, or back.

To get from A to B, the ant must go right two edges, up one edge, and back one edge.

Each edge moves it just one step, in one direction. So it needs at least four edges.

A four-edge route has no step to waste on going left, down, or forward.

So every shortest route is a list of four moves: right, right, up, back, in some order.

For example: right, up, right, back. Let's trace it on the box.

So let's count the orders. Make four slots, one for each move.

First, pick a slot for up. There are four choices.

Next, pick a slot for back. Only three slots are left, so three choices.

The two empty slots both get right. There's just one way to fill them.

Four choices for up, times three for back. That's twelve! Choice D.

Here are all twelve routes, in four groups of three, one group for each place the up move can go.

## Solution 2: number the corners

Here's another way. On each corner, let's write how many shortest routes reach it from A.

A gets a one. So do the corners you reach going just one way: all right, all up, or all back.

Here's the key. The last step into a corner comes from the left, from below, or from the front.

So each corner's number is the sum of the numbers on the corners one step before it.

The front face: the top middle corner is one plus one, two. The next one is two plus one, three.

The bottom face works the same way along its back edge: two, then three.

The left face: its top back corner is one plus one, two.

The middle corner on the back top edge has three corners before it: two plus two plus two, six.

And B: six plus three plus three is twelve again!

When would you pick this one? When some edges are blocked, or the shape is strange.

## Common traps

Choice A, six, is what you'd get for ONE cube: three different moves, so three slots, then two, then one.

But our box is two cubes long, so the ant needs a second right move.

Choice E, twenty-four, is what you'd get if you treated the two rights as different moves.

Four different moves: four choices for the first slot, then three, two, one. That's twenty-four.

But swapping the two rights gives the same route. Each route got counted twice. Twenty-four over two is twelve.

Choice C, ten, is what you'd get if you added four, three, two and one, instead of multiplying.

Choice B, eight, is what you'd get if the corners below B and in front of B had one route each.

The middle corner's six, plus one, plus one, is eight. But those two corners really have three routes each.

So here's a great habit: when a move repeats, swapping its copies never makes a new route.

## Your turn: three cubes

Your turn! Three cubes are glued in a row. How many shortest routes go from A to the far corner?

Comment your answer, then pause the video and go for it!

*(Pause and try it: 5 s countdown)*

## Three cubes: the answer

Now the ant needs three rights, one up and one back. That's five moves, so five slots.

Up has five slots to choose from. Then back has four left. The rights fill the rest.

Five times four is twenty ways!

Check with corner numbers. Adding one each time, the front face's top edge counts one, two, three, four.

The bottom face's back edge counts one, two, three, four too.

The old corner B still has twelve. So the far corner gets twelve plus four plus four: twenty again!

## Recap

The big idea: write each route as a list of moves, then count the orders.

If only one move repeats, place the others first. Its copies fill the leftover slots in one way.

Now go find the paths on a box of your own. See you at the next one!
