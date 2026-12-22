# Roll Until the Total Is a Multiple of Four

## The question

Stop at your first four, or when the total hits a multiple of four?

Which lasts longer? Guess!

In this AMC 10-style puzzle, a fair six-sided die is rolled again and again.

We keep a running total, and stop as soon as it's a multiple of four.

What is the expected number of rolls? Three, four, five, six, or eight?

Hi, I'm Vantee.

The expected number means the average number of rolls, over many, many games.

Roll a three, then a five. The total is eight, so we stop after two rolls.

Or roll a four first, and the game ends after just one roll.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: A loop of remainders

Welcome back! Only the remainder matters, so let's put the total on a loop.

The loop has four spots: remainders zero, one, two, and three, after dividing by four.

Spot zero is home. A total of thirteen sits on spot one, because thirteen is twelve plus one.

Each roll moves the token forward that many steps. We stop when it lands on home.

A four is one full lap. A five acts like a one, and a six like a two.

So one step or two steps each have chance two over six.

Three steps, or a full lap, each have a chance of one over six.

Now let x be the average number of rolls left from spot one.

Let y be the rolls left from spot two, and z the rolls left from spot three.

From spot one, we always use one roll. Then where do we land?

A one or a five takes us to spot two. A two or a six, to spot three.

A three lands on home, and we're done. A four keeps us on spot one.

So x equals one, plus x plus two y plus two z, all over six.

Times six, that's six x equals six, plus x, plus two y, plus two z.

Take x from both sides: five x equals six, plus two y, plus two z.

Spot two works the same way: five y equals six, plus x, plus two z.

From spot three: five z equals six, plus two x, plus y.

Now the very first roll, from home. A four ends the game right away.

A one or five sends us to spot one, a two or six to spot two, and a three to spot three.

So the answer is one, plus two x plus two y plus z, all over six.

We could solve for x, y, and z. But watch what happens when we add all three equations.

The left sides add to five x plus five y plus five z.

The right sides add to eighteen, plus three x, plus three y, plus four z.

Take those away from both sides: two x plus two y plus z equals eighteen!

That's exactly the piece we need. Eighteen over six is three.

So the expected number of rolls is one plus three, which is four.

## Solution 2: Fair share

Here's a second way to see the four, with no equations at all.

Draw every possible move: four spots, six faces each. That's twenty-four arrows.

Count the arrows into each spot. Every spot gets exactly six of the twenty-four.

So a crowd spread evenly over the loop stays evenly spread after a roll.

Over a very long run, the token visits all four spots equally often.

So it lands on home once every four rolls, on average. Each landing ends one game.

When would you pick this one? For a fast check. Use the equations to show your work.

## Common traps

Choice D, six, is the hook's other game: stopping only when you roll a four.

Each roll has a one over six chance there, so that game averages six rolls.

But here other rolls end it too, like a three from spot one. So our game is shorter.

Choice A, three, is what you'd get if you forgot to count the very first roll.

Solving the three equations gives x equals ninety-eight over twenty-five, about three point nine two.

Then y is eighty-four over twenty-five, and z is eighty-six over twenty-five.

Choices C and E, five and eight, are too many. Spot one, the slowest, needs under four more.

So the whole game averages less than one plus four, which is five.

## Your turn: a variant

Your turn! Now the die has four sides, numbered one to four.

Roll until the running total is a multiple of three. What's the expected number of rolls?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Now the loop has three spots. A three is a full lap, and a four acts like a one.

From spot one: four x equals four, plus x, plus two y. So three x equals four, plus two y.

From spot two: three y equals four, plus x.

Add them, then take x plus two y from both sides: two x plus y equals eight.

From home: one, plus two x plus y, all over four. That's one plus two: three rolls!

And fair share agrees: three spots, so three rolls on average.

## Recap

When only a remainder matters, make each remainder a spot, and write one equation per spot.

Now go try the variant again without me!
