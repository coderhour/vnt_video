# Roll Until the Total Is a Multiple of Seven

## The question

Roll a die, add as you go, and stop at a multiple of seven.

How long does a game last, on average? Guess!

In this AMC 10-style puzzle, a fair six-sided die is rolled again and again.

We keep a running total, and stop as soon as it's a multiple of seven.

What is the expected number of rolls? Six, seven, eight, twelve, or twenty-one?

Hi, I'm Vantee.

The expected number means the average number of rolls, over many, many games.

Roll a three, then a four. The total is seven, so we stop after two rolls.

Or roll a six, a five, and a three. The total is fourteen, so we stop after three rolls.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One way home

Welcome back! Only the remainder matters, so let's put the total on a loop.

The loop has seven spots: remainders zero through six, after dividing by seven.

Spot zero is home. A total of sixteen sits on spot two, because sixteen is fourteen plus two.

Each roll moves the token forward that many steps. We stop when it lands on home.

The token starts at home. Can the very first roll bring it back?

A full lap takes seven steps, but the die only goes up to six. So it can't!

The first roll always lands on one of the other six spots.

Say we're on spot three. Home is four steps ahead, so only a four gets us home.

From spot five, only a two works. From spot one, only a six.

Every spot away from home is one to six steps from it, so exactly one face works.

So after the first roll, every roll has a one over six chance to end the game.

Now let x be the average number of rolls left, once we're away from home.

It's the same x from all six spots, because the chance is always one over six.

We always use one roll. Five times out of six we miss, and still have x rolls left.

So x equals one, plus five x over six.

Times six, that's six x equals six, plus five x.

Take five x from both sides: x equals six.

Now put the first roll back, the one that could never win.

So the expected number of rolls is one plus six, which is seven.

## Solution 2: Fair share

Here's a second way to see the seven, with no equations at all.

Draw every possible move: seven spots, six faces each. That's forty-two arrows.

Count the arrows into each spot. Every spot gets exactly six of the forty-two.

So a crowd spread evenly over the loop stays evenly spread after a roll.

Now play game after game. Each new game starts where the last one ended: at home.

Over a very long run, the token visits all seven spots equally often.

So it lands on home once every seven rolls, on average. Each landing ends one game.

When would you pick this one? For a fast check. Use the equation to show your work.

## Common traps

Choice A, six, is what you'd get if the first roll could win too.

But from home, all six faces miss. That first roll is always extra.

Choice C, eight, is what you'd get if you added that extra roll twice.

Choice D, twelve, is what you'd get if you waited for two wins, at six rolls each.

But the game ends at the very first win.

Choice E, twenty-one, is what you'd get if you added the faces, one through six.

That counts the dots on a die, not the rolls.

## Your turn: a variant

Your turn! Now the die has ten sides, numbered one to ten.

Roll until the running total is a multiple of five. What's the expected number of rolls?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Now the loop has five spots. A five is one full lap, and a ten is two laps.

So from home, a five or a ten wins right away. This time, the first roll has a chance!

From spot two, a three or an eight wins. Every spot has exactly two winning faces.

That's two over ten, or one over five, on every single roll, even the first.

So x equals one, plus four x over five. Times five: five x equals five, plus four x.

That makes x equal to five rolls, with no extra roll to add!

And fair share agrees: five spots, so five rolls on average.

## Recap

When only a remainder matters, ask how many faces win from each spot.

If the chance is always one over n, the average wait is n rolls.

Then check the first roll: can it win, or is it extra?

You have got this!
