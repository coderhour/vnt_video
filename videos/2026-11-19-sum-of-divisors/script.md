# AMC 10 Core Formula: Sum of Divisors

## The formula

The divisors of twenty-eight add up to fifty-six. That's EXACTLY double. Is that luck?

Hi, I'm Vantee.

## What it says

This isn't luck. Divisor sums show up again and again on the AMC 10.

First, write the number with primes: p to the a, times q to the b.

Make one bracket per prime: one plus p plus p squared, all the way up to p to the a.

Make the same bracket for q, and for any other prime, then multiply them all. That's the sum of all the divisors!

Check with twenty-eight. It's four times seven, so two squared times seven.

The twos bracket: one plus two plus four, seven. The sevens bracket: one plus seven, eight.

Seven times eight is fifty-six. Just like the divisor list!

Two rules: p and q are different primes, and every bracket starts at one.

## Why it's true

Why does it work? Let's lay out every divisor of thirty-six.

Thirty-six is two squared times three squared.

A divisor picks how many twos, zero to two, and how many threes, zero to two.

Powers of two go down the side: one, two, four. Powers of three go across: one, three, nine.

Each cell is its row times its column: one, three, nine; two, six, eighteen; four, twelve, thirty-six.

That's all nine divisors, each exactly once.

Now add the top row: one plus three plus nine is thirteen.

The second row is the top row doubled: two times thirteen. The third row is four times thirteen.

So the whole grid is one plus two plus four, times thirteen. Seven times thirteen: ninety-one!

And thirteen is one plus three plus nine. The sum is just the two brackets multiplied.

Multiply out the brackets, and you get every row times every column: each cell once.

So the formula isn't magic. It's the divisor grid, added up row by row.

## Example 1: forty-five

Example one. What is the sum of all positive divisors of forty-five?

Which formula? The divisor sum. Primes first: forty-five is nine times five, so three squared times five.

The bracket for three: one plus three plus nine, thirteen. The bracket for five: one plus five, six.

Thirteen times six: seventy-eight!

## Example 2: thirty-one times

Example two. The divisors of n add up to thirty-one times the sum of its ODD divisors.

What is the largest power of two that divides n?

The choices are eight, fifteen, sixteen, thirty-one and thirty-two.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Write n as a power of two times an odd number: n is two to the k, times m, and m is odd.

Picture the divisor grid. Powers of two go down the side, the divisors of m go across.

The top row has no twos. So it's exactly the odd divisors!

Each row below is the top row times a power of two, so the whole sum is the bracket of twos, times the top row.

We're told the whole sum is thirty-one times the top row. So the bracket of twos is thirty-one.

One plus two is three, plus four is seven, plus eight is fifteen, plus sixteen is thirty-one!

So the bracket stops at sixteen. The largest power of two is sixteen: choice C!

Thirty-one is the total of the bracket, not a power of two. And thirty-two has one extra factor of two.

Stop at eight, and the bracket is only fifteen. Fifteen isn't even a power of two.

## Example 3: run it backwards

Example three, a challenge. For how many positive integers n do the divisors add up to seventy-two?

Choices: three, four, five, six, or seven.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Let's run the formula backwards. The divisor sum is a product of brackets, one per prime.

So seventy-two must split into brackets, each from a DIFFERENT prime.

Brackets from a square or higher power, up to seventy-two, are seven, thirteen, fifteen, thirty-one, forty, fifty-seven and sixty-three.

None of those divides seventy-two. So every bracket is one plus a prime.

The divisors of seventy-two that are one more than a prime are three, four, six, eight, twelve, eighteen, twenty-four and seventy-two.

A single bracket: seventy-two itself. Seventy-one is a prime, so n is seventy-one!

Two brackets: three times twenty-four, four times eighteen, six times twelve. That's forty-six, fifty-one and fifty-five.

Eight times nine fails: nine is eight plus one, and eight isn't a prime.

Three brackets: three times four times six. That's two times three times five, so thirty!

Three times three times eight fails too: both threes need the prime two.

Four brackets would be at least three times four times six times eight. Way too big.

So five numbers work: seventy-one, forty-six, fifty-one, fifty-five and thirty. The answer is C!

Forget the lone prime seventy-one, and you'd get four. Count only the two-bracket splits: three.

Six or seven? You'd get those by also counting a fake split: eight times nine, or three times three times eight.

## Common traps

Now the traps. Trap one: adding the brackets instead of multiplying.

For thirty-six, seven plus thirteen is twenty. But the grid adds up to ninety-one!

Trap two: forgetting the one in each bracket. Two plus four, times three plus nine, is only seventy-two.

The one is the zero choice. Without it, the grid loses its top row and left column.

Trap three: divisors LESS than n. Subtract n at the end: ninety-one minus thirty-six is fifty-five.

## Pro tips

Pro tip: a bracket of twos is one less than the next power of two.

One plus two plus four plus eight plus sixteen is thirty-one, one less than thirty-two.

Remember twenty-eight? A number whose divisors add up to double itself is called perfect.

## Summary

To sum up: write n with primes, make one bracket per prime, and multiply the brackets.

Remember the three examples: forty-five, the twos bracket of thirty-one, and seventy-two run backwards.

One bracket per prime, then multiply. Now go add up some divisors!
