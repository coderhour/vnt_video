# AMC 10 Core Formula: Number Bases

## The formula

Ten plus ten equals one hundred? It's TRUE, if you count in base two!

I'm Vantee. Bases show up again and again on the AMC 10, and one formula handles them all.

## What it says

Our numbers are base ten. Three hundred forty-five is three hundreds, four tens and five ones.

Each place is worth ten times the place to its right.

In base b, each place is worth b times the place to its right: ones, b, b squared, b cubed.

So a base-b number is each digit times its place value, all added up.

The rules: b is a whole number, at least two. Each digit goes from zero up to b minus one.

Check it in base two. The places are one, two, four and eight.

So one, zero, one, one in base two is eight, plus zero, plus two, plus one: eleven.

And our hook: one, zero in base two is two. Two plus two is four, and four is one, zero, zero in base two!

## Why it's true

Why powers of b? Picture a car's odometer whose wheels only show zero, one and two. That's base three.

Count up: zero, one, two. One more click, and the ones wheel rolls back to zero and pushes the next wheel to one.

So one, zero in base three is three. Keep going: one one, one two, two zero, two one, two two.

That's eight. One more click, and BOTH wheels roll over: one, zero, zero. That's nine.

Each click of the second wheel takes three clicks of the first. So the second wheel counts threes.

Each click of the third wheel takes three clicks of the second: three threes, nine. It counts three squared.

And nine is the first number with three digits. A new digit starts at each power of the base.

In base b, the wheels roll over at b, so the places count one, b, b squared, and so on.

Now the other way: eleven dots into base three. Bundle them in threes: three bundles, two dots left.

Bundle the bundles in threes: one big bundle of nine, no small bundles left, two dots.

That's one, zero, two in base three. Nine plus zero plus two is eleven!

So the formula isn't magic. It's just bundling in groups of b.

## Example 1: into base eight

Example one. Write two thousand twenty-six in base eight. What is the sum of its digits?

We're going INTO base eight, so let's bundle in eights.

Two thousand twenty-six over eight is two hundred fifty-three, remainder two.

Two hundred fifty-three over eight is thirty-one, remainder five. Thirty-one over eight is three, remainder seven.

Three is less than eight, so we stop. The first remainder is the ones, so read up: three, seven, five, two.

Check with the formula. The base-eight places are five hundred twelve, sixty-four, eight and one.

Three times five hundred twelve, plus seven times sixty-four, plus five times eight, plus two: two thousand twenty-six!

So the digit sum is three plus seven plus five plus two: seventeen!

## Example 2: counting digits

Example two is AMC 10-style. Take the positive whole numbers less than one hundred.

How many of them have the same number of digits in base four as in base five?

Choices: forty-six, fifty, fifty-three, fifty-six, or sixty-three.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Remember the odometer: a new digit starts at each power of the base.

In base four, that's four, sixteen and sixty-four. In base five, it's five and twenty-five. One hundred twenty-five is past ninety-nine.

Line them up. From one to three, both bases use one digit. That's three numbers.

From five to fifteen, both use two digits. Fifteen minus five, plus one: eleven numbers.

From twenty-five to sixty-three, both use three digits. Sixty-three minus twenty-five, plus one: thirty-nine.

Three plus eleven plus thirty-nine is fifty-three!

Forget the one-digit numbers, and you'd get fifty.

Count the numbers that DON'T match, and you'd get forty-six.

Think four, sixteen and sixty-four belong to the band below them? Each band gains one: fifty-six.

And sixty-three just counts every number up to sixty-three.

## Example 3: digits in reverse

Example three is a challenge. A number N is written x, y, z in base six.

In base eleven, it's the same digits backwards: z, y, x. What is N?

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Two bases at once? Let's write N with the formula twice.

Base six: thirty-six x, plus six y, plus z. Base eleven: one hundred twenty-one z, plus eleven y, plus x.

Set them equal and tidy up: thirty-five x equals one hundred twenty z, plus five y.

Divide everything by five: seven x equals twenty-four z, plus y.

Now the digit rule! Base-six digits are at most five. So seven x is at most thirty-five.

z leads in base eleven, so it isn't zero. And z equals two makes twenty-four z forty-eight: too big. So z is one.

Then seven x is twenty-four plus y: from twenty-four to twenty-nine. The only multiple of seven there is twenty-eight!

So x is four, and y is four. N is four, four, one in base six.

That's one hundred forty-four, plus twenty-four, plus one: one hundred sixty-nine!

Check in base eleven. The digits are one, then four, then four.

That's one hundred twenty-one, plus forty-four, plus four: one hundred sixty-nine again!

## Common traps

Trap one: a digit as big as the base. Two, five in base five? Not a number! Base-five digits stop at four.

Five itself is written one, zero in base five.

Trap number two: the places start at the base.

Read one, zero, one, one in base two with places sixteen, eight, four, two, and you would get twenty-two.

The rightmost digit always counts ones. That's b to the zero.

Trap three: dropping a zero. Eleven in base three is one, zero, two. Write one, two, and you'd have five.

The zero holds the place for threes, like an odometer wheel sitting at zero.

## Last video's challenge

Before we wrap up: last video's challenge!

Ninety-nine is nine times eleven, so use both tests. The digit sum is eleven plus P plus Q, so P plus Q is seven or sixteen.

For eleven, start at the ones: Q minus seven plus two minus P plus two, which is Q minus P minus three. It must be zero or minus eleven, and minus eleven fails both sums. So Q is P plus three.

Sixteen can't split that way, but seven can: two and five. Twenty-two thousand two hundred seventy-five. The answer is C!

## Your challenge

Now here's your challenge!

For how many bases from two to twenty does two thousand twenty-six, written in that base, end in the digit one? A, one. B, two. C, three. D, four. Or E, five.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: in base b, each digit counts a power of b. Digits go from zero to b minus one.

We bundled two thousand twenty-six in eights, lined up digit counts, and flipped a number's digits across two bases.

Keep rolling those odometers, and see you next time!
