# 1000 Divides n³ − n: How Often? | AMC 10 Number Theory

## The question

Cube four hundred ninety-nine, then subtract four hundred ninety-nine.

It's a multiple of one thousand!

For how many integers n, from one to one thousand,

is n cubed minus n divisible by one thousand?

The choices are six, twelve, fifteen, twenty-four, and thirty.

Hi, I'm Vantee.

The number one counts too: it gives zero, and zero is a multiple of one thousand.

One thousand tests by hand? Let's find a smarter way.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: factor, then list

Strategy one starts by factoring. Pull out n, and we get n, times n squared minus one.

And n squared minus one is n minus one, times n plus one.

Put them in order: n minus one, n, n plus one. Three numbers in a row, multiplied!

Check n equals four: sixty-four minus four is sixty, and three times four times five matches!

Next, split one thousand into eight times one hundred twenty-five: three twos, and three fives.

A multiple of one thousand must pass two gates: eight AND one hundred twenty-five. Passing both is enough.

Let's start with the big gate. It needs three factors of five.

Multiples of five are five steps apart. So three numbers in a row can't hold two of them.

So a single number must bring all three fives. It's a multiple of one hundred twenty-five.

That means n is a multiple of one hundred twenty-five, or one below it, or one above it.

Now gate eight. If n is odd, both of its neighbors are even.

They're two even numbers in a row, like four and six. So one of them is a multiple of four.

That one brings two twos, and the other brings at least one more. Every odd n passes!

If n is even, both neighbors are odd, so they can't help.

Then n must bring all three twos. So an even n has to be a multiple of eight.

Now make a list. Up to one thousand, there are eight multiples of one hundred twenty-five.

Include the number before and the number after each one. But one thousand one is out of range.

And don't forget the number one, right after zero. That makes twenty-four numbers past the big gate.

Half of them are odd. Every odd n passes gate eight, so all twelve stay.

Of the twelve even ones, only three hundred seventy-six, six hundred twenty-four, and one thousand are multiples of eight.

Twelve odd winners plus three even winners. Let's add them up.

The answer is fifteen, choice C.

## Solution 2: multiply the gates

Strategy two is faster: count what passes each gate, then multiply.

Give every n a fingerprint: its remainders after dividing by eight and by one hundred twenty-five.

Two numbers can't share one: their difference would be a multiple of one thousand. Too big!

One thousand numbers, one thousand fingerprints: each one shows up exactly once.

Gate eight passes five remainders: zero, and the odd ones: one, three, five, and seven.

The big gate passes three: zero, one, and one hundred twenty-four.

A winner picks one passing remainder at each gate. Each pick matches exactly one number.

Five times three is fifteen. Same answer!

When would you pick this one? When each gate is quick to count on its own.

## Common traps

Now the traps. Twelve is four times three: it lets only odd numbers through gate eight.

But an even n can pass too. Three hundred seventy-six is forty-seven times eight.

Six is two times three: what you'd get if only remainders one and seven passed gate eight.

But one hundred twenty-five leaves remainder five, and its even neighbors bring all three twos.

Twenty-four is eight times three: what you'd get if every remainder passed gate eight.

But two hundred fifty fails. It has a single factor of two, and its neighbors are odd.

Thirty is what you'd get by counting all the way to two thousand. But n stops at one thousand.

## Your turn: a variant

Your turn. Now subtract four times n: n cubed minus four n.

For how many n from one to two hundred is it divisible by two hundred?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Factor the same way: n minus two, times n, times n plus two. And two hundred is eight times twenty-five.

Gate eight: if n is odd, all three are odd. Fail. If n is even, each one brings a two. Pass!

So four remainders pass: zero, two, four, and six.

Gate twenty-five: the three numbers are two or four apart, so they can't share a five.

One of them must be a multiple of twenty-five. So remainders zero, two, and twenty-three pass.

Four times three is twelve.

## Recap

Factor, split into gates, and remember: three numbers in a row never share a five.

Happy solving!
