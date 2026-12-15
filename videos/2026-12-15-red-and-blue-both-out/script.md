# 3 Red, 3 Blue, 2 Green: How Many Draws? | AMC 10 Probability

## The question

Wait for a red, wait for a blue, add them: nine over two?

Tempting, but wrong. Here's the trap.

Today's AMC 10-style puzzle: a bag holds three red, three blue, and two green balls.

Balls are drawn one at a time, without putting any back.

What's the expected number of draws until at least one red AND at least one blue are out?

The choices are nine over seven, nine over four, and forty-five over fourteen.

Then eighteen over five, and nine over two.

Hi, I'm Vantee.

Expected number means the average, over many, many shuffles of the bag.

Greens don't help. We stop the moment BOTH colors have shown up.

So we stop at whichever comes LATER: the first red, or the first blue.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: ignore the greens

Welcome back! Let's make the greens invisible for a moment.

Now only six balls stand in line: three red and three blue.

Say the first is red. A blue start works the same way, with the colors swapped.

Five balls are left, three of them blue. So we stop at ball two with chance three over five.

If not, three of the four left are blue. Multiply two over five by three over four: three over ten.

Otherwise all three reds came first, and we stop at ball four. Chance: one over ten.

Average stop: two times three over five, plus three times three over ten,

plus four times one over ten. That's five over two, counting only reds and blues.

Now let the greens back in. Six red-and-blue balls in a row leave seven gaps.

Each green is equally likely to land in any of the seven gaps, whatever the colors.

Say we stop at red-or-blue ball two. Two of the seven gaps sit in front of it.

So each green sneaks in front with chance two over seven. Two greens: four over seven, on average.

Stop at ball two: two plus four over seven, that's eighteen over seven draws on average.

Red-or-blue ball three gives twenty-seven over seven. Ball four gives thirty-six over seven.

Each one is nine over seven times the stop. So the answer is nine over seven, times five over two.

That's forty-five over fourteen. Choice C!

## Solution 2: later = sum - earlier

Here's a faster way. Every shuffle has a first red and a first blue.

Say the first blue is ball two, and the first red is ball five.

Later plus earlier is seven. Add the red position and the blue position: seven too. Same two numbers!

So the later one equals first red, plus first blue, minus the earlier one.

That's true for every shuffle, so it's true for the averages too.

On average, where is the first red? Three reds split the other five balls into four gaps.

Pick any one of those five balls. Among it and the three reds, it's first with chance one over four.

So on average, five over four balls come before the first red.

Then the red itself: one plus five over four is nine over four. Blue is the same, nine over four.

The earlier one is the first ball that's red OR blue. Only the two greens can come before it.

Each green beats all six with chance one over seven. So one plus two over seven: nine over seven.

With eight balls and g special ones, the first special one is at nine over g plus one, on average.

Put it together: nine over four, plus nine over four, minus nine over seven.

That's sixty-three over fourteen, minus eighteen over fourteen: forty-five over fourteen again!

Two methods, one answer! Pick this one whenever you wait for the LATER of two things.

## Common traps

Choice E, nine over two, adds the red waiting time and the blue waiting time.

But draws up to the earlier one count toward BOTH times. So subtract the earlier time once.

Choice A, nine over seven, is the wait for the FIRST red or blue. We need both colors.

Choice B, nine over four, waits only for a red. The blue may still be missing.

Choice D, eighteen over five, matches no correct step. Both methods give forty-five over fourteen.

And forty-five over fourteen sits between nine over four and nine over two, as it should.

## Your turn: a variant

Your turn! Now the bag has two red, three blue, and one green ball.

What's the expected number of draws until at least one red AND one blue are out?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Six balls this time, so the first special ball is, on average, at seven over special count plus one.

First red: two reds, so seven over three. First blue: three blues, so seven over four.

The earlier one: five balls are red or blue, so seven over six.

Seven over three, plus seven over four, minus seven over six.

In twelfths: twenty-eight plus twenty-one minus fourteen, that's thirty-five over twelve.

## Recap

Waiting for two things? The later waiting time is both times added, minus the earlier one.

And on average, the first of g special balls out of N lands at N plus one, over g plus one.

Keep exploring, and I'll see you next time!
