# Random 2×3 Grid: No Neighbors Match? | AMC 8-Style Level 5

## The question

Color six squares at random. What's the chance that no neighbors match?

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. We have a two by three grid: two rows, three columns.

Each square is colored red, blue or green at random, each equally likely.

What is the probability that no two squares that share a side are the same color?

One over twenty-seven, two over twenty-seven, one over nine, four over twenty-seven, or two over nine?

So side by side neighbors never match, and neither do squares stacked one above the other.

Squares that only touch at a corner may match. And we don't have to use all three colors.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: good colorings over all colorings

Welcome back! First, all the colorings. Six squares, three colors each: three to the sixth.

That's seven hundred twenty-nine, and they're all equally likely. So we just need to count the good ones.

Let's build a good grid one column at a time, from left to right.

The first column has two squares. The top one can be any of the three colors.

The bottom one just has to differ from it, so two choices. Three times two is six ways.

Now the big question: how many ways can the next column fit?

Say the first column is red on top, with blue below.

The new top square sits next to red, so it's blue or green.

The new bottom square sits next to blue, so it's red or green.

That's two times two, four pairs. But green over green breaks the rule inside the column!

So only three pairs fit: blue over red, blue over green, and green over red.

Start from any other column, and only the color names change. It's always exactly three.

And the third column fits the second one the same way. Three more choices.

So that's six times three times three, fifty-four good colorings out of seven hundred twenty-nine.

Divide the top and the bottom by twenty-seven. The probability is…

Two over twenty-seven! That's choice B.

## Solution 2: chances, column by column

Here's another way. Follow the chances, and skip the big numbers.

One random column has three times three, nine equally likely color pairs.

In the first column, six of those nine have two different colors. That's a chance of two over three.

Now the second column. Next to any good first column, just three of the nine pairs fit: one over three.

The third column is the same: one over three again.

So multiply: two over three, times one over three, times one over three.

Two over twenty-seven again!

When would you pick this way? When every new step has the same chance, whatever came before.

## Common traps

Now the traps. Choice E, two over nine, is what you'd get if you stopped after two columns.

Choice C, one over nine, is what you'd get if you skipped the first column: one over three, times one over three.

But the first column's two squares can match each other, so it needs its own chance.

Choice A, one over twenty-seven, is what you'd get if you gave the first column one over three as well.

But nothing stands to its left yet, so six pairs work there, not three.

Choice D, four over twenty-seven, is what you'd get if the last column only had to be fine inside.

Then six pairs would work there. But it has to fit the column beside it, too, so only three do.

## Your turn: a two by five grid

Your turn! Same three colors, same rule, but now the grid is two by five.

What's the probability that no two squares that share a side match?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Two by five grid: the answer

The first column is fine with a chance of two over three. Then each of the four new columns: one over three.

On the bottom, that's five threes multiplied: two hundred forty-three. So the answer is…

Two over two hundred forty-three!

## Recap

The big idea: count the good colorings one column at a time, then divide by all the colorings.

Try it at home: let a die pick your colors, and see if any neighbors match. Good luck!
