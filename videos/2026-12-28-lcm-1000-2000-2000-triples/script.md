# LCM 1000, 2000, 2000: Count Triples | AMC 10 Number Theory

## The question

Three hidden numbers, and three L C M clues.

One of them MUST be a multiple of sixteen. Guess which one!

Here's the AMC 10-style question. How many ordered triples of positive integers fit these clues?

The L C M of a and b is one thousand.

The L C M of b and c is two thousand, and so is the L C M of c and a.

Choice A: forty-nine. Choice B: sixty-three. Choice C: seventy. Choice D: seventy-seven. Choice E: one hundred.

Hi, I'm Vantee.

The L C M is the least common multiple: the smallest number that both numbers divide.

We want every choice of a, b and c that makes all three clues true at once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: prime by prime

Welcome back! Let's break each clue into primes.

One thousand is ten times ten times ten. That's three twos and three fives.

Two thousand is twice as much, so it has one more two. That's four twos and three fives.

For each prime, the L C M keeps the bigger count. So we can count one prime at a time.

Twos first. Which clue is the pickiest? One thousand! It has just three twos.

So a and b can each have at most three twos. Any more, and their L C M has too many twos.

But the two thousand clues need four twos. a and b can't have them, so c must. c is locked!

Four twos make sixteen. So the multiple of sixteen is c. Did you guess it?

Both two thousand clues have their twos now. One thousand still needs three twos inside a, or inside b.

If a has all three, then b can have zero, one, two or three. That's four ways.

If a has only zero, one or two, then b must have three. Three more ways, so that's seven in all.

The fives are different. All three clues have exactly three fives, so nobody is locked.

Could two numbers both have fewer than three fives? No! Then their L C M would have too few.

So at most one number can fall short. If nobody does, that's one way.

Or one falls short. Pick who, three ways, and how many fives it has: zero, one or two. That's nine.

One plus nine makes ten ways for the fives.

Any choice for the twos goes with any choice for the fives. So we multiply.

Seven times ten is seventy. The answer is choice C: seventy!

Here's one of them: a is one hundred twenty-five, b is one thousand and c is sixteen. All three clues are true!

## Solution 2: start with c

Here's another way. Let's start with c, because c has the shortest list.

We know c divides two thousand, and it's a multiple of sixteen.

Two thousand is sixteen times one hundred twenty-five. So c is sixteen, eighty, four hundred or two thousand.

Case one: c is two thousand. Then both of its clues are true, for any a and b that divide one thousand.

So we only need the L C M of a and b to be one thousand. The twos go seven ways, like before.

The fives go seven ways too: a or b must have all three. Seven times seven is forty-nine triples.

Case two: c is sixteen, eighty or four hundred. Now c is short of fives, so a and b must BOTH have three.

Only the twos are left, seven ways. Three values of c, times seven, is twenty-one triples.

Forty-nine plus twenty-one is seventy. Same answer!

Pick this way when one number has a short list. When the lists get long, go prime by prime.

## Common traps

Choice A, forty-nine, is seven times seven. It's what you'd get if c were locked for the fives too.

But c can fall short on fives, as long as a and b both have three.

Choice B, sixty-three, is seven times nine. It forgets the case where nobody falls short.

Choice D, seventy-seven, is seven times eleven. It's what you'd get if you let in one bad case for the fives.

Say, nobody has any fives at all. But then no clue gets its three fives.

Choice E, one hundred, gives BOTH primes ten ways. But only the fives match in all three clues.

## Your turn: a variant

Your turn! The L C M of a and b is five hundred. The L C M of b and c is one hundred.

The L C M of c and a is five hundred. How many ordered triples are there now?

Pause here, and find out who is locked!

*(Pause and try it: 5 s countdown)*

Five hundred has two twos and three fives. One hundred has two twos and two fives.

For the fives, one hundred is the picky clue. So b and c have at most two each, and a is locked with three.

One hundred still needs two fives inside b, or inside c.

If b has two, then c has zero, one or two. If b has fewer, then c must have two. That's five ways.

The twos match in all three clues. So at most one number can have fewer than two twos.

Nobody falls short: one way. Or one does: three choices of who, with no twos or just one. That's six more.

One plus six makes seven ways. Then five times seven makes thirty-five!

## Recap

Go prime by prime. If one clue has fewer of a prime, the number OUTSIDE that clue is locked.

If all three clues match, at most one number can fall short. Count each prime, then multiply!

Keep that pencil moving!
