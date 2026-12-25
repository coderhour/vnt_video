# 10 Tickets: When Are Equal Steps Forced? | AMC 10 Counting

## The question

Ten tickets, numbered one to ten.

How many must you grab until three are FORCED into equal steps?

Choose some of the numbers from one to ten.

What is the fewest you must choose to be sure that three of them form an arithmetic sequence?

Is it four, five, six, seven, or eight?

Hi, I'm Vantee.

An arithmetic sequence goes up in equal steps, like two, five, eight. Each step is three.

Other chosen numbers can sit in between, and the order you pick them in doesn't matter.

A lucky choice isn't enough. We want a number of picks where EVERY choice has an equal-step trio.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Cut the Row in Half

Let's plan for the worst case. How many numbers can dodge every equal-step trio?

Take one and two. That blocks three, because one, two, three has equal steps.

Four is fine, and so is five.

Now six is blocked by four, five, six. And seven is blocked by one, four, seven.

Eight is blocked by two, five, eight. And nine is blocked by one, five, nine.

But ten is safe! These five numbers dodge, so five is not enough.

Can six numbers dodge as well? Cut the row in half: one to five, and six to ten.

How many can we take from the low half? Not all five. For four, leave one number out.

If you keep the middle number, three, you always get a trio. So keep one, two, four, five.

Remember: those four numbers block six, seven, eight, and nine. Only ten is left, and we need two more.

The high half is a mirror image, so four from there fails too. We need three from each half.

The low half has ten trios. Cross out the four with equal steps, and six are left.

One, four, five blocks six, seven, and nine. Only two numbers are left, but we need three.

One, two, four blocks six and seven. That leaves eight, nine, ten: equal steps!

One, two, five leaves six, seven, ten. But two, six, ten goes up by fours.

Two, three, five leaves six, nine, ten. But three, six, nine goes up by threes.

Two, four, five leaves seven, nine, ten. But five, seven, nine goes up by twos.

Last, one, three, four blocks only seven. If you take six, you lose eight and nine.

Then only ten can join the six. Without the six, you're stuck with eight, nine, ten.

Every case fails, so six numbers can never dodge. The fewest is six, choice C!

## Solution 2: Look at the Gaps

Here's another way. Put the chosen numbers in order, and write down the gaps between them.

For one, two, four, five, ten, the gaps are one, two, one, five.

Two equal gaps side by side make an equal-step trio. So touching gaps must be different.

Touching blocks count too. Take one, three, four, seven, with gaps two, one, three.

Two plus one matches the three. That's the trio one, four, seven!

Six numbers make five gaps. From one to ten, the gaps add to at most nine.

Gaps of one can't touch, so there are at most three of them.

Three ones sit first, third, and fifth. The other two gaps add to at most six.

Every way has matching blocks. For example, one plus two plus one matches a four.

With just two gaps of one, the rest must be two, two, two, or two, two, three.

Three twos can't touch, so the row is two, one, two, one, two. See, two plus one repeats!

With a three, there are twelve rows. In each, a touching one and two match the three.

With a single gap of one, you need four twos, and some touch. With none, the total passes nine.

So six numbers always fail. That's six again!

Use the halves to see every case. Use the gaps to test any set quickly.

## Common traps

Choice A, four, is too few. One, two, four, five has no equal-step trio.

Choice B, five, is the biggest set that dodges. You need one more number to be sure.

Choice D, seven, is what you'd get if you thought this set of six was safe. Look: one, five, nine!

Choice E, eight, is what you'd get if you only dodged three in a row, like one, two, three.

## Your turn: a variant

Your turn! Now choose from the numbers one to eight.

What is the fewest you must choose to be sure of an equal-step trio?

Pause here, and try it with gaps!

*(Pause and try it: 5 s countdown)*

One, two, four, five still dodges, so four is not enough.

Five numbers make four gaps, adding to at most seven. At most two of them can be ones.

With two ones, the rest are two and two, or two and three. Blocks match every time.

With fewer ones, twos touch or the total passes seven. The fewest is five!

## Recap

Find the biggest set that dodges, prove that no bigger set can, then add one.

To test a set, write its gaps, and look for touching blocks with the same total.

Keep that pencil moving!
