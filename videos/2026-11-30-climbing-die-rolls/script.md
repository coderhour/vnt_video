# Keep Rolling While It Climbs | AMC 10-Style Level 5

## The question

Tempted to add one more roll for the roll that stops the game?

That's the trap: it already counts.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: a fair six-sided die is rolled again and again.

We keep rolling as long as each roll is greater than the roll before it.

We stop right after the first roll that is NOT greater. What is the expected number of rolls?

The five choices are on screen. They're big fractions, all between two and four.

Expected number means the average number of rolls, over many, many games.

Like two, five, six, then three. The three stops it, and that game has four rolls.

A tie stops it too. A four, then a four, is a game of two rolls.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Count roll by roll

Welcome back! Here's a counting trick for averages.

Picture many games. Count all the first rolls, then all the second rolls, and so on.

Divide by the five games: five fifths, five fifths, four fifths, two fifths. Each one is the chance that roll happens.

So the average is the chance of roll one, plus the chance of roll two, and so on.

Roll one always happens. Roll two does too, since the first roll has nothing to beat.

Roll three happens only if roll two beat roll one.

Here's a six by six grid of the first two rolls. All thirty-six squares are equally likely.

Above the diagonal, roll two is bigger. Count: five plus four plus three plus two plus one.

That's fifteen squares. So roll three happens with chance fifteen over thirty-six.

Roll four needs three climbing rolls: roll one, less than roll two, less than roll three.

Climbing rolls must be three DIFFERENT faces. And each set of three faces climbs in just one order.

So we just count sets. Six choose three is twenty, out of six cubed, two hundred sixteen.

Roll five: six choose four is fifteen, over six to the fourth, one thousand two hundred ninety-six.

Roll six: six choose five is six, over seven thousand seven hundred seventy-six.

Roll seven needs one, two, three, four, five, six in order. Just one way!

There's never a roll eight. Nothing beats a six.

Now add all seven chances. Put them over forty-six thousand, six hundred fifty-six, by scaling each top and bottom up.

The tops: forty-six thousand six hundred fifty-six, twice, then nineteen thousand four hundred forty.

Then four thousand three hundred twenty, five hundred forty, thirty-six, and one.

The tops add up to one hundred seventeen thousand, six hundred forty-nine.

So the average is that, over forty-six thousand, six hundred fifty-six.

That's about two and a half rolls. The answer is B!

## The Pascal shortcut

Now a faster way. Write roll two's chance as six over six. Now the tops are one, six, fifteen, twenty, fifteen, six, one.

That's row six of Pascal's triangle! And the bottoms are powers of six.

Each chance is six choose k, times one over six, to the power k.

That's exactly how one plus one over six, to the sixth power, expands.

So the average is seven over six, to the sixth power.

And seven to the sixth is one hundred seventeen thousand, six hundred forty-nine.

Same answer, B! When would you pick this one?

Whenever the chances look like a choose number over a power, think of the binomial theorem.

## Common traps

Now the traps. Choice E adds one extra roll for the roll that stops the game.

But every roll that happens is already in our sum, the stopping roll included.

Choice C uses one over k factorial as the chance that k rolls climb.

That ignores ties! Two rolls can match, and a tie stops the game.

For two rolls, one over two factorial is eighteen over thirty-six. The true count is fifteen.

Choice A is seven over six to the fifth power. That's one roll too few in the power.

Choice D uses the seventh power, one roll too many. A six-sided die gives the sixth power.

## Your turn: a variant

Your turn! Same game, but with a fair four-sided die, faces one to four.

What is the expected number of rolls now?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

One, one again, then six over sixteen, four over sixty-four, and one over two hundred fifty-six.

Those tops are row four of Pascal's triangle. So it's five over four, to the fourth power.

That's six hundred twenty-five over two hundred fifty-six, a little under two and a half rolls.

## Recap

Here's the big idea.

An average count is the sum of the chances that each step happens.

And k climbing rolls are just a choice of k different faces.

You have got this!
