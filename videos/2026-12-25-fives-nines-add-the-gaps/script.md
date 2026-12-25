# Only 5s and 9s: Which Totals Fail? | AMC 10 Number Theory

## The question

At this ring toss, every ring scores five points or nine points.

Can you score exactly thirteen? Never!

What is the sum of all positive integers that can NOT be written as five a plus nine b?

Here, a and b are non-negative integers. That means zero, one, two, three, and so on.

Choices: one hundred sixty-nine, two hundred, two hundred thirty-one, two hundred fifty-six, or four hundred sixty-five.

Hi, I'm Vantee.

Think of the rings: a is how many fives, and b is how many nines. Zero is allowed.

Some totals are impossible, like thirteen. Let's call those gaps. We want to add up all the gaps.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Five columns

Let's make a table, with the numbers in rows of five.

One more five-point ring moves you straight down one row, in the same column.

So once a number works, everything below it in its column works too.

That means we only need the FIRST number that works in each column. Let's call it the starter.

Fives never change your column. Only the nines can do that.

With no nines, you get five, ten, fifteen. So the last column starts at five. It has no gaps!

One nine lands in the fourth column. Two nines make eighteen, in the third column.

Three nines make twenty-seven, in the second. Four nines make thirty-six, in the first.

Could the first column start sooner? No. With fewer than four nines, you're in some other column.

And five nines? That's forty-five, back in the last column. So we have every starter.

Now, everything above a starter is a gap. Above nine, there's just one gap: four.

Above eighteen: three, eight and thirteen. There's our impossible thirteen!

Above twenty-seven: two, seven, twelve, seventeen and twenty-two.

Above thirty-six: one, six, eleven, sixteen, twenty-one, twenty-six and thirty-one.

Now add each column. The steps are all equal, so the middle number is the average.

So each column's sum is its middle number, times how many gaps it has.

Eight times three is twenty-four. Twelve times five is sixty.

Sixteen times seven is one hundred twelve.

Four plus twenty-four plus sixty plus one hundred twelve is two hundred. That's choice B!

## Solution 2: Add all, then subtract

Here's a second way. Add up ALL the numbers, then take away the ones that work.

But where do the gaps stop? Look: thirty-two, thirty-three, thirty-four, thirty-five and thirty-six all work.

That's five in a row. Add five to each one, again and again, and you reach every number after them.

And thirty-one? Take away zero, one, two or three nines. You get thirty-one, twenty-two, thirteen or four.

None of those is a multiple of five. So thirty-one is the last gap.

The McNugget formula agrees: five times nine, minus five, minus nine, is thirty-one.

The middle of one to thirty-one is sixteen. Thirty-one times sixteen is four hundred ninety-six.

Now the ones that work. With no nines, we get five, ten, and so on up to thirty. That's one hundred five.

Next, one nine gives nine, fourteen, nineteen, twenty-four and twenty-nine. That's ninety-five.

Two nines: eighteen, twenty-three and twenty-eight. That's sixty-nine. Three nines: just twenty-seven.

All together, that's two hundred ninety-six.

Four hundred ninety-six minus two hundred ninety-six is two hundred. It matches!

When would you pick this one? It's a great way to double-check your columns.

## Common traps

Now the traps. Choice A, one hundred sixty-nine, is what you'd get if you forgot thirty-one, the last gap.

Choice C, two hundred thirty-one, is what you'd get if you added thirty-one twice.

Choice D, two hundred fifty-six, is sixteen gaps times sixteen, the middle of one to thirty-one.

But the gaps lean toward the small numbers. Ten of them are below sixteen, and only five are above it.

Choice E, four hundred sixty-five, adds EVERY number from one to thirty, even the ones that work.

## Your turn: a variant

Your turn! Now each ring scores four points or seven points.

What do all the impossible positive totals add up to?

How many columns do you need this time? Pause and give it a go!

*(Pause and try it: 5 s countdown)*

This time we use rows of four. The last column starts at four, so it has no gaps.

The sevens give the other three starters: seven, fourteen and twenty-one.

Above seven, the only gap is three. Above fourteen: two, six and ten.

Above twenty-one: one, five, nine, thirteen and seventeen.

Middle times how many: six times three is eighteen. Nine times five is forty-five.

Three plus eighteen plus forty-five is sixty-six. That's the answer!

## Recap

Here's the big idea. Make rows as wide as the smaller score, and find each column's starter.

In each column, everything above the starter is a gap. From the starter down, everything works.

Happy solving!
