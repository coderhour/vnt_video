# Round Down and Add: How Many Totals? | AMC 10-Style Level 5

## The question

A half, a third and a sixth add up to one.

But what if you round each one down first?

Take a positive integer n. Round down n over two, n over three and n over six, then add.

Call the total k. How many integers k, from one to one thousand, can you make?

Here are the five choices. Take a good look.

Hi, I'm Vantee.

First, what does floor mean? The floor of a number rounds it DOWN to a whole number.

For example, the floor of seven over two is three. The floor of five is just five.

So let n be seven. The three floors are three, two and one. They add up to six.

That means we can make k equals six. We're counting the totals k, not the values of n.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: make a table

Welcome back! Let's make a table, starting at n equals one.

When n is one, the total is zero. Two gives one, and three gives two.

Four gives two plus one plus zero, which is three. Five gives three again.

Now six. Three plus two plus one is six! We skipped right over four and five.

Does that keep happening? Add six to any n, and see what changes.

Then n over two grows by three, n over three grows by two, and n over six grows by one.

Those are whole numbers, so the floors grow by the same amounts. The total goes up by six.

So the pattern repeats every six: six, seven, eight, nine, then a leap to twelve.

Divide by six. We can make remainders zero, one, two and three. Never four or five.

## Solution 1: rows of six

Write the numbers in rows of six. Each row has four we can make, and two we can't.

The full rows end at nine hundred ninety-six. That's one hundred sixty-six rows.

One hundred sixty-six rows, times four each, gives six hundred sixty-four.

The last row is short: nine hundred ninety-seven up to one thousand.

The first three work. One thousand has remainder four, so it's out.

Six hundred sixty-four plus three is six hundred sixty-seven! Choice C.

## Solution 2: watch the jumps

Here's another way. Let the input walk up one step at a time, and watch each floor.

The floor of n over two steps up by one at every multiple of two.

The floor of n over three steps up at multiples of three. The last one, at multiples of six.

At two, three and four, just one floor steps up. At one and five, none of them do.

But six is a multiple of two, three AND six. All three floors step up together!

The total leaps by three, from three to six. So four and five get skipped.

## Solution 2: count the skips

Now count the skipped ones. One thousand is six times one hundred sixty-six, plus four.

Each of those one hundred sixty-six blocks has one number with remainder four.

One thousand has remainder four too! So that's one hundred sixty-seven.

Each block also has one number with remainder five. That's one hundred sixty-six more.

Together, that's three hundred thirty-three numbers we can't make.

One thousand minus three hundred thirty-three is six hundred sixty-seven. Same answer!

When would you pick this one? When there are fewer skipped numbers than numbers you can make.

## Common traps

Now, let's look at the wrong answers. Each one is a trap.

Choice A, five hundred, is what you'd get if you missed that remainder three works.

Choice B, six hundred sixty-four, is what you'd get if you stopped after the full rows.

Choice D, eight hundred thirty-three, is what you'd get if you skipped only remainder four.

Choice E, one thousand, is what you'd get if you forgot to round. Then the total is just n.

So here's a great habit. Watch for big jumps, and check the very last number on its own.

## Your turn: a variant

Ready for a challenge? Same idea, with a small twist.

This time, add just two floors: the floor of n over two, plus the floor of n over three.

How many integers k, from one to one hundred, can you make?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## The variant's answer

Make the table again. From n equals one to five, the totals are zero, one, two, three, three.

At six, both floors step up together. The total leaps from three to five. Four is skipped!

Add six to the input, and the total grows by three plus two. That's five, not six.

So use rows of FIVE. Each row has four numbers we can make, and one we can't.

One hundred is exactly twenty rows of five. Twenty times four is eighty!

## Recap

The big idea: find where the floors jump. A jump bigger than one skips numbers.

Work out one full cycle, see which remainders show up, then count them.

Happy solving, and I'll see you next time!
