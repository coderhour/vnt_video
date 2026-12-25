# 10103 ÷ 23 Works in Which Bases? | AMC 10 Number Bases

## The question

Ten thousand one hundred three divided by twenty-three leaves remainder six.

But some other bases fix that. Just a few, or endlessly many?

Here's an AMC 10-style question. We have two numbers written in base b, where b is at least four.

What is the sum of all bases b that make ten thousand one hundred three divisible by twenty-three?

Hi, I'm Vantee.

Choice A: fifty-one. Choice B: one hundred seventeen. Choice C: one hundred twenty-six.

Choice D: one hundred twenty-eight. Choice E: one hundred thirty-two.

In base b, each place is worth b times the place on its right.

So two three means two b plus three.

And the long one means b to the fourth, plus b squared, plus three.

We need EVERY base where the small one divides the big one. Then we add those bases.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Chop It Down

Let's test base four. We get two hundred seventy-five, and that's eleven times twenty-five. It works!

In base five, we divide six hundred fifty-three by thirteen. The remainder is three. No good.

We can't test bases forever. So let's shrink the big number instead.

Call the small one m, and the big one N. When does m divide N?

We have two safe moves. First, add or take away any multiple of m. The remainder stays the same.

Second, we can double. Two b is even, so adding three makes m odd.

An odd number gets no help from an extra two. So doubling is safe too!

Now chop! Double N, so it starts with two b to the fourth.

Then take away b cubed times m. The fourth power is gone!

Double again. The front term is negative now, so this time we ADD three b squared times m.

The cube is gone too. We're down to thirteen b squared plus twelve.

Same trick again. Double, then take away thirteen b times m.

One last time. Double, then add thirty-nine times m.

Every b is gone! All that's left is one hundred sixty-five.

So m divides N exactly when m divides one hundred sixty-five.

That's three times five times eleven. Let's list its divisors in pairs, so none can hide.

The base is at least four, so m is at least eleven. One, three and five are out.

Five values of m are left. So it's just a few bases, not endlessly many!

To get b back, take away three, then cut it in half.

Eleven gives base four. Fifteen gives base six. Thirty-three gives base fifteen.

Fifty-five gives base twenty-six. And one hundred sixty-five gives base eighty-one!

Add all five bases, and we get one hundred thirty-two. The answer is E!

## Solution 2: The Swap Trick

Here's a faster way. Since m is two b plus three, two b is m minus three.

If we ignore multiples of m, then two b acts just like minus three!

Even in powers. Square m minus three, and you get a multiple of m, plus nine.

To use the swap, every b needs its own two. The fourth power needs four twos, so multiply N by sixteen.

That's just doubling four times, so it's still safe.

Now the first piece is two b, to the fourth power.

The next piece is four times the square of two b. And the last piece is forty-eight.

Swap in minus three. We get eighty-one, plus thirty-six, plus forty-eight.

That's one hundred sixty-five again! So we get the same five bases.

Chopping feels like long division. The swap is faster when the powers get big.

## Common traps

Choice A, fifty-one, is what you'd get without base eighty-one. But one hundred sixty-five divides itself!

Choice B, one hundred seventeen, skips the divisor thirty-three, so base fifteen is lost.

Choice C, one hundred twenty-six, skips the divisor fifteen, so base six is lost.

Choice D, one hundred twenty-eight, throws out base four. But base four has the digit three, so it's allowed.

## Your turn: a variant

Your turn! In base ten, one thousand divided by twenty-five is exactly forty.

What is the sum of all bases, six or bigger, that make one zero zero zero divisible by two five?

Pause the video, and hunt for the bases!

*(Pause and try it: 5 s countdown)*

Our divisor is two b plus five. So this time, two b acts like minus five.

It's odd, so we can safely multiply b cubed by eight. That makes two b, cubed.

Swap in minus five, and we get minus one hundred twenty-five. So the divisor must divide one hundred twenty-five.

It's at least seventeen, so only twenty-five and one hundred twenty-five are left.

Those give base ten and base sixty. The sum is seventy!

## Recap

Shrink the big number with safe moves, until no b is left.

Then list every divisor, and turn each one back into a base.

Now go try the variant again without me!
