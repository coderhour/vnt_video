# Is n! Divisible by n³? Check 1 to 100 | AMC 10 Number Theory

## The question

Pack n factorial cubes into n by n by n crates.

When are some cubes left over?

Here's the question. For how many whole numbers n from one to one hundred

is n factorial NOT divisible by n cubed?

Here, n factorial means one times two times three, all the way up to n.

Hi, I'm Vantee.

So we're counting the n where n cubed does not go evenly into n factorial.

Six counts: seven hundred twenty is three crates of two hundred sixteen, plus seventy-two.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Find three copies of n

Here's the key move. n factorial is n, times everything below n.

The last factor is one copy of n, for free.

So we need two MORE copies of n, built from the numbers one up to n minus one.

Start with a prime, like seven. Seven factorial is seven, times one through six.

Not one of the numbers one through six has a factor of seven. So seven fails.

Every prime fails the same way. There are twenty-five primes up to one hundred.

Now twice a prime, like fourteen. Below fourteen, only seven has a factor of seven.

That's one seven, but two more fourteens need two more sevens. Fourteen fails.

Twice any prime fails the same way, even four: fifteen numbers, four up to ninety-four.

And n equals one? One factorial is one, and one divides one. So one is fine.

## The three-teams trick

Now, why do most other numbers work? Take twelve, which is three times four.

Team one is twelve itself. Team two is three and four, which make twelve.

Team three is the doubles, six and eight. Six times eight is forty-eight, four twelves.

All five numbers are different, and none is bigger than twelve. So twelve works!

This works whenever n is a times b, with a and b at least three. Then two a and two b stay below n.

We just need a and b different, and neither one twice the other, so no number repeats.

## Nine special cases

Besides primes and their doubles, which numbers have no split like that? Only nine.

Twenty-seven is three times nine, and sixty-four is four times sixteen.

Eighty-one is three times twenty-seven. So those all split.

Prime squares nine, twenty-five and forty-nine, and their doubles eighteen, fifty and ninety-eight.

Plus eight, sixteen and thirty-two. For these, let's count prime factors directly.

In eight factorial, the twos come from two, four, six and eight: one, two, one, three.

That's seven twos, but eight cubed needs nine. Eight fails!

In nine factorial, three, six and nine give one, one and two threes. That's four.

Nine cubed needs six threes. Nine fails too!

Sixteen factorial has eight plus four plus two plus one: fifteen twos. Sixteen cubed needs twelve.

Thirty-two factorial has thirty-one twos, and needs fifteen. Both work.

Twenty-five factorial has six fives, and needs exactly six. Just enough!

Forty-nine factorial has eight sevens, and needs six. The doubles have even more. All work.

So the ones that fail: twenty-five primes, fifteen doubles of primes, plus eight and nine.

Twenty-five plus fifteen plus two is forty-two. The answer is D, forty-two!

## Solution 2: The biggest prime

Here's a faster test for any n. Find its biggest prime factor. Call it p.

Count the multiples of p from one to n: p, two p, three p, and so on.

Only one or two of them? Then n is p or two p, and n fails.

Three or more? Then n works. Up to one hundred, the only surprises are eight and nine.

Try ninety-one, seven times thirteen. It has seven multiples of thirteen, so it works.

Pick this test when you're racing the clock. Pick the three-teams trick when you want to see why.

## Common traps

Choice A, twenty-five, counts only the primes. It misses doubles like fourteen.

Choice B, forty, catches the primes and their doubles, but misses eight and nine.

Choice C, forty-one, is what you'd get if you caught nine but missed sneaky eight.

Choice E, fifty-one, is what you'd get if you thought three times a prime fails too.

But fifteen works: the teams are fifteen, then three and five, then six and ten.

## Your turn: a variant

Your turn! For how many n from one to fifty is n factorial NOT divisible by n squared?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now we need just one more copy of n. So we only need two teams.

Primes still fail. There are fifteen primes up to fifty.

Twice a prime now works. Fourteen has a team of two and seven.

Except four: one, two and three multiply to six, and four doesn't go into six.

Bigger prime squares work too. For nine, three times six is eighteen, two nines.

So fifteen primes, plus four. The answer is sixteen!

Remember: n factorial gives one n for free. Build the rest from smaller numbers, and watch primes.

Happy solving!
