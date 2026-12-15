# Coin-Flip Cube Corners: More Red Edges? | AMC 10-Style Level 5

## The question

Gareth's coin picks the color of every cube corner. Will red edges outnumber blue?

Hi, I'm Vantee.

Here's an AMC 10-style question. Each of the eight corners of a cube is colored red or blue.

Each color has a one over two chance, and every corner is colored on its own.

An edge is red if both its ends are red, and blue if both its ends are blue.

What is the probability that there are more red edges than blue edges?

Choice A: thirty-five over one hundred twenty-eight. Choice B: twenty-three over sixty-four. Choice C: ninety-three over two hundred fifty-six.

Choice D: one over two. Choice E: one hundred sixty-three over two hundred fifty-six.

Eight coin flips color the corners: two to the eighth, two hundred fifty-six colorings, all equally likely.

An edge with one red end and one blue end is mixed. It counts for neither side.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count edge ends

Welcome back! Let's try one coloring: the four top corners red, plus one bottom corner.

Red edges: four around the top, plus this one going down. That's five.

Blue edges: just these two along the bottom. Five red, two blue.

Each cube corner sits on three edges. So five red corners hold five times three, fifteen edge ends.

Each red edge uses two of those ends. Each mixed edge uses one.

Five red edges use ten ends, and the five mixed edges use the other five. Fifteen, it checks out!

Now any coloring. Say k corners are red, and eight minus k are blue.

Red ends: two times the red edges, plus the mixed edges, equals three times k.

Blue ends: two times the blue edges, plus the mixed edges, equals three times, eight minus k.

Subtract them. The mixed edges cancel, and two times red minus blue equals six k minus twenty-four.

Halve both sides: red edges minus blue edges equals three times, k minus four.

Check our example: k is five, and five red minus two blue is three. Three times one. It works!

So red edges win exactly when k is bigger than four: five, six, seven or eight red corners.

Eight choose five is fifty-six. Eight choose six, twenty-eight. Seven red: pick the one blue corner, eight ways. All eight red: just one.

Add them up: fifty-six plus twenty-eight plus eight plus one.

Out of two hundred fifty-six colorings, the probability is…

Ninety-three over two hundred fifty-six!

## Solution 2: swap the colors

Here's a faster finish. Swap every red corner to blue, and every blue corner to red.

Red edges and blue edges trade places. So red winning is exactly as likely as blue winning.

Everything else is a tie. By our rule, a tie means k is four: eight choose four, seventy colorings.

Take away the seventy ties: one hundred eighty-six. Red wins half of those, ninety-three. Same answer!

When would you pick this one? When a color swap is a perfect mirror and ties are easy to count.

## Common traps

Choice D, one over two, is what the color swap gives if you forget the seventy ties.

Choice A, thirty-five over one hundred twenty-eight, is the chance of a tie: seventy over two hundred fifty-six.

Choice E counts four or more red corners. That sneaks in the seventy ties: one hundred sixty-three out of two hundred fifty-six.

Choice B leaves out the all-red cube: ninety-two over two hundred fifty-six, or twenty-three over sixty-four.

But all eight red gives twelve red edges and zero blue. It counts!

## Your turn: a variant

Your turn! A triangular prism has six corners, and each corner sits on three edges.

Flip a coin for each corner: red or blue. What's the probability of more red edges than blue?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Count edge ends again: red edges minus blue edges equals three times, k minus three.

So red wins with four, five or six red corners.

Fifteen plus six plus one is twenty-two ways, out of two to the sixth, sixty-four.

Twenty-two over sixty-four simplifies, so the probability is…

Eleven over thirty-two!

## Recap

The big idea: when every corner has the same number of edges, edge ends tie edges to corners.

Grab a die tonight and flip a coin for each of its corners. Happy coloring!
