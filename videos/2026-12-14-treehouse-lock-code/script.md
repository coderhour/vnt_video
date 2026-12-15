# Lily's 4-Letter Code: Neighbors Can't Match | AMC 8-Style Level 5

## The question

Lily is choosing a four-letter code for her treehouse lock. Guess how many work!

Hi, I'm Vantee.

In this AMC 8-style puzzle, Lily's code has four letters in a row. Each one is A, B, C or D.

Letters next to each other must differ, and the first and last letters must differ too.

How many codes can she make? Twenty-four, seventy-two, eighty-one, eighty-four, or one hundred eight?

Letters can repeat, just never side by side. So the code A, B, A, C is allowed.

But the first and last letters can't match either. So the code A, B, C, A is not allowed.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split into two cases

Welcome back! Let's fill the four spots from left to right. The first letter has four choices.

The second letter only has to differ from the first. That's three choices.

The third letter differs from the second, so three choices again. But the fourth one is tricky.

It must differ from the third letter and the first. Are those the same letter? It depends!

First case: the third letter matches the first, like A, B, A.

Then the third letter has one choice. The fourth only dodges one letter, so it gets three.

Four times three times one times three is thirty-six codes.

Second case: the third letter is new, like A, B, C. It can't match the first two, so two choices.

Now the fourth must dodge two different letters, A and C here. That leaves two choices.

Four times three times two times two is forty-eight codes.

A code can't be in both cases, so we add: thirty-six plus forty-eight. Lily can make

Eighty-four codes!

## Solution 2: count, then take away

Here's another way. First, forget the rule about the first and last letters.

Four choices, then three, three and three. Four times three times three times three is one hundred eight.

Some of those break the rule: their first and last letters match, like A, B, C, A.

In those, the last copies the first. The third sits next to it, so it can't match the first either.

So the first three letters are all different. Four times three times two is twenty-four.

One hundred eight minus twenty-four is eighty-four. It matches!

When would you pick this? When one extra rule spoils an easy count. Count, then take away.

## Common traps

Twenty-four comes from making all four letters different: four times three times two times one.

But repeats are allowed, as long as they're not neighbors. A, B, A, C is a fine code.

One hundred eight comes from forgetting the first and last rule: four times three times three times three.

It still counts codes like A, B, C, A, where the first and last letters match.

Seventy-two is what you'd get if you gave the last letter two choices every time: four times three times three times two.

But when the third letter matches the first, the last letter has three choices, not two.

Eighty-one is what you'd get if you gave every letter three choices: three times three times three times three.

But the first letter has nothing to dodge yet, so it gets all four.

## Your turn: letters A to E

Your turn! Now the code still has four letters, but each one is A, B, C, D or E.

Same rules: neighbors differ, and so do the first and last letters. How many codes are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## A to E: the answer

Split on the third letter again.

First case: the third letter matches the first. Five times four times one times four is eighty.

Second case: the third letter is new. Five times four times three times three is one hundred eighty.

Eighty plus one hundred eighty makes

Two hundred sixty codes!

Or take away: five times four times four times four is three hundred twenty. Minus five times four times three, sixty. Same total!

## Recap

The big idea: when the last letter's choices depend on an earlier letter, split into cases.

Or count without the tricky rule, then take away the codes that break it.

Make a secret code with a friend, and count the ways. Catch you at the next puzzle!
