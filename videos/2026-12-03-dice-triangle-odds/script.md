# Three Dice, One Triangle? | AMC 8-Style Level 5

## The question

Guess first: could three dice rolls be the sides of a triangle?

Hi, I'm Vantee.

Three fair six-sided dice are rolled.

What is the probability that the three numbers rolled can be the side lengths of a triangle?

So each die gives a stick length from one to six.

We need how often three such sticks close up into a triangle.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: list the shapes

First, the triangle rule. The two shorter sticks must reach past the longest one.

Two, three and four works. Two plus three is five, more than four.

Two, three and five fails. Two plus three only ties five, so the sticks lie flat.

Let's make a list. Sort each roll from small to big, and call it a shape.

Shapes with all three numbers the same always work. That's six shapes.

Next, a pair plus one different number. Six choices for the pair, five for the third: thirty shapes.

A smaller third number always works. A bigger one fails once it reaches double the pair.

With a pair of ones, all five bigger numbers fail.

A pair of twos fails with four, five or six. A pair of threes fails with six.

That's nine failing shapes, so twenty-one of the thirty work.

Last, three different numbers: twenty shapes, sorted by the biggest.

One, three, four fails: one plus three only ties four. Just seven of the twenty work.

That's thirty-four good shapes. But careful: shapes are not equally likely!

Three fives can be rolled only one way. Two, two, three can be rolled three ways.

Two, three, four can be rolled six ways: three choices for the first die, two for the next.

So we take six times one, plus twenty-one times three, plus seven times six.

Six plus sixty-three plus forty-two is one hundred eleven good rolls.

Out of six times six times six, two hundred sixteen rolls, the probability is one hundred eleven over two hundred sixteen.

Divide both by three, and it's

Thirty-seven over seventy-two!

## Solution 2: count the fails

Here's a faster way: count the FAILS. A roll fails when one die is at least the other two added.

That die is bigger than both others, so only one die can play that role.

Say the big die shows six. The other two must add to six or less.

Order matters here: a sum of three is one plus two, or two plus one.

Sums from two up to six give one, two, three, four and five pairs. That's fifteen.

For a big five, sums up to five give one, two, three and four pairs: ten.

A four gives six, a three gives three, and a two gives one.

Fifteen, ten, six, three, one add to thirty-five. The big die can be any of the three dice.

Three times thirty-five is one hundred five fails.

Two hundred sixteen minus one hundred five leaves one hundred eleven. Same answer!

When would you pick this one? When the fails are easier to list than the wins.

## Common traps

The big trap is counting shapes. Six plus thirty plus twenty is fifty-six shapes.

Thirty-four over fifty-six is seventeen over twenty-eight. Not even a choice!

Choice C, one over two, is what you'd get calling it a coin flip. It's one hundred eight rolls, three short.

Choice B, seventeen over thirty-six, is one hundred two rolls, too few. Choice E, five over nine, is one hundred twenty, too many.

And choice A, one over four, is only fifty-four rolls. Way too few.

## Your turn: four-sided dice

Your turn! Roll three four-sided dice, numbered one to four. What's the chance they make a triangle?

Pause and try it. Counting the fails is quick here!

*(Pause and try it: 5 s countdown)*

There are four times four times four, sixty-four rolls.

A big four gives six pairs, a three gives three, a two gives one. That's ten.

Times three dice, that's thirty fails. Sixty-four minus thirty leaves thirty-four.

So the probability is thirty-four over sixty-four, which is

Seventeen over thirty-two!

## Recap

For a triangle, the two shorter sides must add to MORE than the longest.

And when you count dice, count rolls, not shapes.

Grab three dice tonight and roll a few triangles. Happy rolling!
