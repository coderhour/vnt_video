# How Many Marbles Stay in the Bag? | AMC 10 Expected Value

## The question

The tempting answer is twenty-nine over six. It's wrong.

That answer counts some marbles twice. Let's find out why.

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. A bag has two red, three white and four blue marbles.

Marbles are drawn one at a time, at random, without putting any back.

We stop as soon as every marble of some color has been drawn.

What is the expected number of marbles still in the bag at that moment?

Choice A: fifteen over seven. Choice B: two hundred ninety-three over eighty-four. Choice C: twenty-nine over six.

Choice D: four hundred sixty-three over eighty-four. Choice E: two hundred ninety-three over forty-two.

Picture all nine marbles in a row, in the order they come out.

The first color to be used up stops the game. We count the marbles still inside.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: marble by marble

Welcome back! Let's count one marble at a time.

Think of nine light bulbs, one per marble. A bulb is on if its marble is left at the stop.

The average number of bulbs on is each bulb's chance of being on, added up.

Start with one blue marble. In which cases is it still in the bag at the stop?

Then red or white was used up first. All the reds, or all the whites, came out before it.

Look at just this blue and the two reds. Each of the three is equally likely to come last.

So the blue comes after both reds with a chance of one over three.

Same with the three whites: four marbles, so the blue is last with a chance of one over four.

The blue is last of all six with a chance of one over six. We counted that case twice, so take it away once.

One over three, plus one over four, minus one over six, is five over twelve.

Now one white marble. It's left if all the reds or all the blues came out before it.

After both reds: one over three. After all four blues: one over five. After all six: one over seven.

One over three, plus one over five, minus one over seven, is forty-one over one hundred five.

Last, one red marble. After all three whites: one over four. After all four blues: one over five.

After all seven marbles: one over eight. So one over four, plus one over five, minus one over eight, is thirteen over forty.

Add them up: four blues at five over twelve, three whites at forty-one over one hundred five, two reds at thirteen over forty.

That's five over three, plus forty-one over thirty-five, plus thirteen over twenty.

Over four hundred twenty, that's one thousand four hundred sixty-five over four hundred twenty.

Divide the top and bottom by five: two hundred ninety-three over eighty-four. Choice B!

## Solution 2: color by color

Here is another way, color by color. A marble is behind red if both reds come out before it.

A marble is left at the stop exactly when it's behind some whole color.

On average, how many marbles are behind red? Seven others, each with a chance of one over three. That's seven over three.

Behind white: six others, at one over four each, so three over two. Behind blue: five others, at one over five, so one.

Seven over three, plus three over two, plus one, is twenty-nine over six. That's choice C, the trap!

A marble behind red AND behind white got counted twice. In this row, three are behind red and one is behind white. That's four, but only three are left. Take those extras away.

Behind red and white: the four blues, at one over six each. That's two over three.

Behind red and blue: three whites at one over seven. Behind white and blue: two reds at one over eight.

Twenty-nine over six, minus two over three, minus three over seven, minus one over four.

In eighty-fourths: four hundred six, minus fifty-six, minus thirty-six, minus twenty-one.

That's two hundred ninety-three over eighty-four again!

Pick this way when whole groups must come first: count each group, then fix the double counts.

## Common traps

Choice C, twenty-nine over six, adds the behind counts but never takes the double counts away.

Choice D, four hundred sixty-three over eighty-four, is nine minus our answer. That's the marbles drawn, not left.

Choice E, two hundred ninety-three over forty-two, is double our answer: almost seven. Seven marbles stay in the bag only when both reds come first!

That happens just one time in thirty-six, so an average that high is far too big.

Choice A, fifteen over seven, is too small. We always stop by the time the reds run out.

Right then, seven over three marbles are left on average. Fifteen over seven is less than seven over three.

## Your turn: a variant

Your turn! Now the bag has two red, two white and four blue marbles.

Same rule. What's the expected number of marbles left at the stop?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Color by color. Behind red: six others, at one over three each, so two. Behind white: also two.

Behind blue: four others, at one over five each, so four over five. Total: twenty-four over five.

Double counts: four blues behind red and white, at one over five each. That's four over five.

Two whites behind red and blue, and two reds behind white and blue, at one over seven each: four over seven.

Twenty-four over five, minus four over five, is four. Four, minus four over seven, is twenty-four over seven!

## Recap

To find an average count, add up each item's chance.

For each marble, ask which whole group must come out before it. Then fix the double counts.

Now go try the variant again without me!
