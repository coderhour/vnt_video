# When Do These Remainders Tie? | AMC 10-Style Level 5

## The question

Divide n cubed by two n plus one, then by two n minus one. Which leftover is bigger?

For each positive integer n, r of n is the remainder of n cubed divided by two n plus one.

Next, s of n is the remainder of n cubed divided by two n minus one.

For how many n from one to one hundred is r of n equal to s of n?

Choice A: one. B: twenty-four. C: twenty-five.

Choice D: twenty-six. E: fifty.

Hi, I'm Vantee.

So we divide the same number, n cubed, by two different divisors.

We count how many values of n give two matching remainders.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: make a table

Welcome back! Let's make a table and look for a pattern.

Take n equals two. Eight divided by five leaves three. Eight divided by three leaves two.

Three and two. Close, but not a tie.

Now n equals four. Sixty-four divided by nine leaves one.

Sixty-four divided by seven also leaves one. A tie!

Here's the table up to twelve. So which remainder is bigger? Neither one wins every time.

But the ties land at four, eight and twelve: the multiples of four.

The shared remainder is one, two, three. That's n over four.

A pattern is only a guess. Let's see WHY multiples of four tie.

Write n as four times m. Then the divisors are eight times m plus one, and eight times m minus one.

Then n cubed is sixty-four times m cubed, which is m times sixty-four times m squared.

Eight m minus one, times eight m plus one, is sixty-four m squared minus one.

So n cubed is m times both divisors, plus m.

Both divisors go in evenly, and m is left over each time.

Check twelve. Twelve cubed is one thousand seven hundred twenty-eight.

That's three times twenty-three times twenty-five, plus three. Remainder three both ways!

Multiples of four from four to one hundred: one hundred over four is twenty-five.

But a table can't promise that NO other value of n ever ties. Solution two closes that gap.

## Solution 2: one big divisor

Suppose both remainders equal the same number. Call it t.

Then n cubed minus t is a multiple of two n plus one, and of two n minus one.

Those two divisors are odd, and only two apart.

A shared factor would also divide their gap, two. Odd numbers can't share a two.

So n cubed minus t is a multiple of their product: four n squared minus one.

Now multiply by four. Four n cubed is n times four n squared minus one, plus n.

Take away whole groups of four n squared minus one. So n minus four t is a multiple too.

Here's the key: t is at most two n minus two, so n minus four t is between minus seven n and n.

Try n equals ten. Four n squared minus one is three hundred ninety-nine.

But n minus four times t is between minus seventy and ten.

The only multiple of three hundred ninety-nine that small is zero.

The same squeeze works for every n from two up. So n equals four times t.

What about n equals one? Dividing by one leaves zero, but dividing by three leaves one. No tie.

Only multiples of four can tie, and solution one showed they all do. Twenty-five!

When would you pick this one? When you need proof that nothing else slips through.

## Common traps

Choice A, one, is what you'd get if you found the tie at n equals four and stopped.

Choice B, twenty-four, counts only up to ninety-six. One hundred is a multiple of four too!

Choice D, twenty-six, also counts n equals one. Remainders one and zero don't match.

Choice E, fifty, counts every even number. Two, six and ten each miss by exactly one.

## Your turn: a variant

Your turn. Same idea, new divisors: four n plus one and four n minus one.

For how many n from one to one hundred do the two remainders of n cubed match?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Same trick: the divisors are odd and two apart. Their product is sixteen n squared minus one.

Sixteen n cubed is n times that, plus n. So n minus sixteen t is a multiple of it.

For n four or more, it's too small. So n equals sixteen times t.

Every multiple of sixteen ties, like before: sixteen up to ninety-six. That's six.

Check one, two and three by hand: only n equals one ties. Six plus one is seven!

## Recap

Same remainder on two divisors that share no factor? Then it's a multiple of their product.

Then size does the rest: a small multiple of a big number must be zero.

Keep exploring, and I'll see you next time!
