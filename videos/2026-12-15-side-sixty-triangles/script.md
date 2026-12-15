# 60, 899, 901: A Right Triangle?! | AMC 10 Number Theory

## The question

Sixty, eight hundred ninety-nine, nine hundred one. That's a real right triangle!

How many right triangles with whole-number side lengths have a side of length sixty?

Congruent ones count once. Is it fourteen, fifteen, twenty-six, twenty-seven or twenty-eight?

Hi, I'm Vantee.

One side is sixty. It could be a leg, or the hypotenuse, the longest side.

We need both cases. And the same triangle, flipped or turned, counts only once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: List the factor pairs

Case one: sixty is a leg. Call the other leg b, and the hypotenuse c.

Pythagoras says sixty squared plus b squared equals c squared.

So c squared minus b squared is sixty squared, which is three thousand six hundred.

Here's the trick: c squared minus b squared equals c minus b, times c plus b.

So c minus b, times c plus b, is three thousand six hundred.

Now c minus b and c plus b differ by two times b, an even number.

So they're both even, or both odd. Their product is even, so both are even.

For example, nine times four hundred fails: c would be two hundred four and a half.

So write c minus b as two times u, and c plus b as two times v.

Then four times u times v is three thousand six hundred, so u times v is nine hundred.

And c minus b is the smaller one, so u is smaller than v.

Let's make a list of factor pairs of nine hundred, smaller factor first.

One and nine hundred, two and four hundred fifty, three and three hundred.

Four and two hundred twenty-five, five and one hundred eighty, six and one hundred fifty.

Nine and one hundred, ten and ninety, twelve and seventy-five, fifteen and sixty.

Eighteen and fifty, twenty and forty-five, twenty-five and thirty-six.

Thirty times thirty would make u equal v. Then b is zero, so it doesn't count.

That's thirteen pairs, so thirteen triangles with sixty as a leg.

Each pair gives one triangle: c is u plus v, and b is v minus u.

One and nine hundred give eight hundred ninety-nine and nine hundred one: our first triangle!

Twenty-five and thirty-six give the triangle eleven, sixty, sixty-one.

## Case 2: 60 as the hypotenuse

Case two: sixty is the hypotenuse. Now a squared plus b squared is three thousand six hundred.

Here's a threes rule. A square divided by three leaves zero or one, never two.

A square leaves zero only when the number itself is a multiple of three.

So two squares add to a multiple of three only if both are multiples of three.

Our sum is a multiple of three, so a and b are too. Divide by three: hypotenuse twenty.

Now a twos rule. An odd number squared is one more than a multiple of four.

Two odd squares add to two more than a multiple of four. One odd and one even make an odd sum.

Four hundred is a multiple of four, so both legs are even. Halve them: hypotenuse ten.

One hundred is a multiple of four too. Divide by two again: hypotenuse five.

With hypotenuse five, try legs one to four. Only three and four work.

Scale back up by twelve: thirty-six, forty-eight, sixty. That's exactly one triangle.

Thirteen plus one is fourteen. The answer is choice A: fourteen!

## Solution 2: Count the divisors

Here's a faster way to count the factor pairs of nine hundred.

Nine hundred is two squared, times three squared, times five squared.

A divisor picks zero, one or two twos. The same for threes, and the same for fives.

That's three times three times three, so twenty-seven divisors.

One divisor, thirty, pairs with itself. The other twenty-six make thirteen pairs.

When would you pick this one? When a number has too many divisors to list.

## Common traps

Choice C, twenty-six, is what you'd get counting both orders of each factor pair.

One and nine hundred, then nine hundred and one, is the same triangle counted twice.

Choice D, twenty-seven, adds the hypotenuse triangle once. Choice E, twenty-eight, adds it twice.

Choice B, fifteen, is what you'd get keeping thirty and thirty. That makes b zero: no triangle.

And if you forgot the hypotenuse case, you'd get thirteen. It's not even a choice, which is a clue.

## Your turn: a variant

Your turn! How many right triangles with whole-number sides have a side of length thirty?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

As a leg: c squared minus b squared is nine hundred.

Both factors are even, so four u v is nine hundred, and u v is two hundred twenty-five.

That's three squared times five squared: nine divisors. Drop fifteen times fifteen: four pairs.

As the hypotenuse: the threes rule gives hypotenuse ten, and the twos rule gives five.

So it's eighteen, twenty-four, thirty. Four plus one: five triangles!

## Recap

For a given leg, split its square into c minus b, times c plus b. Both even, or both odd.

Then check the hypotenuse case too.

Happy solving!
