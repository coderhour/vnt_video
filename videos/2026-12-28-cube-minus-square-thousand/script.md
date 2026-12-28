# When Is x³ − x² a Multiple of 1000? | AMC 10 Number Theory

## The question

Cube three hundred seventy-six, then subtract its square.

It's a multiple of one thousand! How many others?

For how many integers x, from zero to nine hundred ninety-nine,

is x cubed minus x squared divisible by one thousand?

The choices are four, six, nine, twelve, and eighteen.

Hi, I'm Vantee.

Zero counts too: it gives zero, and zero is a multiple of one thousand.

One thousand tests by hand? Let's find a smarter way.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: factor, then list

Strategy one starts by factoring. Pull out x squared, and we get x squared, times x minus one.

Check x equals ten: one thousand minus one hundred is nine hundred, and one hundred times nine matches!

Next, split one thousand into eight times one hundred twenty-five: three twos, and three fives.

A multiple of one thousand must pass two gates: eight AND one hundred twenty-five. Passing both is enough.

Gate eight first. x and x minus one are neighbors, so exactly one of them is even.

The odd one can't help. The even one must bring all three factors of two.

If x is odd, x minus one must be a multiple of eight. So x leaves remainder one.

If x is even, x squared must bring them. And squaring doubles the factors of two in x.

Two factors become four. Plenty! One factor becomes two. That's one short.

So x must be a multiple of four: remainder zero or four. Gate eight passes zero, one, and four.

The big gate needs three factors of five. Neighbors can't both be multiples of five.

If x isn't a multiple of five, x minus one must bring all three. So x leaves remainder one.

If x is a multiple of five, x squared must bring them, and squaring doubles again.

One factor becomes two, one short. Two become four. So x must be a multiple of twenty-five.

Now list what passes the big gate. First, the multiples of twenty-five below one thousand: forty numbers.

Each step adds twenty-five, one more than three eights. So the remainder by eight goes up by one.

It runs from zero to seven, then repeats. In every eight numbers, three pass: zero, one, and four.

Forty numbers make five groups of eight. Five times three is fifteen.

Second list: numbers one more than a multiple of one hundred twenty-five. There are eight, all new.

Their remainders by eight are one, six, three, zero, five, two, seven, and four. Each shows up once.

So three more pass: one, three hundred seventy-six, and eight hundred seventy-six.

There's our opening number! Fifteen plus three is eighteen.

The answer is eighteen, choice E.

## Solution 2: multiply the gates

Strategy two is faster: count what passes each gate, then multiply.

Give every x a fingerprint: its remainders after dividing by eight and by one hundred twenty-five.

Two numbers can't share one: their difference would be a multiple of one thousand. Too big!

One thousand numbers, one thousand fingerprints: each one shows up exactly once.

Gate eight passes three remainders: zero, one, and four.

The big gate passes six: zero, twenty-five, fifty, seventy-five, one hundred, and also one.

A winner picks one passing remainder at each gate. Each pick matches exactly one number.

Three times six is eighteen. Same answer!

When would you pick this one? When each gate is quick to count on its own.

## Common traps

Now the traps. Twelve is two times six: it forgets remainder four at gate eight.

But x equals one hundred leaves remainder four, and it works: the result is nine hundred ninety thousand.

Six is three times two: what you'd get if x itself had to be a multiple of one hundred twenty-five.

But only x squared must be. Twenty-five squared is six hundred twenty-five, five times one hundred twenty-five.

Nine is three times three: what you'd get by adding only twenty-five there, and missing fifty and the rest.

Four is two times two: only zero and one at each gate. That forgets the square both times.

## Your turn: a variant

Your turn. Flip the sign and change the number: x cubed plus x squared.

For how many x from zero to three hundred ninety-nine is it divisible by four hundred?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Factor the same way: x squared, times x plus one. And four hundred is sixteen times twenty-five.

Gate sixteen: x is a multiple of four, or x plus one is a multiple of sixteen.

That's remainders zero, four, eight, twelve, and fifteen. Five pass.

Gate twenty-five: x is a multiple of five, or x plus one is a multiple of twenty-five.

That's remainders zero, five, ten, fifteen, twenty, and twenty-four. Six pass.

Five times six is thirty.

## Recap

Factor, split into gates, and remember: squaring doubles the count of each prime factor.

Keep exploring!
