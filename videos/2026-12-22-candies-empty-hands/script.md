# 10 Candies, 4 Kids: Who Gets None? | AMC 10 Expected Value

## The question

Ten candies, four kids: most ways leave at least one kid with nothing!

Ten identical candies are shared among four children, and some may get none.

One of the possible ways is chosen at random, with every way equally likely.

What is the expected number of children who get no candies?

Hi, I'm Vantee.

Choice A, three over thirteen. Choice B, one hundred one over one hundred forty-three.

Choice C, ten over thirteen. Choice D, twelve over thirteen. Choice E, twelve over eleven.

Identical candies means only the amounts matter: who gets how many.

Expected number means the average count of empty-handed kids, over all the ways.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count Every Way

First, how many ways are there? Let's use stars and bars.

Line up the ten candies as stars. Three bars split them into four piles, one per kid.

Like this: three, then zero, then five, then two.

Ten stars plus three bars make thirteen spots. Pick which three spots get the bars.

Thirteen choose three is two hundred eighty-six ways.

Now sort the ways by how many kids get nothing. Let's make a table.

No one empty: give each kid one candy first. Then share the six left among four kids.

Six stars and three bars: nine choose three is eighty-four ways.

Exactly one empty: pick that kid, four choices. The other three get at least one each.

Give them one each, then share the seven left. Nine choose two is thirty-six.

Four times thirty-six is one hundred forty-four ways.

Exactly two empty: there are six ways to pick that pair of kids.

The other two get one each, then split the last eight in nine ways. Six times nine is fifty-four.

Three empty: one kid gets all ten candies. That's four ways.

Check: eighty-four, one hundred forty-four, fifty-four and four add to two hundred eighty-six.

Now the average. Count every empty kid in every way.

One times one hundred forty-four, plus two times fifty-four, plus three times four.

That's one hundred forty-four, plus one hundred eight, plus twelve. Two hundred sixty-four in all.

Divide by the two hundred eighty-six ways. Both numbers are twenty-two times something.

Two hundred sixty-four over two hundred eighty-six is twelve over thirteen. The answer is D!

## Solution 2: Add Up the Chances

Here's a faster way. Look at just one kid, Ben.

Ben gets nothing when all ten candies go to the other three kids.

Ten stars and two bars: twelve choose two is sixty-six ways.

So Ben's chance is sixty-six over two hundred eighty-six. That's three over thirteen.

The other three kids are no different. Each one has the same chance, three over thirteen.

The expected count is the sum of the chances: four times three over thirteen.

That's twelve over thirteen again!

Why does adding work? Four times sixty-six is two hundred sixty-four, our table total.

Both totals count each way once for each empty-handed kid in it.

Pick this way whenever a question asks for an expected count. No table needed!

## Common traps

Choice A, three over thirteen, is only Ben's chance. You still multiply by the four kids.

Choice B, one hundred one over one hundred forty-three, equals two hundred two over two hundred eighty-six.

That's the chance at least one kid gets nothing: our surprise from the start.

But it's a chance, not a count. A way with two empty kids must count twice.

Choice C, ten over thirteen, is Ben's chance of getting SOME candy. That's the wrong side.

Choice E, twelve over eleven, would need each kid's chance to be three over eleven.

But each kid's chance is three over thirteen, so E is too big.

## Your turn: a variant

Your turn! Eight identical candies, three kids, every way equally likely.

What is the expected number of kids who get no candies?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

All the ways: eight stars and two bars. Ten choose two is forty-five ways.

Ben gets none when the other two split all eight. That's nine ways, zero to eight.

His chance is nine over forty-five, which is one over five.

Three kids, so three times one over five. The answer is three over five!

## Recap

An expected count is the chances added up, one chance for each item.

When every item has the same chance, multiply that chance by the number of items.

Happy solving!
