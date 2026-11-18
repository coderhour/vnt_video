# AMC 10 Core Formula: The Floor Function

## The formula

Two point seven, rounded down, is two. And negative two point seven? Negative two? NO! Negative three.

I'm Vantee. One number line picture makes floors easy.

## What it says

Floors show up again and again on the AMC 10. This bracket with no top is the floor of x.

It's the greatest whole number that's less than or equal to x. The floor of three point seven is three.

The leftover is the fractional part, in curly brackets. Three point seven minus three: zero point seven.

So here's the formula: x equals its floor plus its fractional part. The floor is always a whole number.

And the fractional part is at least zero, and less than one. It never reaches one!

Check: three plus zero point seven is three point seven.

A whole number, like five, has floor five and fractional part zero. Zero is allowed.

## Why it's true

Why is it true? The whole numbers cut the number line into steps, each one unit long.

Each step includes its left end, but not its right end. That belongs to the next step.

So every x sits on exactly one step.

The floor is that step's left end: the whole number at x, or just to its left.

The fractional part is how far you walk from there to x.

You start at the left end, so the walk is at least zero.

You stop before the next whole number, so it's less than one.

In symbols: the floor of x is n exactly when n is at most x, and x is less than n plus one.

Now negative two point seven. It sits between negative three and negative two. The left end is negative three!

So the floor is negative three, and the walk is zero point three. Negative three plus zero point three: negative two point seven.

So the formula isn't magic.

The floor is the step you're on, and the fractional part is how far along you are.

Here's how you'll use it. See a floor in an equation? Write x as n plus f.

n is a whole number, and f is from zero up to, but not including, one.

Solve, then keep only the values of f that fit.

## Example 1: split it

Example one. x plus the floor of x is twelve point six. What is x?

Which formula? There's a floor, so split x into n plus f.

x plus its floor is n plus f, plus n. That's two n plus f.

Two times n is a whole number, and f is less than one.

So two n is the whole part, twelve, and f is the leftover, zero point six.

Two n is twelve, so n is six. And x is six plus zero point six: six point six!

Check: six point six plus six is twelve point six. It works!

## Example 2: count the solutions

Example two is AMC 10-style.

How many real numbers x satisfy four x minus three times the floor of x equals seven?

Choices: one, three, four, five, or infinitely many.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Split x into n plus f. Then four x is four n plus four f.

Take away three n, and you're left with n plus four f. So n plus four f equals seven.

One equation, two unknowns. But n is whole, and f is between zero and one. That's the key!

Solve for f: f is seven minus n, over four. It must be at least zero, and less than one.

So seven minus n is at least zero, and less than four. n can be seven, six, five, or four.

Then f is zero, one quarter, one half, or three quarters.

So x is seven, six point two five, five point five, or four point seven five. Four solutions!

Choice five takes f equal to one, with n equal to three. Then x is four.

But four times four, minus three times four, is just four. Not seven!

Three forgets that f can be zero. One tries only whole numbers.

Infinitely many forgets that n must be whole.

## Example 3: the sawtooth

Example three is a challenge.

How many real numbers x satisfy x squared equals ten times the fractional part of x?

Choices: three, six, seven, eight, or nine.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Let's draw both sides. x squared is a parabola. Ten times the fractional part is a sawtooth.

On each step, f climbs from zero toward one.

So the tooth climbs from zero toward ten, then drops back to zero.

The sawtooth stays below ten. So x squared is below ten, and x is between negative and positive root ten, about three point one six.

So only the steps from negative four up to four can have a crossing. That's eight of them.

Each tooth is a straight line, and a line meets a parabola at most twice.

So if a tooth starts under the parabola and ends above it, they cross exactly once.

A tooth ends near ten, at the next whole number, where the parabola is that number squared.

For the steps that end at negative three, up to three, those squares are nine or less. Ten beats them: seven crossings.

The last tooth ends at four, where the parabola is sixteen.

On it, x squared equals ten x minus thirty, so the square of x minus five, plus five, is zero. Impossible!

So there are seven solutions!

One of them is zero, where the tooth starts right on the parabola, then stays above it.

Six skips x equals zero. Three forgets the negative numbers.

Eight includes the last tooth.

Nine counts the nine whole numbers from negative four to four, not the eight teeth between them.

## Common traps

Now the traps. First trap: splitting a floor over a sum.

The floor of zero point six plus zero point six is the floor of one point two: one.

But the floor of zero point six, plus the floor of zero point six, is zero plus zero. Two leftovers can add up to a whole!

Second trap: pulling a number out.

The floor of two times one point five is three. But two times the floor of one point five is just two.

Only a whole number slides out safely: the floor of x plus five is five more than the floor of x.

Third trap: rounding instead of flooring. The floor of three point nine is three, not four. A floor never rounds up.

## Last video's challenge

Before we wrap up: last video's challenge!

Look at the last jump: one step or three. So a sub n is a sub n minus one, plus a sub n minus three.

Starting values: one step, one way. Two steps, one way. Three steps: three ones, or one big jump. Two ways.

Run it: three, four, six, nine, thirteen, nineteen, twenty-eight. The answer is C!

## Your challenge

Now here's your challenge!

A positive number x, times the floor of x, is seventy. What is x? A, root seventy. B, eight point five. C, eight point seven five. D, nine. Or E, ten.

Comment your letter below. I'll post the answer in the pinned comment in a few days!

## Summary

To sum up: x equals its floor plus its fractional part.

The floor is the step you're on, and the fractional part is at least zero, and less than one.

We split x to get six point six, counted four solutions, and found seven crossings on a sawtooth.

Split it, then check that the f fits. A floor never steps right!
