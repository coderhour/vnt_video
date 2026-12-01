# Keep 4 Couples Apart in 8 Chairs | AMC 10 Probability

## The question

Each of four couples sits together one time in four.

Four quarters make one. Yet often, no couple touches!

Hi, I'm Vantee.

Four couples sit in a row of eight chairs, in a random order.

What is the probability that no couple sits next to each other?

Is it one over three, twelve over thirty-five, three over seven, sixteen over thirty-five, or one over two?

So eight different people, and every order is equally likely.

We win only when all four couples are split up. Probability is good orders over all orders.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Glue the couples

First, all the orders. Eight choices for the first chair, seven for the next, and so on.

That's eight factorial: forty thousand three hundred twenty orders.

Counting good orders head-on is hard. Let's count the bad ones and subtract.

Bad means at least one couple sits together.

Say couple A sits together. Glue them into one block.

Now we arrange seven things: seven factorial, which is five thousand forty ways.

The block can flip two ways, so ten thousand eighty. Each couple gets the same count.

Four couples: forty thousand three hundred twenty. That's every order! Something is off.

A seating with couples A and B both together got subtracted twice: once for A, once for B.

So we add those seatings back once. This fix-up is called inclusion-exclusion.

Glue two couples: six things, so six factorial is seven hundred twenty. Times two flips, times two flips.

There are six ways to pick the two couples. That's seventeen thousand two hundred eighty to add back.

Seatings with three couples together were subtracted three times, then added back three times.

So we subtract them once more. Five factorial, times eight flips, times four choices of couples.

That's three thousand eight hundred forty.

Last, all four couples glued: four factorial times sixteen flips is three hundred eighty-four. Add it back.

Now combine: subtract the singles, add the pairs, subtract the triples, add the four.

That leaves thirteen thousand eight hundred twenty-four good orders.

Divide both counts by five hundred seventy-six: twenty-four over seventy.

That's twelve over thirty-five. The answer is twelve over thirty-five!

## Solution 2: Just letters

Here's a lighter way. Only couples matter, so call each couple by one letter.

Each seating becomes a word with the letters A, B, C and D, each one used twice.

Eight factorial, divided by two four times over: two thousand five hundred twenty words.

Each word matches exactly sixteen seatings, because each couple can swap seats.

So every word is equally likely.

Glue both copies of letter A together: seven letters, three of them doubled. That's six hundred thirty words.

Two couples glued: one hundred eighty words. Three glued: sixty. All four glued: twenty-four.

Subtract four times six hundred thirty, add six times one hundred eighty.

Subtract four times sixty, add twenty-four. That's eight hundred sixty-four good words.

Eight hundred sixty-four over two thousand five hundred twenty is twelve over thirty-five again!

Pick this way when only the groups matter: no flips, and smaller numbers.

## Common traps

As shares of all orders, the steps are one, one, three over seven, two over twenty-one, and one over one hundred five.

Stop after the singles, and you get zero. Impossible: plenty of orders work.

Stop after the pairs, and you'd get three over seven. Some bad orders still count as good.

Skip the last step, and you'd get one over three. The all-four orders got knocked out once too often.

Stopping right after the pair step lands too high. So anything above three over seven is too big.

That rules out sixteen over thirty-five, and one over two, the coin-flip guess.

## Your turn

Your turn. Three couples sit in a row of six chairs, in a random order.

What's the probability that no couple sits together?

Pause the video and try it with either method!

*(Pause and try it: 5 s countdown)*

With letters, A, B and C each used twice, six factorial over eight gives ninety words.

Glue one couple: thirty words, times three couples is ninety. The whole set again!

Two couples glued: twelve words, times three is thirty-six. All three glued: six.

Ninety minus ninety, plus thirty-six, minus six: thirty good words. The chance is one over three.

## Recap

To keep couples apart, first glue them together, and count the bad seatings.

Then fix the overlaps: subtract singles, add pairs, subtract triples, all the way to the end.

Keep that pencil moving!
