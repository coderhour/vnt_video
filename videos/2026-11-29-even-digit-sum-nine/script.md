# Four-Digit Even Numbers, Digits Add to 9 | AMC 8-Style Level 5

## The question

Grace's number: four digits, even, digits adding to nine. How many could it be?

Hi, I'm Vantee.

Today's AMC 8-style question: how many four-digit even numbers have digits that add up to nine?

Is it forty-five, seventy, ninety-five, one hundred twenty-five, or one hundred sixty-five?

Four digits means the first digit can't be zero. Even means the last digit is zero, two, four, six or eight.

And all four digits together must add up to exactly nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fix the last digit

Welcome back! The last digit has only five options, so let's fix it first.

If the last digit is zero, the first three digits add to nine. If it's two, they add to seven.

A last digit of four leaves five, six leaves three, and eight leaves just one.

Start with a total of nine. The first digit can be anything from one to nine. Let's make a table.

First digit one: the other two add to eight. Zero and eight, one and seven, up to eight and zero. Nine ways!

First digit two: the other two add to seven. That's eight ways: one fewer, since seven is one less than eight.

So the counts go nine, eight, seven, all the way down to one, when the first digit is nine and the other two are zeros.

Nine plus eight plus seven, down to one, makes forty-five.

Same idea for a total of seven: the counts go seven, six, down to one. That's twenty-eight.

A total of five gives five plus four plus three plus two plus one, fifteen.

A total of three gives three plus two plus one, six.

And a total of one? The first digit must be one, and the rest are zeros: one thousand eight. Just one way.

Now add all five cases: forty-five plus twenty-eight plus fifteen plus six plus one.

So the number of four-digit even numbers whose digits add to nine is

Ninety-five!

## Solution 2: shift, then dots and dividers

Here's a faster way. Take one away from the first digit, so it can start at zero too.

For a last digit of zero, the first three digits now add to eight. Picture eight dots in a row.

Drop in two dividers. The dots before, between and after them are the three digits.

Eight dots plus two dividers make ten spots. Two of those spots hold the dividers.

Ten choices, then nine, but each pair gets counted twice. Ten times nine over two is forty-five.

The other cases have eight spots, six, four and two. That gives twenty-eight, fifteen, six and one.

It's safe here: with at most eight dots, no digit can go past nine.

When would you pick this one? When the totals get big and a table gets long.

## Common traps

Forty-five is the zero case alone. But two, four, six and eight work as last digits too.

Seventy counts the numbers that end in an odd digit instead: one, three, five, seven or nine.

Those leave totals of eight, six, four, two and zero, giving thirty-six, twenty-one, ten, three, and none.

One hundred twenty-five lets the first digit be zero. That's thirty more than ninety-five, and they're all too short.

Like zero, three, six, zero. That's just three hundred sixty, a three-digit number!

And one hundred sixty-five counts every four-digit number whose digits add to nine, even or odd.

In fact, ninety-five even plus seventy odd makes exactly one hundred sixty-five!

## Your turn: digits that add to six

Your turn! How many four-digit even numbers have digits that add up to six?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Digits that add to six: the answer

Fix the last digit. Zero, two and four leave totals of six, four and two for the first three digits.

Six gives six plus five, down to one: twenty-one. Four gives ten, and two gives three.

A last digit of six leaves zero, but the first digit can't be zero. And eight is too big.

Twenty-one plus ten plus three makes

Thirty-four numbers!

## Recap

The big idea: fix the last digit first, then count how the other digits share what's left.

And never let the first digit be zero, or your number shrinks to three digits.

Next time you see a house number, add up its digits. Happy counting!
