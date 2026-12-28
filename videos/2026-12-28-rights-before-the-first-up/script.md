# How Far Before the First Up Step?

## The question

Six steps right, three up, shuffled!

How many rights before the first up? Guess!

Today's AMC 10-style puzzle: a path from zero, zero to six, three is chosen at random.

Each step moves one unit right or one unit up. All such paths are equally likely.

What is the expected number of right steps before the first up step?

Choice A: one. Choice B: six over five. Choice C: three over two.

Choice D: two. Choice E: three.

Hi, I'm Vantee.

Expected number means the average, over all the equally likely paths.

This path starts with five rights, so count five. That one goes up at once, so count zero.

Every path has six right steps and three up steps. Keep those numbers handy.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Four gaps

Welcome back! Let's take one path, and lay its nine steps out in a row.

The three up steps cut the right steps into gaps. Let's count the gaps.

One before the first up, two between the ups, and one after the last up. Four gaps!

In this path, the gaps hold one, three, zero and two right steps. A gap can be empty!

They add up to six, because every right step sits in exactly one gap.

We want the first gap: the right steps before the first up step.

How big is the first gap, on average? Let's try tiny paths: two right steps and two up steps.

There are six such paths, all equally likely. Here are the three gaps each time.

Now add up each column. Four, four and four! On average, the gaps are equal.

Was that luck? Let's go back to our nine steps, and swap the first two gaps.

Now the gaps start with three, then one. That's another path, and it's just as likely.

Swap again, and you're back. So one then three happens exactly as often as three then one.

That works for any sizes, and for any two gaps in a row. So all four averages are equal!

Six right steps, four equal averages: the first gap holds six over four, on average.

Cut the top and the bottom in half, and that's three over two! The answer is C.

So on average, we take one and a half right steps before the first up.

## Solution 2: Follow one step

Here's another way. Paint ONE of the six right steps purple, and follow it.

It counts only if it comes before all three up steps.

Among those four steps, each one is equally likely to come first. So its chance is one over four.

So on average, this one step adds one over four to our count.

All six right steps do the same. Six times one over four is six over four. That's three over two again!

Pick this one when the chance for a single step is quick to find.

## Solution 3: Count the paths

Last, let's test it on every path. Choose three of the nine spots for the ups: eighty-four paths.

Say a path starts with exactly two rights, then an up. Six steps are left, and two of them are ups.

Six choose two is fifteen. So fifteen paths start with exactly two rights.

Count the other starts the same way: twenty-eight, twenty-one, fifteen, ten, six, three and one.

Multiply each start by its number of paths, and add. That's one hundred twenty-six right steps.

One hundred twenty-six over eighty-four is three over two. It checks!

This way is slower, but it's a great test when you aren't sure about a shortcut.

## Common traps

Here's the big trap. Six rights, three ups: so is it two? That's choice D.

That only works if every path ends with an up step. It forgets the gap after the last up!

Choice B, six over five, is what you'd get by counting five gaps. But three ups make only FOUR.

Choice A, one, is what you'd get by rounding down. But an average can be a fraction.

Choice E, three, is the number of up steps. We want the right steps before the first one.

## Your turn: a variant

Your turn! A random path goes from zero, zero to four, seven. Each step is right or up.

All such paths are equally likely. But this time, look at the END of the path.

What's the expected number of up steps after the LAST right step?

Pause the video and work it out. Which steps make the cuts this time?

*(Pause and try it: 5 s countdown)*

This time, the right steps make the cuts. Four right steps make five gaps.

Seven up steps share those five gaps, and all five averages are equal.

So the last gap holds seven over five up steps, on average!

If you got seven over four, you missed a gap. There's one before the first right step, too!

## Recap

In a random path, one kind of step cuts the other kind into gaps with equal averages.

There's always one more gap than cuts. So share the total among ALL the gaps!

Keep that pencil moving!
