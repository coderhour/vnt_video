# How Does AI Learn? It Measures Its Mistakes | Math Behind AI

## How does AI learn?

This bean plant grows a little every day. Can an AI learn to guess its height?

First, it guesses wrong. Then it measures exactly how wrong.

Hi, I'm Vantee.

Today, you'll measure a rule's mistakes by hand, and find the better rule yourself.

Last time, our tiny decider used weights to make its choice.

But who picks the weights? An AI learns them from examples, by measuring its mistakes.

## The plant data

Here are our examples: we measured the bean plant on four days.

Day one: three centimeters. Day two: four. Day three: seven. Day four: ten.

On a graph, days go across and height goes up. Each measurement is one dot.

Real data is a bit messy, so the dots don't sit on one straight line.

## Two rules

Now we need a rule that turns the day number into a height guess.

Rule A: double the day, then add one.

Rule B: triple the day.

Each rule's guesses make a straight line. Both lines miss some dots.

So which rule is better? Let's measure how wrong each one is.

## Measuring mistakes

Day one: double one, add one. Rule A guesses three. The plant is three. Perfect!

Day four: double four is eight, add one. Rule A guesses nine.

But the plant is ten. Nine to ten is one centimeter: we draw a red bar.

How far off a guess is has a name: the error.

Your turn! Rule A on day two. What does it guess, and what's the error?

Comment your answer, then pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Double two is four, add one: rule A guesses five.

The plant is four, so the guess is one too high. The error is one!

Too high or too low, we measure error as a distance, so it's never negative.

## Adding up the errors

Day three: rule A guesses seven, and the plant is seven. Error zero!

To score a rule, add up all its errors.

Rule A: zero, plus one, plus zero, plus one. Total error: two.

Now rule B: triple the day. What's its total error?

Comment your total, then pause and add it up!

*(Pause and try it: 5 s countdown)*

Rule B guesses three, six, nine and twelve.

The plant was three, four, seven and ten.

Errors: zero, two, two and two. Total error: six.

Rule A's total is two. Rule B's is six. Smaller is better, so rule A wins!

## The average error

Another score is the mean: share the total equally over the four days.

Rule A first: two divided by four is one half. Off by half a centimeter, on average.

Rule B: six divided by four is one and a half centimeters, on average.

Many AIs square each error first, so big mistakes count extra.

One squared is one, but two squared is four. Rule A still wins: two against twelve.

## How AI learns

How does an AI find a good rule? It tries one, and measures its total error.

Start with: double the day, add zero. Total error: four.

Nudge one number a little: add one instead. Total error: two. Smaller! Keep it.

Nudge again: add two. Total error: four. Worse! Undo that.

Measure, nudge, keep what helps. That loop is the heart of how AI learns.

The two and the one in this rule are its adjustable numbers, like the decider's weights.

## Real AIs

Big AIs learn the same basic way: measure the error, nudge the numbers, repeat.

Millions of examples, often far more, not four.

And the biggest AIs have billions of adjustable numbers, not two.

They don't nudge by guessing, though. They work out which way to nudge each number.

## Using the rule

Now let's use the winning rule. How tall will the plant be on day five?

Double five is ten, add one: eleven centimeters.

Day five is right next to our data, so that's a sensible guess.

## Where it breaks

But what about day one thousand?

Double a thousand is two thousand, add one: two thousand one centimeters!

That's about twenty meters! A bean plant in a pot won't grow anywhere near that.

The rule only saw four days. It can't know what happens after that.

So a rule learned from examples guesses best close to those examples.

## The math you used

Look at all the math you just used.

Points on a graph, a rule that makes a line, subtracting, adding, and the mean.

It's the same math from your math class, and it's how AI learns.

## Last video's challenge

Before we wrap up: last video's challenge!

Times each weight: two times five is ten, five times one is five, minus three times two is minus six.

Add them up: ten plus five is fifteen, and fifteen minus six is nine.

E forgot the minus. D left out the negative weight. A added only the inputs. C added instead. It's B!

## Your challenge

Now here's your challenge!

The rule is: triple the day. A plant measured four centimeters on day one, five on day two, and ten on day three. What is the rule's total error? A, one. B, three. C, nine. D, eighteen. Or E, nineteen.

Comment your letter below. I'll reveal the answer in the next video!

## The big idea

So how does AI learn? It measures its mistakes, and keeps the changes that shrink them.

Next time: how AI finds the best rule by walking downhill, blindfolded! See you there.
