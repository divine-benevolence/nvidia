---
title: From a diner to data centres
dek: Thirty-three years in twelve moments, and the bets that could have gone the other way.
hero: history
quiz:
  - q: "CUDA was announced in 2006. When did deep learning begin to use it seriously?"
    a: "Around 2012, with AlexNet. For six years NVIDIA paid for features that most of its customers did not use."
  - q: "What did NVIDIA get from Mellanox?"
    a: "InfiniBand, fast network cards and switches. Without them it could sell chips and boxes, but not whole clusters."
ten: |
  Three friends met in a restaurant to plan a company that would make computer games look better. Their first big product did not sell well, and they nearly ran out of money.

  They tried again, and it worked. Years later, scientists found that a chip made for games was also brilliant at teaching computers. The friends had not planned that. But they had made the chip easy to use for other things, so they were ready.
try: "Ask an adult about something they learned for fun that turned out useful later. What are you learning for fun now?"
src: [timeline, arm-10k, alexnet, groq-tc, q3, axios-ceo, pascal-wp, volta-wp, nv-vr]
---
## Nearly the end, at the beginning

Jensen Huang, Chris Malachowsky and Curtis Priem founded NVIDIA in April 1993. As they tell it, the plan was made in a booth at a Denny’s in San Jose. Dozens of companies were then trying to bring 3D graphics to the PC.

Their first chip, NV1 in 1995, drew curved surfaces. Microsoft’s new standard used triangles, and NV1 was left behind. The company cut staff and staked what was left on a third design, tested mostly in simulation to save time. **RIVA 128** came out in 1997 and sold very well.

In 1999 came the **GeForce 256**, which NVIDIA advertised as the world’s first “GPU”. The word stuck.

## The long bet

By the early 2000s researchers were tricking graphics cards into doing physics, by disguising their data as pictures. NVIDIA noticed. It redesigned the chip so that any C programmer could use it directly, and announced **CUDA** in 2006.

It put CUDA in *every* card, including those sold to people who only played games. That cost silicon and money in every unit for years, with little to show for it. It also meant that by 2012 any student with a gaming PC owned a small supercomputer with a mature toolkit.

One of them was Alex Krizhevsky, who trained a neural network on two GeForce GTX 580 cards. **AlexNet** won the ImageNet contest by a wide margin. The rest of the field changed course in about two years.

## Turning into a data-centre company

NVIDIA then rebuilt its products around that discovery. **P100** in 2016 had fast links and stacked memory. **V100** in 2017 had tensor cores. In April 2020 it completed the purchase of **Mellanox** for $7.13 billion, and with it a complete network.

Not every move worked. A $40 billion agreement to buy **Arm** was abandoned in February 2022 after regulators objected on several continents. It cost NVIDIA a prepayment of $1.25 billion. The company went on to build Arm-based CPUs under licence instead.

**H100** was announced a month after that. ChatGPT appeared in November.

## Now

In its financial year 2025, which ended that January, NVIDIA’s revenue was $130.5 billion. By the autumn of 2026 it earned almost that much in a single quarter.

In November 2026 Jensen Huang resigned as president, chief executive and director, after thirty-three years. Colette Kress, the finance chief, became interim chief executive.

## What the story teaches

Look at the pattern and not the heroes. NVIDIA built a general tool before anybody asked for it, gave it to everyone, and kept it compatible for two decades. When an unexpected use arrived, the tool was already there. Rivals had chips as fast. They did not have the six years.

It is also a story with luck in it. Had triangles lost to curves, or had neural networks preferred some other arithmetic, this guide would be about another company.
