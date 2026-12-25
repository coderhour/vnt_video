# Roll a Die 5 Times, Build a Mountain | AMC 10 Counting

## The question

A hiking trail climbs to the middle, then heads back down.

Five rolls of a die drew this one. How many trails like it could you roll?

A standard six-sided die is rolled five times in a row.

The first three rolls never go down. The last three rolls never go up.

And the first and last rolls add to seven. How many of the possible sequences work?

Choice A: twenty-four. Choice B: forty. Choice C: fifty-six.

Choice D: seventy-six. Choice E: eighty.

Hi, I'm Vantee.

Draw each roll as a height, and you get a trail. Flat parts are fine, because rolls can be equal.

The two ends must add to seven, and the order matters. We want to count every trail.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Start at the Top

Welcome back! The middle die roll is the top of the trail, so let's start there.

Which end pairs add to seven? One and six, two and five, or three and four, in either order.

Every pair has a number that's four or more. The top must be at least that tall.

So the middle roll is four, five, or six. That gives us three cases.

First case: the middle is four. No end can be taller than that, so the ends are three and four.

Let's say the first roll is three and the last roll is four.

The second roll can't go below three or above four. It's three or four: two choices.

The fourth roll is stuck between four and four. It must be four: one choice.

Any second roll goes with any fourth roll, so we multiply. Two times one is two trails.

Swap the ends, and the two sides trade places. That's two more, so four trails in all.

Second case: the middle is five. Now the ends can be two and five, or three and four.

Start with two and end with five. The second roll has four choices, and the fourth has one: four trails.

Start with three and end with four. That's three choices times two choices: six trails.

Swap the ends, and we get six and four again. Together, that's twenty trails.

Third case: the middle is six. Now every pair of ends fits.

Ends one and six: the second roll has six choices, and the fourth has one. Six trails.

Ends two and five: five times two is ten. Ends three and four: four times three is twelve.

Six plus ten plus twelve is twenty-eight. Swapping the ends doubles it to fifty-six.

Now add the three cases: four plus twenty plus fifty-six.

The answer is eighty, choice E! You counted a whole mountain range.

## Solution 2: Use the Mirror

Can we use that swap from the very start? Read any trail backward.

It still climbs to the middle and comes back down. And the ends still add to seven.

Seven is odd, so the two ends are never equal. That means every trail has a DIFFERENT mirror twin.

So let's count only the trails that start with the smaller end. Then we'll double.

Ends one and six need a middle of six. Six times one is six trails.

Ends two and five need a middle of five or six. Four times one, plus five times two, is fourteen.

Ends three and four allow a middle of four, five, or six.

Two times one, plus three times two, plus four times three, is twenty.

Six plus fourteen plus twenty is forty. Double it for the twins, and we get eighty. It matches!

When would you pick this one? When flipping the whole problem keeps every rule true.

## Common traps

Choice B, forty, is what you'd get if you forgot the mirror twins.

Starting at two and ending at five is NOT the same trail as starting at five and ending at two.

Choice A, twenty-four, is what you'd get if you counted steps instead of numbers.

From four to six is two steps. But four, five, six is THREE choices. So subtract, then add one.

Choice D, seventy-six, is what you'd get if you skipped the case where the middle is four.

Choice C, fifty-six, counts only a middle of six. But the top doesn't have to be six!

## Your turn: a variant

Your turn! Roll five times again, with the same up and down rules.

But now the first and last rolls add to eight. How many sequences work?

Pause the video, and check every pair of ends carefully!

*(Pause and try it: 5 s countdown)*

The ends can be two and six, three and five, or four and four.

Ends two and six need a middle of six: five times one is five trails.

Ends three and five: three times one, plus four times two, is eleven.

Five plus eleven is sixteen. Swapping the ends doubles it to thirty-two.

But four and four is the same after a swap. So we DON'T double that pair.

Its three middles give one times one, plus two times two, plus three times three: fourteen.

Thirty-two plus fourteen is forty-six sequences!

## Recap

When numbers climb and then fall, start at the top.

Fix the top and the two ends. Then the rolls in between are separate choices, so multiply.

Happy solving, and watch your step on the way down!
