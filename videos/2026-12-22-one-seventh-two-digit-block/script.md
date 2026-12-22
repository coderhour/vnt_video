# One Seventh in Base b: Two-Digit Repeating Block

## The question

In base six, one seventh is zero point zero five, zero five, forever.

Which other bases do that?

For how many bases b from two to fifty is one over seven, written in base b,

a repeating number whose repeating block is exactly two digits long?

Hi, I'm Vantee.

So we pick a base b, from two up to fifty, and write one over seven in it.

The repeating block must be exactly two digits. Not one, not three, not six.

In base ten, one seventh repeats in blocks of six: one four two eight five seven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: The 99 trick

Start with base ten. Zero point one two, repeating, equals twelve over ninety-nine.

Why? Call the number x. Then one hundred x is twelve point one two, repeating.

Subtract x, and the endless tails cancel. Ninety-nine x equals twelve.

Ninety-nine is ten squared minus one. In base b, it becomes b squared minus one.

So a two-digit block means one over seven equals a whole number over b squared minus one.

That works exactly when seven divides b squared minus one.

Check base six: six squared minus one is thirty-five, which is seven times five.

So one seventh is five over thirty-five. As a two-digit block, five is zero five.

Careful, though! A one-digit block fits this pattern too.

Zero point three, repeating, is three over nine. Nine is ten minus one.

So in base b, a one-digit block means seven divides b minus one.

Exactly two digits means: seven divides b squared minus one, but NOT b minus one.

Now factor: b squared minus one is b minus one, times b plus one.

Seven is prime, so if it divides a product, it divides one of the factors.

It can't divide b minus one. So seven divides b plus one.

So b plus one is a multiple of seven: seven, fourteen, and so on, up to forty-nine.

That makes b equal six, thirteen, twenty, twenty-seven, thirty-four, forty-one, and forty-eight.

The next one would be fifty-five, which is past fifty. So we stop.

That's seven bases. The answer is B, seven!

## Solution 2: Long division remainders

Second way: long division in base b. Multiply the remainder by b, then divide by seven.

Base six: one times six is six. Seven goes in zero times, remainder six.

Six times six is thirty-six. Seven goes in five times, remainder one.

We're back to remainder one, so the digits zero, five repeat forever.

The block length is the number of steps it takes to get back to one.

After one step, the remainder is what b leaves when divided by seven.

After two steps, it's what b squared leaves.

So only b's remainder matters. That's just seven cases to check!

Remainder zero means seven divides b. Then one seventh ends, with no repeat at all.

Remainder one gets back to one in a single step. That's a one-digit block.

Remainder six: six squared is thirty-six, which leaves one. Back in two steps!

Remainders two through five don't get back in two steps. Their blocks are longer.

So b must leave remainder six when divided by seven. Seven bases again.

When would you pick this one? When you want the block lengths for every base at once.

## Common traps

Choice E, fourteen, also counts the bases that leave remainder one.

Base eight is one of them. There, one seventh is zero point one one one, forever.

That block is just ONE digit long, so those seven bases don't count.

Choice D, thirteen, is what you'd get mixing in the one-digit bases and missing one.

Choice A, six, is what you'd get stopping one base early, before forty-eight.

But forty-eight plus one is forty-nine, still a multiple of seven. Forty-eight counts.

Choice C, eight, would need one more base. The next one is fifty-five, past fifty.

## Your turn

Your turn! Same idea, new numbers.

For how many bases b from two to sixty does one over eleven repeat in blocks of exactly two digits?

Pause the video and try it!

*(Pause and try it: 5 s countdown)*

Eleven is prime too, so eleven must divide b plus one.

So b is ten, twenty-one, thirty-two, forty-three, or fifty-four. Sixty-five is too big.

Base ten is on the list: one over eleven is zero point zero nine, repeating.

That's five bases!

## Recap

A two-digit block for one over a prime p: p divides b squared minus one, but not b minus one.

And only the base's remainder on division by that prime decides the block length.

Keep that pencil moving!
