# Grid Paths Touching y = x Exactly Once | AMC 10 Counting

## The question

Never touch this diagonal, or touch it exactly once?

Which kind of path wins? Guess now!

Here's an AMC 10-style counting puzzle. A path goes from zero zero to five five.

Each step moves one unit right or one unit up.

How many paths touch the line y equals x at exactly one point, not counting the two ends?

Is it twenty-eight, forty, fifty-six, eighty-four, or one hundred twelve?

Hi, I'm Vantee.

Every path has ten steps: five to the right, and five up.

This path touches the line only at two two. It counts, even though it switches sides there.

This one touches at one one and at three three. Two touches, so it doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: cut at the touch

Welcome back! Let's cut each path at its one touch point.

The touch point is one one, two two, three three, or four four.

Each piece runs from the line back to the line, with no touches in between.

So let's count these no-touch pieces, size by size.

A piece can't switch sides without touching the line. So it stays below, or stays above.

Size one: right then up, or up then right. Two pieces.

Size two: right, right, up, up. Or its mirror: up, up, right, right. Two again.

Below the line, a piece must start with a right step and end with an up step.

Size three, below: right, right, right, up, up, up. Or right, right, up, right, up, up.

Their mirrors sit above the line. So size three has four pieces.

Size four, below: five pieces. Here they are, all staying under the line.

With their five mirrors, size four has ten pieces.

Now join the pieces. Any first piece can go with any second piece, so we multiply.

Touch point one one: a size one piece, then a size four piece.

Two times ten is twenty paths.

Touch point two two: size two, then size three. Two times four is eight.

Touch point three three: size three, then size two. Eight again.

Touch point four four: size four, then size one. Twenty again.

Twenty plus eight plus eight plus twenty is fifty-six! Choice C.

## Solution 2: one table, then flip

Listing pieces gets slow as they grow. Here's a faster way: one counting table.

Below the line, every piece starts with a right step. So write a one at one zero.

Each point gets the number on its left plus the number below. The line itself is off limits.

Bottom row: all ones. Next row: one, then two, then three.

Next row: two, then two plus three is five. The top point copies the five.

Read the points just under the line: one, one, two, five.

A size four piece ends with an up step from four three. So, five pieces below, like our list.

Now flip. Each piece can be below or above, so each path made of two below pieces has four versions.

Two below pieces: one times five, plus one times two, plus two times one, plus five times one.

That's fourteen. Four times fourteen is fifty-six again!

Pick this way when the pieces get too big to list.

## Common traps

Choice A, twenty-eight: what you'd get if you flipped only one piece. Fourteen times two.

Choice B, forty: what you'd get if you only used the touch points one one and four four.

Choice D, eighty-four, counts paths that stay on one side, touching as often as they like.

Choice E, one hundred twelve: what you'd get if you doubled one extra time, for the whole path.

## Your turn: a six by six grid

Your turn! Now the path goes from zero zero to six six.

How many paths touch y equals x at exactly one point, not counting the ends?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Six by six: the answer

Grow the table one more column: one, four, nine, fourteen, and fourteen just under the line.

So size five has fourteen pieces below, and twenty-eight in all.

Touch at one one: two times twenty-eight is fifty-six. At two two: two times ten is twenty.

At three three: four times four is sixteen. Then twenty and fifty-six again.

Fifty-six plus twenty plus sixteen plus twenty plus fifty-six is one hundred sixty-eight!

And our opening puzzle? On the five by five grid, a size five piece never touches the line.

So twenty-eight paths never touch, but fifty-six touch once. Touching once wins, two to one!

## Recap

When a path must touch a line exactly once, cut it at that touch point.

Count each piece on its own, multiply, then add over every touch point.

Keep exploring, and see you next time!
