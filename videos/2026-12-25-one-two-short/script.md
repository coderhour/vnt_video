# Three numbers from 1 to 20 with a product that is a multiple of 8

## The question

The tempting answer is six hundred ninety-five. It's wrong.

One sneaky kind of trio slips through. Let's catch it!

Hi, I'm Vantee.

Take the whole numbers from one to twenty, and look at every subset with three elements.

How many of those subsets have a product that is a multiple of eight?

Is it five hundred sixty, five hundred eighty, or six hundred ninety-five?

Or is it one thousand twenty, or one thousand one hundred forty?

A subset with three elements is just a trio: three different numbers, in any order.

Three, six and twenty work. They multiply to three hundred sixty, which is forty-five eights.

Two, five and seven don't work. They multiply to seventy, and eight doesn't divide seventy evenly.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the misses

Eight is two times two times two. So the product needs at least three twos inside it.

Let's give each number one token for every two inside it. The ten odd numbers get none.

Two, six, ten, fourteen and eighteen get one token each. That's five numbers.

Four, twelve and twenty get two tokens each. That's three numbers.

Eight gets three tokens, and sixteen gets four. Either one is enough all by itself.

When we multiply, the tokens add up. So a winning trio needs three tokens or more.

How many trios are there in all? Twenty choices, then nineteen, then eighteen.

Each trio shows up in six orders, so divide by six. One thousand one hundred forty trios.

Now let's count the misses: the trios with only zero, one or two tokens in total.

With zero tokens, all three numbers are odd.

Ten times nine times eight, divided by six, is one hundred twenty.

With one token, we need a one-token number and two odds.

Ten times nine, divided by two, is forty-five pairs of odd numbers.

Five times forty-five is two hundred twenty-five.

Two tokens can happen in two ways. First, two one-token numbers and an odd.

Five times four, divided by two, is ten pairs. Times ten odds, that's one hundred.

Here's the sneaky one! A single two-token number, like four, with two odd numbers.

Three times forty-five is one hundred thirty-five.

Add up all four kinds of misses. That's five hundred eighty.

One thousand one hundred forty trios, minus five hundred eighty misses, is…

Five hundred sixty, choice A!

## Solution 2: count the evens

Here's a faster way. Count the hits directly, and ask: how many of the three are even?

Zero evens means zero tokens, so that never works.

Three evens always work, because each even brings at least one token.

There are ten evens, just like the odds. So that's one hundred twenty trios.

With two evens and one odd, the evens fail only when both have just one token.

Ten evens make forty-five pairs. Ten of those fail, so thirty-five pairs work.

Thirty-five pairs times ten odds is three hundred fifty.

With one even and two odds, the even must do it alone. Only eight and sixteen can.

Two times forty-five pairs of odds is ninety.

One hundred twenty, plus three hundred fifty, plus ninety is five hundred sixty again!

When would you pick this one? When sorting by evens leaves just a few short cases.

## Common traps

Choice C, six hundred ninety-five, forgets one kind of miss: a two-token number with two odds.

Look at four, five and seven. They make one hundred forty, and it is still missing one two.

Choice B, five hundred eighty, counts the misses, not the hits.

Choice D, one thousand twenty, removes only the all-odd trios. But one even isn't always enough.

Choice E, one thousand one hundred forty, is every trio, with no check at all.

## Your turn: a variant

Your turn! This time, use only the whole numbers from one to twelve.

How many subsets with three elements have a product that is a multiple of eight?

Pause the video and count those tokens!

*(Pause and try it: 5 s countdown)*

Welcome back! Now we have six odds and six evens.

Three evens always work. Six times five times four, divided by six, is twenty trios.

With two evens, start from fifteen pairs. Two, six and ten have one token each.

Those three make three pairs that fail. Twelve pairs times six odds is seventy-two.

With one even, it must be eight. Six odds make fifteen pairs, so that's fifteen trios.

Twenty, plus seventy-two, plus fifteen is one hundred seven subsets!

## Recap

For a multiple of eight, count the twos inside each number. The trio needs at least three.

Then count the hits or the misses. Just make sure your list covers every kind of trio.

Keep exploring, and I'll see you next time!
