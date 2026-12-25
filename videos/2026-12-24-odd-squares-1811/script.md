# 1811 Tiles, Odd Squares Only: How Many? | AMC 10 Remainders

## The question

You have one thousand eight hundred eleven tiles to lay as square patios.

Every side is odd, and all the sizes are different.

Here's the AMC 10-style question. What is the largest number of different odd positive integers

with squares that add up to one thousand eight hundred eleven?

Choice A: three. Choice B: seven. Choice C: nine. Choice D: ten. Choice E: eleven.

Hi, I'm Vantee.

Odd squares are 1, 9, 25, 49, 81, and so on. Each one can be used only once.

For example, nine plus twenty-five is thirty-four. That's two squares.

We must hit our total exactly, with as MANY squares as we can.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: size, then remainders

Welcome back! To fit lots of squares, start with the smallest ones and keep a running total.

Ten squares make one thousand three hundred thirty. Eleven squares make one thousand seven hundred seventy-one.

Twelve make two thousand three hundred. Too big! So we can use eleven at most.

But eleven squares leave forty tiles over. Could a different eleven fit exactly?

Our eleven used every odd number up to twenty-one. Any other eleven needs twenty-three or more.

Twenty-three squared is 529. The other ten squares add to at least one thousand three hundred thirty.

That makes at least one thousand eight hundred fifty-nine. Too big! So eleven jumps right over our target.

So is it ten? Before we hunt, let's divide some odd squares by eight.

Nine, twenty-five, forty-nine, eighty-one. The remainder is one, every time!

Here's why. Take one away from n squared, and you get n minus one, times n plus one.

Since n is odd, those are two even numbers in a row. So one of them is a multiple of four.

An even number times a multiple of four is a multiple of eight. So n squared is one more than that.

So every square brings one leftover. Ten squares bring ten leftovers, and that's eight plus two.

But one thousand eight hundred eleven is eight times 226, plus three. So the remainder must be three!

So the number of squares must be three, or eleven, or nineteen, going up by eight.

Nineteen is too many, and eleven is out. Only three is left.

Let's make sure three really works. Start big: forty-one squared is one thousand six hundred eighty-one.

That leaves 130, which is 121 plus nine.

So the sides are three, eleven, and forty-one. The answer is three. Choice A!

## Solution 2: the pinwheel picture

Want to SEE that remainder? Take a five by five square.

Keep one tile in the center. The rest splits into eight equal staircases, three tiles each.

Every odd square bigger than one does this. In a seven by seven, each staircase has six tiles.

Staircase sizes go 1, 3, 6, 10, and so on: the triangular numbers. For a lone tile, the size is zero.

Now test eleven squares. Eleven centers leave one thousand eight hundred tiles, so one staircase from each must add to 225.

The eleven smallest sizes, from zero to fifty-five, add to only 220.

Any other eleven needs sixty-six or more. The other ten add to at least 165. That's at least 231. Too big!

Ten centers leave one thousand eight hundred one, and eight doesn't divide that. It fails for nine too, all the way down to four.

Three centers leave one thousand eight hundred eight, which is eight times 226. And 1 plus 15 plus 210 is 226. Three works!

When would you pick this one? When you like pictures. In a contest, Solution 1 is faster.

## Common traps

Choice E, eleven, passes the remainder test, and the smallest eleven are small enough.

But the totals jump from one thousand seven hundred seventy-one to at least one thousand eight hundred fifty-nine.

Choice D, ten, is what you'd get by stepping down from eleven. But ten odd squares make an even total.

Choice C, nine, is what you'd get from odd and even alone. But divide by eight, and nine squares leave one.

Choice B, seven, is what you'd get if you divided by four. Both seven and one thousand eight hundred eleven leave remainder three.

But divide by eight, and seven squares leave remainder seven. The bigger divisor catches it.

## Your turn: a variant

Your turn! What is the largest number of different odd positive integers

whose squares add up to one thousand four hundred ten?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Eleven squares need at least one thousand seven hundred seventy-one, so ten is the most.

Divide one thousand four hundred ten by eight. The remainder is two, so the count is two or ten.

The ten smallest make one thousand three hundred thirty. We're short by eighty. Don't give up yet!

Swap nineteen for twenty-one. That's 441 minus 361, which is exactly eighty.

So this time the big count works. The answer is ten!

## Recap

Divide any odd square by eight, and one is left. So the total's remainder limits how many squares fit.

Then check the biggest count that fits. It might work, or it might jump right over.

Happy solving!
