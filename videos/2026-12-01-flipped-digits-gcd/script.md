# 1234 and 4321 in Base b: Sum of the GCDs | AMC 10-Style Level 5

## The question

Same four digits, flipped around.

Guess first: in base b, how big can their GCD ever get?

Here's the question. Pick a base b, five or more.

Let g of b be the GCD of one, two, three, four and four, three, two, one, both in base b.

Now add g of b for every base from five to forty-four. What is the total?

Choice A: sixty. B: ninety-two. C: one hundred eight.

Choice D: one hundred forty-four. E: one hundred forty-eight.

Hi, I'm Vantee.

In base b, each place is worth b times the place to its right.

So one, two, three, four is b cubed plus two b squared plus three b plus four. Call it A.

And four, three, two, one is four b cubed plus three b squared plus two b plus one. Call it B.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: shrink to twenty

Welcome back! If g divides both A and B, it divides four A minus B too.

Four A is four b cubed plus eight b squared plus twelve b plus sixteen.

Take away B. The b cubed terms cancel, leaving five b squared plus ten b plus fifteen.

That's five times the bracket b squared plus two b plus three.

Now look at A. It's b times that same bracket, plus four.

Multiply A by five. Five A is b times five times the bracket, plus twenty.

g divides five A, and g divides b times five times the bracket. So g divides twenty!

So g of b can only be one, two, four, five, ten or twenty.

Now test each piece of twenty. Start with two.

If b is even, every term of B is even except the final one. So B is odd, and g is odd.

If b is odd, A is odd plus even plus odd plus even. That's even, and B works the same way.

Could four divide A? Its remainder only depends on b's remainder, so plug in the remainder instead.

Odd b leaves remainder one or three. A of one is ten, and A of three is fifty-eight.

Both leave remainder two. So four never divides A, and g is never a multiple of four.

Now five. Plug in each remainder: zero, one, two, three and four.

A comes out four, ten, twenty-six, fifty-eight and one hundred twelve.

Only ten is a multiple of five, so b must leave remainder one. Then B of one is ten too.

Put it together. Five divides g when b ends in one or six. Two divides g when b is odd.

Ends in one: odd too, so g is ten, the biggest it ever gets. Ends in six: g is five.

Other odd bases give two. Other even bases give one.

Any ten bases in a row: ten, plus five, plus four twos, plus four ones. That's twenty-seven.

Five to forty-four is forty bases, four blocks of ten. Four times twenty-seven is one hundred eight.

The answer is C, one hundred eight!

## Solution 2: the digit-sum trick

Here's a faster way to see those factors. Remember the nines test in base ten?

A number and its digit sum leave the same remainder when you divide by nine.

That's because ten is one more than nine. In base b, it works for any divisor of b minus one.

For those divisors, A and B both act like their digit sum: one plus two plus three plus four, which is ten.

If b minus one is even, A and B are both even. If it's a multiple of five, both are multiples of five.

So g of b is always a multiple of the GCD of b minus one and ten.

Solution one's checks show nothing else fits. So g of b equals that GCD exactly.

Check b equals eleven: b minus one is ten, and g is ten. At b equals six, g is five.

Pick this trick when base b digits meet divisibility. Pair it with a ceiling.

## Common traps

Choice A, sixty, is what you'd get if you forgot the five. Odd gives two, even gives one.

That's three for each pair of bases, times twenty pairs: sixty.

Choice B, ninety-two, misses the five on bases ending in six. Those would give one, not five.

That's four less, four times: sixteen less than one hundred eight.

Choice D, one hundred forty-four, assumes two divides g for even bases too.

Then the even bases count double: nine more per block, thirty-six more in all.

Choice E, one hundred forty-eight, assumes four divides g when b ends in one. That makes it twenty, not ten.

That's ten more, four times: forty more. But A leaves remainder two on dividing by four.

## Your turn

Your turn! Use one, two, three and three, two, one, in base b. Add g of b for b from four to fifteen.

Pause and try it now!

*(Pause and try it: 5 s countdown)*

Three A minus B is four times b plus two. Shrinking gives a ceiling of twelve.

The digit sum is six. Checking remainders like before, g of b is the GCD of b minus one and six.

Bases four to nine give three, two, one, six, one, two. That's fifteen. Two blocks make thirty.

## Recap

Shrink the GCD down to a small ceiling, then test each prime with remainders.

And let the digit sum show you which factors always appear.

You have got this!
