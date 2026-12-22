# 3-element subsets with product divisible by 30

## The question

Thirty raffle tickets. You grab three.

You win if the product is a multiple of thirty. How many winning grabs?

Today's AMC 10-style question: how many three-element subsets of one to thirty have a product divisible by thirty?

Choice A: four hundred six. B: four hundred forty-one. C: one thousand two hundred eighty-five.

D: one thousand three hundred forty-one. E: two thousand seven hundred seventy-five.

Hi, I'm Vantee.

A subset means order doesn't matter, and no number is picked twice.

Thirty is two times three times five. So the product needs a two, a three AND a five.

One number can bring more than one. Six brings a two and a three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the losers

First, all the grabs. Thirty choices, then twenty-nine, then twenty-eight.

But each group of three shows up in six orders, so divide by six.

We call this thirty choose three. It's four thousand sixty in all.

Counting winners head-on gets messy. Who brings the two? The three? The five?

So let's flip it. A grab LOSES when its product is missing a two, a three, or a five.

We'll count the losers, then subtract them from four thousand sixty.

No two means all three numbers are odd. There are fifteen odd numbers.

Fifteen choose three: fifteen times fourteen times thirteen over six. That's four hundred fifty-five.

No three: drop the ten multiples of three. Twenty choose three is one thousand one hundred forty.

No five: drop the six multiples of five. Twenty-four choose three is two thousand twenty-four.

Add the three piles: three thousand six hundred nineteen. But some groups sit in two piles!

Take one, five and seven. No two AND no three. We counted that grab twice.

So let's count the overlaps. No two and no three: look at one to six.

Only the numbers one and five dodge both. Five blocks of six give ten numbers: one hundred twenty grabs.

No two and no five: each block of ten has one, three, seven and nine. Twelve numbers: two hundred twenty grabs.

No three and no five: each block of fifteen has eight. Sixteen numbers: five hundred sixty grabs.

Subtract all three overlaps: three thousand six hundred nineteen minus nine hundred.

One more spot: the middle, where all three circles meet.

Numbers with no two, no three and no five: one, seven, eleven, thirteen, seventeen, nineteen, twenty-three, twenty-nine.

Eight numbers, so fifty-six grabs. We added them three times, then subtracted them three times.

So they aren't counted at all! Add the fifty-six back: two thousand seven hundred seventy-five losers.

Four thousand sixty minus two thousand seven hundred seventy-five is one thousand two hundred eighty-five.

The answer is C!

## Solution 2: fill the Venn diagram

Here's a second way that shows every piece. Fill the Venn diagram from the middle out.

The center is fifty-six: the grabs missing all three.

No two and no three had one hundred twenty. Take out the center: sixty-four left in that lens.

Same for the others: two hundred twenty minus fifty-six is one hundred sixty-four.

And five hundred sixty minus fifty-six is five hundred four.

Now the outer parts. No two had four hundred fifty-five. Take out its three inner pieces: one hundred seventy-one.

No three: one thousand one hundred forty, minus its inner pieces, leaves five hundred sixteen.

No five: two thousand twenty-four, minus its inner pieces, leaves one thousand three hundred.

Add all seven pieces: they total two thousand seven hundred seventy-five, the same losers as before!

When would you pick this way? When you want to see every piece, or double-check your plus and minus signs.

## Common traps

Choice A, four hundred six, counts only grabs that contain thirty itself: twenty-nine choose two.

But five, six and seven make two hundred ten, a multiple of thirty with no thirty in sight!

Choice B, four hundred forty-one, subtracts the three piles but never fixes the double counts.

Choice D, one thousand three hundred forty-one, fixes the double counting but forgets to add the middle back.

Choice E, two thousand seven hundred seventy-five, is the number of losers. Remember to subtract!

## Your turn: a variant

Your turn! Now grab three numbers from one to ten.

How many grabs have a product divisible by thirty?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

All grabs: ten choose three is one hundred twenty.

No two: five odd numbers, ten grabs. No three: seven numbers, thirty-five. No five: eight numbers, fifty-six.

Overlaps: no two and no three leaves one, five and seven. That's one grab.

No two and no five leaves four numbers: four grabs. No three and no five leaves five numbers: ten grabs.

The middle has only one and seven. You can't pick three from two, so that's zero!

Losers: one hundred one, minus fifteen, plus zero: eighty-six. So one hundred twenty minus eighty-six is thirty-four!

## Recap

The big idea: when a product needs several primes, count the grabs that miss one.

Add the piles, subtract the overlaps, add back the middle. Then subtract from the total.

Keep that pencil moving!
