# Which n Gives Exactly 21 Solutions? | AMC 10 Number Theory

## The question

This equation has exactly twenty-one solutions. Can a smaller n match that?

Here's the question. One over x plus one over y equals one over n, where n is a positive integer.

x and y are positive integers too, and their order counts.

For how many integers n up to one hundred are there exactly twenty-one solutions?

Choice A: three. B: four. C: five. D: six. E: eight.

Hi, I'm Vantee.

Take n equals two. Three and six work, six and three work, and so do four and four.

That's three solutions, and there are no others. We want every n with exactly twenty-one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: make a product

Welcome back! Let's test n equals six. First, clear the fractions.

Multiply every term by six times x times y. Six y plus six x equals x times y.

Bring everything to one side, then add thirty-six to both sides.

Now the left side is a product! x minus six, times y minus six, equals thirty-six.

One over x is only part of one over six, so x is bigger than six. Same for y.

So the first bracket can be any divisor of thirty-six. The second bracket is its partner.

One times thirty-six gives x equals seven and y equals forty-two. Each divisor gives one solution.

Thirty-six has nine divisors, so there are nine solutions. That's not twenty-one, so six is out.

The same steps work for any n. The number of solutions is the number of divisors of n squared.

## Solution 1: squares with 21 divisors

Where does the nine come from? Thirty-six is two squared times three squared.

A divisor uses zero, one or two twos, and zero, one or two threes. Three times three is nine.

So add one to each exponent, then multiply. And in a square, every exponent is even.

To make twenty-one, we need seven times three, or twenty-one alone.

Twenty-one alone means exponent twenty, so n is a prime to the tenth. The smallest is one thousand twenty-four: too big!

Seven times three means exponents six and two. So n is p cubed times q, two different primes.

## Solution 1: count them

Start with p equals two. Two cubed is eight, and eight times q is at most one hundred, so q is at most twelve.

So q is three, five, seven or eleven. That's twenty-four, forty, fifty-six and eighty-eight.

Now p equals three. Three cubed is twenty-seven, so q is at most three. But q can't be three again.

So q is two, and that gives fifty-four.

Next, five cubed is one hundred twenty-five. That's already too big.

Four plus one is five. Choice C!

## Solution 2: share the pieces

Here's another way. Cut one over six into equal pieces, and share them two to three.

That's five pieces, and each piece is one over thirty.

Two pieces make one over fifteen. Three pieces make one over ten. That's a solution!

Every solution is a sharing like this. Write its ratio in lowest terms.

Here x is six times five, over two. The two can't cancel with the five, so it must divide six.

The same goes for the three. So both ratio numbers divide n, and they share no prime.

Each prime of six goes to the first number, the second, or neither. Three times three is nine ways!

Now take twenty-four. It has three twos: the first number takes one to three, or the second does, or neither.

Three plus three plus one is seven ways. The prime three has three ways. Seven times three is twenty-one!

Splitting twenty-one gives the same two shapes as before, and the same five numbers!

Use the product to count solutions fast. Use sharing to see where they come from.

## Common traps

Choice A: three. That stops at twenty-four, forty and fifty-six. It misses fifty-four and eighty-eight.

Choice B: four. That finds every eight times q, but forgets fifty-four.

Choice D: six. You'd get that if q could be nine, so seventy-two gets in. But nine isn't prime.

Seventy-two is two cubed times three squared. That gives seven times five, or thirty-five solutions.

Choice E: eight. That adds seventy-two, eight and twenty-seven. But a prime cubed alone gives only seven solutions.

## Your turn: a variant

Your turn! Same equation, and n still goes up to one hundred.

For how many of those n are there exactly twenty-seven solutions?

Pause the video, and split twenty-seven into odd factors!

*(Pause and try it: 5 s countdown)*

Twenty-seven alone means exponent twenty-six, so n is a prime to the thirteenth. Far too big!

Nine times three means exponents eight and two. So n is p to the fourth times q.

Sixteen times three or five gives forty-eight and eighty. Eighty-one times two is too big.

Three times three times three means three different primes: thirty, forty-two, sixty-six, seventy and seventy-eight.

Two plus five is seven!

## Recap

Turn the equation into a product, and every solution becomes a divisor of n squared.

Then the exponents tell you exactly which n to count.

Happy solving!
