# Cube Corners 1 to 8: Smallest Edge Sum | AMC 10-Style Level 5

## The question

Tag a cube's corners one to eight. How low can the edge score go?

Hi, I'm Vantee.

Here's the AMC 10-style puzzle. Put the numbers one through eight on the corners of a cube.

For each of the twelve edges, multiply the two numbers at its ends.

What is the smallest possible sum of the twelve products?

Choice A: one hundred eighty-four. B: one hundred ninety. C: one hundred ninety-six. D: two hundred. E: two hundred four.

So each corner gets its own number, and each edge scores its two end numbers multiplied.

Add up all twelve edge scores. We want that total as small as we can make it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: keep the big numbers apart

Big times big is expensive. Eight times seven alone is fifty-six.

So let's try to keep five, six, seven and eight from ever sharing an edge.

Color the corners like a checkerboard. Every edge joins a purple corner to an orange one.

Four corners are purple and four are orange. No two purple corners share an edge.

So put one, two, three and four on purple, and five, six, seven and eight on orange.

Now every edge joins a small number to a big number. No big times big!

Look at the corner with the eight. It touches three purple corners.

It misses just one purple corner: the one straight across the cube, its opposite corner.

Every corner works this way. It touches every corner of the other color except its opposite.

So which small number should eight skip? Every skipped product comes off the total.

Eight should skip four, the biggest small number. That saves eight times four, thirty-two.

In the same way, seven skips three, six skips two, and five skips one.

Eight touches one, two and three. Eight times six is forty-eight.

Seven touches one, two and four. Seven times seven is forty-nine.

Six touches one, three and four. Six times eight is forty-eight.

Five touches two, three and four. Five times nine is forty-five.

Forty-eight plus forty-nine plus forty-eight plus forty-five. That's…

One hundred ninety!

## Solution 2: one big product

Same checkerboard. Now multiply the purple total by the orange total.

That multiplies every purple number by every orange number: sixteen products in a four by four table.

Twelve of them are the edges. The other four pair up opposite corners.

So the edge sum is purple total times orange total, minus the four opposite-corner products.

The two totals always add to thirty-six. Their product is smallest when they're far apart.

The smallest purple total is one plus two plus three plus four, which is ten. Orange gets twenty-six.

Ten times twenty-six is two hundred sixty.

Now we want the opposite-corner part BIG, so pair big with big: one with five, up to four with eight.

Five plus twelve plus twenty-one plus thirty-two is seventy.

Two hundred sixty minus seventy. One hundred ninety again!

What about a less lopsided split, like one, two, three and five on purple?

That's eleven times twenty-five, which is two hundred seventy-five.

Pair big with big again: four, twelve, twenty-one and forty make seventy-seven.

Two hundred seventy-five minus seventy-seven is one hundred ninety-eight. That is worse.

Check every split, and the others all land at one hundred ninety-eight or more.

When would you pick this one? When a messy sum of products folds into one big product.

## Common traps

Two hundred is the sneaky one. It's what you'd get by putting eight opposite one.

Those opposite products are eight, fourteen, eighteen and twenty. That's sixty, and two hundred sixty minus sixty is two hundred.

But skipping eight times one saves only eight. Eight should skip four instead.

One hundred eighty-four is what you'd get if three times seven slipped to twenty-seven. You'd subtract seventy-six.

One hundred ninety-six is what you'd get if two multiplied by six slipped to six. You'd subtract only sixty-four.

Two hundred four is what you'd get if three times seven slipped to seven. You'd subtract fifty-six.

So check the four opposite products: five, twelve, twenty-one and thirty-two make seventy.

## Your turn: numbers two to nine

Your turn. Now put the numbers two through nine on the corners of the cube.

Same rule: multiply along each edge. What's the smallest possible sum?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Two to nine: the answer

Small numbers on purple: two, three, four and five make fourteen. Orange makes thirty.

Fourteen times thirty is four hundred twenty.

Pair big with big: twelve plus twenty-one plus thirty-two plus forty-five is one hundred ten.

Four hundred twenty minus one hundred ten. So the answer is…

Three hundred ten!

## Recap

The big idea: color the corners like a checkerboard.

Then the edge sum is one big product minus the opposite corners. Make the totals lopsided!

Keep that pencil moving!
