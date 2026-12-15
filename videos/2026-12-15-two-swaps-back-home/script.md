# 2 Random Swaps: How Many Stay Put? | AMC 10 Expected Value

## The question

Cards one to six. Your brother swaps two of them, twice.

On average, how many cards are still home?

Here's today's AMC 10-style puzzle. The numbers one to six sit in a row, in order.

Two different places are picked at random, and their numbers swap.

Then it happens again, with a fresh random pick.

What's the expected number of numbers that end in the place where they started?

The choices are thirty-two over fifteen, eight over three, and fourteen over five.

Then forty-six over fifteen, and ten over three.

Hi, I'm Vantee.

Expected number means the average, over many, many tries.

A number is home if it ends in the same place it started.

And watch out: a number can leave, and then come back!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow one number

Welcome back! Six numbers at once is a lot. Let's follow just one: the number one.

Picture a scoreboard. Each number scores one point if it ends at home.

If a number is home in half of all tries, it scores one over two points on average.

So the average total is the six chances added up. All six are alike: six times one chance.

How many swaps? Six choices, times five, but each swap is counted twice. That's fifteen swaps.

Place one can pair with any of the other five places. So five of the fifteen swaps touch it.

Way one to end at home: neither swap ever touches number one.

Each swap misses it in ten of fifteen cases. That's two over three.

The two picks are independent, so multiply: two over three, times two over three, is four over nine.

Way two: the first swap moves number one away. That has chance five over fifteen, or one over three.

Say it swaps places one and four. Now number one sits in place four.

To come home, the second swap must swap places one and four again. Exactly that swap!

Any other second swap leaves it in place four, or sends it somewhere new.

One swap out of fifteen: one over three, times one over fifteen, is one over forty-five.

Add the two cases. Four over nine is twenty over forty-five, so we get twenty-one over forty-five.

That's seven over fifteen: the chance that number one ends at home.

There are six numbers. Each is home with chance seven over fifteen, so: six times seven over fifteen.

That's forty-two over fifteen, which is fourteen over five. Choice C!

## Solution 2: sort all 225 pairs

Another check: fifteen first swaps, times fifteen second swaps. Two hundred twenty-five pairs.

The first kind: the same swap twice. It undoes itself, so all six are home. That's fifteen pairs.

Kind two: the swaps share one place, like one and four, then four and five. Three numbers stay home.

The second swap keeps one of the two places, and adds one of four others. Two times four is eight.

So fifteen times eight: one hundred twenty pairs of kind two.

Kind three: the swaps share no place, like one and two, then three and four. Two numbers stay home.

Four places are left, and they make six swaps. Fifteen times six: ninety pairs.

Total homes: fifteen times six, plus one hundred twenty times three, plus ninety times two.

That's ninety, plus three hundred sixty, plus one hundred eighty: six hundred thirty.

Divide by two hundred twenty-five pairs: fourteen over five again!

Pick this way when there are only a few kinds. Pick solution one when listing gets long.

## Common traps

Choice B, eight over three, is six times four over nine. It forgets numbers that come back.

Choice A, thirty-two over fifteen, subtracts: one, minus one over three, minus one over three.

One over three, not four over nine. Add one over forty-five, times six: thirty-two over fifteen.

Subtracting takes away the cases where both swaps touch it, twice. Chances of missing multiply instead.

Choice D, forty-six over fifteen, skips the one over three: it uses one over fifteen for coming back.

Choice E, ten over three, counts number one as home whenever the second swap touches place four again.

That uses five over fifteen for coming back, instead of one over fifteen.

But a swap like four and five sends it somewhere new. Only one of those five brings it home.

## Your turn: a variant

Your turn! Now the numbers one to five sit in a row. Again, two random swaps.

What's the expected number of numbers that end where they started?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Five times four, over two: ten swaps. Four of them touch place one.

Never touched: six over ten, times six over ten. That's nine over twenty-five.

Leave and come back: four over ten, times one over ten. That's one over twenty-five.

Together: ten over twenty-five, which is two over five.

Five numbers times two over five: on average, exactly two numbers are home!

## Recap

Expected count? Add up each item's chance. All alike? Multiply one chance by how many.

And to end at home, a number either never moves, or leaves and comes straight back.

See you at the next one!
