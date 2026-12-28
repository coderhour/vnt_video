# 3^n + n^3: When Does 7 Divide It?

## The question

Three to the sixth, plus six cubed. Does seven divide the total?

Guess now, before you do any dividing!

Let n be any integer from one to one hundred.

For how many of them is three to the n, plus n cubed, divisible by seven?

The choices are twelve, fourteen, fifteen, sixteen, and eighteen.

Hi, I'm Vantee.

Seven divides the total exactly when the two remainders add up to a multiple of seven.

Test n equals six. Seven hundred twenty-nine leaves one, and two hundred sixteen leaves six.

One plus six is seven, so six works. That's our first match!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Mark the matches

Let's follow each side on its own, and keep only the remainders.

Start with three to the n. Three leaves three, and nine leaves two.

Each step, multiply by three and keep the remainder: three, two, six, four, five, one.

After one comes three again. So this loop has SIX steps.

Now look at n cubed. Here, we can swap n for its own remainder.

The part we drop only adds multiples of seven. So this side repeats every SEVEN steps.

One leaves one. Two cubed is eight, which leaves one, and twenty-seven leaves six.

Sixty-four leaves one, and one hundred twenty-five leaves six.

Two hundred sixteen leaves six, and seven cubed leaves zero.

One side repeats every six, and the other every seven. When do both start over together?

At their least common multiple, forty-two. So let's check one block of forty-two numbers.

Write one to forty-two in rows of seven. Each column keeps its own n cubed remainder.

Now run the loop for three to the n along the rows, and mark every pair that adds to seven.

First we get six. Then nine, twelve, fifteen, twenty-four, and thirty-nine.

That's six matches in one block.

How many blocks fit in one hundred? Two full blocks reach eighty-four.

Two times six is twelve matches. But sixteen numbers are still left over.

They start a new block, so eighty-five acts like one, and one hundred acts like sixteen.

Up to sixteen, the matches are six, nine, twelve, and fifteen. That's four more.

Twelve plus four is SIXTEEN!

## Solution 2: Find the partners

Could we skip most of that list? Look at the cubes: they only leave one, six, or zero.

To reach seven, a one needs a six, and a six needs a one.

A zero would need another zero, but a power of three is never a multiple of seven.

In our loop, six and one sit at steps three and six. So n must be a multiple of THREE!

Let's put those in a table. The rows are steps three and six. The columns are remainders of n.

Gaps in a row run from six to thirty-six, never a multiple of seven. So no column repeats.

Step three gives six, so the cube must leave one. That's columns one, two, and four.

Step six gives one, so the cube must leave six. That's columns three, five, and six.

Six per block again! Three full blocks reach one hundred twenty-six, with eighteen matches.

But one hundred eight and one hundred twenty-three are too big. Eighteen minus two is sixteen!

Pick this way when one side leaves only a few different remainders.

## Common traps

Choice A: twelve counts only the two full blocks. It forgets the last sixteen numbers.

Choice B: fourteen is what you'd get from a rate, six out of every forty-two.

For one hundred numbers, that's a bit over fourteen. But matches aren't evenly spread.

Choice C: fifteen is what you'd get if you missed one match, like ninety-nine near the end.

Choice E: eighteen is three full blocks. That would run all the way to one hundred twenty-six.

## Your turn: a variant

Your turn! Now n runs from one to FIFTY, and we divide by FIVE.

For how many n is two to the n, plus n cubed, divisible by five?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Two to the n loops in four steps: two, four, three, one.

The cubes repeat every five steps: one, three, two, four, zero.

So one block is the least common multiple of four and five. That's twenty numbers.

Look for pairs that add to five. In one block, those are three, four, six, and seventeen.

Two blocks reach forty, with eight matches. That leaves ten more numbers.

Up to ten, we get three, four, and six again. Eight plus three is ELEVEN!

## Recap

When two loops run together, the pattern starts over at their least common multiple.

Count one block, multiply by the full blocks, then check the leftovers.

Now go try the variant again without me!
