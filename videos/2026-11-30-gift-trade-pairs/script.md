# Five Friends, Random Gifts: Will Two Trade? | AMC 10-Style Level 5

## The question

Any two friends trade gifts with chance one in sixteen.

Yet SOME trade is more likely than not!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: five friends each give one gift to one of the other four.

Each friend picks at random, and several friends may give to the same person.

What is the probability that at least one pair of friends give gifts to each other?

Choice A: one hundred eleven over two hundred fifty-six. Choice B: sixty-five over one hundred twenty-eight.

Choice C: nine over sixteen. Choice D: one hundred forty-five over two hundred fifty-six. Choice E: five over eight.

Let's draw each gift as an arrow, from the giver to the friend who gets it.

Every friend draws exactly one arrow, to any of the other four.

We want at least one trade: two friends whose arrows point at each other.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: add, then fix the overlaps

Welcome back! Our strategy: look at one pair first, then add up all the pairs.

Take Ava and Ben. They trade if Ava picks Ben, AND Ben picks Ava.

Ava picks Ben with chance one over four. Ben picks Ava with chance one over four.

Both happen with chance one over four times one over four. That's one over sixteen.

How many pairs? Each of five friends pairs with four others. Five times four is twenty.

But that counts Ava with Ben, and Ben with Ava, separately. Half of twenty: ten pairs.

Add them up: ten times one over sixteen is ten over sixteen.

But wait! Some outcomes got counted twice.

If Ava and Ben trade, AND Cal and Dot trade, we added that outcome once for each pair.

So we subtract the chance that two pairs both trade gifts.

Can Ava trade with Ben AND with Cal? Ava would need to give two gifts. Impossible!

So a double trade uses four different friends. Choose the friend left out: five ways.

Split the other four into two pairs: three ways. Five times three is fifteen.

A double trade needs four arrows right: one over sixteen times one over sixteen.

That's one over two hundred fifty-six, for each of the fifteen.

Three trades would need six friends. We only have five, so the fixing is done.

Ten over sixteen is one hundred sixty over two hundred fifty-six. Take away fifteen of those.

The probability is

One hundred forty-five over two hundred fifty-six! Choice D.

## Solution 2: count every outcome

Here's another way: count outcomes. Each friend has four choices of who gets the gift.

Five friends: four times four times four times four times four. That's one thousand twenty-four outcomes.

Case one: two pairs trade. Fifteen ways to pick the pairs, and the friend left out has four choices.

Fifteen times four is sixty outcomes.

Case two: exactly one trade, say Ava and Ben. Cal, Dot and Eli each have four choices: sixty-four.

A second trade could only be among Cal, Dot and Eli. We throw those out.

If Cal and Dot trade, Eli still has four choices. Three such pairs, four each: twelve.

Sixty-four minus twelve is fifty-two, for each of the ten pairs. That's five hundred twenty.

Total: five hundred twenty plus sixty is five hundred eighty, out of one thousand twenty-four.

Divide the top and bottom by four: one hundred forty-five over two hundred fifty-six. Same answer!

When would you pick this way? When there are only a few cases, or to double-check.

## Common traps

Now the traps. Choice E, five over eight, is ten over sixteen with no fixing.

It counts every double trade twice. Remember to subtract the overlaps!

Choice B, sixty-five over one hundred twenty-eight, is what you'd get if you subtracted the overlaps twice.

That takes away thirty over two hundred fifty-six, not fifteen. Each overlap goes just once.

Choice C, nine over sixteen, is what you'd get if you rounded the overlap to one over sixteen.

But one over sixteen is sixteen over two hundred fifty-six. The overlap is only fifteen.

Choice A, one hundred eleven over two hundred fifty-six, is the chance that NO pair trades.

It answers the opposite question. Add it to our answer, and you get exactly one.

## Your turn: four friends

Your turn! Now four friends each give one gift to one of the other three, at random.

What is the probability that at least one pair of friends trade gifts?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four friends: the answer

Four friends make six pairs. Each pair trades with chance one over three times one over three: one over nine.

Two separate pairs can both trade in three ways, each with chance one over eighty-one.

Six over nine is fifty-four over eighty-one. Take away three over eighty-one, and you get

Fifty-one over eighty-one, which is seventeen over twenty-seven!

## Recap

The big idea: add the chance of each event, then subtract the overlaps where two happen together.

And check which overlaps can really happen. Pairs that share a friend can never both trade.

Next time you see at least one, try adding and fixing. Keep that pencil moving!
