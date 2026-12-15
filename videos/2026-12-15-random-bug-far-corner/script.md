# Random Bug, Far Corner: How Long? | AMC 10-Style Level 5

## The question

Ezekiel's bug picks edges blindly. How many minutes to the opposite corner?

Hi, I'm Vantee.

In this AMC 10-style puzzle, a bug sits on one corner of a cube.

Each minute, it crawls along one of the three edges at its corner, picked at random.

What's the expected number of minutes until it first reaches the opposite corner, three edges away?

Seven, nine, ten, twelve, or fourteen?

Expected means average: the bug's time, averaged over many, many trips.

The trip ends the first time the bug lands on the far corner. Let's call that corner G.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by distance

Welcome back! For each of the eight corners, count the edges to G.

Three corners are one edge away, three are two edges away, and the start is three edges away.

Corners at the same distance look exactly alike to the bug. So only the distance matters.

From distance two, two edges lead closer to G, and one leads back to the start.

From distance one, one edge reaches G, and two lead back to distance two.

Call the average waiting times E one, E two and E three, one for each distance.

From the start: one minute, then the wait from distance two. So E three equals one plus E two.

From distance two: E two equals one, plus two over three of E one, plus one over three of E three.

From distance one: E one equals one plus two over three of E two.

Swap one plus E two in for E three. The middle equation shrinks to E two equals E one plus two.

Put that into the last one: E one equals one, plus two over three of, E one plus two.

Multiply by three: three E one equals three, plus two E one, plus four.

Take two E one from both sides, and E one is seven. Then E two is seven plus two, nine.

The bug starts three edges away, so we want E three, which is nine plus one.

Ten minutes!

## Solution 2: one layer at a time

Here's another way: cross one layer at a time. The first crossing always takes one minute.

From distance two to distance one, call the average crossing time T. Each try costs a minute.

One time in three, it slips back to the start: one minute to return, then T again.

So T equals one, plus one over three of, one plus T. That gives T equals two.

From distance one to G, call it S. Two times in three, it slips back: T to return, then S again.

So S equals one, plus two over three of, two plus S. Multiply by three, and S is seven.

One plus two plus seven: ten again!

When would you pick this one? When the walk moves layer by layer, with one unknown each time.

## Common traps

Now the traps. Seven is the average wait from one edge away. That's only the last crossing.

Nine is the average waiting time from two edges away. It skips the first minute.

Twelve is what you would get if you thought every slip back sent the bug all the way to the start.

But a slip from one edge away only lands two edges away, not at the start.

And fourteen is just too many: both of our methods agree on ten.

## Your turn: a bug on an octahedron

Your turn! A bug sits on one corner of an octahedron: two square pyramids glued base to base.

Each minute, it takes one of its four edges at random. What's its average wait for the far corner?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Octahedron: the answer

Let's check. From the start, all four edges lead one step closer. That's one minute.

From there, one edge reaches the far corner, two go sideways, and one goes back.

Call that waiting time W. W equals one, plus one over two of W, plus one over four of, one plus W.

Multiply by four: four W equals five plus three W, so W is five. Add the first minute.

Six minutes!

## Recap

The big idea: group the corners by distance, since corners at the same distance act alike.

Then write one equation per group: one minute, plus the average wait from where the bug lands.

Steer your own bug around a cube with a die, two faces per edge. Happy crawling!
