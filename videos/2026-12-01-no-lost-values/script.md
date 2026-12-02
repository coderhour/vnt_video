# Apply f Twice, Lose No Values: How Many?

## The question

Send all five numbers to the same spot, and this function passes the test.

Here's an AMC 10-style counting question.

How many functions f, from the set one to five to itself, have this property?

Look at the list f of f of one, through f of f of five.

It has as many different values as the list f of one, through f of five.

Choice A: one hundred twenty. Choice B: one hundred ninety-six.

Choice C: one thousand one hundred eighty-five. Choice D: one thousand three hundred five.

Choice E: three thousand one hundred twenty-five.

Hi, I'm Vantee.

Each number from one to five gets an output, also from one to five.

Applying f a second time must not lose any of the different values.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Shuffle the values

Let's call the outputs of f its values. Say there are k of them.

Where does f of f of x come from? First, x goes to a value. Call it y.

Then f sends y somewhere. So the second list is f applied to the values.

k values go in, so at most k different answers come out.

To keep all k, f must send the values to k different places.

Those places are values too, because every output is a value.

So f must shuffle its own values among themselves!

Here, the values are one and two, and f swaps them. Both survive. It passes!

Here, the values are two and three, but both go to three. Two is lost. It fails!

And any shuffle works, because every value comes back after the second step.

Now let's make a list by the number of values.

One value: five ways to pick it, and everything points there. That's five.

Two values: ten ways to pick them, and two ways to shuffle them.

The shuffle already hits both values, so the other three numbers may pick either one.

That's two times two times two, which is eight. Ten times two times eight is one hundred sixty.

Three values: ten ways to pick, six shuffles, and three times three for the other two numbers.

Ten times six times nine is five hundred forty.

Four values: five ways, twenty-four shuffles, four choices for the last one. Four hundred eighty.

Five values: all five numbers get shuffled. That's one hundred twenty.

Now add: five, one hundred sixty, five hundred forty, four hundred eighty, and one hundred twenty.

That's one thousand three hundred five. The answer is D!

## Solution 2: Loops and tails

Now let's draw the arrows. Every number sends one arrow to its output.

The shuffled values chase each other around in loops.

Every other number is a tail, and its arrow lands right on a loop.

An arrow may never land on a tail. Two steps later, that value would be lost.

So let's count pictures by the number of tails.

No tails: all five sit in loops. That's the one hundred twenty one-to-one functions.

One tail: five ways to pick it, twenty-four shuffles of the other four, and four places to point.

That's four hundred eighty again, and the other cases match too.

Use this picture when a problem applies the same function again and again.

## Common traps

Choice A, one hundred twenty, counts only the one-to-one functions.

Those pass, but so does sending everything to one spot.

Choice B, one hundred ninety-six, is what you'd get if f had to keep each value fixed.

Same table, but with one way instead of the shuffle: five, eighty, ninety, twenty, one. But f may shuffle values, not only freeze them.

Choice C, one thousand one hundred eighty-five, is our total minus one hundred twenty.

That's what you'd get by leaving out the one-to-one functions. But they pass too!

Choice E, three thousand one hundred twenty-five, is five to the fifth: every function, no rule.

## Your turn: a variant

Your turn! Same rule, but now f goes from the set one to four, to itself.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

One value: four ways. Two values: six ways, times two shuffles, times two times two. Forty-eight.

Three values: four ways, times six shuffles, times three. That's seventy-two.

Four values: twenty-four shuffles.

Four plus forty-eight plus seventy-two plus twenty-four is one hundred forty-eight!

## Recap

Remember: if a second step loses no values, f must shuffle its own values.

So pick the values, pick the shuffle, then send every other number to a value.

Keep that pencil moving!
