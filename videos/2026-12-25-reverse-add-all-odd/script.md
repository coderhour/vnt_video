# Flip It, Add It: All Odd Digits?

## The question

In this sum, four plus four lands on a NINE!

And every digit on the bottom row is odd. How can that be?

How many three-digit numbers, with a ones digit that isn't zero, have this property?

Add the number to its reverse, and every digit of the sum is odd.

Is it twenty, fifty, eighty, one hundred, or one hundred twenty?

Hi, I'm Vantee.

To reverse, read the digits backwards. One hundred twenty-three becomes three hundred twenty-one.

They add to four hundred forty-four. Those digits are even, so one hundred twenty-three fails.

But three hundred forty-eight works. Its sum is one thousand one hundred ninety-one: all odd digits!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the carries

Let's stack the number on top of its reverse, and add one column at a time.

The first and last digits swap places. So both end columns add the same two digits.

Let's call those the outer digits, and call their sum the outer total.

The middle column adds a digit to itself. That's always even!

To end in an odd digit, that column needs a carried one.

That's our mystery nine: four plus four is eight, plus a carried one makes nine.

The carry comes from the ones column. So the outer total must be ten or more.

The ones digit of the sum must be odd too. So the outer total is odd.

Two digits add to eighteen at most. That leaves eleven, thirteen, fifteen and seventeen.

Let's list the pairs. Eleven goes from two and nine, up to nine and two. That's eight pairs.

Thirteen starts at four and nine: six pairs. Fifteen starts at six and nine: four pairs.

Seventeen is only eight and nine, or nine and eight: two pairs.

Eight plus six plus four plus two makes twenty outer pairs in all.

Now the hundreds column. It adds the outer digits again, so its total is already odd.

If the middle column carried a one into it, that total would turn even. So no carry allowed!

That means twice the middle digit, plus one, is at most nine.

So the middle digit is zero, one, two, three or four. Five choices.

And the hundreds column carries a one to the front. One is odd too, so every digit works!

Any outer pair can go with any middle digit. So we multiply: twenty times five is…

One hundred! That's choice D.

## Solution 2: climb by twenty

Here's another way: place value. Each outer digit sits once in the hundreds and once in the ones.

So it counts one hundred one times. The middle digit counts ten plus ten, so twenty times.

The sum is one hundred one times the outer total, plus twenty times the middle digit.

Say the outer total is seven. We start at seven hundred seven, with a zero in the tens.

Adding twenties keeps that tens digit even. So every outer total below ten fails.

The last digit must be odd, so we're back to eleven, thirteen, fifteen and seventeen.

Eleven starts us at one thousand one hundred eleven. Now climb by twenties!

The tens digit goes one, three, five, seven, nine. That's five good sums.

The next step is one thousand two hundred eleven. That two is even, and it stays for every later step.

Thirteen, fifteen and seventeen work the same way: five good steps each.

Eleven has eight pairs, times five steps: forty numbers. Then come thirty, twenty and ten.

Forty plus thirty plus twenty plus ten is one hundred. It matches!

Pick this way when you'd rather watch the sums grow than track the carries.

## Common traps

Choice A: twenty counts only the outer pairs. It forgets the middle digit.

Choice B: fifty is what you'd get if you counted each outer pair in only one order.

But three hundred forty-eight and eight hundred forty-three are two different numbers.

Choice C: eighty is what you'd get if the middle digit stopped at three. But four works too!

Choice E: one hundred twenty is what you'd get if you also let the middle digit be five.

But three hundred fifty-eight plus its reverse is one thousand two hundred eleven. That two is even!

## Your turn: a variant

Your turn! Take a three-digit number again, with a ones digit that isn't zero. Add its reverse.

For how many such numbers is every digit of the sum EVEN?

Pause here, and think about the carries!

*(Pause and try it: 5 s countdown)*

Twice the middle digit is already even. So this time, the ones column must NOT carry.

The outer total is even and below ten: two, four, six or eight.

With no zeros, those have one, three, five and seven pairs. That's sixteen pairs.

A carry into the hundreds would turn it odd. So the middle digit is zero to four again.

Sixteen times five is eighty numbers!

## Recap

In a three-digit number plus its reverse, the middle column is odd only when a carry arrives.

So let the carries choose the outer digits. Then count the middle digit on its own, and multiply.

Keep that pencil moving!
