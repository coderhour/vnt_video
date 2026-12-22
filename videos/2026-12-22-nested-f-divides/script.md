# When Does n Divide f(f(n))? | AMC 10 Number Theory

## The question

The tempting answer is four. It's wrong, and the trap hides in the second f.

Hi, I'm Vantee.

Let f of x equal x squared minus six x plus eight.

For how many integers n from one to one hundred is f of f of n divisible by n?

Choice A: four. Choice B: six. Choice C: eight.

Choice D: twelve. Choice E: twenty-four.

f of f of n means: put n into f, then put that answer into f again.

We want every n where n goes into that final number evenly.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Factor and Expand

Try n equals three. f of three is nine minus eighteen plus eight, which is negative one.

Then f of negative one is one plus six plus eight, which is fifteen.

Fifteen divided by three is five. So three works!

Now n equals five. f of five is three, and f of three is negative one.

Five doesn't go into negative one evenly, so five fails.

Testing all one hundred numbers is too slow. Let's find the pattern.

First, factor f. Which two numbers multiply to eight and add to negative six?

Negative two and negative four. So f of x is x minus two, times x minus four.

Put in f of n for x: f of f of n is f of n, minus two, times f of n, minus four.

f of n, minus two, is n squared minus six n plus six.

And f of n, minus four, is n squared minus six n plus four.

Let's multiply the two brackets in a grid, and watch for the letter n.

Every term has an n in it, except one: six times four, which is twenty-four.

All together: n to the fourth, minus twelve n cubed, plus forty-six n squared, minus sixty n, plus twenty-four.

The first four terms each have an n, so pull it out.

So f of f of n is n times something, plus twenty-four.

n always divides the n times something part.

Taking away a multiple of n never changes whether n divides a number.

So n divides f of f of n exactly when n divides twenty-four.

Check: three goes into twenty-four, but five doesn't. That matches our tests!

Now list the divisors of twenty-four in pairs.

One and twenty-four, two and twelve, three and eight, four and six.

That's eight divisors, and every one is at most one hundred.

So the answer is eight, choice C!

## Solution 2: Pretend n Is Zero

Here's a faster way: think about remainders when you divide by n.

Any multiple of n leaves remainder zero, so for remainders, n acts just like zero.

Look at f of n. The part n squared minus six n is a multiple of n.

So f of n leaves the same remainder as f of zero, which is eight.

Feed it into f again. Now it acts just like f of eight.

f of eight is sixty-four minus forty-eight plus eight, which is twenty-four.

So again, n must divide twenty-four. Same answer, eight. The shortcut: work out f of f of zero.

When would you pick this one? When f is nested three or four deep, and expanding gets huge.

## Common traps

Choice A, four, stops after one step. It counts the divisors of f of zero, which is eight.

But there are two f's, so we need f of f of zero, which is twenty-four.

Choice E, twenty-four, is the number n must divide, not how many n work.

Choice B, six, is what you'd get if you skipped one and twenty-four as too obvious.

But one divides every whole number, and twenty-four divides itself. Both count.

Choice D, twelve, is just one value of n that works, not how many there are.

## Your turn: a variant

Your turn. Let g of x equal x squared minus three x plus ten.

For how many integers n from one to fifty is g of g of n divisible by n?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Plug in zero: g of zero is ten.

Then g of ten is one hundred minus thirty plus ten, which is eighty.

So n must divide eighty.

Pairs: one and eighty, two and forty, four and twenty, five and sixteen, eight and ten.

That's ten divisors. But watch the range: eighty is bigger than fifty!

So only nine of them count. The answer is nine.

## Recap

When you divide by n, n acts like zero. So plug in zero, and n must divide what comes out.

Here, f of f of zero is twenty-four, and twenty-four has eight divisors.

Then check the range before you count.

You have got this!
