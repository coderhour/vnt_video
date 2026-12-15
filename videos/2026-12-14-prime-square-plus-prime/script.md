# Square a Prime, Add a Prime | AMC 8-Style Level 5

## The question

Cosmo squares a prime, then adds a prime. Guess how many primes he hits!

Hi, I'm Vantee.

Here's an AMC 8-style puzzle. Take a prime q, square it, and add a prime r.

How many prime numbers less than one hundred can be made this way?

Choice A: five. Choice B: six. Choice C: seven. Choice D: eight. Choice E: nine.

So we're hunting for primes below one hundred that equal a prime squared, plus a prime.

The two primes may be the same or different. Any prime under one hundred we can make counts.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: odd or even?

Welcome back! Every prime except two is odd. So let's check odd and even.

If q and r are both odd, then q squared is odd too. Odd plus odd is even.

And that even sum is at least nine plus three, which is twelve. An even number that big is never prime!

Both equal to two? Four plus two is six. Not prime either.

So exactly one of them is two. Either q is two, or r is two.

Case one: q is two. Then the number is four plus r.

Let's make a list. Try each odd prime r, add four, and keep only the primes.

Three gives seven. Seven gives eleven. Thirteen gives seventeen. Nineteen gives twenty-three.

Thirty-seven gives forty-one. Forty-three gives forty-seven.

Sixty-seven gives seventy-one. Seventy-nine gives eighty-three.

All the other tries land on numbers like nine, fifteen or thirty-five. Not prime!

Case two: r is two. Now q is odd, and q squared must stay under one hundred.

Three squared plus two is eleven. Prime!

Five squared plus two is twenty-seven. Seven squared plus two is fifty-one. Both are multiples of three.

But wait: eleven is already on our first list! Seven plus four made it too.

So case two adds nothing new. Count the first list, and the number of primes is…

Eight! Choice D.

## Solution 2: start from the primes

Here's another way: start from the targets. List the twenty-five primes below one hundred.

Test one: subtract four. Is what's left a prime? That covers q equal to two.

Test two: subtract two. Is what's left a prime squared, like nine, twenty-five or forty-nine?

Only eleven passes test two, and it already passed test one. So we circle eight primes, each once.

When would you pick this way? When the list of targets is short, and each check is quick.

## Common traps

Choice E, nine, is the classic slip. Eleven shows up in both cases.

Two squared plus seven, and three squared plus two. Count eleven twice, and you get nine.

But the question counts primes, not ways. Eleven is one prime, so it counts once.

Choice C, seven, is what you'd get if you missed one pair, like seventy-nine plus four.

Choices A and B, five and six, are what you'd get if you stopped trying primes at forty, or at fifty.

## Your turn: cube it

Your turn! This time, cube the first prime. Take q cubed, and add a prime r.

How many primes less than one hundred can be made this way?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Cube it: the answer

Same parity trick. An odd number cubed, plus an odd prime, is even, and two cubed plus two isn't prime. So one is two.

Case one: q is two, so eight plus r. Three, five, eleven and twenty-three give eleven, thirteen, nineteen and thirty-one.

Twenty-nine, fifty-three, fifty-nine, seventy-one and eighty-nine give thirty-seven, sixty-one, sixty-seven, seventy-nine and ninety-seven.

Case two: r is two. Three cubed plus two is twenty-nine. Prime, and this time it's new! Five cubed is too big.

Nine from case one, plus one new prime from case two. The total is…

Ten!

## Recap

The big idea: an odd prime needs one even piece, and the only even prime is two.

Then split into cases, and count each result once, even when two cases make it.

Square a few primes over breakfast, and see which sums stay prime. Take care!
