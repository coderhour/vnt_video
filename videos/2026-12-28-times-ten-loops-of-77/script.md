# 77 Numbers, 1 Rule: Count the Loops | AMC 10-Style Level 5

## The question

Seventy-seven numbers chase each other around in closed loops. How many loops? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style question starts with the numbers zero, one, two, all the way up to seventy-six.

Each one is sent to the remainder when ten times it is divided by seventy-seven.

Repeating this rule splits the seventy-seven numbers into separate closed loops.

How many loops are there? A number that is sent to itself is a loop by itself.

Choice A: ten. Choice B: sixteen. Choice C: seventeen. Choice D: eighteen. Choice E: twenty-two.

Let's test one move. Ten times eight is eighty. Take away seventy-seven, and eight goes to three.

A loop: start at a number, follow the rule, and keep jumping until you're back.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort into families, then trace

Welcome back! Seventy-seven is seven times eleven. Let's sort the numbers by which of those factors they have.

Ten is two times five, so multiplying by ten never adds or removes a factor of seven or eleven.

Taking away seventy-sevens can't change that either. So every loop stays inside one family.

The first family is just zero. Zero goes to zero, so that's one loop.

Next come ten multiples of seven, up to seventy, and six multiples of eleven, up to sixty-six.

Seventy-seven minus one, minus ten, minus six leaves sixty numbers. They share no factor with seventy-seven.

Trace the multiples of seven. Seven goes to seventy. Then ten times seventy is seven hundred.

Nine seventy-sevens make six hundred ninety-three. That leaves seven, so we're back!

Fourteen swaps with sixty-three, and twenty-one swaps with fifty-six.

Twenty-eight swaps with forty-nine, and thirty-five swaps with forty-two. That's five loops of two.

Now the multiples of eleven. Ten times eleven is one hundred ten, which leaves thirty-three.

Then twenty-two, sixty-six, forty-four, fifty-five, and back to eleven. All six sit in one loop!

Sixty numbers to go. Start at one: one goes to ten, and ten goes to one hundred, which leaves twenty-three.

Then seventy-six, sixty-seven, fifty-four, and back to one. That's a loop of six.

Do we have to trace all sixty? No! Double every number in that loop, and take remainders.

Two, twenty, forty-six, seventy-five, fifty-seven, thirty-one. Another loop of six!

We can multiply the first loop by any number in this family, not just two.

That number shares no factor with seventy-seven, so six different stops stay different.

So this whole family is loops of six. Sixty divided by six is ten loops.

Now add: one, plus five, plus one, plus ten. So the number of loops is

Seventeen!

## Solution 2: who is back home?

Here's a second way, with almost no tracing. Let's ask who is back home after a few moves.

One move turns a number into ten copies of itself. That's a gain of nine copies.

You're home if the gain is a multiple of seventy-seven. Nine has no factor of seven or eleven, so only zero is home.

Two moves make one hundred copies, a gain of ninety-nine. That has a factor of eleven, so the number needs a seven.

Zero and the ten multiples of seven are home. Those ten weren't home before: five loops of two.

Three moves gain nine hundred ninety-nine copies. No factor of seven or eleven there, so only zero is home.

Six moves gain nine hundred ninety-nine thousand, nine hundred ninety-nine copies.

That's exactly twelve thousand, nine hundred eighty-seven seventy-sevens. Everyone is home!

So every loop length divides six. The other sixty-six numbers aren't home after one, two or three moves.

So they go in loops of six, and sixty-six divided by six is eleven loops.

One plus five plus eleven: seventeen loops again!

When would you pick this one? When the rule multiplies by ten, because the gains are all nines.

## Common traps

Choice A, ten, only counts loops of the sixty numbers that share no factor with seventy-seven.

Choice B, sixteen, leaves out zero. But a number that is sent to itself is a loop too!

Choice D, eighteen, is what you'd get if you count zero twice: with the sevens AND with the elevens.

Choice E, twenty-two, is what you'd get if all six multiples of eleven were loops by themselves.

But eleven goes to thirty-three. Those six numbers share just one loop.

## Your turn

Your turn! Now take the numbers from zero to thirty-two.

Each one is sent to the remainder when ten times it is divided by thirty-three. How many loops?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Your turn: the answer

Thirty-three is three times eleven. One move gains nine copies, and nine already has the three.

So the number needs an eleven. Zero, eleven and twenty-two are each a loop by themselves.

Two moves gain ninety-nine copies, and ninety-nine is three thirty-threes. Everyone is home!

So the other thirty numbers pair up into fifteen loops of two. Add the three single loops, and you get

Eighteen loops!

## Recap

Sort the numbers by the factors they share, find the loop length in each family, then divide.

Now try dividing by thirty-nine, and hunt for those loops. You have got this!
