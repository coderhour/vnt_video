# Four dice: how many different numbers?

## The question

At the school fair, four dice win you one ticket per different number.

On average, how many tickets is one turn worth?

Here's the AMC 10-style question. Four fair six-sided dice are rolled.

What is the expected number of different numbers that appear?

Choice A: six hundred twenty-five over two hundred sixteen. Choice B: three.

Choice C: six hundred seventy-one over two hundred sixteen. Choice D: seven over two. Choice E: four.

Hi, I'm Vantee.

Say we roll five, two, five, three. The different numbers are two, three and five.

That's three different numbers, so three tickets.

Expected number means the average count, over all the ways four dice can land.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One Die at a Time

Let's look at the dice one at a time. A die wins a ticket when its number is new.

Five is new. Two is new. The next five is a repeat, so no ticket. Three is new.

Each different number is new exactly once. So counting new dice counts the different numbers.

A die wins one ticket or none. So its average is just its chance of being new.

And averages add up, even when the dice affect each other. So let's add four chances!

The first die is always new. Its chance is one.

The second die must be different from the first. That's five over six.

Now look at the third die's number. Both earlier dice must miss it.

Each one misses with chance five over six. Multiply them: twenty-five over thirty-six.

For the fourth die, three earlier dice must miss. That's one hundred twenty-five over two hundred sixteen.

Now let's add them, with two hundred sixteen on the bottom.

Two hundred sixteen, plus one hundred eighty, plus one hundred fifty, plus one hundred twenty-five.

That makes six hundred seventy-one over two hundred sixteen. The answer is C!

Three would be six hundred forty-eight over two hundred sixteen. So we're a little above three.

## Solution 2: One Number at a Time

Here's another way. Look at the numbers one to six, not at the dice.

Ask each number a yes-or-no question: do you show up at all?

Each yes adds one to the count. So we add up six chances of yes.

Take the number one. It could show up once, twice, three times or four times. That's messy!

So let's flip it. What's the chance that the number one NEVER shows up?

All four dice must miss it. That's five over six, to the fourth power.

That makes six hundred twenty-five over one thousand two hundred ninety-six.

One minus that is six hundred seventy-one over one thousand two hundred ninety-six.

The other five numbers have the same chance. So we multiply by six.

Six cancels, and we get six hundred seventy-one over two hundred sixteen. Same answer!

Pick this way when there are lots of dice. One power handles them all.

## Common traps

Choice B, three, is sneaky. You'd get it by adding six, five, four and three, all over six.

That pretends the earlier dice are all different. But they can match!

A match leaves more numbers that are still new. So the true average is above three.

Choice A, six hundred twenty-five over two hundred sixteen, counts the numbers that do NOT appear.

Add it to our answer and you get six, all the numbers on a die. That's a nice check!

Choice D, seven over two, is the average number on one die. That's how big, not how many different.

Choice E, four, needs four different numbers every time. Matches happen, so the average is lower.

## Your turn: a variant

Your turn! A spinner has five equal parts, numbered one to five.

You spin it three times. What is the expected number of different numbers?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

The first spin is always new. Its chance is one.

The second spin is new with chance four over five.

For the third spin, both earlier spins must miss. Four over five, squared, is sixteen over twenty-five.

Now add: twenty-five, plus twenty, plus sixteen, all over twenty-five. That's sixty-one over twenty-five!

Or go number by number: five times the chance that a number shows up. It matches!

## Recap

Don't count everything at once. Ask each die, or each number, one yes-or-no question.

Add up the chances of yes, and you have the expected count.

When yes looks messy, find the chance of never, and subtract it from one.

See you at the next one!
