# Two Pairs, Same Sum, 1 to 20

## The question

Which sum can you build in more ways: twenty, or twenty-one?

Use two different numbers from one to twenty. Guess now!

Here's an AMC 10-style question. Pick four different integers from one to twenty, in order.

How many sets have the smallest plus the largest equal to the middle two added together?

The choices are two hundred eighty-five, five hundred twenty-five, five hundred seventy, one thousand fifty, and one thousand one hundred forty.

Hi, I'm Vantee.

So the outer pair and the inner pair must have the same sum.

The set one, four, six, nine works. One plus nine is ten, and four plus six is ten.

But one, two, three, five fails. One plus five is six, and two plus three is only five.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: group pairs by sum

Welcome back! There are thousands of sets of four, so let's look at pairs instead.

Let's work backwards. Take any two different pairs with sum ten, like two plus eight and three plus seven.

Could they share a number? If both had the two, both partners would be eight. Same pair!

So we always get four different numbers. And the smallest one needs the biggest partner.

That makes them the outer pair. So for each sum, count its pairs, then choose two of them.

Sum three has one pair, one plus two. Sum four has one pair too, one plus three. Two plus two repeats a number.

Sum five has two pairs, and sum six has two pairs. Each count shows up twice.

Keep going, and sums nineteen and twenty have nine pairs each. For twenty, ten plus ten is out.

Now twenty-one: one plus twenty, all the way to ten plus eleven. Ten pairs! So twenty-one wins.

What about the bigger sums? Use a mirror! Swap each number for twenty-one minus that number.

One becomes twenty, two becomes nineteen. So pairs with small sums turn into pairs with big sums.

The sums twenty and twenty-two match, and so do the sums three and thirty-nine.

Now choose two pairs. With nine pairs, that's nine choices, then eight choices. Nine times eight is seventy-two.

But picking the same two in the other order gives the same set. Cut it in half: thirty-six.

One pair alone can't make a set. Two pairs give one set, three pairs give three, four pairs give six.

Keep going up to nine pairs: ten, fifteen, twenty-one, twenty-eight, thirty-six. Together, that's one hundred twenty sets.

Each count shows up twice below twenty-one, so that's two hundred forty sets. The mirror side gives two hundred forty more.

Last, the middle sum. Its ten pairs give ten times nine, over two. That's forty-five.

Two hundred forty, plus two hundred forty, plus forty-five is…

Five hundred twenty-five! The answer is choice B.

## Solution 2: match the gaps

Here's a second way: look at the gaps. One to four is three steps, and six to nine is three steps.

That's no accident. From the outer pair to the inner pair, the small number goes up by some steps.

To keep the same sum, the big number must come down by just as many. So the two end gaps match!

Line up twenty tiles, and mark the four numbers. Say both end gaps are three.

Cut out the three tiles after the first number, and the three tiles after the third number.

The second and fourth numbers go with them. Fourteen tiles are left, with two still marked.

You can go back, too! Mark any two of the fourteen, and put three tiles after each one.

So we just choose two tiles. Fourteen times thirteen, over two, is ninety-one sets.

A gap of one leaves eighteen tiles, and a gap of two leaves sixteen. The biggest gap, nine, leaves only two tiles.

So the counts are one hundred fifty-three, one hundred twenty, ninety-one, sixty-six, forty-five, twenty-eight, fifteen, six and one.

Add them all, and we get five hundred twenty-five again!

When would you pick this one? When equal sums can turn into equal gaps. No mirror needed!

## Common traps

Choice A, two hundred eighty-five, is what you'd get if you stop at sum twenty-one. The mirror side is missing.

Choice C, five hundred seventy, doubles that. But then the forty-five middle sets are counted twice.

Choice D, one thousand fifty, is what you'd get if you forget to cut in half. Every set is counted twice.

Choice E, one thousand one hundred forty, is what you'd get if you pick any three numbers and force the largest.

But pick one, nineteen, twenty. The largest would have to be thirty-eight. That's too big!

## Your turn: one to eleven

Your turn! It's the same puzzle, but now the four numbers come from one to eleven.

How many sets have an outer pair and an inner pair with the same sum?

Pause here and work it out. Watch the middle sums!

*(Pause and try it: 5 s countdown)*

## One to eleven: the answer

Below sum eleven, the counts are one, one, two, two, three, three, four, four.

Here's the twist: sums eleven, twelve and thirteen ALL have five pairs.

Choosing two pairs gives one plus three plus six, twice. That's twenty, and the mirror gives twenty more.

Five pairs give ten sets, and that happens three times. That's thirty.

Twenty plus twenty plus thirty is…

Seventy!

## Recap

The big idea: when two pairs must have the same sum, group the pairs by sum, then choose two.

Or turn equal sums into equal gaps, and count one gap at a time.

You have got this!
