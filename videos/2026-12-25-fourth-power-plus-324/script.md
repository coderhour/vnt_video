# 949 Looks Prime. Is It? | AMC 10 Number Theory

## The question

Leo's secret code needs a prime number.

His recipe turns five into nine hundred forty-nine. Is that prime?

The recipe is n to the fourth, plus three hundred twenty-four.

For how many positive integers n is the result a prime number?

Your choices are zero, one, two, three, or four.

Hi, I'm Vantee.

Positive integers are one, two, three, and so on, forever.

A prime has exactly two factors: one and itself. We count the outputs that are prime.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## First look: last digits

Welcome back! We can't test every n, because the list never ends. So let's look at last digits.

If n is even, n to the fourth is even. Add three hundred twenty-four, and it's still even.

It's also bigger than two, so it isn't prime. Cross out every even tile.

Next, take n ending in one, three, seven, or nine. The fourth power always ends in one.

Look: one, eighty-one, two thousand four hundred one, and six thousand five hundred sixty-one.

Add three hundred twenty-four, and the last digit is one plus four. That's five!

A number that ends in five is a multiple of five. These are all bigger than five, so cross them out too.

Only n ending in five is left. Five to the fourth is six hundred twenty-five, so we get nine hundred forty-nine.

It looks prime. But try dividing by thirteen: it's thirteen times seventy-three!

And fifteen, twenty-five, thirty-five are still waiting. We need one idea that covers every single number.

## Solution 1: build a square

Let's build with squares. n to the fourth is n squared, all squared.

And three hundred twenty-four is eighteen squared.

So try one big square: n squared plus eighteen, all squared.

Multiply it out. Eighteen n squared shows up twice, so the middle is thirty-six n squared.

That's thirty-six n squared too much, so we take it away.

Here's the lucky part: thirty-six n squared is six n, all squared!

So our number is a big square, with a smaller square cut out of its corner.

Slice what's left, turn one piece, and slide it over. It's a rectangle!

Its sides are n squared plus eighteen, minus six n, and n squared plus eighteen, plus six n.

Test it with five. Forty-three minus thirty is thirteen, and forty-three plus thirty is seventy-three!

So every output is a product. But careful: one times a prime is still a prime!

Could the shorter side be one? Let's rewrite it as n minus three, all squared, plus nine.

Check it: n squared, minus six n, plus nine, plus nine more. Nine and nine make eighteen.

A square is never negative. So the shorter side is at least nine, and the other side is even longer.

Both factors are always bigger than one, so no output is ever prime. The answer is A, zero!

## Solution 2: spot the pattern

Here's another way in. Make a table, and hunt for factor pairs.

n equals one gives three hundred twenty-five, which is thirteen times twenty-five.

Two gives three hundred forty: ten times thirty-four. Three gives four hundred five: nine times forty-five.

Four gives five hundred eighty: ten times fifty-eight. And five gave us thirteen times seventy-three.

Take nine from each small factor. That leaves four, one, zero, one, four. All squares!

Take nine from each big factor: sixteen, twenty-five, thirty-six, forty-nine, sixty-four. Squares again!

So the small one is n minus three, squared, plus nine. The big one is n plus three, squared, plus nine.

Five rows aren't a proof. But open the brackets, and you get our rectangle's two sides. It always works!

When would you pick this one? When you can't see the square, a small table can show you the factors.

## Common traps

Choice B, one, is what you'd get if you trusted nine hundred forty-nine.

Choice C, two, is what you'd get if you also trusted the output for n equals twenty-five.

But three hundred ninety thousand, nine hundred forty-nine is four hundred ninety-three times seven hundred ninety-three.

Choice D, three, also trusts the output for thirty-five. Choice E, four, adds the one for fifty-five.

Their smallest prime factors are one thousand thirty-three, and two thousand seven hundred thirteen. Sneaky!

## Your turn: a variant

Your turn! For how many positive integers n is n to the fourth, plus four, a prime number?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Four is two squared, so build n squared plus two, all squared.

That's four n squared too much. And four n squared is two n, all squared.

So the factors are n squared plus two, minus two n, and n squared plus two, plus two n.

The smaller one is n minus one, squared, plus one. When n is one, that's just one!

Then the output is one times five. Five is prime!

For every bigger n, both factors are bigger than one. So the answer is exactly one.

## Recap

A fourth power plus a square? Build one big square. If the extra part is a square too, it splits!

Then a prime can only hide where the smaller factor is one.

Happy solving!
