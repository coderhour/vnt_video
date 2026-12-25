# Add 1, Halve the Digit Sum: How Many? | AMC 10 Number Theory

## The question

Which has the bigger digit sum: two hundred ninety-nine, or three hundred? Guess now!

Hi, I'm Vantee.

For how many four-digit numbers n is the digit sum of n TWICE the digit sum of n plus one?

Is it two, twenty-six, twenty-eight, thirty, or thirty-two?

Two hundred ninety-nine has digit sum twenty. Three hundred has digit sum three!

So adding one can make a digit sum fall. We want it to fall to exactly half.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the nines

Welcome back! Usually, adding one makes the last digit one bigger. So the digit sum goes UP.

That can't cut it in half. So n has to end in a nine.

Now that nine rolls over to zero, and the digit before it grows by one.

Lose nine, gain one. With one nine at the end, the digit sum falls by eight.

With two nines, we lose eighteen and gain one. It falls by seventeen.

With three nines, we lose twenty-seven and gain one. It falls by twenty-six.

Here's the key. When a sum is cut in half, the part we lose equals the part that's left.

One nine: we lose eight, so eight is left. The digit sum of n was sixteen.

Two nines: we lose seventeen, so seventeen is left. The digit sum was thirty-four.

Three nines: we lose twenty-six, so the sum was fifty-two. But four digits only reach thirty-six!

Four nines? That's one number, and its digit sum goes from thirty-six to one. Not half!

Case one: digit sum sixteen. Take away the nine, and the first three digits add up to seven.

The third digit can't be nine, so there's no second nine to worry about.

Go by the first digit. It can't be zero. If it's one, the next two add up to six.

The second digit can be zero to six, and the third makes up the rest. Seven numbers.

If it's two, the next two add up to five. Six numbers. Each step up, we lose one.

Seven, six, five, four, three, two, one. Case one gives twenty-eight numbers.

Case two: digit sum thirty-four. Take away both nines, and the first two digits add up to sixteen.

That's eight and eight, nine and seven, or seven and nine.

Careful! Seven and nine gives us THREE nines at the end. So it's out, and two numbers stay.

Twenty-eight plus two makes thirty numbers! That's choice D.

## Solution 2: work backwards

Here's a sneaky way: work backwards from n plus one.

The nines at the end of n turned into zeros. So let's count those zeros.

One zero: the digit sum left is eight. So the first three digits add up to eight.

The first digit can't be zero. Neither can the third, or we'd have two zeros at the end.

Picture eight dots to share among those digits. With only eight, no digit can pass nine.

Give one dot to the first digit, and one to the third. Six dots are left.

Line them up with two dividers, to make three groups. That's eight spots in a row.

Pick two spots for the dividers: eight times seven, divided by two, since the dividers look the same.

That's twenty-eight, with no list at all!

Two zeros: seventeen is left. So the first two digits are nine and eight, or eight and nine.

Three or four zeros can't work, just like before.

Twenty-eight plus two is thirty again! And no fakes to throw out.

When would you pick this one? When the list would get long.

## Common traps

Choice C, twenty-eight, forgets the numbers that end in two nines.

But eight thousand eight hundred ninety-nine works! Thirty-four falls to seventeen.

Choice A, two, counts only those two numbers.

Choice B, twenty-six, is what you'd get if you took the two away instead of adding them.

Choice E, thirty-two, is what you'd get if you also let in these two fakes.

Their digit sums fall from thirty-four to eight, and from thirty-six to one. That's not half!

## Your turn: three times

Your turn! For how many four-digit numbers n is the digit sum THREE times the digit sum of n plus one?

Pause the video here, and give it a try!

*(Pause and try it: 5 s countdown)*

## Three times: the answer

Now only one third is left. So the part we lose is twice the part that's left.

With one nine, we lose eight, so four is left. So the digit sum of n was twelve.

Take away the nine, and the first three digits add up to three.

First digit one gives three numbers, two gives two, and three gives one.

For two nines at the end, we lose seventeen. That's odd, so it can't be twice a whole number.

Three nines would need thirty-nine. Too big! And four nines goes from thirty-six to one.

Three plus two plus one. The answer is six numbers!

## Recap

When you add one, each nine at the end loses nine, and the carry gives back just one.

So sort by the nines at the end. They fix the digit sum. Then count the digits in front.

Now go try the variant again without me!
