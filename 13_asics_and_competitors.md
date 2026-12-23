---
title: The rivals
dek: What you can gain by building a chip that does less. Who is doing it, and what it takes to leave NVIDIA.
hero: rivals
quiz:
  - q: "What does a systolic array save compared with a GPU?"
    a: "Trips to memory and registers. Each number is fetched once and passed from neighbour to neighbour. There are no threads to schedule."
  - q: "Why is a chip with 512 MB of memory useful for models of hundreds of gigabytes?"
    a: "Because it is SRAM on the die, far faster than HBM. You use hundreds of chips together, each holding a slice. It buys speed for each user at the price of many chips."
  - q: "Your code is plain PyTorch with no custom kernels. How hard is it to try another chip?"
    a: "Often a day or two for a first run. The hard parts are custom CUDA kernels, unusual operations, and matching the performance."
ten: |
  A Swiss army knife can do many jobs. A bread knife does only one, but it cuts bread much better.

  NVIDIA’s chips are like the army knife. Other companies ask: we cut bread all day long, so why carry the scissors? They are making bread knives. The danger is that one day people might want soup.
try: "Think of a tool that does one job very well and one that does many. When would you take each on holiday?"
src: [tpu1, systolic, tpu8, customchips, mi455, asics-toms, omdia, groq-deal, groq-tc, lpx, pod]
---
## A chip that does less

A GPU spends silicon on being programmable: schedulers, registers for thousands of threads, instruction caches. If you know that you will only ever multiply matrices, you can throw most of that out.

Google did so in 2015 with the first **TPU**. At its heart is a **systolic array**, an idea from the late 1970s. The name comes from the heartbeat. Data is pumped through a grid of multipliers in regular ticks.

<div class="lab" data-lab="systolic"></div>

Three ticks to fill, and from then on, a new result in every column at every tick. The array has almost no control logic. It also has almost no flexibility, which is why chips built around one still carry other units beside it.

Real designs are converging. GPUs have tensor cores, which are small fixed-function matrix units. TPUs have gained vector units and features for sparse data. The two sides started far apart and are walking towards each other.

## Who is building what

The figure above places the main chips by the two numbers that limit language models. All these figures come from the makers or press reports.

**Google TPU.** The eighth generation splits into two: 8t for training and 8i for inference. Google designs the chip, the network and the software together, and uses them for its own models. Others can rent them, and lately some can place them in their own data centres.

**AWS Trainium.** Amazon’s third generation has 144 GB of memory and a price set to undercut GPUs on its own cloud. Anthropic is the best-known large user.

**AMD Instinct.** The nearest thing to a direct replacement: a GPU, sold to anyone. MI455X has 432 GB of HBM4, half as much again as Rubin. Its software, ROCm, was the weak point for years. For mainstream PyTorch and vLLM it now works. Less common paths still need patience.

**Microsoft Maia, Meta MTIA** and others are built for their owners’ own workloads and are not for sale.

**Broadcom** is the quiet name in the background. It helps design several of these chips. So does Marvell.

## The other extreme: no HBM at all

Some start-ups asked a different question. If generating text is limited by memory speed, why use HBM? **SRAM** on the die itself is far quicker. It also takes so much space that a chip holds only a few hundred megabytes.

Groq built such a chip. A model has to be spread over hundreds of them, and each user then gets answers remarkably fast. In December 2025 NVIDIA took a licence to Groq’s technology and hired its leaders, in a deal reported at $20 billion.

The result is **Groq 3 LPX**, a rack of 256 chips. Each has about 500 MB of SRAM at 150 TB/s, for 128 GB and 38 PB/s in total. It works *beside* Vera Rubin: GPUs read the prompt, and the Groq rack writes the answer. NVIDIA claims up to 35 times the throughput per megawatt for certain very fast services. **Cerebras** follows the same reasoning with a chip as large as a whole wafer.

## How big is the challenge?

Estimates disagree, partly because they count different things. Tom’s Hardware put NVIDIA’s share of AI chips near 70% in May 2026. Morgan Stanley estimated about 85% of revenue in March. Omdia expects the *number* of custom chips shipped to overtake GPUs in 2028, 10.5 million against 10.1 million. A custom chip is generally cheaper, so units will move before revenue does.

## Would you be able to leave?

People say that CUDA is a wall. It is better described as several, of different heights.

1. **PyTorch or JAX code** is mostly portable. A handful of lines name the device.
2. **Serving engines** such as vLLM support several kinds of chip. New features usually arrive on NVIDIA first.
3. **Custom CUDA kernels** must be rewritten. AMD’s HIP translates much of the code, but not the tuning.
4. **People** are the highest wall. Your team knows how to debug this one.

If you want to keep the choice open, it costs little. Stay out of raw CUDA where a compiler will do. Keep a test that runs your model on a second chip once a month. Negotiate with the result in your hand.

And when you compare, use your own model, your own prompt lengths and the cost per useful answer. The [Inference guide](https://divine-benevolence.github.io/inference/measuring.html) explains how to measure that fairly.
