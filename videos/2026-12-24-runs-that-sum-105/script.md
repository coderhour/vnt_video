# Consecutive Sums to 105: How Many? | AMC 8-Style Level 5

## The question

One hundred five cups, each row one bigger. How many different stacks?

Hi, I'm Vantee.

In how many ways can one hundred five be written

as a sum of two or more consecutive positive whole numbers?

Is it three, five, six, seven, or eight?

A run means numbers in a row with no gaps, like four, five, six. That run makes fifteen.

Each run needs two or more numbers, all positive. We want every run that makes one hundred five.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: twice the total

Welcome back! Write four, five, six, then write it backwards underneath.

Each column adds to ten, the first plus the last. Three columns make thirty, twice fifteen!

So the count times first plus last always makes twice the total.

First plus last is twice the first, plus the count minus one. So one is odd, one even.

And the count is the smaller one, since first plus last is at least the count plus one.

So to find every run of fifteen, split thirty into an odd number times an even number.

Two times fifteen: seven, eight. Three times ten: four, five, six. Five times six: one to five.

One times thirty is just fifteen alone, too short. So fifteen has three runs.

Each split uses one odd divisor of fifteen. So runs equal odd divisors, minus one.

Thirty has the same odd divisors as fifteen. Twos never add a run!

Does every split build a run? Take three times ten. Ten minus three, plus one, is eight.

Half of eight is four, the first number. With one odd side and one even side, it always halves evenly.

Now our number. One hundred five is three times five times seven.

Its divisors are one, three, five, seven, fifteen, twenty-one, thirty-five and one hundred five.

That's eight, and all of them are odd, because one hundred five has no twos inside.

Take away one, for one hundred five standing all alone, and that leaves…

Seven ways! Choice D.

## Solution 2: share the leftovers

Second way: test each length. The smallest run of three is one, two, three. That makes six.

One hundred five minus six leaves ninety-nine. Share it out: thirty-three more for each number.

So we get thirty-four, thirty-five, thirty-six. It works because three divides ninety-nine.

Now length four. One to four makes ten, and ninety-five is left. Four doesn't divide it, so no run.

Where do we stop? One to fourteen makes exactly one hundred five, so fifteen numbers are too many.

Test every length up to fourteen. Two, three, five, six, seven, ten and fourteen work.

All the other lengths leave a remainder.

Seven runs again! Pick this way when you want to see the runs themselves.

## Common traps

Choice A, three, is what you'd get if you tried only odd lengths: three, five and seven.

But even lengths work too, like fifty-two plus fifty-three.

Choice B, five, is what you'd get if you stopped at length seven. You'd miss ten and fourteen.

Choice C, six, is what you'd get if you missed the longest run, one to fourteen.

Choice E, eight, counts all the odd divisors. But one of them gives one hundred five by itself.

## Your turn: an even number

Your turn! Same question, but now the total is one hundred twenty-six.

How many runs of two or more numbers can make it?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Twos never add a run, so take them out. One hundred twenty-six is two times sixty-three.

The divisors of sixty-three are one, three, seven, nine, twenty-one and sixty-three. That's six.

Take away one, for the number standing alone, and that leaves…

Five ways!

## Recap

The big idea: a number's runs match its odd divisors, minus one.

Count the divisors to know how many runs. Share the leftovers to see them.

Try it with your own age tonight. See you at the next puzzle!
