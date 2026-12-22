# 4048 Choose 2024: How Many Zeros? | AMC 10 Number Theory

## The question

The tempting answer is two zeros. It's wrong.

The trap hides at the bottom of a list.

How many zeros does four thousand forty-eight choose two thousand twenty-four end with?

Choice A: two. B: three. C: four. D: five. E: seven.

Hi, I'm Vantee.

Choose means the number of ways to pick two thousand twenty-four things from four thousand forty-eight.

It equals four thousand forty-eight factorial, over two thousand twenty-four factorial, squared.

Each zero at the end is a factor of ten. And ten is two times five.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Ladders of fives and twos

Let's count the fives and the twos in this giant number.

Each zero needs one of each, so the scarcer prime decides.

In a big factorial, twos always outnumber fives. But we're dividing, so we check both.

Start with the fives in four thousand forty-eight factorial. Let's build a ladder.

Every multiple of five gives a five. Four thousand forty-eight over five, rounded down, is eight hundred nine.

Multiples of twenty-five give a second five: one hundred sixty-one more.

Multiples of one hundred twenty-five give thirty-two more. Then six hundred twenty-five brings six more.

Last rung: three thousand one hundred twenty-five gives just one. There's our tiny number!

Add them up: one thousand nine fives on top.

Same ladder for two thousand twenty-four factorial: four hundred four, eighty, sixteen, three.

Three thousand one hundred twenty-five is bigger than two thousand twenty-four, so that rung is zero.

That's five hundred three fives. The bottom has this factorial twice: one thousand six.

One thousand nine minus one thousand six. Only three fives are left!

Now the twos. Here each rung is half the one before, rounded down.

For four thousand forty-eight factorial: two thousand twenty-four, one thousand twelve, five hundred six, and on down to one.

Notice: after the first rung, it's exactly the ladder for two thousand twenty-four factorial!

Those rungs add up to two thousand seventeen. So the top has two thousand twenty-four plus two thousand seventeen.

That's four thousand forty-one twos on top. The bottom has two times two thousand seventeen.

Four thousand forty-one minus four thousand thirty-four leaves seven twos.

Three fives and seven twos make only three tens.

So the number ends in exactly three zeros. The answer is B, three!

## Solution 2: Count the carries

Here's a shortcut. Put the two ladders of fives side by side, rung by rung.

Eight hundred nine minus two times four hundred four is one. Then one, zero, zero, and one.

Each rung adds zero or one, never more. Can we spot the ones fast?

Yes! Write two thousand twenty-four in base five: three, one, zero, four, four.

Now add it to itself in base five, starting from the right.

Four plus four is eight. That's one five and three: write three, carry one.

Four plus four plus one is nine: write four, carry one.

Zero plus zero plus one is one. One plus one is two. No carries there.

Three plus three is six: write one, carry one. That's three carries in all.

The carries sit in the same spots as the ones on the ladder. Each carry is a five!

Why does this work? The twenty-five rung only depends on the last two base-five digits.

It gives a one exactly when doubling those two digits spills over. That's a carry!

For twos, use base two. Two thousand twenty-four has seven ones in base two.

Each one makes a carry when you double the number. Seven carries, seven twos. It matches!

Pick carries when the numbers are huge. One addition replaces two long ladders.

## Common traps

Choice A, two, is what you'd get if you stop the five ladder at six hundred twenty-five.

That drops the tiny one from three thousand one hundred twenty-five. In base five, it's the front carry.

Choice E, seven, counts the twos. But each zero needs a two AND a five.

With only three fives, four of the twos have no partner.

Choice D, five, is what you'd get if you counted a single five per rung. The ladder has five rungs.

Choices C and D would need at least four fives. We found exactly three.

## Your turn: a variant

Your turn! How many zeros does one hundred twenty-eight choose sixty-four end with?

Pause the video, and count both the twos and the fives!

*(Pause and try it: 5 s countdown)*

Count the twos: one hundred twenty-eight factorial has sixty-four, thirty-two, and on down to one. That's one hundred twenty-seven.

Sixty-four factorial has sixty-three. One hundred twenty-seven minus one hundred twenty-six leaves ONE two.

Now the fives: thirty-one on top, fourteen twice below. Thirty-one minus twenty-eight leaves three.

This time the twos run out first. So it ends in just one zero!

## Recap

Zeros come from pairs of twos and fives. Count both, and take the smaller.

For each prime, take the top total minus twice the bottom total.

Keep exploring, and I'll see you next time!
