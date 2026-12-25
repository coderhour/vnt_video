# 3, 3, 4, 6: Does This Roll Win? | AMC 10 Dice Probability

## The question

Largest six, smallest three. Is that MORE than twice?

No! Six is EXACTLY twice three.

Here's the full question. Four fair six-sided dice are rolled.

What is the probability that the largest number is more than twice the smallest number?

Hi, I'm Vantee.

Let's say a roll WINS if its largest number is more than twice its smallest.

A roll of two, two, four, five wins. Twice two is four, and five beats four.

But three, three, four, six loses. An exact double is not enough.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by the smallest

First, how many rolls are there? Six choices for each of the four dice.

Six times six times six times six is one thousand two hundred ninety-six rolls, all equally likely.

Winning rolls come in many shapes. But a losing roll never goes past double its smallest number.

So let's count the losing rolls, then subtract. We'll sort them by their smallest number.

Say the smallest is one. Twice one is two, so a losing roll has only ones and twos.

Two choices for each of four dice give sixteen rolls.

But one of those is all twos, and its smallest isn't one! Take it away, and fifteen are left.

Next, the smallest is two. Twice two is four, so each die shows two, three or four.

Three choices, four times. Three to the fourth is eighty-one.

But a two must show up. Rolls with only threes and fours don't count here, and there are sixteen of those.

Eighty-one minus sixteen is sixty-five.

Now the smallest is three. Twice three is six, so each die can go from three all the way to six.

Four to the fourth is two hundred fifty-six. Take away the eighty-one rolls with only fours, fives and sixes.

That leaves one hundred seventy-five.

If the smallest is four, twice four is eight. But a die stops at six, so we have four, five and six.

That's three numbers again, and the smallest must show up again. So it's sixty-five again!

Smallest five leaves two numbers, so that's fifteen. And smallest six is just one roll, all sixes.

Add all six cases, and we get three hundred thirty-six losing rolls.

One thousand two hundred ninety-six minus three hundred thirty-six leaves nine hundred sixty winning rolls.

Divide the top and the bottom by forty-eight, and we get twenty over twenty-seven. Choice C!

## Solution 2: three windows

Here's a shorter way. Picture windows sliding along the numbers one to six.

Each window starts at a number and stops at its double. One to two. Two to four. Three to six.

If all four dice fit in one window, the largest can't pass double the smallest. So the roll loses.

And what if the smallest is four, five or six? Those rolls already fit in the last window.

So every losing roll fits in at least one of these three windows. Let's count them!

Count each window. We get sixteen, eighty-one, and two hundred fifty-six.

That adds up to three hundred fifty-three. But some rolls were counted twice!

The first two windows share only the number two. So one roll, all twos, was counted twice.

The last two windows share three and four. That's two choices, four times, so sixteen rolls.

The first and last windows share nothing.

Take away the one and the sixteen, and three hundred thirty-six rolls lose. It matches!

So nine hundred sixty rolls win, and that's twenty over twenty-seven again.

Pick this way when each group is a range, and the ranges overlap only a little.

## Common traps

Choice A, seven over twenty-seven, is the chance of LOSING. Don't forget the last step!

Choice B, seven over twelve, is what you'd get if you rolled only THREE dice.

Choice D, five over six, would leave only two hundred sixteen losing rolls.

But the window from three to six holds two hundred fifty-six all by itself. So D is too big!

Choice E is even bigger. It's what you'd get if you skipped smallest two and smallest three.

## Your turn: a variant

Your turn! This time, roll just three dice.

What is the probability that the largest number is more than THREE times the smallest number?

Pause here, and find the new windows!

*(Pause and try it: 5 s countdown)*

Three dice make six times six times six rolls. That's two hundred sixteen.

Three times one is three, so the first window is one to three. Three cubed is twenty-seven.

Three times two is six, so the next window is two to six. Every later start fits inside it too.

Five cubed is one hundred twenty-five. So we have two windows to count.

Both windows hold two and three. Two cubed is eight, so eight rolls were counted twice.

Twenty-seven plus one hundred twenty-five minus eight is one hundred forty-four losing rolls.

That leaves seventy-two winning rolls out of two hundred sixteen. The answer is one over three!

## Recap

Comparing the largest and the smallest? Fix the smallest, then see how far the rest can go.

And when winning is messy, count the losing rolls and subtract.

Keep exploring!
