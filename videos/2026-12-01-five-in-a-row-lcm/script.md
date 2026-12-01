# Five in a Row: Product = 24 × LCM? | AMC 10 Number Theory

## The question

Multiply eight through twelve: exactly twenty-four times the L C M.

Which other numbers work?

For how many integers n from one to one hundred is the product of n, n plus one, n plus two, n plus three and n plus four

equal to twenty-four times the L C M of those five numbers?

Hi, I'm Vantee.

So we multiply five numbers in a row, and compare with their L C M.

We want the product to be exactly twenty-four times bigger. Then we count those values of n.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: prime by prime

Let's see what the L C M throws away, one prime at a time.

The L C M keeps only the biggest power of each prime among the numbers.

The product keeps every copy. So the ratio is made of the extra copies.

Let's check eight through twelve. Eight has three twos, ten has one, and twelve has two.

The L C M keeps eight's three twos. The other three twos are extra, and that's eight.

For threes, nine has two and twelve has one. So one three is extra.

Five and eleven appear once each, so nothing extra. Eight times three is twenty-four!

Now any n. Take a prime that's five or bigger.

Its multiples are at least five apart, so at most one lands in our five numbers.

So big primes never give extras. Only twos and threes matter.

Threes first. Five numbers in a row hold one or two multiples of three.

Two of them would be three apart, so they can't both be multiples of nine.

So the L C M keeps the bigger one, and exactly one three is extra.

If n plus two is a multiple of three, it's the only one. No extra three.

Otherwise, n or n plus one is, and three spots later there's another.

Now the twos. We need the extra twos to make eight.

If n is odd, the evens are n plus one and n plus three.

One of them isn't a multiple of four, so the extra is just two. Too small.

If n is a multiple of four, so is n plus four. The middle one, n plus two, has just one two.

Since n and n plus four are four apart, they can't both be multiples of eight. One is a multiple of four, not eight.

The L C M keeps the other. Extras: four from that one, two from the middle. That's eight!

If n is even but not a multiple of four, n and n plus four have one two each.

The L C M keeps the middle one, so the extra is two times two, only four.

So n must be a multiple of four, and n plus two must NOT be a multiple of three.

Multiples of four up to one hundred: four, eight, up to one hundred. That's twenty-five.

Now remove the ones where n plus two is a multiple of three: four, sixteen, twenty-eight, and so on.

They go up by twelve, from four to one hundred. That's nine numbers.

Twenty-five minus nine is sixteen. The answer is B, sixteen.

## Solution 2: rows of twelve

Our test only cares about n's remainders when you divide by four and by three.

So the pattern repeats every twelve. Let's write the numbers in rows of twelve.

In the first row, only eight and twelve pass.

Four fails, because four plus two is six, a multiple of three.

So every row has two winners, in the column for eight and the column for twelve.

Eight full rows reach ninety-six. Eight times two is sixteen.

The leftovers, ninety-seven to one hundred, sit in columns one to four. None of those win.

Sixteen again! Pick this way when the rule only depends on remainders.

## Common traps

Trap one: counting only multiples of twelve, since twenty-four is a multiple of twelve.

That misses eight, twenty, thirty-two and more. It gives eight, choice A.

Trap two: mixing up the threes, and using n plus one instead of n plus two.

Then four and sixteen sneak in, and eight and twenty drop out.

Eight multiples of twelve plus nine more: seventeen, choice C.

Trap three: forgetting the threes and counting every multiple of four. That's twenty-five, choice D.

Thirty-three is what you'd get by counting only multiples of three, choice E.

## Your turn: a variant

Your turn. For n from one to one hundred fifty, how many make the product twelve times the L C M?

Comment your count, then pause and try it prime by prime!

*(Pause and try it: 5 s countdown)*

Twelve is four times three. The test for three stays: n plus two is not a multiple of three.

Four from the twos means n is even, but not a multiple of four.

In a row of twelve, two and six pass. Ten fails, since ten plus two is twelve.

Twelve full rows reach one hundred forty-four. Twelve times two is twenty-four.

The leftovers, one hundred forty-five to one hundred fifty, sit in columns one to six.

Columns two and six win: one hundred forty-six and one hundred fifty. That makes twenty-six.

## Recap

Product over L C M is just the extra prime copies. Check each prime on its own.

See you at the next one!
