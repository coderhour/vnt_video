# 352 Hides a Sum. How Many Numbers Do? | AMC 10 Counting

## The question

Locker three hundred fifty-two: five is three plus two. Is that rare?

Hi, I'm Vantee.

How many three-digit numbers have one digit equal to the sum of the other two?

Three hundred fifty-two works, and so does seven hundred seventy.

Is it ninety-six, one hundred eight, one hundred fourteen, one hundred twenty-six, or one hundred forty-four?

The digit that is the sum can sit in any place. In five hundred twenty-three, it's up front.

In seven hundred seventy, seven is seven plus zero. So a digit may repeat.

Three-digit means the first digit can't be zero. Zero is fine in the other two places.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: place by place

Welcome back! Let's sort the numbers by WHERE the sum digit sits.

First, the sum digit sits up front. The other two digits must add up to it.

First digit one gives two ways: one hundred ten and one hundred one. First digit two gives three.

Each step up adds a way, up to ten for nine. Two plus three, up to ten, is fifty-four.

Next, the sum digit in the middle. Now the first digit plus the last digit equals it.

First digit one: the last digit runs from zero to eight. Nine ways.

First digit two: eight ways. Down to first digit nine: just nine hundred ninety. One way.

Nine plus eight, down to one, is forty-five. The last place is a mirror image: forty-five more.

Fifty-four plus forty-five plus forty-five is one hundred forty-four. Done?

Not yet! Look at seven hundred seventy. Seven is seven plus zero, so the first place counts it.

The middle seven is also seven plus zero. So the middle place counts it AGAIN!

Seven hundred seven too: the first place and the last place both count it.

That happens only when one digit is zero and the other two match.

Nine numbers like seven hundred seventy, nine like seven hundred seven. Eighteen counted twice.

Nothing gets counted three times. So take one hundred forty-four, minus eighteen.

One hundred twenty-six! Choice D.

## Solution 2: count digit sets

Here's another way: pick the two smaller digits. Their sum, nine or less, is the big digit.

Two different digits, neither zero: one pairs with two through eight. Seven pairs.

Two pairs with three through seven, five pairs. Then three more, then one. Sixteen pairs.

Three different digits, none of them zero, line up in six orders. Sixteen times six is ninety-six.

Now a digit with itself: two and two make the set two, two, four.

That works for one through four. Each set has three orders: twelve numbers.

Last, zero with any digit: zero and seven make the set zero, seven, seven.

Zero can't go first: only seven hundred seventy or seven hundred seven. Nine sets, two each: eighteen.

Ninety-six plus twelve plus eighteen comes to…

One hundred twenty-six again!

When would you pick this one? When counting by place repeats numbers, count each set once.

## Common traps

Choice A, ninety-six, counts only the sets with three different digits and no zero.

Choice B, one hundred eight, is ninety-six plus twelve. It leaves out every set with a zero.

But the question itself shows seven hundred seventy. Zero is allowed!

Choice C, one hundred fourteen, is ninety-six plus eighteen. It leaves out sets like two, two, four.

Choice E, one hundred forty-four, forgets the numbers counted twice, like seven hundred seventy.

## Your turn: digits up to 7

Your turn! Same rule, but every digit must be seven or less.

How many three-digit numbers like that have one digit equal to the sum of the other two?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

## Digits up to 7: the answer

Let's count digit sets again. This time, the big digit is seven or less.

Digit one pairs with two through six, five pairs. Digit two pairs with three through five, three pairs.

Digit three pairs with four only. Nine pairs, six orders each: fifty-four numbers.

A digit with itself works for one, two and three. Three orders each: nine numbers.

Zero pairs with one through seven. Seven sets, two orders each: fourteen numbers.

Fifty-four plus nine plus fourteen comes to…

Seventy-seven!

## Recap

Count each place where the rule can hold, then take away what you counted twice.

Or count each digit set just once, then count its orders.

Next time you pass a locker, check its number for a hidden sum. Happy solving!
