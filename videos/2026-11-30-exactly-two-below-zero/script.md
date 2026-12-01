# Exactly Two Integers Below Zero | AMC 10-Style Level 5

## The question

A valley trail dips below sea level at exactly two mile markers.

Hi, I'm Vantee.

Today's AMC 10-style question: k is an integer.

Exactly two integers x make x squared minus k x plus k plus three less than zero.

What is the sum of all possible values of k?

Choice A: negative three. Choice B: zero. Choice C: four.

Choice D: seven. Choice E: eleven.

So the curve y equals x squared minus k x plus k plus three is our valley, and k tunes its shape.

Less than zero means below the x-axis, like below sea level.

We need exactly two whole-number x values down there. Then we add up every k that works.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Try k values

Let's make a plan: first, when does the valley dip below the axis at all?

It needs two different roots, so the discriminant must be positive.

That's k squared minus four k minus twelve, which factors as k minus six, times k plus two.

Positive means k is bigger than six, or k is less than negative two.

When k runs from negative two up to six, nothing dips below. That is zero integers.

So let's try k equals seven, the first value past six.

We get x squared minus seven x plus ten, which is x minus two, times x minus five.

That's below zero strictly between two and five. So x is three or four. Exactly two!

Now k equals eight. The roots are four minus root five and four plus root five.

That's from just under two to just over six.

So x can be two, three, four, five or six. Five integers, too many.

From here the valley only gets wider, so it keeps five or more integers.

Now the other side. Try k equals negative three.

We get x squared plus three x, which is x times x plus three.

Below zero between negative three and zero: x is negative two or negative one. Two again!

At k equals negative four, the roots are negative two plus or minus root five.

That catches negative four up to zero. Five integers, too many again.

So k is seven or negative three, and the sum is seven plus negative three, which is four.

## Solution 2: Measure the gap

Here's a faster way: measure the gap between the two roots.

The quadratic formula puts the roots at k plus or minus root D, over two.

So they sit root D apart, where D is k squared minus four k minus twelve.

Complete the square: D is k minus two, squared, minus sixteen.

Now a rule about gaps. A gap of one or less holds at most one integer.

A gap of more than three always holds at least three integers.

So for exactly two, the gap must be more than one, and at most three.

Square it: k minus two, squared, minus sixteen, is more than one and at most nine.

So k minus two, squared, is more than seventeen and at most twenty-five.

The only perfect square in that range is twenty-five.

So k minus two is five or negative five. That gives k equals seven or negative three.

The rule only narrows things down, so we check both. We did: each gives exactly two.

Notice that seven and negative three sit five steps on either side of two. So they add to four.

When would you pick this one? When you can't guess where to start trying values.

## Common traps

Choice A, negative three, and choice D, seven, are what you'd get by checking only one side.

Choice B, zero, is what you'd get by pairing values like seven and negative seven.

But k equals negative seven catches eight integers. The mirror point is two, not zero.

Choice E, eleven, needs one more k that works. But other k values give zero, or five or more.

## Your turn: a variant

Your turn! Now the curve is x squared minus k x plus two k.

Again, exactly two integers make it less than zero. What is the sum of all possible k?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

The discriminant is k squared minus eight k. That's k minus four, squared, minus sixteen.

Same rule: k minus four, squared, is more than seventeen and at most twenty-five.

So k minus four is five or negative five, giving k equals nine or negative one.

Check k equals nine: x minus three, times x minus six. That catches four and five.

Check k equals negative one: x plus two, times x minus one. That catches negative one and zero.

Both work, so the sum is eight.

## Recap

The big idea: find the gap between the roots, then count the whole numbers inside.

Exactly two needs a gap over one and at most three. Then check each candidate.

Happy solving!
