# 24 Shuffles: Which Pairs Commute? | AMC 10-Style Level 5

## The question

Swap one and two, then step around the circle.

Flip the order, and one lands somewhere else!

Here's the question. Take all twenty-four one-to-one functions from one, two, three, four to itself.

Each one is a shuffle. It sends the four numbers to the four numbers, with no repeats.

How many ordered pairs, sigma and tau, give the same result in either order?

That means sigma of tau of x equals tau of sigma of x, for every x.

Choice A: ninety-six. B: one hundred five. C: one hundred twenty.

Choice D: one hundred forty-four. E: five hundred seventy-six.

Hi, I'm Vantee.

So we pick two shuffles, sigma and tau. Order matters, and they may be the same one.

We count the pairs where tau then sigma matches sigma then tau. We say sigma and tau commute.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: arrow pictures

Welcome back! Let's draw sigma as a picture. Each number gets an arrow to where sigma sends it.

Here's the key. Say sigma sends a to b. Where does tau send a and b?

The rule says sigma of tau of a is tau of sigma of a, and that's tau of b.

So sigma sends tau of a to tau of b. The arrow survives the renaming!

Think of tau as a renaming. Tau works exactly when the renamed picture is the same picture.

Every shuffle of four numbers has one of five shapes. Let's count each shape.

Do nothing: all four numbers loop. There's just one shuffle like that.

One swap, while two numbers stay put. Pick the swapping pair: six ways.

Two swaps. The number one's partner can be two, three or four: three ways.

A three-cycle, where one number stays put. Pick it: four ways. Two directions each, so eight.

A four-cycle. Start at one, then order the other three: six ways.

One plus six plus three plus eight plus six is twenty-four. Every shuffle, counted once!

Now, for each shape, how many renamings keep the picture the same?

Do nothing: every number has a loop, so all twenty-four renamings work.

One swap, say one and two. A two-way arrow must land on a two-way arrow, so tau keeps that pair together: two ways.

The loops at three and four can stay or trade places: two ways. Two times two is four.

Two swaps, one-two and three-four. Tau can keep the pairs or trade them: two ways.

Inside each pair, it can flip or not: two times two. So two times four is eight.

A three-cycle, one to two to three. Four is the only loop, so tau must keep it at four.

Now tau can turn the triangle by zero, one or two steps: three ways. A flip would reverse the arrows.

A four-cycle, one to two to three to four. Turning the square works: four ways. Flips fail again.

Now multiply, shape by shape: how many shuffles, times how many renamings.

One times twenty-four, six times four, three times eight, eight times three, six times four.

That's twenty-four, five times over. Twenty-four times five is one hundred twenty.

The answer is one hundred twenty, choice C!

## Solution 2: every row is 24

Wait. Every row came out to exactly twenty-four. That's no accident!

Take one picture, the swap of one and two. Rename it in all twenty-four possible ways.

Every renamed picture is still one swap. And all six swaps show up.

All six swaps look exactly alike, up to names. So each one shows up equally often: four times.

Six pictures times four renamings is all twenty-four. The same split works for every shape!

So each shape adds exactly twenty-four pairs. Five shapes give five times twenty-four, one hundred twenty.

When would you pick this one? When there are lots of shuffles. Just count the shapes!

## Common traps

Choice E, five hundred seventy-six, is twenty-four times twenty-four. It counts every pair, with no rule.

Choice D, one hundred forty-four, is six twenty-fours. It's what you'd get by letting flips keep the four-cycle.

Flips reverse the arrows. Counting them turns six times four into six times eight.

Choice A, ninety-six, is just four twenty-fours. It's what you'd get by forgetting a shape, like do nothing.

Choice B, one hundred five, is odd. But if sigma and tau work, so do tau and sigma.

So different pairs come two at a time. Add the twenty-four matching pairs, and the total is even.

## Your turn: a variant

Your turn! Now use the one-to-one functions from one to five to itself. There are one hundred twenty.

How many ordered pairs give the same result in either order?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Welcome back! List the shapes for five numbers: five, four plus one, three plus two,

three plus one plus one, two plus two plus one, two plus one plus one plus one, and five ones.

That's seven shapes. Each adds one hundred twenty pairs, so the answer is eight hundred forty!

## Recap

Tau commutes with sigma when renaming by tau keeps sigma's arrow picture the same.

Each shape gives as many pairs as there are shuffles. So count the shapes!

Happy solving!
