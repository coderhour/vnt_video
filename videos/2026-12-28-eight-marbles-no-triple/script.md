# Will 3 Marbles Match in a Row? | AMC 10 Probability

## The question

Four red marbles, four blue. Will you dodge three in a row more than half the time?

A bag has four red and four blue marbles. All eight are drawn at random, one at a time.

A drawn marble never goes back in the bag.

What is the probability that three marbles of the same color are never drawn in a row?

Hi, I'm Vantee.

So red, red, red is banned, and so is blue, blue, blue.

Write the colors in the order they come out. We want the chance that this row follows the rule.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split into blocks

Welcome back! Our plan: count the rows that follow the rule, then compare with ALL the rows.

Let's see a row as blocks: marbles of one color, side by side.

This row has red, then two blues, two reds, blue, red, blue.

The rule means every block has one or two marbles in it. Never three or more.

And the colors take turns: after a red block comes a blue block, then red again.

Step one: split the four reds into blocks of one or two.

Two blocks: two and two. That's one way.

Three blocks: one, one and two. The two can go first, in the middle, or last. Three ways.

Four blocks: one, one, one, one. One way. The four blues split the very same way.

Step two: zip the blocks together. Remember, the colors take turns.

So the red and blue block counts can differ by at most one.

Matching counts first. Then the row can start with red, or start with blue.

Two blocks each: one times one. Three each: three times three is nine. Four each: one times one.

One plus nine plus one is eleven. Times two starting colors makes twenty-two.

Now say red has ONE extra block. Then the row starts red and ends red.

Three red blocks with two blue: three times one. Four red with three blue: one times three.

What about two red blocks and one blue? That one blue block holds four blues. Not allowed!

Three plus three is six. Blue with one extra block works the same way: six more. Twelve!

Twenty-two plus twelve is thirty-four good rows.

Step three: count ALL the rows. Pick four spots for red: eight choices, then seven, six, five.

Each set of four spots got picked in four times three times two times one orders. So divide: seventy rows.

The draw is random, so every set of four red spots is equally likely. So all seventy rows are, too.

So the probability is thirty-four over seventy. Divide the top and bottom by two.

That gives seventeen over thirty-five! Choice C.

## Solution 2: red-first rows only

Here's a shortcut. Swap red and blue in any good row, and you get another good row.

So red-first rows are just as likely to be good as blue-first ones. Let's use only red-first.

The first marble is red. Three more reds go in the seven spots left.

That's seven times six times five, over three times two times one. Thirty-five rows.

Now list the good ones. Rows that start red, blue: twelve of them.

Rows that start red, red: five more. Twelve plus five is seventeen.

Seventeen good rows out of thirty-five. That's seventeen over thirty-five again!

When would you pick this one? When both colors have the same number, and the list is short.

## Common traps

Choice A, eleven over thirty-five, is twenty-two over seventy: only the rows with matching block counts.

It misses the twelve rows where one color has an extra block, like this one.

Choice B, three over seven, is thirty over seventy. That's what you'd get if you missed these four rows.

Choice D, one over two, would need thirty-five good rows. We have thirty-four, so it's just UNDER half.

Choice E, eighteen over thirty-five, is thirty-six over seventy: the chance you DO get three in a row.

## Your turn: a variant

Your turn! Now the bag has three red and three blue marbles, and all six are drawn at random.

What is the probability that you never draw three of the same color in a row?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Three red, three blue: the answer

Three reds make two blocks as one and two, or two and one. Two ways.

Or three blocks: one, one, one. One way. The three blues split the very same way.

Matching counts: two times two, plus one times one, is five. Times two starting colors: ten.

Red with an extra block: three red, two blue is one times two, two. Blue with an extra block: two more.

Ten plus two plus two is fourteen good rows.

All the rows: six times five times four, over three times two times one. That's twenty.

Fourteen over twenty is seven over ten!

## Recap

The big idea: with no three in a row, every block has one or two marbles.

Split each color, zip the blocks, and count. Then divide by all the equally likely rows.

Keep that pencil moving! See you next time!
