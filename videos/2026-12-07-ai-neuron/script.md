# The Tiny Decider Inside AI | The Math Behind AI

## Go to the park?

Sunny, homework is done, and two friends are coming. Should we go to the park?

Inside an AI, a tiny decider answers that, with just multiplying and adding.

Its score is eleven. So: go!

Hi, I'm Vantee.

Today, you'll build that decider, and make its choices by hand, just like the AI does.

## Building a decider

But what does an AI DO with numbers? In most of today's AIs, a basic building block is a tiny decider.

First, it needs facts about the day, as numbers.

Is it sunny? One means yes, zero means no. Homework done? Also one or zero.

And how many friends are coming? Zero, one, two or three.

Some facts matter more than others. So each fact gets a weight: how much it counts.

Sunny counts three. Homework done counts four, the biggest weight: it matters most.

And each friend counts for two points.

To decide, multiply each fact by its weight, then add them all up. That's the score.

Six is the line to reach. Six or more means go. Less than six means stay home.

Back to our day. Sunny: one times three is three.

Homework: one times four is four. Two friends: two times two is four.

Add them up: three plus four plus four is eleven.

Eleven is six or more. Go!

Another day: sunny, but the homework isn't done, and no friends are coming.

Zero times any weight is zero. So the score is just three.

Three is less than six. The decider says: stay home.

## Your turn

Your turn! A cloudy day, homework done, and two friends coming. What's the score?

Pause and work out the score, then comment it!

*(Pause and try it: 5 s countdown)*

Cloudy means sunny is zero. Zero times three is zero.

Homework: one times four is four. Two friends: two times two is four.

Zero plus four plus four is eight. Eight is six or more, so: go!

## A reason not to go

Now, one more fact: is it raining? One for yes, zero for no.

Rain gets a weight of minus five.

A negative weight pulls the score down. It's a reason NOT to go.

A rainy day, so no sun. Homework done, and all three friends are coming. Go or stay?

Pause and add it up, then comment go or stay!

*(Pause and try it: 5 s countdown)*

No sun: zero. Homework: four. Three friends, three times two: six.

That's ten so far. Ten would be an easy yes: go!

Now the rain fact is one times minus five. That makes minus five. Ten minus five is five.

Five is less than six. Stay home! One negative weight flipped the decision.

## Fixing a mistake

But a decider can get a day wrong. Sunny, homework NOT done, two friends.

Three plus zero plus four is seven. The decider says go!

But the right answer for that day was stay: homework comes first!

The homework weight can't help: it's multiplied by zero.

So let's turn the friends down: one each, not two.

New score: three plus zero plus two is five. Stay home. Fixed!

That's what training an AI means: adjusting weights, little by little, from examples.

Here, I picked the nudge by hand. Real AIs find their own nudges, as the next episodes show.

## It's called a neuron

What you just built has a name: an artificial neuron.

The name was borrowed from biology. But this neuron is just math: multiply, add, compare.

Real AI neurons do this too: multiply, add, then a simple rule.

Ours is a switch: go or stay. Many real rules are smoother, and give a number instead.

## From four to billions

Our decider has just four weights.

Big AIs are built mostly from huge numbers of multiply-and-add deciders like this one.

A language AI from 2020, called GPT-3, has about one hundred seventy-five billion adjustable numbers.

They're weights like ours, plus a few other kinds.

Reading them out, one per second, would take over five thousand years!

Still, one decider alone can only weigh and add. Some questions need many, stacked in layers.

## The math you used

Look at the math you just used: multiplying each fact by its weight, and adding.

A negative number, minus five, pulling the score down. And comparing: is it six or more?

It's the same math from your math class, and it's how an AI neuron decides.

## Last video's challenge

Before we wrap up: last video's challenge!

Find each gap between the songs' numbers: two, six and nine.

Squares: four, thirty-six and eighty-one. Total: one hundred twenty-one, which is eleven times eleven!

A is the biggest gap, and D squares it. C is the walking distance. E forgets the last step. It's B!

## Your challenge

Now here's your challenge!

A decider has weights two, five and minus three. Its inputs are five, one and two, in the same order. What is its score? A, eight. B, nine. C, twelve. D, fifteen. Or E, twenty-one.

Comment your letter below. I'll reveal the answer in the next video!

## The big idea

So, what's inside most of today's AIs? Tiny deciders that multiply, add and compare.

Next time: how an AI learns from its mistakes. Until then, happy deciding!
