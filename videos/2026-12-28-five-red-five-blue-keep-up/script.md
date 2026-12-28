# 5 Red, 5 Blue: Can Red Keep Up? | AMC 10 Probability

## The question

Five red, five blue.

Will red never fall behind? Guess now!

A bag has five red marbles and five blue marbles.

All ten are drawn at random, one at a time, without putting any back.

What is the probability that at every moment, at least as many reds as blues have been drawn?

Is it one over thirty-two, one over eighteen, one over six, one over five, or one over two?

Hi, I'm Vantee.

Keep score as you draw. Count the red marbles so far, and the blue marbles so far.

Ties are fine. But blue may never get ahead, not even for one draw.

We want the chance that blue never leads.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: walk on a grid

Welcome back! Only the colors matter, so each order is a row of five reds and five blues.

Pick the five spots for the reds: ten choices, then nine, eight, seven, six. Multiply those.

The same five spots can be picked in one hundred twenty orders, so divide by that.

That's two hundred fifty-two color orders, and each one is equally likely.

Listing the good ones would take ages. So let's turn each order into a walk.

Each red is one step right. Each blue is one step up.

Five rights and five ups take you from this corner to that corner.

Blue never leads means you never have more ups than rights.

So the walk may touch this diagonal line, but it never goes above it.

Now let's count walks. On each dot, we write how many walks reach it.

Every dot on the bottom edge gets a one. The only way there is straight right.

Any other dot adds the dot to its left and the dot below it. Dots above the line count as zero.

Second row. This dot gets zero from the left, plus one from below. That's one.

Keep adding along the row: two, three, four, five.

Third row: zero plus two is two. Then two plus three is five.

Five plus four is nine. And nine plus five is fourteen.

Fourth row: five. Then five plus nine is fourteen, and fourteen more is twenty-eight.

Fifth row: fourteen. Then fourteen plus twenty-eight is forty-two.

The top corner gets zero plus forty-two. That's forty-two good orders!

Forty-two over two hundred fifty-two is one over six! Choice C.

## Solution 2: swap the bad orders

Here's a clever second way. Let's count the bad orders instead.

Take a bad order. Find the first moment blue gets ahead, by exactly one. Here, it's draw three.

Now swap every color up to that moment. Red turns blue, and blue turns red.

So that part gains one red and loses one blue. Now the row has six reds and four blues.

And back: six reds must lead four blues at some point. Swap up to the first time to undo it.

So bad orders match up, one to one, with rows of six reds and four blues.

Pick the four blue spots: ten times nine times eight times seven, over twenty-four.

Two hundred ten are bad. Two hundred fifty-two minus that is forty-two good ones. Same answer!

When would you pick the swap? When the grid gets too big to fill in.

## Common traps

Now the traps. One over two is what you'd get if you only checked the first draw.

Red first is needed, but blue can still sneak ahead later, like red, blue, blue.

One over five is what you'd get if you divided good by bad: forty-two over two hundred ten.

But probability divides by ALL the orders, good and bad together.

One over eighteen is what you'd get if you threw out every tie before the last draw.

That leaves only fourteen orders. But ties are fine!

One over thirty-two is what you'd get if you made five pairs of draws, each starting with red.

That's one over two, five times. But red, red, blue, red is safe, and pair two starts blue!

## Your turn: a variant

Your turn! Now the bag has four red marbles and three blue marbles. All seven are drawn.

What's the probability that blue never gets ahead of red?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

All orders: pick the three blue spots. Seven times six times five, over six, is thirty-five.

Now walk four right and three up. That dot is on our grid, with the number fourteen!

The swap agrees: twenty-one rows of five reds and two blues, so twenty-one bad, fourteen good.

Fourteen over thirty-five is two over five!

## Recap

When the order of the draws matters, turn each order into a walk on a grid.

Count the walks that never go above the line, then divide by all the walks.

Now go try the variant again without me!
