# Zeros and Ones on a Cube

## The question

Zeros and ones on a cube, with every face even.

Which is bigger: twenty, or the number of ways?

Here's the AMC 10-style question. Each of the eight vertices of a cube is labeled zero or one.

In how many labelings does each of the six faces have an even sum of labels?

Choice A: two. Choice B: four. Choice C: eight.

Choice D: sixteen. Choice E: thirty-two.

Hi, I'm Vantee.

A vertex is a corner. Each face has four corners, so we add four labels.

An even sum means zero, two or four ones on the face. Yes, zero is even!

The cube stays put. If any corner's label changes, that's a different labeling.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Copy or flip

Welcome back! Eight corners with two choices each make two hundred fifty-six labelings. That's a lot!

So let's build one corner at a time. On the bottom, three corners are free, with two choices each.

Say we pick one, zero and zero. The sum is odd so far, so the last corner must be a one.

The last corner is always forced like that. So the bottom has two times two times two, or eight ways.

Now the top. The front left corner is free. It can match the corner below it, or be different.

Say it matches. Two equal labels add to zero or two, which is even.

The whole front face must be even, so its other pair needs an even sum too. That pair also matches!

What if the first pair is different? Zero plus one is odd, so the other pair must be odd. Different again!

Use the same rule on the right face, then the back face. Each pair does what the last pair did.

So once we pick the first top corner, the whole top is forced.

The top is a perfect copy of the bottom, or a perfect flip, with every zero and one swapped.

But wait. We haven't used two of the faces: the left face and the top face.

The left face has two matching pairs, or two different pairs. Either way, its sum is even.

If the top is a copy, it has the same sum as the bottom. That's even.

If it's a flip, the number of ones is four minus an even number. That's even too!

So we have eight ways for the bottom, times two for the top: copy or flip.

That's sixteen. The answer is D: sixteen!

## Solution 2: Count the ones

Let's check it another way. Our strategy: sort by how many ones are on the cube.

The top and bottom faces cover all eight corners, and both sums are even. So the total is even.

No ones at all works, so that's one way. Eight ones works too, with four on every face. One more way.

Now try exactly two ones. Some face always holds one of them, but not the other.

That face has a sum of one, which is odd. So two ones can never work.

Six ones leaves just two zeros. Some face holds only one zero, so its sum is three. That fails too.

That leaves four ones. Case one: they fill a whole face. A cube has six faces, so six ways.

Case two: no face is full, but two of the ones share an edge.

Both faces on that edge already have two ones, so their other corners are zeros.

The last two ones must sit on the opposite edge. Twelve edges make six opposite pairs, so six ways.

Case three: no two ones are neighbors. That's a checkerboard pattern, and there are two of those.

Check the faces in each case. Every sum is zero, two or four, so they all work.

Add them up: one plus one plus six plus six plus two. That's sixteen again!

Copy or flip is faster. Counting the ones shows you what the patterns look like.

## Common traps

Choice A, two, is what you'd get if you counted only all zeros and all ones.

Choice B, four, is what you'd get if you cut two hundred fifty-six in half six times, once per face.

But the last two faces were already even, so they cut nothing. Cut in half just four times.

Choice C, eight, is what you'd get if you stopped after the bottom face. The top still has two ways.

Choice E, thirty-two, is what you'd get if two top corners were free. But the first one forces the rest.

## Your turn: a variant

Your turn! A triangular prism has six corners: three on the bottom and three on top.

Label each corner zero or one. In how many labelings do all five faces have an even sum?

Pause the video and try it. Remember to check every face!

*(Pause and try it: 5 s countdown)*

On the bottom triangle, two corners are free and the third is forced. That's four ways.

The side faces work just like before, so the top is a copy or a flip.

A copy has the same even sum as the bottom, so every copy works.

But in a flip, the number of ones is three minus an even number. That's odd, so every flip fails!

Only the copies are left. The answer is four labelings!

## Recap

Here's the big idea: let each rule force one label, then check the rules you haven't used yet.

On the cube, the last two faces came for free. On the prism, the top face ruled out every flip.

Keep exploring!
