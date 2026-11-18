# AMC 10 Core Formula: Divisors and Trailing Zeros

## The formula

Twenty-five factorial has two tens inside: ten and twenty. So two zeros? It ends in SIX.

I'm Vantee. One formula counts them, no multiplying.

## Divisors in a minute

First, a quick recap of divisors. Write the number with primes: two hundred is two cubed times five squared.

Each divisor picks zero to three twos and zero to two fives: a four-by-three grid, twelve divisors.

Add one to each exponent, and multiply!

Now look at the zeros. Two hundred has three twos and two fives. That's two pairs of a two and a five.

## Trailing zeros

Each pair makes a ten, and each ten makes a zero at the end.

Trailing zeros show up again and again on the AMC 10.

In n factorial, every second number is even, but only every fifth has a five. The fives run out first.

So the zeros equal the number of fives. Here's the formula.

n over five, plus n over twenty-five, plus n over one hundred twenty-five, and so on.

Round each one DOWN, and stop when the power of five is bigger than n.

Swap five for any prime p, and the same sum counts the copies of p in n factorial.

Check with twenty-five factorial. Twenty-five over five is five. Twenty-five over twenty-five is one.

Five plus one: six zeros! So where did the tens trick go wrong? Let's see.

## Why it's true

Let's line up one to thirty, and count the fives inside thirty factorial.

Only multiples of five have a five: five, ten, fifteen, twenty, twenty-five and thirty.

Give each one a five block. That's thirty over five: six blocks in the bottom row.

But twenty-five is five times five. It hides a second five, so it gets a second block on top.

That second row counts the multiples of twenty-five. Thirty over twenty-five: just one.

Count the blocks row by row: six, plus one. Seven fives!

One hundred twenty-five would get a third block, in a third row. Each row is one term of the formula.

Thirty factorial has far more twos: the fifteen even numbers alone give fifteen. So seven pairs: seven zeros.

So the formula isn't magic. Counting tens misses fives like five and fifteen. The rows count every five.

## Example 1: 125 factorial

Example one. How many zeros are at the end of one hundred twenty-five factorial?

Which formula? Trailing zeros, so count the fives. One hundred twenty-five over five is twenty-five.

Over twenty-five is five. And one hundred twenty-five is five cubed, so over one hundred twenty-five is exactly one.

Twenty-five plus five plus one: thirty-one zeros!

Stop after the bottom row, and you would get just twenty-five.

## Example 2: exactly ten zeros

Example two is AMC 10-style. What is the smallest n for which n factorial ends in exactly ten zeros?

Choices: forty, forty-five, forty-nine, fifty, or fifty-five.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Let's run it backwards. Ten zeros means ten fives. Ten times five is fifty, so try fifty first.

Fifty over five is ten. Fifty over twenty-five is two. That's twelve fives: too many!

Fifty is a multiple of twenty-five, so it adds two fives at once. Step back to forty-five.

Forty-five over five is nine. Over twenty-five, rounded down, is one. Nine plus one: ten!

The count only changes at multiples of five. So forty-four has the same count as forty.

For forty, eight plus one is nine zeros. So the smallest n is forty-five!

Forty-nine also ends in ten zeros, but it isn't the smallest.

Fifty has twelve, and fifty-five has eleven plus two: thirteen.

## Example 3: square divisors

Example three, a challenge. How many positive divisors of ten factorial are perfect squares?

Choices: fifteen, twenty-four, thirty, thirty-six, or two hundred seventy.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Both formulas team up! First, the twos in ten factorial: ten over two is five, over four is two, over eight is one.

Five plus two plus one equals eight. So ten factorial has eight twos.

Threes: ten over three is three. Ten over nine is one. That's four threes. Fives: two. Sevens: one.

So ten factorial is two to the eighth, times three to the fourth, times five squared, times seven.

Squaring a number doubles every exponent. So a perfect square has only even exponents.

Twos: zero, two, four, six or eight. Five choices. Threes: zero, two or four. Three choices.

Fives: zero or two, two choices. Sevens: only zero, one choice.

Five times three times two times one: thirty square divisors!

All the divisors would be nine times five times three times two: two hundred seventy.

Forget the third two in eight, and you'd use two to the seventh. Four times three times two: twenty-four.

Think ten factorial has ten twos, and you'd get thirty-six. Miss one five, and you'd get fifteen.

## Common traps

Now the traps. Trap one: rounding up. Forty-nine over twenty-five is almost two.

But only one multiple of twenty-five fits below forty-nine. Round DOWN: one, not two.

Trap two: thinking every count of zeros happens. Twenty-four factorial ends in four zeros.

Twenty-five brings two fives at once, so twenty-five factorial jumps to six. No factorial ends in exactly five zeros!

Trap three: using the fives rule on a product that isn't a factorial. Count the twos there too.

Multiply the odd numbers from one to twenty-five. There are fives, but not a single two. No zeros at all!

## Pro tip

Pro tip: keep dividing the last answer by five, rounding down.

One thousand gives two hundred, then forty, then eight, then one.

Add them up: one thousand factorial ends in two hundred forty-nine zeros!

## Last video's challenge

Before we wrap up: last video's challenge!

Two random numbers make one dart. The board is a two by three rectangle, area six. Not a square!

The misses, where x plus y is at least three, make a triangle with legs two and two: area two.

So the hits have area four. Four over six is two thirds. The answer is C!

## Your challenge

Now here's your challenge!

What is the largest whole number k for which six to the k divides twenty factorial? A, three. B, six. C, eight. D, eighteen. Or E, twenty-six.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: for divisors, add one to each exponent and multiply. For zeros, count the fives, row by row.

We counted one hundred twenty-five factorial, ran it backwards to forty-five, and split ten factorial into primes.

Fives make the zeros. See you next time!
