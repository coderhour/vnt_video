# The Decimal Tape | AMC 10-Style Level 4

## The question

A printer prints a decimal, one digit at a time.

Will the paper stop, or will it roll forever?

The printer gets one over n, plus one over n plus two.

Here n is a whole number from one to one thousand.

For how many of those numbers is the sum a terminating decimal? That means its digits stop.

The choices are one, two, three, four and five.

Hi, I'm Vantee.

Let's test n equals three. One over three plus one over five is eight over fifteen.

That's zero point five three three three, and so on. The paper never stops, so three doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Friendly numbers

Welcome back! First, when does a decimal stop?

Stopping means we can write it over ten, or one hundred, or one thousand, and so on.

Those numbers are built from twos and fives only.

So simplify the fraction first. If its bottom has only twos and fives, the decimal stops.

Any other prime left in the bottom, like three or seven, makes it run forever.

Now a surprise. One over three runs forever, and so does one over six.

But add them, and you get exactly one over two. The three disappears!

Could a bad prime disappear in our sum too? Let's check.

Our sum has n plus n plus two on top, and n times n plus two on the bottom.

Say three divides one of the two numbers, n or n plus two.

Multiples of three are three apart. Ours are only two apart, so three can't divide both.

The top adds one multiple of three and one number that isn't. So three doesn't divide the top.

Nothing on top can cancel that three. It's stuck, and the paper rolls forever.

Seven, eleven and every bigger prime are stuck for the same reason.

So n and n plus two must both be friendly: built from only twos and fives.

Let's make a list. Start with one, and keep doubling: two, four, eight, sixteen, and on.

Do the same from five, from twenty-five, from one hundred twenty-five, and from six hundred twenty-five.

Now put them in order, and look for two that are exactly two apart.

Two and four work. Eight and ten work.

After ten, every gap is three or more. Even one hundred twenty-five and one hundred twenty-eight just miss.

Check n equals two: one over two plus one over four is zero point seven five.

Check n equals eight: one over eight plus one over ten is zero point two two five.

Two numbers work, so the answer is choice B!

## Solution 2: Odd or even

Can we skip the long list? Yes! Let's split into odd and even.

If n is odd, then n plus two is odd as well. So neither one has any twos.

Both must be one, five, twenty-five, one hundred twenty-five, or six hundred twenty-five.

No two of those are two apart. So odd numbers give nothing.

If n is even, cut both numbers in half. Now they're next-door neighbors!

One neighbor is odd, so it must be one, five, twenty-five, or one hundred twenty-five.

Six hundred twenty-five is too big, because our halves stop at five hundred one.

Next to one is two. That pair works. Next to five is four, and that works. But six has a three.

Next to twenty-five are twenty-four and twenty-six. They hide a three and a thirteen.

Next to one hundred twenty-five are one hundred twenty-four and one hundred twenty-six. They hide a thirty-one and a seven.

Double the two good pairs: two and four, eight and ten. Same answer, choice B.

Pick the list when it's short. Pick odd or even when the numbers get huge.

## Common traps

Choice A, one, is what you'd get if you found n equals two and stopped looking.

Choice C, three, is what you'd get if you also let in n equals one. But one over three never stops.

Choice D, four, also counts the pairs one and two, and four and five. Those are only one apart.

Choice E, five, counts the friendly one-digit numbers: one, two, four, five and eight. It forgets to check n plus two.

## Your turn: a variant

Your turn! Now the printer gets one over n, plus one over n plus four.

Again, n goes from one to one thousand. For how many n does the paper stop?

Pause here, and hunt for friendly pairs that are four apart!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Bad primes are still stuck: only a two can divide both numbers. So we need friendly pairs, four apart.

For odd numbers, one and five are four apart. That works!

For even numbers, cut in half. We get friendly pairs two apart, and we already know those!

Double them: four and eight, sixteen and twenty. So the answer is three!

## Recap

Will a decimal stop? Simplify, then look for primes other than two and five in the bottom.

And before you trust a prime to stay there, check whether the top can cancel it.

Happy solving!
