# Below a Million: Digit Sum 9, Divisible by 18 | AMC 10-Style Level 4

## The question

Eighteen works. So does one hundred eight. How many numbers like these hide below a million?

Hi, I'm Vantee.

Today's AMC 10-style question: look at the positive integers less than one million.

How many have digit sum nine and are divisible by eighteen?

Is it seven hundred fifteen, one thousand one, one thousand one hundred seventy-six, one thousand two hundred six, or one thousand two hundred eleven?

Digit sum nine means the digits add up to nine. In one hundred eight, one plus zero plus eight is nine.

Divisible by eighteen means nothing is left over. One hundred eight is exactly six eighteens.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fix the last digit

Welcome back! Eighteen is two times nine, and two and nine share no factor bigger than one.

So a number is divisible by eighteen exactly when it's divisible by both two and nine.

A digit sum of nine already makes a number divisible by nine. That test is free!

So only the last digit is left to check. It must be even: zero, two, four, six or eight.

Let's use six boxes, one for each digit, and fill any empty front boxes with zeros.

So eighteen becomes zero, zero, zero, zero, one, eight. Every number below a million fits.

If the last digit is zero, the other five digits add to nine. If it's two, they add to seven.

A last digit of four leaves five, six leaves three, and eight leaves just one.

How many ways can five digits add to nine? Let's build a table, one digit at a time.

With one digit, every total has one way. A total of three is just the digit three.

With two digits, let's make a total of three. The new digit can be zero, one, two or three.

That leaves three, two, one or zero for the old digit, one way each. So four ways.

So every new entry is a running total: add the row above, from the left end up to that column.

That makes the two-digit row one, two, three, and so on, up to ten.

Running totals again! The three-digit row goes one, three, six, ten, up to fifty-five.

Two more rows, the same way. Four digits end at two hundred twenty, and five digits at seven hundred fifteen.

Now read the five-digit row. Nine gives seven hundred fifteen, and seven gives three hundred thirty.

Five gives one hundred twenty-six, three gives thirty-five, and one gives five.

Now add all five cases: seven hundred fifteen, three hundred thirty, one hundred twenty-six, thirty-five and five.

So the count of these numbers below a million is

One thousand two hundred eleven!

## Solution 2: dots and dividers

Here's another way to count each case. For a last digit of zero, picture nine dots in a row.

Drop in four dividers. They cut the dots into five groups, and those are the five digits.

Two dividers side by side leave an empty group. That digit is zero.

Nine dots plus four dividers make thirteen spots. Four of those spots hold the dividers.

Pick the spots one by one: thirteen choices, then twelve, then eleven, then ten.

But the dividers look alike. Four of them can be picked in twenty-four orders, so divide by twenty-four.

That gives seven hundred fifteen again! The other cases have eleven spots, nine, seven and five.

They give three hundred thirty, one hundred twenty-six, thirty-five and five. The same counts!

It's safe here: with at most nine dots, no digit can go past nine.

When would you pick this one? When there are lots of digits and the table gets long.

## Common traps

Seven hundred fifteen is the zero case alone. But two, four, six and eight work as last digits too.

One thousand one hundred seventy-six is what you'd get without last digit six. That skips thirty-five numbers.

One thousand two hundred six is what you'd get without last digit eight. That skips five numbers, and eighteen is one of them.

What about one thousand one? Run the table for a sixth digit: the total of nine has two thousand two ways.

That's every number below a million with digit sum nine, even or odd. Half of it is one thousand one.

But a smaller last digit leaves more to share, and zero, the smallest of all, is even.

So the evens win: one thousand two hundred eleven even, and only seven hundred ninety-one odd.

## Your turn: divisible by forty-five

Your turn! Look at the positive integers less than one hundred thousand.

How many have digit sum nine and are divisible by forty-five?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Divisible by forty-five: the answer

Forty-five is five times nine, and they share no factor bigger than one. Digit sum nine covers the nine.

To be divisible by five, the last digit must be zero or five.

Below one hundred thousand there are five boxes. So use the four-digit row for the rest.

Last digit zero leaves nine: two hundred twenty ways. Last digit five leaves four: thirty-five ways.

Two hundred twenty plus thirty-five makes

Two hundred fifty-five numbers!

## Recap

The big idea: digit sum nine takes care of dividing by nine, so only the last digit is left to check.

Then count how the other digits share what's left, with running totals or dots and dividers.

Happy solving!
