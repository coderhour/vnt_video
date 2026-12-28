# One Number Is 12 × Its Divisor Count | AMC 10 Number Theory

## The question

Twelve has six factors, so twelve is exactly two times its own factor count.

Hi, I'm Vantee.

Exactly one positive integer n equals twelve times the number of its positive divisors. What is n?

Choice A is one hundred forty-four, B is one hundred ninety-two, C is two hundred sixteen.

D is two hundred forty, and E is two hundred eighty-eight.

Divisor is another word for factor: it divides n with no remainder. One and n always count.

Flip the rule around: dividing n by twelve must give n's number of factors. That's our target.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: factor pairs

Welcome back! First, give each choice a target: divide it by twelve.

One hundred forty-four needs twelve factors, one hundred ninety-two needs sixteen, and two hundred sixteen needs eighteen.

Two hundred forty needs twenty, and two hundred eighty-eight needs twenty-four.

Twenty is a nice round target, so let's test two hundred forty first. Solution two checks the rest.

List factor pairs. One times two hundred forty, two times one hundred twenty, three times eighty, four times sixty.

Five times forty-eight. Six times forty. Eight times thirty. Ten times twenty-four.

Twelve times twenty. And fifteen times sixteen.

Seven, nine, eleven, thirteen and fourteen leave a remainder, so they're out.

Why stop at fifteen? Sixteen times sixteen is two hundred fifty-six, already more than two hundred forty.

So any factor above fifteen is the big partner in a pair we already have.

Ten pairs, two factors each: that's twenty factors. Its target was twenty!

Twelve times twenty is two hundred forty. Only one number works, so n is two hundred forty, choice D!

## Solution 2: the factor recipe

Pair lists get long. The factor recipe is faster: break two hundred forty into primes.

That's four twos, a three and a five. Every factor is built from these.

How many twos does a factor use? Zero, one, two, three, or four. Five options.

The three is in or out: two options. Same for the five: two options.

Five times two times two is twenty factors. Same as before!

The recipe: add one to how many times each prime appears, then multiply.

Now the others. One hundred forty-four is four twos and two threes. Five times three: fifteen, not twelve.

One hundred ninety-two is six twos and a three. Seven times two: fourteen, not sixteen.

Two hundred sixteen is three twos and three threes. Four times four: sixteen, not eighteen.

Two hundred eighty-eight is five twos and two threes. Six times three: eighteen, not twenty-four.

Only two hundred forty hits its target. Use the recipe when numbers are big, or you have many to test.

## Solution 3: find a ceiling

What if there were no choices? Then find a ceiling: a size that n can't pass.

Factors come in pairs. Two partners above root n multiply past n, so one is at most root n.

So there are at most root n pairs, and at most two root n factors.

Then n, twelve times its factor count, is at most twenty-four root n.

Divide both sides by root n: root n is at most twenty-four. So n is at most five hundred seventy-six.

That leaves forty-eight multiples of twelve for the recipe. Only two hundred forty hits its target!

## Common traps

Choice A, one hundred forty-four, is what you'd get by using twelve as the factor count: twelve times twelve.

Choice B, one hundred ninety-two, is what you'd get if you forgot that a factor can use zero twos.

Then the twos give four options, not five. Four times two times two is sixteen factors.

And twelve times sixteen is one hundred ninety-two. But odd factors, like fifteen, use no twos at all!

Choice C, two hundred sixteen, is what you'd get if you leave out the pair fifteen times sixteen.

Nine pairs make eighteen factors, and twelve times eighteen is two hundred sixteen.

Choice E, two hundred eighty-eight, is what you'd get if you kept listing up to the target, twenty.

Sixteen and twenty sneak in, but their partners, fifteen and twelve, were already counted.

Ten plus two makes twelve pairs, so twenty-four factors. Twelve times twenty-four is two hundred eighty-eight.

## Your turn: ten times

Your turn! Exactly one positive integer equals TEN times its number of factors.

Is it one hundred twenty, one hundred sixty, one hundred eighty, two hundred, or two hundred forty?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Ten times: the answer

Targets first: divide by ten. You get twelve, sixteen, eighteen, twenty and twenty-four.

One hundred twenty is three twos, a three and a five. Four times two times two: sixteen, not twelve.

One hundred sixty is five twos and a five. Six times two: twelve, not sixteen.

Two hundred is three twos and two fives. Four times three: twelve, not twenty.

Two hundred forty has twenty factors, not twenty-four. One hundred eighty is two twos, two threes and a five.

Three times three times two is eighteen, and its target was eighteen. So it's one hundred eighty!

## Recap

The big idea: turn the rule into a target.

Count factors with the recipe: add one to how many times each prime appears, then multiply.

Now go count the factors of your own age. Keep exploring!
