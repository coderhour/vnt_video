# Last 3 Digits of a Cube: How Many? | AMC 10 Number Theory

## The question

One thousand possible endings.

Do more than half of them end a perfect cube? Guess now!

How many of the numbers zero to nine hundred ninety-nine are the last three digits of a perfect cube?

For example, eight counts, because two cubed is eight, written zero zero eight.

Choice A: one hundred one. B: five hundred five. C: six hundred twenty-five.

Choice D: eight hundred eight. E: one thousand.

Hi, I'm Vantee.

So we cube whole numbers and keep only the last three digits.

How many different endings can we ever get?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by the last digit

Welcome back! Only the last three digits of n can change the last three digits of n cubed.

So let's sort n by its last digit into four families.

Family one: last digit one, three, seven or nine.

Their cubes are one, twenty-seven, three hundred forty-three and seven hundred twenty-nine.

The last digits come out one, seven, three, nine. Each one exactly once.

Now the tens digit. Cube three, thirteen, twenty-three and thirty-three.

The endings are twenty-seven, ninety-seven, sixty-seven, thirty-seven.

Each time n grows by ten, the tens digit jumps ahead by seven.

Why? n plus ten, cubed, is n cubed plus thirty n squared, plus multiples of one hundred.

So the jump is the last digit of three n squared. Three times nine is twenty-seven: a jump of seven.

Jumps of seven, or of three for last digits one and nine, land on all ten digits before repeating.

The hundreds digit works the same way, as n grows by one hundred.

So every ending with last digit one, three, seven or nine shows up: four times ten times ten, four hundred.

Family two: last digit zero. The cube of a multiple of ten ends in three zeros. One ending.

Family three: last digit five. The cube is odd, and a multiple of five cubed, one hundred twenty-five.

Cubing five, fifteen, twenty-five and thirty-five gives all four odd multiples below one thousand. That's four endings.

Family four: last digit two, four, six or eight. The cube is a multiple of eight, but not of five.

Below one thousand, that's one hundred twenty-five multiples of eight, minus twenty-five multiples of forty.

One hundred candidates. Do they all show up? Try sixteen, which is eight times two.

Swap the two for two plus one hundred twenty-five, which is one hundred twenty-seven.

That's safe: eight times one hundred twenty-five is one thousand, which never touches the last three digits.

One hundred twenty-seven ends in seven, so it's in family one, and three hundred three cubed ends in one hundred twenty-seven.

Double three hundred three. Six hundred six cubed is eight times as big, so it ends in sixteen.

The same trick works for all one hundred candidates.

Add the families: four hundred, plus one, plus four, plus one hundred.

Five hundred five! That's choice B. And yes, just more than half.

## Solution 2: split 1000 into 8 × 125

Here's the fast way. One thousand is eight times one hundred twenty-five.

An ending is fixed by two remainders: dividing by eight, and dividing by one hundred twenty-five.

Each pair of remainders matches exactly one ending from zero to nine hundred ninety-nine.

Divide cubes by eight. Cubing zero through seven leaves zero, one, zero, three, zero, five, zero, seven.

Now divide by one hundred twenty-five. Every multiple of five cubed has remainder zero.

The other one hundred remainders all show up, since our four hundred endings hit every one.

There are five remainders for eight, and one hundred one for one hundred twenty-five.

They pair freely. Can we get remainder three for eight and one for one hundred twenty-five?

Take n equals two hundred fifty-one. It leaves exactly those remainders, and so does its cube.

Five times one hundred one is five hundred five. Same answer! Four plus one, times one hundred plus one: our four families.

Pick this split when the number breaks into parts with no common factor, like eight and one hundred twenty-five.

## Common traps

Choice A, one hundred one, is what you get counting only the remainders for one hundred twenty-five.

Choice C, six hundred twenty-five, counts all one hundred twenty-five remainders. But multiples of five collapse to zero.

Choice D, eight hundred eight, counts all eight remainders for eight. But even cubes are multiples of eight.

Choice E, one thousand, says every ending works. Two never works as an ending: even cubes are multiples of eight.

## Your turn: a variant

Your turn! How many of the numbers zero to ninety-nine are the last two digits of a perfect cube?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Split one hundred into four times twenty-five. Cubes divided by four leave zero, one or three.

For twenty-five, multiples of five give zero, and the other twenty all show up. Twenty-one.

Three times twenty-one: sixty-three endings.

## Recap

Here's the key idea. Split the ending into parts with no common factor.

Count the possible remainders for each part, then multiply.

Now go try the variant again without me!
