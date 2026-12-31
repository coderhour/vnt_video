# AMC 8 Core Strategy: Organized Lists and Trees

## The strategy

Halve it if it's even. Triple it and add one if it's odd. How many starting numbers give one after exactly six steps?

Every whole number could be a start. You can't try them all. One idea makes it easy.

Hi, I'm Vantee.

Today's strategy: organized lists and trees. Write every option in a fixed order, so nothing gets missed.

## When to use it

Signal one: the count is small. Answer choices like five, seven and eight say a list won't take long.

Signal two: a process with a choice at each step, like flipping a coin three times. That's a tree.

Signal three: order doesn't matter. When different orders count as the same, list them smallest first.

## How it works

Step one: pick a fixed order, like smallest first. Step two: list, or branch, one choice at a time.

Step three: cross out repeats and anything that breaks a rule. Step four: count what's left.

Let's try it. Pick two different numbers from one, two, three and four, and add them. How many different sums are possible?

Fixed order: the smaller number goes first. Start with one: one plus two, one plus three, one plus four.

Then start with two: two plus three, two plus four. Then three plus four. That's six pairs.

The sums are three, four, five, five, six and seven.

Five shows up twice, so cross one out. That leaves five different sums.

Why can we trust the list? Each pair has one spot: its smaller number tells you which row.

And each row runs up to four, then stops. So nothing is missed, and no pair is written twice.

## Example 1: three coin flips

Example one. A fair coin is flipped three times.

What is the probability that heads comes up at least twice in a row?

The signal: a process, three flips, with two choices each time. Let's grow a tree.

The first flip splits into heads or tails. Each flip doubles the branches: two, four, eight.

Now check each of the eight ends for two heads in a row.

Heads, heads, heads works. Heads, heads, tails works. And tails, heads, heads works.

Heads, tails, heads has two heads, but not in a row. It doesn't count.

The other four ends have one head at most.

Three good ends out of eight equally likely ones: the probability is three eighths.

## Example 2: boxes of volume 36

Example two is contest-style. A box has whole-number edges and a volume of thirty-six cubic centimeters.

Boxes with the same three edges in a different order count as the same. How many different boxes are possible?

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signal: different orders count as the same. So list each box with its smallest edge first.

Smallest edge one: the other two edges multiply to thirty-six.

One by one by thirty-six, one by two by eighteen, one by three by twelve, one by four by nine, one by six by six. Five boxes.

Smallest edge two: the other two multiply to eighteen, and each is at least two.

Two by two by nine, and two by three by six. Two more.

Smallest edge three: the other two multiply to twelve, each at least three. Only three by three by four.

Smallest edge four? Four times four times four is sixty-four, already too big. So we stop.

Five plus two plus one is eight boxes. The answer is C!

Choice A, five, stops after the boxes with an edge of one.

Choice B, seven, forgets three by three by four.

Choice D, nine, counts the divisors of thirty-six. That's the choices for one edge, not whole boxes.

And thirty-six counts every box in every order, like one by two by eighteen and two by one by eighteen.

## Example 3: the number machine

Example three is a challenge: back to our machine. Halve an even number. Triple an odd number and add one.

How many starting numbers give exactly one after the sixth step?

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signal: a choice at each step. Going forward, the starts never end. So grow the tree backward, from one.

What can come right before a number? Its double always works, since halving gives it back.

There's a second way back: undo triple and add one. Subtract one, then divide by three.

That branch only counts if you get an odd whole number.

Back one step from one: only two. Back from two: only four.

Back from four: eight, and also one! One is odd, and one tripled plus one is four.

So one loops: one, four, two, one. Keep that branch.

Back from eight: sixteen. Back from one: two again.

Back from sixteen: thirty-two, and also five, since five tripled plus one is sixteen. Back from two: four.

One last step. Thirty-two gives sixty-four. Five gives ten. Four gives eight, and one.

Four starting numbers: sixty-four, ten, eight and one. The answer is D!

Check one: four, two, one, four, two, one. Six steps, and it ends on one.

Choice C, three, forgets that one itself is a start.

Choice B, two, misses the loop back at four, so the whole branch under one disappears.

Choice A, one, only ever doubles, to sixty-four. And five is too many: the tree ends in four numbers.

## Common traps

Three traps. Trap one: no fixed order. Write one by two by eighteen, then two by eighteen by one, and you count one box twice.

Trap two: keeping repeats. Our sums had six pairs, but only five different sums.

Trap three: stopping too soon, like missing the loop in example three. Follow every branch to the end.

And know when NOT to list. How many three-digit numbers use only odd digits?

That's one hundred twenty-five numbers. Don't list them: five times five times five. That's the multiplication principle.

## Pro tips

Pro tip one: know when to stop. With the smallest edge first, that edge cubed can't pass thirty-six. So it's three at most.

Pro tip two: a fair coin's tree has equally likely ends. Count the good ends, then divide by all of them.

## Last video's challenge

Before we wrap up: last video's challenge!

Split by the biggest coin: zero, one, two, or three dimes.

The nickels fill what's left: seven ways, then five, three, and one. Pennies make up the rest.

Seven plus five plus three plus one is sixteen. The answer is C!

## Your challenge

Now here's your challenge!

How many rectangles with whole-number sides have perimeter thirty-six, and an area that's a multiple of five? Turning one sideways doesn't make a new one.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up. The signals: a small count, a choice at each step, or order that doesn't matter.

The steps: pick a fixed order, list or branch, cross out repeats, then count.

A fixed order gives every option one spot, so you can see that nothing is missing.

Make the list, then trust the list. Keep it tidy, and see you next time!
