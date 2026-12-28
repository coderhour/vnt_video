# How Often Do n²+1 and (n+1)²+1 Share a Factor? | AMC 10 GCD

## The question

Seven squared plus one, and eight squared plus one: fifty and sixty-five. Both share five!

Hi, I'm Vantee.

Today's AMC 10-style question: for how many positive integers n, up to one hundred,

is the G C D of n squared plus one and n plus one, all squared, plus one, greater than one?

Choice A: ten. Choice B: nineteen. Choice C: twenty. Choice D: twenty-one. Choice E: forty.

The G C D is the biggest number dividing both. Bigger than one means they share a factor.

For n equals one, we get two and five. They share nothing, so n equals one fails.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: shrink the pair

Welcome back! Call the shared factor d. One rule does all the work.

If d divides two numbers, it divides their difference, and any multiple of each.

Three divides fifteen and nine. So it divides the difference, six, and thirty, twice fifteen.

First, expand. n plus one, all squared, plus one, is n squared plus two n plus two.

Subtract n squared plus one. What's left is two n plus one.

So d divides two n plus one, the gap between our two numbers.

Now knock out the n squared. Double n squared plus one: two n squared plus two.

Multiply the gap by n: n times two n plus one is two n squared plus n.

Subtract. The two n squared cancels, and two minus n is left. So d divides n minus two.

Last knockout: take two n plus one, minus two times n minus two.

Two n plus one, minus two n, plus four, is five! So d divides five.

Five is prime, so a shared factor bigger than one must be five.

And five divides n minus two. So n is two, seven, twelve, and so on, every five.

Check n equals two: five and ten. Both are multiples of five!

Does every n in that list work? Write n as two plus five k.

Then n squared plus one is five plus multiples of five. The gap is five plus ten k.

So both numbers are multiples of five. Every one works!

Now count. k starts at zero, which gives n equals two.

The biggest value of n is ninety-seven, which is two plus five times nineteen.

So k runs from zero to nineteen. That's twenty values!

The answer is twenty, choice C!

## Solution 2: the times-four trick

Here's a faster way to reach five. Multiply n squared plus one by four: four n squared plus four.

Now take the gap, two n plus one, times two n minus one. That's four n squared minus one.

So four n squared plus four is that product, plus five.

d divides the gap, so it divides the product. Then d must divide the leftover five!

It works backwards too: if five divides the gap, it divides four n squared plus four, so also n squared plus one.

Now count with the gap. Five goes into two n plus one, and two n plus one is always odd.

So two n plus one is an ODD multiple of five: five, fifteen, twenty-five, and so on.

Two n plus one goes up to two hundred one. The last one that fits is one hundred ninety-five, five times thirty-nine.

From one to thirty-nine, there are twenty odd numbers. Twenty again!

When would you pick this one? When the gap is two n plus one, times four lines everything up fast.

## Common traps

Choice B, nineteen, is what you'd get if you forgot k equals zero. But n equals two counts!

Choice D, twenty-one, is what you'd get rounding one hundred minus two, over five, up to twenty, then adding one.

But the last value of n is ninety-seven, exactly nineteen steps from two. So it's nineteen plus one.

Choice A, ten, is what you'd get counting odd multiples of five up to one hundred.

That mixes up n and two n plus one.

Choice E, forty, is what you'd get if you only checked that n squared plus one is a multiple of five.

But n equals three gives ten and seventeen. They share nothing! Both numbers need the five.

And careful: one hundred over five is twenty too. That counts five, ten, fifteen: the wrong list, a lucky match!

## Your turn: a variant

Your turn! For how many integers n, from one to two hundred,

is the G C D of n squared plus four and n plus one, all squared, plus four, bigger than one?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Same moves. The gap is two n plus one again.

Double n squared plus four, minus n times the gap, leaves eight minus n. So d divides n minus eight.

Two n plus one, minus two times n minus eight, is seventeen. Seventeen is prime, so d is seventeen.

Check n equals eight: sixty-eight and eighty-five. So n is eight, twenty-five, forty-two, and so on.

The last is one hundred ninety-five, eight plus seventeen times eleven. That's twelve values!

## Recap

When two numbers share a factor, subtract and combine them until only a plain number is left.

The shared factor must divide that number. Then count the n that fit the pattern.

Keep that pencil moving!
