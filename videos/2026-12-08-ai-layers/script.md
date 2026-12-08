# Why AI Needs Layers | The Math Behind AI

## The one-line puzzle

Can one straight line split the red dots from the blue?

This line? No luck. This one? No luck. Every line fails!

But two lines can. And that's the idea behind AI layers.

Hi, I'm Vantee.

Today, you'll build a tiny network of deciders, and solve this puzzle by hand.

## One decider, one line

Last time, image AIs stacked filters in layers. Today, you'll see why one layer isn't enough.

Remember the tiny decider from episode four? Multiply, add, then check if the score is big enough.

Here, its inputs are a dot's two numbers: how far across, and how far up.

We'll always say across first. So one, three means one across, three up.

Both weights are one. So the score is just across plus up.

Three is the target. If the score is three or more, it says yes. Less than three, no.

Let's score the dots. Blue, at one across, one up: one plus one is two. No.

Red, at one across, three up: one plus three is four. Yes.

The other red, at three across, one up: four again. Yes.

Last, the blue dot at three across, three up: six. Yes!

Now color every spot on the grid by the decider's answer.

Look: the yes side and the no side meet along a straight line!

One blue dot is alone. The other blue got lumped in with the reds.

Change the weights or the target, and the line moves or tilts. But it's always one straight line.

## Can any line do it?

Could some other line work? Let's find out, without trying every line.

Draw the straight path between the two blue dots.

It runs right through the middle point: two across, two up.

A straight line can't cross a straight path and come back.

So if both blue dots are on one side, the whole path between them is too.

That puts the middle point on the blue side.

Now the red dots. Their path crosses the same middle point!

So the middle point would be on the red side too. One point, on both sides? Impossible!

So no single line can split them. One decider alone can't solve this puzzle.

## Two deciders

So let's use two deciders. The first is the one we built: across plus up, three or more.

The second one adds the same way. But it says yes only at five or more.

Its line sits further up and to the right.

Only the blue dot at three, three is on its yes side.

Now we have two lines. And between them, there's a stripe.

Both red dots are inside the stripe. The blue dots are outside it, one on each side.

But who makes the final call? A third decider!

Its inputs aren't across and up.

Its inputs are the first two deciders' answers: one for yes, zero for no.

It gives decider one a weight of one, and decider two a weight of minus one.

A negative weight pulls the score down, like the rain in episode four.

If its score is one or more, the dot is red. Otherwise, it's blue.

Let's run the red dot at one, three. Decider one: four is three or more, so yes.

Decider two: four is less than five, so no.

Final score: one times one, plus zero times minus one. That's one. Red!

The other red dot has the same sum, four, so it's red too.

Blue at three, three: both deciders say yes. One minus one is zero. Blue!

Blue at one across, one up: both say no. Zero plus zero is zero. Blue!

All four dots, right! Two lines, plus one more decider to combine them.

## It's called a neural network

What you just built has a name: a neural network.

The first two deciders form one layer. The third decider is the next layer.

In a network like ours, each layer uses the answers from the layer before.

Here, the first layer draws lines. The next layer combines them.

## Your turn

Your turn! A new dot lands on the middle point: two across, two up. Red or blue?

Pause and run both layers, then comment your answer!

*(Pause and try it: 5 s countdown)*

Two plus two is four. Decider one: four is three or more, so yes. That's a one.

Decider two: four is less than five, so no. That's a zero.

Final score: one minus zero is one. One or more means red!

It makes sense: two, two sits inside the stripe, with the red dots.

One more! A dot at four across, two up. What's its final score, and what color is it?

Pause and work out the final score, then comment it!

*(Pause and try it: 5 s countdown)*

Four plus two is six. Six is three or more: yes. Six is five or more: yes again.

Final score: one minus one is zero. Less than one, so it's blue!

If you got two and called it red, the minus sign went missing.

## More lines, more shapes

Two lines are just the start. Give the first layer three deciders, and you get three lines.

With the right three lines, the next decider can say yes only where all three say yes. A triangle!

With lots of lines, you can trace a round shape, from many short straight pieces.

Stack more layers, and shapes combine into bigger shapes.

Remember episode nine? Roughly: edges, then shapes, then parts.

## From two layers to a thousand

Our network has just two layers and three deciders.

The image AI from episode one, built in two thousand fifteen, had versions with up to one hundred fifty-two layers.

The same team even tried about one thousand layers, on a smaller set of pictures.

Each layer mostly multiplies and adds, with filters like the ones in episode nine.

And nobody sets those weights by hand. The network learns them from examples.

In real networks, deciders usually give a number, not just yes or no.

That way, the network can learn by walking downhill, like in episode six.

## Where it breaks

More layers can learn trickier patterns. But there's a cost.

More layers means more numbers to learn. And that usually takes a lot more examples.

With so many numbers, it's also hard to say WHY a network decided something.

People are working on ways to find out.

## The math you used

Look at the math you just used.

Coordinates: across and up. Adding them, and comparing: is it three or more?

Straight lines splitting the grid into sides and stripes. And a negative weight, minus one.

It's the same math from your math class, and it's how our network decides.

## Last video's challenge

Before we wrap up: last video's challenge!

Each row: minus ten, plus zero, plus ninety. That's eighty.

Three rows: three times eighty is two hundred forty. Dark on the left, bright on the right!

A swaps the sides, B uses one row, D drops the minus, E adds without multiplying. It's C!

## Your challenge

Now here's your challenge!

Decider one says yes, which is one, if across plus up is four or more. Otherwise it says no, which is zero. Decider two says yes if across plus up is six or more. Otherwise, no. Layer two's score is two times decider one, minus three times decider two. What is layer two's score for the dot at four across, three up? A, minus seven. B, minus three. C, minus one. D, two. Or E, five.

Comment your letter below. I'll reveal the answer in the next video!

## The big idea

So why do AIs have layers? One decider draws one line. Layers combine lines into shapes.

Next time: how twenty yes-or-no questions can find one thing in a million. Keep stacking!
