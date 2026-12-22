# n⁵−n Divisible by 51870: Smallest n? | AMC 10 Number Theory

## The question

Seventy-seven passes every test in this problem. It's still the wrong answer.

Let's catch the smaller number that sneaks in first.

What is the smallest integer n, bigger than one,

such that n to the fifth minus n is divisible by fifty-one thousand eight hundred seventy?

That number is two times three times five times seven times thirteen times nineteen.

Choice A: twenty. B: fifty-seven. C: seventy-seven. D: one hundred ninety. E: two hundred nine.

Hi, I'm Vantee.

So we take n to the fifth power, subtract n, and need a multiple of all six primes.

Plugging in one gives zero, so the question skips it. We want the smallest n after that.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one prime at a time

Let's break n to the fifth minus n into pieces.

Pull out an n, and you get n times n to the fourth minus one.

That splits twice more, into n minus one, n, n plus one, and n squared plus one.

A prime can't be split up, so each prime must divide at least one of these four pieces.

The first three pieces are three numbers in a row. One is even, and one is a multiple of three.

Five is free too. If n ends in two, three, seven or eight, n squared ends in four or nine.

Then n squared plus one ends in five or zero, a multiple of five!

Any other last digit makes one of the first three pieces a multiple of five.

Now seven. Write n as seven q plus r, where r is the remainder.

Then n squared is a multiple of seven, plus r squared. Only the remainder matters!

Here's r squared plus one for r from zero to six: one, two, five, ten, seventeen, twenty-six, thirty-seven.

None is a multiple of seven, so n squared plus one never helps with seven.

Seven must divide n minus one, n, or n plus one. So n leaves remainder zero, one, or six.

For thirteen, run r up to twelve. Twenty-six shows up at r equals five: two times thirteen!

Sixty-five shows up at r equals eight: five times thirteen. Eight is thirteen minus five, a mirror partner.

So thirteen allows remainders zero, one, twelve, and the bonus pair, five and eight.

For nineteen, r and nineteen minus r pair up the same way, so r up to nine is enough.

None of those values, up to eighty-two, is a multiple of nineteen.

So nineteen allows only remainders zero, one, and eighteen.

Now let's hunt. Nineteen's list is the most spread out, so let's walk along it.

Eighteen, nineteen, twenty, then thirty-seven, thirty-eight, thirty-nine.

Divided by seven, they leave four, five, six, two, three, four. Only twenty survives.

But twenty divided by thirteen leaves seven. Not allowed. Next stop: fifty-six, fifty-seven, fifty-eight.

Fifty-six passes seven, but leaves four from thirteen. Fifty-seven leaves one from seven, and five from thirteen.

Every prime is happy. So the answer is fifty-seven, choice B.

## Solution 2: test the choices

On test day, here's a faster way: check the choices, smallest first.

For twenty, the four pieces are nineteen, twenty, twenty-one, and four hundred one.

Two, three, five, seven and nineteen all show up. But four hundred one isn't a multiple of thirteen.

Now try n equals fifty-seven. The pieces are fifty-six, fifty-seven, fifty-eight, and three thousand two hundred fifty.

Fifty-six holds the seven. Fifty-seven is three times nineteen. Fifty-eight is even.

And three thousand two hundred fifty is thirteen times two hundred fifty, with the five inside.

Pick this shortcut when you have choices. Solution one proves that nothing smaller works.

## Common traps

Choice A, twenty, is what you'd get if you forgot thirteen. It passes every other prime.

Choice C, seventy-seven, really works, but it's not the smallest.

You'd reach it first if you missed thirteen's bonus pair, five and eight.

Choice D, one hundred ninety, also works. You'd get it by putting an extra rule on five.

Demanding remainders zero, one, or four from five throws out fifty-seven, but five was free all along.

Choice E, two hundred nine, works too. It's what both slips together give.

Three wrong choices work. The question asks for the SMALLEST.

## Your turn: a variant

Your turn! Find the smallest n bigger than one where n to the fifth minus n is divisible by seven thousand four hundred ten.

That's two times three times five times thirteen times nineteen. No seven this time.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Two, three and five are free again. Walk nineteen's list: eighteen comes first.

Eighteen divided by thirteen leaves five, a bonus remainder! So eighteen passes.

Check the pieces: seventeen, eighteen, nineteen, and three hundred twenty-five, which is twenty-five times thirteen.

So the answer is eighteen. Miss the bonus pair, and you'd say thirty-eight.

## Recap

Split the big number into primes, and find which remainders work for each prime.

Watch for bonus remainders, like five and eight for thirteen. Then walk the most spread-out list.

Now go try the variant again without me!
