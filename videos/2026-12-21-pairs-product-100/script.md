# Pairs with a product divisible by 100

## The question

Think it's two hundred sixty? It's NOT. Here's the trap.

Pick two different numbers up to one hundred. Is their product a multiple of one hundred?

Here's today's AMC 10-style question.

How many pairs, a less than b, from one to one hundred, have a times b divisible by one hundred?

Choice A: two hundred forty-five. B: two hundred fifty. C: two hundred fifty-five.

Choice D: two hundred sixty. Choice E: five hundred twenty.

Hi, I'm Vantee.

Since a is less than b, the numbers are different, and each pair counts once.

One hundred is two times two times five times five. So a times b needs two twos and two fives.

Twenty times five is one hundred, so that pair works.

Ten times fifteen is one hundred fifty. Only one two, so that pair fails.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the fives

Let's follow the fives first. The product needs two of them.

Either both numbers are multiples of five, or only one is.

Case one: both are multiples of five. Write a as five x, and b as five y.

Now x is less than y, both from one to twenty. Twenty-five x y needs only two more twos.

Let's count the failures. Twenty times nineteen, over two: one hundred ninety pairs in all.

The product x y fails if both are odd. Ten odd numbers make forty-five pairs.

It also fails if one is odd and the other has exactly one two, like two, six, or ten.

That's ten odd numbers times five such numbers: fifty pairs.

One hundred ninety, minus forty-five, minus fifty: ninety-five pairs.

Case two: only one number is a multiple of five. Then it must bring both fives by itself.

So it's twenty-five, fifty, seventy-five, or one hundred.

Its partner is not a multiple of five. There are eighty of those: one hundred minus twenty.

Twenty-five and seventy-five are odd. Their partner must bring both twos: a multiple of four.

Twenty-five multiples of four, minus five multiples of twenty: twenty partners each.

Fifty has one two, so its partner must be even. Fifty evens, minus ten multiples of ten: forty.

One hundred already has everything. Every one of the eighty partners works.

Twenty plus twenty plus forty plus eighty: one hundred sixty pairs.

Ninety-five plus one hundred sixty is two hundred fifty-five. The answer is C!

## Solution 2: count partners

Here's another way. Count every number's partners, then fix the double counting.

Take thirty. It has one two and one five, so it's missing one two and one five.

So its partner must be a multiple of ten. That's ten partners, from ten up to one hundred.

Let's sort the numbers in a table: twos across, fives down, counting up to two of each.

Forty odd numbers have no five. Each one needs a multiple of one hundred: just one partner.

Twenty multiples of four have no five. Each needs a multiple of twenty-five: four partners.

Fill in all nine boxes the same way. The partners add up to five hundred twenty.

But this counts each pair twice: thirty with ten, and ten with thirty.

It also counts a number paired with itself, like ten with ten.

A number squared needs two twos and two fives, so the number needs a two and a five.

That means multiples of ten: ten numbers paired with themselves.

Five hundred twenty minus ten is five hundred ten. Half of that is two hundred fifty-five again!

When would you pick this way? When counting partners is easy, count them all, then fix the order.

## Common traps

Choice E, five hundred twenty, is the partner total: every pair twice, plus ten self-pairs.

Choice D, two hundred sixty, is what you'd get by halving five hundred twenty right away.

That's the hook's trap. The ten self-pairs were counted once, not twice, so take them out first.

Choice B, two hundred fifty, is what you'd get by halving first, then taking away ten.

Choice A, two hundred forty-five, is what you'd get by taking away the ten twice.

## Your turn: a variant

Your turn! Now a is less than b, and both go from one to thirty-six.

How many pairs have a times b divisible by thirty-six?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Thirty-six is two times two times three times three. So follow the threes!

Both multiples of three: x less than y, from one to twelve, and x y needs two twos.

Sixty-six pairs, minus fifteen odd pairs, minus eighteen odd-and-one-two pairs: thirty-three.

Only one multiple of three? It must be nine, eighteen, twenty-seven, or thirty-six.

Their partners: six, twelve, six, and twenty-four. That's forty-eight.

Thirty-three plus forty-eight is eighty-one pairs!

## Recap

So two hundred fifty-five pairs have a product divisible by one hundred.

Split the target into prime pieces. Count who brings each piece. Fix order and doubles last.

Keep exploring!
