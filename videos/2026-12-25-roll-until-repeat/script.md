# How Many Rolls Until a Number Repeats? | AMC 10 Probability

## The question

Roll a four-sided die just three times. You'll probably see a repeat!

So how soon will a number come back?

Here's the AMC 10-style question. A fair four-sided die has the faces one, two, three and four.

It's rolled again and again, until a number appears for the second time.

The count of rolls includes that last roll. What is the expected number of rolls?

The choices are seventy-one over thirty-two, one hundred three over thirty-two, seven over two,

fifteen over four, or seventeen over four.

Hi, I'm Vantee.

Here's one game. Three, one, four, one. The one is back, so it stops. That's four rolls.

The repeat can match ANY earlier roll, not just the one right before it.

Expected number means the average over many, many games.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Roll by roll

Welcome back! Roll one can't repeat anything, so a game takes at least two rolls.

There are only four numbers. Four different rolls use them all up, so roll five must repeat.

So every game ends on roll two, three, four or five.

Let's call a roll new if its number hasn't appeared yet. A new roll keeps the game going.

Roll one is always new. For roll two, three of the four numbers are unused, so the chance is three over four.

If that's new, two numbers are used up. So roll three is new with chance two over four.

If that's new too, one number is left. So roll four is new with chance one over four.

Now picture thirty-two games that go exactly as these chances say. Thirty-two splits evenly at every step.

On roll two, one in four repeats. That's eight games over, and twenty-four go on.

On roll three, half of those repeat. Twelve games are over, and twelve go on.

At roll four, three out of four repeat. Nine games are over, and three go on.

At roll five, those last three games must stop.

Let's add up every roll in all thirty-two games.

Eight games of two rolls make sixteen. Twelve games of three rolls make thirty-six.

Nine games of four rolls make thirty-six too. Three games of five rolls make fifteen.

That's one hundred three rolls, shared by thirty-two games. One hundred three over thirty-two. Choice B!

So a game takes a little more than three rolls, on average.

## Solution 2: Count the other way

Here are the same thirty-two games. Each column is one game, and each dot is one roll.

We added the dots game by game. Let's add them row by row instead.

All thirty-two games get a first roll, and all thirty-two get a second roll.

Roll three happens only if the first two rolls are different. That's twenty-four games.

Roll four needs three different rolls first: twelve games. Roll five needs four: three games.

Thirty-two, thirty-two, twenty-four, twelve and three. That's one hundred three dots again!

Divide each row by thirty-two, and you get the chance that the roll happens.

One, plus one, plus three over four, plus three over eight, plus three over thirty-two.

That's one hundred three over thirty-two. Choice B again!

So the average is the chance that each roll happens, all added up.

When would you pick this one? When it's quicker to find who is still playing than who just stopped.

## Common traps

Choice A, seventy-one over thirty-two, is exactly one too small. It leaves out the roll that repeats.

Choice C, seven over two, is the plain average of two, three, four and five.

But those endings aren't equally likely. Twelve games end on roll three, and only three end on roll five.

Now choice D, fifteen over four. Twenty of our thirty-two games are over by roll three.

Say those twenty games took three rolls each, and the other twelve took five. That's one hundred twenty rolls.

One hundred twenty over thirty-two is fifteen over four. But many games are shorter than that, so D is too big.

Choice E, seventeen over four, is even bigger than D, so it's out too.

## Your turn: a variant

Your turn! A spinner has three equal parts: red, blue and gold.

It's spun again and again, until a color appears for the second time.

What is the expected number of spins, counting the last one?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Spins one and two always happen. Spin three happens if the first two colors are different: chance two over three.

Spin four needs three different colors first: two over three, times one over three, is two over nine.

Spin five never happens, because four spins of three colors must repeat.

Add one, one, two over three and two over nine. That's twenty-six over nine, a bit less than three spins!

## Recap

Here's the big idea.

To find an average number of steps, add up the chances that each step happens.

In our game, a roll happens when all the rolls before it are different.

Happy solving!
