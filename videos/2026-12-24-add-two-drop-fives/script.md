# Sum of a Remainder List | AMC 8-Style Level 4

## The question

Add two numbers, divide by five, keep the leftover. Now repeat!

Hi, I'm Vantee.

Here's an AMC 8-style question. A list starts with one, then two.

To get each new number, add the two before it, divide by five, and keep the remainder.

What is the sum of the first hundred numbers in the list?

Is it one hundred sixty, one hundred ninety-nine, two hundred, two hundred one, or two hundred fifty?

Let's build a few. One plus two is three. That's less than five, so the remainder is three.

Next, two plus three is five. Nothing is left over, so the fourth number is zero.

And so on. We want the first hundred numbers, all added up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: find the repeat

Welcome back! Let's write out more of the list and look for a pattern.

So far we have one, two, three, then zero. Three plus zero is three, and zero plus three is three again.

Three plus three is six, which leaves one. Three plus one is four.

One plus four is five, so we get zero. Four plus zero is four. That's ten numbers.

The same rule gives the next ten: four, three, two, zero, two, two, four, one, zero, one.

Now look! Zero plus one is one, and one plus one is two. We're back to one, two!

Each number depends only on the two before it. So the same twenty numbers repeat forever.

Let's add one block of twenty. The first ten numbers add up to twenty-one.

The next ten add up to nineteen. Together, that's forty.

A hundred numbers make exactly five blocks of twenty. So the sum is five times forty…

It's two hundred. Choice C!

## Solution 2: pair up the block

Here's a neat way to see that forty. Put the second ten right under the first ten.

One sits over four. Two sits over three. Three sits over two. And zero sits over zero.

Every column adds up to five, except two columns of zeros. That's eight fives, or forty!

Is that luck? No. Each new column is the two columns before it, added up, with some fives taken away.

The first two columns both make five. So every column after them makes a multiple of five too.

And two remainders are at most four each, so together they can only make zero or five.

So each block adds up to forty, and five blocks make two hundred again.

When would you pick this one? When a long block splits into two matching halves.

## Common traps

Choice B, one hundred ninety-nine, leaves out the very first number, the one.

Choice D, two hundred one, adds one number too many. The next number after our hundred is a one.

Choice A, one hundred sixty, is what you'd get if you added only four blocks. That's just eighty numbers.

Choice E, two hundred fifty, is what you'd get if you forgot the zeros.

One, two, three and four come up equally often, averaging two and a half. A hundred of those make two hundred fifty.

But zero comes up just as often as each of them, and that pulls the average down to two.

## Your turn: a new start

Your turn! Same rule, but now the list starts with one, then three.

What is the sum of its first fifty numbers?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## A new start: the answer

One plus three is four. Three plus four is seven, which leaves two. Four plus two is six, which leaves one.

Then two plus one is three. One, three again! So this list repeats after just four numbers.

One plus three plus four plus two is ten. Fifty is twelve blocks of four, with two numbers left.

Twelve blocks make one hundred twenty. The last two numbers, one and three, add four more…

One hundred twenty-four. Great work!

## Recap

The big idea: when each number depends on the two before it, watch for the same pair to return.

Then add up one block, and count how many blocks you need.

Keep hunting for loops, and I'll see you soon!
