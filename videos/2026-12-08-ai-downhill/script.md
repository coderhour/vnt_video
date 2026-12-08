# How Does AI Get Better? It Walks Downhill | Math Behind AI

## Blindfolded on a hill

You're blindfolded on a hill. How do you find the bottom?

You feel which way the ground slopes down, and take a small step.

Believe it or not, that's the trick most of today's AIs use to learn.

Hi, I'm Vantee.

Today, you'll walk an AI downhill by hand, and see why the size of each step matters.

Last time, an AI learned by measuring its error, and keeping the nudges that helped.

Today's question: which way should it nudge, and how far?

## One dial to tune

Meet a new bean plant. On day one, it's three centimeters tall. On day two, six.

Our rule guesses its height: w times the day.

W stands for weight, like the weights in our decider. It's the one number the AI can change.

Think of w as a dial. The AI's job: turn it to the setting with the smallest error.

To score a setting, we'll do what many AIs do: square each error, then add.

Try w equals zero. The rule guesses zero and zero. Way too short!

The errors are three and six. Squared, that's nine and thirty-six.

Total: forty-five. That's a big error.

## The error valley

Let's draw it. W goes across, and the size of the error goes up, like height.

W equals zero gets a dot, high up at forty-five.

If we tried every setting, the dots would make a valley. The best w sits at the very bottom.

But the AI is blindfolded. It only learns the error for each setting it tries.

Why not try them all? Our toy has one dial. Big AIs have billions: far too many to try.

## Walking downhill

So here's the blindfold rule. Peek one step each way, and measure the error there.

If a side is lower than where you stand, step there. If neither is lower, stop.

We start at zero. The dial can't go below zero, so we only peek right.

At w equals one, the rule guesses one and two.

The errors are two and four. Squared, four and sixteen. Total: twenty.

Twenty is lower than forty-five, so we step!

From one, left is back up at forty-five. Right, at two, the error is five. Step right!

From two, peek right: w equals three has error zero. Step again!

Now we're at three. Let's peek to the right: what's the error at w equals four?

Pause and work it out from the data, then comment your answer!

*(Pause and try it: 5 s countdown)*

Four times one is four. Four times two is eight.

The plant was three and six, so the errors are one and two.

Squared, one and four. Total error: five!

Five is higher than zero. That's uphill. And on the left, at two, the error is also five.

Neither side is lower, so we stop at w equals three. Error zero: the bottom!

Check: three times one is three, three times two is six. A perfect fit!

Real data is messier, so a real valley's bottom is usually above zero.

## The slope

Look at how the error changed with each step to the right.

Forty-five to twenty: a change of negative twenty-five.

Twenty to five: negative fifteen. Five to zero: negative five.

Negative means the error shrinks that way. Downhill!

But from three to four, zero to five, the change is positive five. Uphill.

That change for one step is the slope. Steep far from the bottom, gentle near it.

What you just did is a simple version of gradient descent. Gradient means slope; descent means going down.

In real gradient descent, the slope also sets the step: steep, a big step; gentle, a small one.

## How big a step?

Now let's lift the blindfold, and see the whole valley.

Forty-five, twenty, five, zero, then back up: five, twenty, forty-five.

It keeps climbing: eighty at seven, and one hundred twenty-five at eight.

The AI found the bottom without ever seeing this. One peek at a time.

So far, each step moved w by one. What if the AI takes bigger steps?

Steps of four now, starting at zero. Same rule. Where does the AI stop?

Pause and trace the walk on the chart, then comment your answer!

*(Pause and try it: 5 s countdown)*

Starting at zero, peek one big step right, to w equals four. Error five. Lower! Jump there.

From four, peek both ways. Zero has forty-five. Eight has one hundred twenty-five.

Both are higher than five. So the AI stops at four, with error five.

It never reaches three! Its steps are so big, they jump right over the bottom.

Now try tiny steps, one tenth at a time.

Zero, zero point one, zero point two... It reaches three, but only after thirty steps!

Too big, and you jump over the bottom. Too small, and you crawl.

Real training picks the step size with care, and the steps often shrink as training goes on.

## Real AIs

Big AIs walk downhill too, but not with one dial.

Billions of dials, each nudged by its own slope, all at the same time.

And they don't peek. They work out each slope with math you'll meet later, called calculus.

One big AI from 2020, called GPT-3, had about one hundred seventy-five billion adjustable numbers.

Its step-size setting was tiny: zero point zero zero zero zero six.

Each step changes the numbers only a tiny bit, so training takes a huge number of steps.

## Where it breaks

But walking blindfolded has a catch. Some valleys have two dips.

Start at zero: sixteen, nine, seven. Now both sides are higher, nine and ten. Stop!

The AI stops, as if it found the bottom. But over here, the error is just one!

It got stuck in the small dip. This can happen in real training, too.

Engineers have tricks that help, and scientists still study it today.

## The math you used

Look at all the math you just used.

Multiplying and squaring, to score each setting. Negative numbers, for the slope.

Comparing, to find the lower side. And step sizes, even tiny tenths.

It's the same math from your math class, and it's how AI gets better, one step at a time.

## Last video's challenge

Before we wrap up: last video's challenge!

Triple the days: the rule guesses three, six and nine.

Errors: four minus three is one, six minus five is one, ten minus nine is one. Total error: three.

A forgets that too-high guesses count. C is a guess. D adds the guesses, E the heights. It's B!

## Your challenge

Now here's your challenge!

An AI's error at a setting w is the gap between w and five, squared. It starts at w equals zero, with step size three. Each time, it peeks one step each way, and moves only if the error there is smaller. Otherwise, it stops. At which w does it stop? A, one. B, three. C, five. D, six. Or E, nine.

Comment your letter below. I'll reveal the answer in the next video!

## The big idea

So how does AI get better? It finds the slope, and steps downhill, again and again.

Next time: how a chatbot picks its next word. And on real hills, keep your eyes open!
