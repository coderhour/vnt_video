# Subsets of 1 to 20 With No Doubles

## The question

Over a million subsets. One rule splits them into ten tiny puzzles.

Take the numbers one, two, three, and so on, up to twenty.

How many subsets have no two numbers where one is exactly twice the other?

The empty set counts too. Here are your five choices.

Hi, I'm Vantee.

A banned pair is a number and its double, like three and six, or ten and twenty.

But three and twelve together are fine. Twelve is four times three, not twice.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: chains and lists

Welcome back! Let's sort the numbers into doubling chains.

Start at one and keep doubling: one, two, four, eight, sixteen. Thirty-two is too big.

Start at three: three, six, twelve. Start at five: five, ten, twenty.

After that, seven and fourteen, and nine and eighteen.

The odd numbers from eleven to nineteen have no double up to twenty. They stand alone.

Every number is an odd number doubled some times, so it lands in exactly one chain.

A number and its double always sit side by side in the same chain.

So different chains never clash. Each chain is its own tiny puzzle, ten in all.

Inside a chain, the rule becomes: never pick two neighbors.

A loner like eleven: take it or leave it. Two ways.

Seven and fourteen: nothing, just seven, or just fourteen. Three ways.

Three, six, twelve: nothing, three, six, twelve, or three with twelve. Five ways.

Now the long chain, one to sixteen. Let's make a list by size.

Picking nothing is one way. Picking one number gives five ways.

Pairs with a gap: one with four, eight or sixteen. Two with eight or sixteen. Four with sixteen.

That's six pairs. And one triple: one, four and sixteen.

One plus five plus six plus one is thirteen ways.

Choices in different chains don't affect each other, so we multiply.

Thirteen for the long chain. Five and five for the two chains of three.

Three and three for the two chains of two. And two for each of the five loners: thirty-two.

Thirteen times twenty-five is three hundred twenty-five.

Times nine is two thousand, nine hundred twenty-five.

Times thirty-two is ninety-three thousand, six hundred! Choice D.

## Solution 2: the Fibonacci shortcut

Listing gets slow for long chains. Here's a faster way to count a chain.

Ask one question: is the LAST number in the chain picked?

If it's out, we just count the chain without it.

If it's in, its neighbor must be out, so we count the chain two shorter.

So each count is the sum of the two before it. One number: two ways. Two numbers: three.

Then two plus three is five, three plus five is eight, and five plus eight is thirteen.

These are the Fibonacci numbers! And thirteen matches our list for one to sixteen.

When would you pick this one? Whenever a chain is too long to list by hand.

## Common traps

Choice A is twenty-seven thousand, six hundred forty-eight.

That's what you'd get taking at most one number per chain: six, four, four, three, three, thirty-two.

But one with four, or three with twelve, is allowed. Choice A misses those sets.

Choice B, forty-six thousand, eight hundred, is exactly half the answer.

That's what you'd get if you left one loner out: two to the fourth, not two to the fifth.

Choice C, seventy-two thousand, needs the long chain to give ten ways, not thirteen.

That's what you'd get if you only counted pairs that skip one, like one and four.

Choice E is double the answer. That's one loner too many: two to the sixth.

## Your turn: one to fifteen

Your turn! How many subsets of one to fifteen have no number with its double?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## One to fifteen: the answer

The chains: one, two, four, eight. Three, six, twelve. Five, ten. Seven, fourteen.

Nine, eleven, thirteen and fifteen stand alone.

Eight ways for the chain of four. Then five, three and three. Then two to the fourth, sixteen.

Eight times five is forty. Times nine is three hundred sixty.

Times sixteen is five thousand, seven hundred sixty!

## Recap

Here's the big idea. Split the numbers into chains where only neighbors clash.

Count each chain like a row with no two neighbors, using the Fibonacci numbers.

Then multiply the chains together.

See you at the next one!
