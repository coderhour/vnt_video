# Cube edges in three colors: all same or all different at every corner

## The question

Paint a cube's twelve edges in three colors. Once seven corners pass, the eighth passes too.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: each of the twelve edges of a cube is painted red, white or blue.

At every corner, the three edges that meet must be all the same color, or all different.

Turned paintings count as different. How many paintings are possible?

Choice A, three. Choice B, twenty-four. Choice C, eighty-one.

Choice D, two hundred forty-three. Choice E, seven hundred twenty-nine.

Red, red, red is fine at a corner. So is red, white, blue.

Two of one color and one of another breaks the rule, like red, red, white.

The cube stays put, so a turned copy counts as a new painting.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: free and forced

Welcome back! Our strategy: color some edges freely, then see what's forced.

First, a key fact. Once two edges at a corner have colors, the third has only one choice.

Two the same? The third must match. Two different? The third is the missing color.

Now color the four top edges any way you like, and the front bottom edge too.

That's five free edges. Here's one example.

Each top corner already knows two edges, so its vertical edge is forced.

Front left: red and blue, so its vertical is white. Front right: red and white, so blue.

Back right: white and white, so white. Back left: white and blue, so red.

Now walk around the bottom. The front left corner has white and white, so the left edge is white.

The back left corner makes the back edge blue. The back right corner makes the right edge red.

But the front right corner got no say. It has white, red and blue.

All different, so it works! Was that just luck?

If it always works, every choice of the five free edges gives one painting.

Let's prove the last corner never fails, with a clever trick.

## Solution 2: colors as numbers

Give each color a number: red is zero, white is one, blue is two.

All the same: three zeros, three ones or three twos. The sums are zero, three and six.

All different: zero plus one plus two is three. Every one of these sums is a multiple of three!

Two of one color plus one other never works. Red, red, white: zero plus zero plus one, just one.

So the rule becomes: at every corner, the three numbers add to a multiple of three.

Now shade the corners dark and light, so every edge joins a dark corner to a light one.

Add up the numbers at the four dark corners. Each edge is counted exactly once.

So the dark corners add up to the total of all twelve edges. The light corners do too.

The corner we never checked is a light one, so all four dark corners already pass.

Each dark corner's sum is a multiple of three, so the total is a multiple of three.

Three light corners have sums that are multiples of three. Take them away: the last one's is too!

In our example, the dark corners add to twelve, and so do the light ones.

So the last corner always works. Each choice of five free edges gives one good painting.

And every good painting comes from its own five free edges, so none are missed.

Three colors for each of five edges: three to the fifth, which is two hundred forty-three.

The answer is D, two hundred forty-three!

Pick this trick when three things must be all the same or all different: number them zero, one, two.

## Common traps

Choice A, three, is what you'd get allowing only corners where all three edges match.

Then neighbor corners pass their color along, and the whole cube is one color: three ways.

Choice B, twenty-four, is what you'd get with only all-different corners. Both kinds are allowed.

Choice C, eighty-one: a corner passes nine times in twenty-seven, one in three. Divide by three for each of eight corners.

But the corners aren't separate tests. The last one passes by itself, so divide only seven times.

Choice E, seven hundred twenty-nine, is three to the sixth. But only five edges are ever free.

## Your turn: a variant

Your turn. A hexagonal prism has twelve corners and eighteen edges, three at every corner.

Paint its edges red, white or blue, with the same corner rule. How many paintings?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Use free and forced. Color the six top edges and one bottom edge freely.

Each top corner forces its vertical edge. Then walk around the bottom: five more edges are forced.

The corners still shade dark and light, so the last corner works by itself.

Seven free edges: three to the seventh, which is two thousand one hundred eighty-seven.

## Recap

Here's the big idea: turn the color rule into a sum rule, then let the rule finish the coloring.

On the cube, five edges are free, seven are forced, and the last corner checks itself.

Keep that pencil moving, and I'll see you next time!
