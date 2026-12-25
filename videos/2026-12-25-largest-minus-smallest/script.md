# Largest Minus Smallest, 1,023 Times | AMC 10 Counting

## The question

This sum adds up one thousand twenty-three differences.

But five little products are enough to find it!

Take each non-empty subset of the numbers one through ten.

Subtract its smallest element from its largest element.

What is the sum of all these differences?

Hi, I'm Vantee.

A subset is any group of these numbers. Take two, five, and nine. Nine minus two is seven.

A group with just one number, like four, gives four minus four. That's zero.

Each number is in or out: two choices, ten times. That makes one thousand twenty-four groups.

Remove the empty group, and one thousand twenty-three are left. We won't list them all.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Split the sum

Let's try three groups first. Their differences are seven, four, and zero. That adds up to eleven.

Now add just the largest numbers: nine, seven, and four make twenty.

The smallest numbers, two, three, and four, make nine. Twenty minus nine is eleven, too!

So let's add all the largest numbers, add all the smallest numbers, and subtract.

How many groups have seven as the largest? Seven must be in. Eight, nine, and ten must be out.

One through six are free. Each is in or out, so that's two choices, six times.

That makes sixty-four groups. So seven contributes seven times sixty-four, or four hundred forty-eight.

Every number works this way. One is the largest once, two twice, three four times.

Each count doubles, because there's one more free number. Ten is the largest five hundred twelve times.

Multiply each number by its count, and write down all ten products.

Together, the largest numbers add up to nine thousand two hundred seventeen.

Now the smallest. If seven is the smallest, one through six are out.

Only eight, nine, and ten are free. Two times two times two is eight groups.

This time the counts run backward. Ten is the smallest once, nine twice, eight four times.

They double all the way down to one, which is the smallest five hundred twelve times.

Multiply again. The smallest numbers add up to two thousand thirty-six.

Now subtract: nine thousand two hundred seventeen minus two thousand thirty-six.

That's seven thousand one hundred eighty-one. The answer is C!

## Solution 2: Count the steps

Now the way with five products. Put the numbers in a row, with nine steps between neighbors.

For two, five, and nine, walk from two to nine. That's seven steps, the same as the difference!

So flip the question. Don't ask how many steps a group has. Ask how many groups cross each step.

Take the step from three to four. A group crosses it when it has numbers on both sides.

On the left are one, two, and three. That's eight choices, minus the empty one, so seven.

On the right are seven numbers. That's one hundred twenty-eight choices, minus the empty one.

Any left pick goes with any right pick. Seven times one hundred twenty-seven is eight hundred eighty-nine.

The first step has one number on its left and nine on its right. One times five hundred eleven.

Next come three times two hundred fifty-five, seven times one hundred twenty-seven, and fifteen times sixty-three.

The middle step has five numbers on each side. Thirty-one times thirty-one is nine hundred sixty-one.

After the middle, the sides just swap, so the same products come back. Five are enough!

The first four add up to three thousand one hundred ten. Double that is six thousand two hundred twenty.

Add the middle, and we get seven thousand one hundred eighty-one again!

Choose this way when you add up distances. Count who crosses each step.

## Common traps

Choice E, nine thousand two hundred seventeen, adds only the largest numbers. It forgets to subtract.

Choice A, two thousand thirty-six, adds only the smallest numbers.

Choice B is what you'd get from nine times one thousand twenty-four, minus two times one thousand twenty-four.

But the first total is really one more, and the second is twelve less. So B is thirteen too small.

Choice D is ten too big. You'd get it if your smallest list missed one group: ten by itself.

There, ten is the largest AND the smallest. So it has to be subtracted, too.

## Your turn

Your turn! Now use only the numbers one through six.

Take largest minus smallest in every non-empty subset. What do all the differences add up to?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Six numbers have five steps. The first step gives one times thirty-one, or thirty-one.

The second step gives three times fifteen, or forty-five. The middle step is seven times seven, forty-nine.

Then forty-five and thirty-one come back. All five add up to two hundred one!

## Recap

To add up lots of differences, don't go group by group.

Ask how many groups have each number as the largest, or as the smallest.

Or ask how many groups cross each step, and add those up.

Happy solving!
