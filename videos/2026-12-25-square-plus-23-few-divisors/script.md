# p² + 23: Which Primes Make the Cut? | AMC 10 Number Theory

## The question

A marching band stands five by five. Then twenty-three more players join.

In how many ways can they all line up in equal rows?

The number of rows must be a divisor. Now swap five for any prime, p.

For which primes does p squared plus twenty-three have at most twelve positive divisors?

What is the sum of all those primes?

Choice A: ten. Choice B: twelve. Choice C: fifteen. Choice D: seventeen. Choice E: twenty-eight.

Hi, I'm Vantee.

At most twelve means that exactly twelve is allowed, too.

Primes go on forever, so we also need a reason to stop looking.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: The hidden 24

Let's begin with the smallest prime. Two squared plus twenty-three is twenty-seven.

Twenty-seven is three to the third. A divisor can use zero, one, two or three of those threes.

Four choices means four divisors. So here's the shortcut: add one to each exponent, then multiply.

Three gives thirty-two, which is two to the fifth. Five plus one is six divisors.

Five gives our forty-eight players: two to the fourth times three. Five times two is ten divisors.

Seven gives seventy-two: two cubed times three squared. Four times three is twelve. It just fits!

Eleven gives one hundred forty-four: two to the fourth times three squared. Five times three is fifteen. Too many!

But could a giant prime sneak back in? Let's find out.

Look at forty-eight, seventy-two and one hundred forty-four. They're all multiples of twenty-four!

To see why, write twenty-three as twenty-four minus one. We get p squared minus one, plus twenty-four.

And p squared minus one is p minus one, times p plus one. Those are the two neighbors of p.

Take any prime bigger than three. It's odd, so both of its neighbors are even.

They're two even numbers in a row, so one is a multiple of four. Their product is a multiple of eight.

Also, one of any three numbers in a row is a multiple of three. It isn't p, so it's a neighbor.

Eight and three share no prime factors, so the neighbors' product is a multiple of twenty-four.

Add twenty-four, and it's still a multiple of twenty-four. So it wasn't luck!

Twenty-four is two cubed times three. Four times two is eight divisors already.

A new prime factor, like five or seven, at least doubles that to sixteen. Too many!

So we can only add extra twos and threes. No extras leaves twenty-four, with eight divisors.

One extra two makes forty-eight, with ten. Two make ninety-six, with twelve. One extra three makes seventy-two, with twelve.

Three extra twos give fourteen. Two extra threes give sixteen. One of each gives fifteen. All too many!

Take twenty-three away from each, and p squared is one, twenty-five, seventy-three or forty-nine.

One isn't a prime, and seventy-three isn't a perfect square. That leaves only five and seven.

Now bring back two and three, the primes we tested first. Two plus three plus five plus seven is…

Seventeen! The answer is choice D.

## Solution 2: Partner up

Here's another way to stop the giants. Divisors come in partners that multiply to the number.

From five onward, all eight divisors of twenty-four divide our number, too.

Their partners are the number over one, over two, and so on. The smallest is the number over twenty-four.

What if the number is bigger than twenty-four times twenty-four? Then every partner is bigger than twenty-four.

That's eight small divisors plus eight new partners. At least sixteen, so too many!

Twenty-four times twenty-four is five hundred seventy-six. So only primes up to twenty-three are left to test.

Eleven gave fifteen. Thirteen gives fourteen. Seventeen, nineteen and twenty-three each give sixteen.

So the list still stops at seven. Pick partners when you want a safe place to stop testing.

## Common traps

Choice A, ten, leaves out seven. That's what you'd get if you read at most twelve as less than twelve.

Choice B, twelve, is only five plus seven. The pattern starts at five, so test two and three by hand.

Choice C, fifteen, forgets two, the only even prime.

Choice E, twenty-eight, adds eleven too. But one hundred forty-four has fifteen divisors, not twelve.

## Your turn: a new number

Your turn! Let's change twenty-three to seventy-one.

What is the sum of all primes for which p squared plus seventy-one has at most twelve positive divisors?

Pause the video, and look for the hidden twenty-four!

*(Pause and try it: 5 s countdown)*

Two gives seventy-five, with six divisors. Three gives eighty, with ten. Both work!

Seventy-one is seventy-two minus one. So from five onward, we get multiples of twenty-four again.

As before, only twenty-four, forty-eight, seventy-two and ninety-six have at most twelve divisors.

Take away seventy-one. Two are too small, and the others leave p squared as one or twenty-five.

Only five is a prime. So the sum is two plus three plus five, which is ten. Great job!

## Recap

For every prime bigger than three, p squared is one more than a multiple of twenty-four.

Test the small primes by hand, then let that hidden twenty-four rule out the giants.

Happy solving!
