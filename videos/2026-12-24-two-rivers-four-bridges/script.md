# 2 Rivers, 4 Bridges: Count the Paths

## The question

A town has two rivers and only four bridges.

How many ways can you walk across it?

Here's the full AMC 10-style puzzle. A path goes from zero, zero to six, six.

Each step moves one unit right or one unit up.

One river lies between y equals two and y equals three.

You may step up across it only at x equals one, or at x equals five.

A second river lies between x equals three and x equals four.

You may step right across it only at y equals one, or at y equals four.

How many paths are there?

Hi, I'm Vantee.

The four allowed crossings are our bridges. Every other crossing is water.

We never step left or down, so every path crosses each river exactly once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Two routes

Welcome back! The two rivers cut the town into four blocks.

We start in the bottom-left block, and finish in the top-right block.

So we must pass through the top-left block, or the bottom-right block.

That gives exactly two routes. Let's look at the bridges on each one.

Route one goes up first. At the bottom left, the only bridge up is at x equals one.

Now we're at height three, so the bridge at y equals one is behind us.

We are forced to use the bridge at y equals four.

Route two goes right first. We're still low, so we must use the bridge at y equals one.

Now x is already four. The only bridge up that's left is at x equals five.

Let's count route one. It has three pieces, with a bridge between each.

The first piece goes to one, two. That's one right and two ups.

The right step can be first, second or third. That's three ways.

After the bridge, we need two rights and one up. The up has three places, so three ways again.

The last piece needs two rights and two ups. Listing them gives six ways.

Any first piece fits with any middle and any last piece, so we multiply.

Three times three times six is fifty-four paths.

Now route two. First, three rights and one up. The up has four places, so four ways.

After the bridge, one right and one up. That's two ways.

After the next bridge, one right and three ups. That's four ways.

Four times two times four is thirty-two paths.

No path can take both routes, so we add them.

Fifty-four plus thirty-two is eighty-six. The answer is C.

## Solution 2: Dot by dot

Here's a second way that also checks our answer. Write on each dot how many paths reach it.

Each number is the one on its left, plus the one below it.

But if a river blocks that step, it adds zero. Only bridges carry numbers across.

In the first block, the dot at x one, y two gets three. The dot at x three, y one gets four.

The bridge up carries the three across. By the bridge at y equals four, it's nine.

The bridge right carries the four across. By the bridge at x equals five, it's eight.

Now nine and eight both enter the last block. Keep adding, left plus below.

The last dot gets thirty-five plus fifty-one. That's eighty-six again!

Blocks are faster here. Dot by dot is great when there are many bridges.

## Common traps

Now the traps. Choice B: fifty-four counts only the route that goes up first.

Choice A: thirty-two counts only the route that goes right first.

Choice E: nine hundred twenty-four counts every path, as if there were no rivers.

Choice D: one hundred twenty is too many. There's no third route to add more paths.

## Your turn: a variant

Your turn! Now walk from zero, zero to five, five.

Cross from y equals one to y equals two only at x equals one, or x equals four.

Cross from x equals two to x equals three only at y equals one, or y equals three.

How many paths are there now? Pause and count them!

*(Pause and try it: 5 s countdown)*

Up first: two ways, then two ways, then six ways. That's twenty-four.

Right first: three ways, then just one way, then four ways. That's twelve.

Twenty-four plus twelve is thirty-six paths. Did you get it?

## Recap

When a path has forced crossings, split it there.

Multiply the pieces along one route, then add the separate routes.

Happy solving!
