# When Does f(f(x)) = x by Luck? | AMC 10 Expected Value

## The question

The tempting answer is one. It's wrong.

It forgets the numbers that leave, and still get home!

Here's an AMC 10-style question. A function f goes from the set one to four, to itself.

It's chosen at random, with all two hundred fifty-six functions equally likely.

What is the expected number of x with f of f of x equal to x?

Choice A: one. Choice B: five over four. Choice C: three over two.

Choice D: seven over four. Choice E: two.

Hi, I'm Vantee.

Draw f as arrows, one out of each number. Our rule says: after two jumps, you're back where you started.

In this picture, one, two and three get home. Four lands on two, so it doesn't.

Expected number means the average count of these good numbers, over all the functions.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One number at a time

Four numbers at once is a lot. So let's watch only number one.

Its arrow has four equally likely targets. Way one: it points to itself, and both jumps stay home.

That has chance one over four.

Way two: it points to some other number, like two. Then the arrow from two must point back to one.

Three of the four targets are other numbers. So the chance to leave is three over four.

The arrow back is its own fair pick, with four targets too. Chance one over four.

We need both, so multiply: three over four times one over four is three over sixteen.

Let's put both ways in one square. Each row is one target for number one's arrow.

The top row is target one. Number one is home, so color the whole row green.

In each other row, the cells are the next arrow's targets. Only one of the four is home.

Four green cells plus three more: seven out of sixteen. That's number one's chance to be good!

Number one isn't special. Two, three and four have the same chance.

Give each good number one point. Then each number earns seven over sixteen of a point, on average.

Add up four of them: twenty-eight over sixteen. Divide top and bottom by four.

The expected number is seven over four. The answer is D!

## Solution 2: Count all 256

But wait. If one and two swap, they're good together. Is it still okay to add?

Let's check by counting every good number, in all two hundred fifty-six functions.

First, the numbers that point to themselves. Lock the arrow from one onto itself.

The other three arrows are free. Four times four times four is sixty-four functions.

Any of the four numbers can do this. Four times sixty-four is two hundred fifty-six good numbers.

Next, the swaps. How many pairs can swap?

One pairs with two, three or four. Two pairs with three or four. Three pairs with four. Six pairs!

Lock both arrows of a pair. The other two arrows are free: four times four, sixteen functions.

Each swap makes TWO good numbers. So six times sixteen times two is one hundred ninety-two.

Altogether, that's four hundred forty-eight good numbers, shared by two hundred fifty-six functions.

Divide both by sixty-four, and we get seven over four again! So adding was fine.

When would you pick this one? As a double check. Watching one number is quicker.

## Common traps

Choice A, one, counts only the numbers that point to themselves. It misses every swap.

Choice B, five over four, lets number one swap with only one partner. But it has three.

Choice C, three over two, is what you'd get if you used only two of those partners.

Choice E, the number two, is what you'd get if no two arrows could share a target.

Then the arrow back would have three targets, not four. But in a function, sharing is allowed!

## Your turn: a variant

Your turn! Now f goes from the set one to five, to itself, again chosen at random.

What is the expected number of x with f of f of x equal to x this time?

Pause here, work it out, then comment what you got!

*(Pause and try it: 5 s countdown)*

Watch one number. It points to itself with chance one over five.

Or it leaves, four over five, and comes back, one over five. That's four over twenty-five.

One over five is five over twenty-five. So together, nine over twenty-five.

Five numbers times nine over twenty-five is forty-five over twenty-five. That's nine over five!

## Recap

For an expected count, find each item's chance of being counted, then add up the chances.

That works even when the items are linked, like our swaps.

Now go and try that variant again without me!
